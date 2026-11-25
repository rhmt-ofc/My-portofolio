import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { ShowcaseCard } from '../data/anime';
import { useMotion } from '../hooks/useMotion';

interface ArchiveRing3DProps {
  items: ShowcaseCard[];
  onSelect: (item: ShowcaseCard) => void;
}

const AUTO_SPEED_DEG_PER_SEC = 10; // Calm, editorial rotation speed
const DRAG_SENSITIVITY = 0.34;
const FRICTION = 0.92;

function normalizeIndex(angleDeg: number, count: number) {
  const step = 360 / count;
  const raw = Math.round(-angleDeg / step);
  return ((raw % count) + count) % count;
}

export default function ArchiveRing3D({ items, onSelect }: ArchiveRing3DProps) {
  const reduced = useMotion();
  const count = items.length;
  const step = 360 / count;

  const sectionRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Mutable physics state kept out of React state so 60fps loop causes 0 re-renders
  const stateRef = useRef({
    angle: 0,
    targetAngle: null as number | null,
    velocity: 0,
    dragging: false,
    dragDistance: 0,
    lastX: 0,
    hovered: false,
    focused: false,
    inView: true,
    isMobile: false,
  });

  // Sync activeIndex without re-rendering on every frame
  const activeIndexRef = useRef(0);
  const commitIndex = useCallback((idx: number) => {
    if (activeIndexRef.current !== idx) {
      activeIndexRef.current = idx;
      setActiveIndex(idx);
    }
  }, []);

  // Track viewport mode (desktop 3D ring vs mobile 3D coverflow)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => {
      stateRef.current.isMobile = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Pause animation when offscreen to protect main thread & battery
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.inView = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '80px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Desktop 3D cylinder animation loop
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (s.isMobile || !s.inView || document.hidden) return;

      const modalOpen = document.documentElement.hasAttribute('data-panel-open');

      if (s.dragging) {
        // Angle updated directly in pointermove
      } else if (s.targetAngle !== null) {
        const diff = s.targetAngle - s.angle;
        if (Math.abs(diff) < 0.08) {
          s.angle = s.targetAngle;
          s.targetAngle = null;
        } else {
          s.angle += diff * Math.min(1, dt * 8.5);
        }
      } else if (Math.abs(s.velocity) > 0.02) {
        s.angle += s.velocity;
        s.velocity *= Math.pow(FRICTION, dt * 60);
      } else if (!reduced && !userPaused && !s.hovered && !s.focused && !modalOpen) {
        s.angle -= AUTO_SPEED_DEG_PER_SEC * dt;
      }

      if (carouselRef.current) {
        carouselRef.current.style.setProperty('--ring-angle', `${s.angle.toFixed(3)}deg`);
      }

      commitIndex(normalizeIndex(s.angle, count));
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count, reduced, userPaused, commitIndex]);

  // Mobile 3D Coverflow scroll-driven tilt (zero React state spam)
  useEffect(() => {
    const track = mobileTrackRef.current;
    if (!track) return;

    let raf = 0;
    const updateCoverflow = () => {
      raf = 0;
      const cards = Array.from(track.querySelectorAll<HTMLElement>('.coverflow-card'));
      if (!cards.length) return;
      const trackRect = track.getBoundingClientRect();
      const center = trackRect.left + trackRect.width / 2;
      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const offset = (cardCenter - center) / Math.max(1, rect.width);
        const clamped = Math.max(-1.4, Math.min(1.4, offset));
        const abs = Math.abs(clamped);

        if (abs < closestDist) {
          closestDist = abs;
          closestIdx = i;
        }

        if (reduced) {
          card.style.setProperty('--cf-rot', '0deg');
          card.style.setProperty('--cf-scale', '1');
          card.style.setProperty('--cf-opacity', '1');
        } else {
          const rotY = -clamped * 22;
          const scale = 1 - Math.min(0.14, abs * 0.11);
          const opacity = 1 - Math.min(0.42, abs * 0.32);
          card.style.setProperty('--cf-rot', `${rotY.toFixed(2)}deg`);
          card.style.setProperty('--cf-scale', scale.toFixed(4));
          card.style.setProperty('--cf-opacity', opacity.toFixed(3));
        }
      }

      if (stateRef.current.isMobile) {
        commitIndex(closestIdx);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateCoverflow);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced, commitIndex]);

  // Step / jump navigation (works for both desktop 3D ring and mobile coverflow)
  const goTo = useCallback(
    (targetIdx: number) => {
      const wrapped = ((targetIdx % count) + count) % count;

      if (stateRef.current.isMobile && mobileTrackRef.current) {
        const cards = mobileTrackRef.current.querySelectorAll<HTMLElement>('.coverflow-card');
        const targetCard = cards[wrapped];
        if (targetCard) {
          targetCard.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            inline: 'center',
            block: 'nearest',
          });
        }
        commitIndex(wrapped);
        return;
      }

      const s = stateRef.current;
      s.velocity = 0;
      const desiredMod = -wrapped * step;
      const current = s.angle;
      // Shortest angular path
      let delta = ((desiredMod - current) % 360 + 540) % 360 - 180;
      if (Math.abs(delta) < 0.01) delta = 0;
      if (reduced) {
        s.angle = current + delta;
        s.targetAngle = null;
        if (carouselRef.current) {
          carouselRef.current.style.setProperty('--ring-angle', `${s.angle.toFixed(3)}deg`);
        }
      } else {
        s.targetAngle = current + delta;
      }
      commitIndex(wrapped);
    },
    [count, step, reduced, commitIndex],
  );

  const stepBy = useCallback(
    (dir: number) => {
      goTo(activeIndexRef.current + dir);
    },
    [goTo],
  );

  // Desktop pointer drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const s = stateRef.current;
    s.dragging = true;
    s.dragDistance = 0;
    s.velocity = 0;
    s.targetAngle = null;
    s.lastX = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.dragDistance += Math.abs(dx);
    const deltaDeg = dx * DRAG_SENSITIVITY;
    s.angle += deltaDeg;
    s.velocity = deltaDeg * 0.85;
    if (carouselRef.current) {
      carouselRef.current.style.setProperty('--ring-angle', `${s.angle.toFixed(3)}deg`);
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCardClick = (item: ShowcaseCard, index: number) => {
    if (stateRef.current.dragDistance > 8) return;
    if (!stateRef.current.isMobile && index !== activeIndexRef.current) {
      goTo(index);
      return;
    }
    onSelect(item);
  };

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div
      ref={sectionRef}
      className={`archive-ring-showcase${isDragging ? ' is-dragging' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="3D Archive Showcase karakter favorit R_HMT"
    >
      {/* Desktop & Tablet: 3D Rotating Cylinder Ring */}
      <div
        className="ring-viewport"
        onPointerEnter={() => {
          stateRef.current.hovered = true;
        }}
        onPointerLeave={() => {
          stateRef.current.hovered = false;
        }}
        onFocus={() => {
          stateRef.current.focused = true;
        }}
        onBlur={() => {
          stateRef.current.focused = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="ring-stage">
          <div
            ref={carouselRef}
            className="ring-carousel"
            style={{ ['--ring-count' as string]: count }}
          >
            {items.map((item, i) => {
              const isFront = i === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ring-card${isFront ? ' is-front' : ''}${item.fit === 'contain' ? ' is-plate' : ''}`}
                  style={{ ['--card-angle' as string]: `${i * step}deg` }}
                  onClick={() => handleCardClick(item, i)}
                  aria-label={`${item.name} — ${item.origin}. Klik untuk detail`}
                  aria-current={isFront ? 'true' : undefined}
                >
                  <div className="ring-card-media">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{
                        objectFit: item.fit ?? 'cover',
                        objectPosition: item.objectPosition ?? '50% 20%',
                      }}
                    />
                    <span className="ring-card-index">
                      {String(i + 1).padStart(2, '0')} / {item.tag}
                    </span>
                  </div>
                  <div className="ring-card-meta">
                    <span className="ring-card-origin">{item.label}</span>
                    <h3>
                      <span>{item.name}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="ring-floor-shadow" aria-hidden="true" />
      </div>

      {/* Mobile (<= 640px): 3D Swipe Coverflow */}
      <div
        ref={mobileTrackRef}
        className="coverflow-track"
        tabIndex={0}
        aria-label="Geser kartu karakter favorit"
      >
        {items.map((item, i) => {
          const isFront = i === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              className={`coverflow-card${isFront ? ' is-front' : ''}${item.fit === 'contain' ? ' is-plate' : ''}`}
              onClick={() => onSelect(item)}
              aria-label={`Tentang ${item.name} (${item.origin})`}
            >
              <div className="ring-card-media">
                <img
                  src={item.image}
                  alt={item.name}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  style={{
                    objectFit: item.fit ?? 'cover',
                    objectPosition: item.objectPosition ?? '50% 20%',
                  }}
                />
                <span className="ring-card-index">
                  {String(i + 1).padStart(2, '0')} / {item.tag}
                </span>
              </div>
              <div className="ring-card-meta">
                <span className="ring-card-origin">{item.label}</span>
                <h3>
                  <span>{item.name}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </h3>
                <p>{item.note}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Shared Editorial Control Deck */}
      <div className="ring-controls">
        <div className="ring-caption" aria-live="polite">
          <span className="ring-counter">
            {String(activeIndex + 1).padStart(2, '0')}
            <small> / {String(count).padStart(2, '0')}</small>
          </span>
          <span className="ring-divider" aria-hidden="true" />
          <div className="ring-active-info">
            <strong>{activeItem.name}</strong>
            <span>{activeItem.origin}</span>
          </div>
        </div>

        <div className="ring-dots" role="tablist" aria-label="Pilih kartu showcase">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Tampilkan ${item.name}`}
              className={`ring-dot${i === activeIndex ? ' is-active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>

        <div className="ring-actions">
          <span className="ring-hint">DRAG / HOVER TO PAUSE</span>
          {!reduced && (
            <button
              type="button"
              className="icon-button ring-ctrl-btn ring-pause-btn"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              aria-label={userPaused ? 'Lanjutkan rotasi galeri' : 'Jeda rotasi galeri'}
            >
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            type="button"
            className="icon-button ring-ctrl-btn"
            onClick={() => stepBy(-1)}
            aria-label="Karakter sebelumnya"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="icon-button ring-ctrl-btn"
            onClick={() => stepBy(1)}
            aria-label="Karakter berikutnya"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

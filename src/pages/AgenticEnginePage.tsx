import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Menu,
  Moon,
  Pause,
  Play,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROFILE } from '../data';
import {
  ENGINE_METRICS,
  ENGINEERING_DECISIONS,
  PIPELINE_STAGES,
  STACK_MATRIX,
  TOOL_BRAND_ICONS,
  VIDEO_CHAPTERS,
} from '../data/agenticEngine';
import { BlueprintDivider } from '../components/BlueprintDivider';
import { Chapter, ExternalLink, Mark, Modal } from '../components/Primitives';
import { useMotion } from '../hooks/useMotion';
import { useTheme } from '../hooks/useTheme';

interface AgenticEnginePageProps {
  onNavigate?: (path: string) => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function AgenticEnginePage({ onNavigate }: AgenticEnginePageProps) {
  const reduced = useMotion();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('pipeline');

  // Pipeline workbench state (auto-cycles while visible until visitor manually picks a stage)
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [pipelineVisible, setPipelineVisible] = useState(false);
  const [copiedTrace, setCopiedTrace] = useState(false);
  const [copyNote, setCopyNote] = useState('');
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pipelineRef = useRef<HTMLElement>(null);

  // Video showcase state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const lastTimeRef = useRef(0);
  const [duration, setDuration] = useState(70.1);
  const [videoError, setVideoError] = useState(false);

  const stage = PIPELINE_STAGES[activeStageIdx] || PIPELINE_STAGES[0];

  useEffect(() => {
    document.title = 'Autonomous Agentic Engine & Cloud Video Pipeline — R_HMT OFC';
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>('.site-header');
    let raf = 0;
    let scrollMax = Math.max(0, root.scrollHeight - window.innerHeight);

    const measure = () => {
      scrollMax = Math.max(0, root.scrollHeight - window.innerHeight);
    };

    const updateProgress = () => {
      raf = 0;
      const progress = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
      header?.style.setProperty('--read-progress', progress.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const bodyResize = new ResizeObserver(onResize);
    bodyResize.observe(document.body);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-20% 0px -55% 0px' },
    );
    document.querySelectorAll('#pipeline, #showcase, #decisions, #stack').forEach((el) => io.observe(el));

    const pipelineEl = pipelineRef.current;
    const pipelineIo = pipelineEl
      ? new IntersectionObserver(
          ([entry]) => setPipelineVisible(entry.isIntersecting),
          { rootMargin: '40px' },
        )
      : null;
    if (pipelineEl && pipelineIo) pipelineIo.observe(pipelineEl);

    return () => {
      clearTimeout(copyTimer.current);
      if (raf) window.cancelAnimationFrame(raf);
      bodyResize.disconnect();
      pipelineIo?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      io.disconnect();
      header?.style.setProperty('--read-progress', '0');
    };
  }, []);

  useEffect(() => {
    if (!autoCycle || !pipelineVisible || reduced) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      setActiveStageIdx((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 4200);
    return () => clearInterval(id);
  }, [autoCycle, pipelineVisible, reduced]);

  function navigateHome(e?: React.MouseEvent) {
    if (onNavigate && e && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate('/');
    }
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % PIPELINE_STAGES.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + PIPELINE_STAGES.length) % PIPELINE_STAGES.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = PIPELINE_STAGES.length - 1;
    else return;

    e.preventDefault();
    setAutoCycle(false);
    setActiveStageIdx(next);
    tabRefs.current[next]?.focus();
  }

  async function copyPayload() {
    clearTimeout(copyTimer.current);
    setCopyNote('');
    try {
      await navigator.clipboard.writeText(stage.tracePayload);
      setCopiedTrace(true);
      setCopyNote('Payload trace disalin.');
      copyTimer.current = setTimeout(() => {
        setCopiedTrace(false);
        setCopyNote('');
      }, 2000);
    } catch {
      setCopyNote('Salin manual dari kotak trace.');
    }
  }

  function togglePlay() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  function toggleMute() {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  }

  function jumpToChapter(startSec: number) {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = startSec;
    setCurrentTime(startSec);
    void el.play().catch(() => {});
  }

  const activeChapterIdx = VIDEO_CHAPTERS.reduce((best, ch, idx) => {
    return currentTime >= ch.startSec ? idx : best;
  }, 0);
  const activeChapter = VIDEO_CHAPTERS[activeChapterIdx] || VIDEO_CHAPTERS[0];

  return (
    <div className="ae-page">
      <a className="skip-link" href="#ae-main">
        Lewati ke konten
      </a>

      <header className="site-header">
        <div className="header-inner">
          <a
            href="/"
            className="brand"
            onClick={navigateHome}
            aria-label="R_HMT, kembali ke portofolio utama"
          >
            <Mark />
            <span>R_HMT</span>
          </a>

          <nav className="desktop-nav" aria-label="Navigasi studi kasus">
            <a href="#pipeline" className={activeSection === 'pipeline' ? 'nav-active' : undefined}>
              Pipeline
            </a>
            <a href="#showcase" className={activeSection === 'showcase' ? 'nav-active' : undefined}>
              Output Video
            </a>
            <a href="#decisions" className={activeSection === 'decisions' ? 'nav-active' : undefined}>
              Keputusan Teknis
            </a>
            <a href="#stack" className={activeSection === 'stack' ? 'nav-active' : undefined}>
              Stack
            </a>
          </nav>

          <div className="header-actions">
            <a href="/" onClick={navigateHome} className="ae-back-link">
              <ArrowLeft size={16} />
              <span>Arsip</span>
            </a>
            <button
              className="theme-toggle"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Aktifkan light mode' : 'Aktifkan dark mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="menu-button"
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={menuOpen}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <Modal label="Menu navigasi" onClose={() => setMenuOpen(false)} className="navigation-modal">
          <p className="eyebrow">R_HMT / AGENTIC ENGINE</p>
          <nav aria-label="Navigasi halaman">
            <a
              href="/"
              onClick={(e) => {
                setMenuOpen(false);
                navigateHome(e);
              }}
            >
              <span>00</span>Portofolio Utama
              <ArrowUpRight size={22} />
            </a>
            <a href="#pipeline" onClick={() => setMenuOpen(false)}>
              <span>01</span>Pipeline 4 Tahap
              <ArrowUpRight size={22} />
            </a>
            <a href="#showcase" onClick={() => setMenuOpen(false)}>
              <span>02</span>Video Showcase
              <ArrowUpRight size={22} />
            </a>
            <a href="#decisions" onClick={() => setMenuOpen(false)}>
              <span>03</span>Keputusan Teknis
              <ArrowUpRight size={22} />
            </a>
            <a href="#stack" onClick={() => setMenuOpen(false)}>
              <span>04</span>Stack Sistem
              <ArrowUpRight size={22} />
            </a>
          </nav>
        </Modal>
      )}

      <main id="ae-main">
        {/* Hero Section: Centered Editorial + Verified System Telemetry */}
        <section className="ae-hero" aria-labelledby="ae-hero-title">
          <div className="ae-hero-bg" aria-hidden="true" />
          <div className="wrap ae-hero-inner">
            <span className="ae-label-tag">
              <img
                className="ae-brand-inline"
                src="/images/tools/antigravity.svg"
                alt=""
                width={16}
                height={16}
                decoding="async"
              />
              <span>Case study · Autonomous Agentic Engine</span>
            </span>

            <h1 id="ae-hero-title">From 1 Prompt to Production.</h1>

            <p className="ae-hero-lead">
              Bagaimana arsitektur Dual-VPS, agen AI otonom, analisis jeda audio FFmpeg, dan
              GitHub Actions cloud runner mengubah instruksi Telegram menjadi kode sekaligus video
              siap tayang.
            </p>

            <div className="ae-hero-actions">
              <a className="button button-gold" href="#pipeline">
                <span>Bedah alur pipeline</span>
                <ArrowRight size={16} />
              </a>
              <a className="button button-outline" href="#showcase">
                <span>Tonton video hasil</span>
                <Play size={15} />
              </a>
            </div>

            <div className="ae-telemetry-strip" aria-label="Spesifikasi nyata sistem">
              {ENGINE_METRICS.map((m) => (
                <div className="ae-telemetry-cell" key={m.label}>
                  <span className="ae-telemetry-label">{m.label}</span>
                  <strong className="ae-telemetry-value">{m.value}</strong>
                  <span className="ae-telemetry-detail">{m.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 1: Interactive 4-Stage Pipeline Sandbox */}
        <section ref={pipelineRef} className="section-pad" id="pipeline" aria-labelledby="ae-pipeline-title">
          <div className="wrap">
            <Chapter number="01">INTERACTIVE ARCHITECTURE FLOW</Chapter>
            <div className="ae-section-head">
              <h2 id="ae-pipeline-title">Empat Tahap di Balik Layar.</h2>
              <p className="ae-section-desc">
                Pilih tiap tahap di bawah untuk membedah peran Gateway, Worker, sinkronisasi audio
                nyata, hingga cloud offload render beserta trace eksekusinya.
              </p>
            </div>

            <div className="ae-pipeline-controls">
              <div className="ae-stage-tabs" role="tablist" aria-label="Tahap pipeline agentic">
                {PIPELINE_STAGES.map((item, idx) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    role="tab"
                    id={`tab-${item.id}`}
                    aria-selected={activeStageIdx === idx}
                    aria-controls={`panel-${item.id}`}
                    tabIndex={activeStageIdx === idx ? 0 : -1}
                    className="ae-stage-tab"
                    onClick={() => {
                      setAutoCycle(false);
                      setActiveStageIdx(idx);
                    }}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    <span className="ae-stage-tab-head">
                      <img
                        className="ae-stage-tab-logo"
                        src={item.icon}
                        alt=""
                        width={18}
                        height={18}
                        decoding="async"
                      />
                      <span className="ae-stage-num">
                        {item.step} · {item.layer}
                      </span>
                    </span>
                    <span className="ae-stage-name">{item.shortTitle}</span>
                  </button>
                ))}
              </div>
            </div>

            <div
              className="ae-workbench"
              role="tabpanel"
              id={`panel-${stage.id}`}
              aria-labelledby={`tab-${stage.id}`}
            >
              <div className="ae-stage-detail">
                <div>
                  <span className="ae-stage-layer">
                    Tahap {stage.step} · {stage.layer}
                  </span>
                  <h3>{stage.title}</h3>
                  <p className="ae-stage-summary">{stage.summary}</p>
                </div>

                {/* Structured Input -> Process -> Output Ribbon (Zero Stray Lines) */}
                <div className="ae-flow-ribbon" aria-label="Aliran data tahap aktif">
                  <div className="ae-flow-node">
                    <small>Input</small>
                    <strong>{stage.inputNode}</strong>
                  </div>
                  <span className="ae-flow-arrow" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                  <div className="ae-flow-node">
                    <small>Proses</small>
                    <strong>{stage.processNode}</strong>
                  </div>
                  <span className="ae-flow-arrow" aria-hidden="true">
                    <ArrowRight size={16} />
                  </span>
                  <div className="ae-flow-node">
                    <small>Output</small>
                    <strong>{stage.outputNode}</strong>
                  </div>
                </div>

                <div className="ae-stage-qa">
                  <div>
                    <h4>Tantangan</h4>
                    <p>{stage.problem}</p>
                  </div>
                  <div>
                    <h4>Solusi Arsitektur</h4>
                    <p>{stage.resolution}</p>
                  </div>
                </div>

                <div className="ae-tools-row" aria-label="Komponen pada tahap ini">
                  {stage.tools.map((tool) => {
                    const iconSrc = TOOL_BRAND_ICONS[tool];
                    return (
                      <span className="ae-tool-chip" key={tool}>
                        {iconSrc ? (
                          <img
                            className="ae-tool-chip-logo"
                            src={iconSrc}
                            alt=""
                            width={14}
                            height={14}
                            decoding="async"
                          />
                        ) : (
                          <Globe size={13} aria-hidden="true" />
                        )}
                        <span>{tool}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="ae-inspector">
                <div className="ae-inspector-bar">
                  <div className="ae-inspector-title">
                    <Terminal size={15} />
                    <span>{stage.traceTitle}</span>
                  </div>
                  <div className="ae-inspector-actions">
                    <span className="ae-lang-pill">{stage.traceLang}</span>
                    <button
                      type="button"
                      className="ae-copy-btn"
                      onClick={copyPayload}
                      aria-label="Salin trace eksekusi"
                    >
                      {copiedTrace ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedTrace ? 'Disalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>
                <pre className="ae-inspector-pre">
                  <code>{stage.tracePayload}</code>
                </pre>
                {copyNote && (
                  <p className="sr-only" role="status" aria-live="polite">
                    {copyNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <BlueprintDivider
          from="01"
          to="02"
          fromLabel="PIPELINE ENGINE"
          toLabel="OUTPUT & TEARDOWN"
          coordinates="SYS.AE // CLOUD_RENDER_PROOF"
        />

        {/* Section 2: Real Rendered Output Video + Engineering Decisions */}
        <section className="section-pad" id="showcase" aria-labelledby="ae-showcase-title">
          <div className="wrap ae-showcase-grid">
            <div className="ae-video-sticky">
              <div className="ae-phone-frame">
                <div className="ae-video-viewport">
                  <video
                    ref={videoRef}
                    className="ae-video-el"
                    src="/videos/agentic-ops-demo.mp4"
                    poster="/videos/agentic-ops-thumb.jpg"
                    width={1080}
                    height={1920}
                    playsInline
                    muted={isMuted}
                    preload="metadata"
                    aria-label="Video hasil render otonom OpsFlowTikTok oleh Agentic Engine"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) setDuration(d);
                    }}
                    onTimeUpdate={(e) => {
                      const t = e.currentTarget.currentTime;
                      if (Math.abs(t - lastTimeRef.current) >= 0.25 || t === 0 || t >= duration) {
                        lastTimeRef.current = t;
                        setCurrentTime(t);
                      }
                    }}
                    onError={() => setVideoError(true)}
                  />
                  {videoError && (
                    <div className="video-error" role="status">
                      <p>Berkas video pratinjau tidak dapat dimuat di peramban ini.</p>
                    </div>
                  )}
                </div>

                <div className="ae-video-controls">
                  <button
                    type="button"
                    className="ae-video-btn"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
                  >
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  </button>

                  <input
                    type="range"
                    className="ae-video-seek"
                    min={0}
                    max={duration || 70.1}
                    step={0.1}
                    value={currentTime}
                    aria-label="Posisi pemutaran video"
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setCurrentTime(next);
                      if (videoRef.current) videoRef.current.currentTime = next;
                    }}
                  />

                  <span className="ae-video-time">
                    {formatClock(currentTime)} / {formatClock(duration)}
                  </span>

                  <button
                    type="button"
                    className="ae-video-btn"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    aria-pressed={!isMuted}
                  >
                    {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                </div>
              </div>

              <div className="ae-chapter-list" aria-label="Navigasi scene video">
                {VIDEO_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    className="ae-chapter-btn"
                    aria-current={activeChapterIdx === idx ? 'true' : undefined}
                    onClick={() => jumpToChapter(ch.startSec)}
                  >
                    <span className="ae-chapter-btn-title">
                      <span>{ch.step}</span>
                      <span>{ch.label}</span>
                    </span>
                    <span className="ae-chapter-btn-time">{formatClock(ch.startSec)}</span>
                  </button>
                ))}
              </div>
              <p className="ae-chapter-note">
                <strong>Scene {activeChapter.step}:</strong> {activeChapter.summary}
              </p>
            </div>

            <div id="decisions">
              <Chapter number="02">REAL ENGINEERING DECISIONS</Chapter>
              <div className="ae-section-head">
                <h2 id="ae-showcase-title">Masalah Nyata yang Diselesaikan.</h2>
                <p className="ae-section-desc">
                  Video vertikal di sebelah kiri bukan hasil editing manual, melainkan keluaran
                  komponen React yang dirender otomatis oleh cloud runner dan disinkronkan lewat
                  analisis suara.
                </p>
              </div>

              <div className="ae-decisions-list">
                {ENGINEERING_DECISIONS.map((dec) => (
                  <article className="ae-decision-card" key={dec.id}>
                    <div className="ae-decision-head">
                      <span className="ae-decision-num">{dec.number}</span>
                      <h3>{dec.title}</h3>
                    </div>
                    <div className="ae-decision-body">
                      <p>
                        <strong>Kendala:</strong> {dec.problem}
                      </p>
                      <p>
                        <strong>Arsitektur:</strong> {dec.solution}
                      </p>
                    </div>
                    <p className="ae-decision-impact">Hasil: {dec.impact}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Stack Matrix */}
        <section className="section-pad" id="stack" aria-labelledby="ae-stack-title">
          <div className="wrap">
            <Chapter number="03">SYSTEM INVENTORY</Chapter>
            <div className="ae-section-head">
              <h2 id="ae-stack-title">Komponen & Infrastruktur.</h2>
              <p className="ae-section-desc">
                Seluruh stack yang menjaga bot tetap responsif, narasi sinkron, dan rendering
                video tetap ringan di server.
              </p>
            </div>

            <div className="ae-stack-grid">
              {STACK_MATRIX.map((group) => (
                <div className="ae-stack-col" key={group.category}>
                  <h3>{group.category}</h3>
                  <p className="ae-stack-sub">{group.subtitle}</p>
                  <ul className="ae-stack-items">
                    {group.items.map((item) => (
                      <li key={item.name}>
                        <div className="ae-stack-item-head">
                          {item.icon && (
                            <img
                              className="ae-stack-item-logo"
                              src={item.icon}
                              alt=""
                              width={18}
                              height={18}
                              decoding="async"
                            />
                          )}
                          <strong>{item.name}</strong>
                        </div>
                        <span>{item.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <footer className="footer section-pad" id="contact">
          <div className="wrap">
            <p className="eyebrow">TERTARIK MEMBEDAH ARSITEKTUR LAINNYA?</p>
            <div className="footer-heading">
              <h2>
                Back to the
                <br />
                <em>archive.</em>
              </h2>
              <a
                href="/"
                onClick={navigateHome}
                className="contact-circle"
                aria-label="Kembali ke portofolio utama"
              >
                <ArrowLeft size={32} />
              </a>
            </div>
            <div className="footer-socials">
              {PROFILE.socials.map((s) => (
                <ExternalLink href={s.url} key={s.name}>
                  <span>{s.name}</span>
                  <small>{s.handle}</small>
                </ExternalLink>
              ))}
            </div>
            <div className="footer-bottom">
              <a href="/" onClick={navigateHome} className="brand">
                <Mark />
                <span>R_HMT</span>
              </a>
              <p>
                © {new Date().getFullYear()} R_HMT OFC.
                <br />
                Autonomous Agentic Engine Teardown.
              </p>
              <a href="#ae-main" className="back-top">
                Kembali ke atas
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

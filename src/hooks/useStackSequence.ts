import { useEffect, useRef, useState } from 'react';

const PHASE_DURATION_MS = [1300, 1300, 1300, 1800] as const;

/** Auto-plays the Source -> Build -> Deploy sequence while visible in viewport. */
export function useStackSequence(paused: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const remaining = useRef<number>(PHASE_DURATION_MS[0]);

  useEffect(() => {
    if (paused) {
      setPhase(3);
      return;
    }
    const el = stage.current;
    if (!el) return;

    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let started = 0;

    const stop = () => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        remaining.current = Math.max(120, remaining.current - (performance.now() - started));
      }
    };

    const wake = () => {
      stop();
      if (
        !visible ||
        document.hidden ||
        document.documentElement.hasAttribute('data-intro') ||
        document.documentElement.hasAttribute('data-panel-open')
      ) {
        return;
      }
      started = performance.now();
      timer = setTimeout(() => {
        timer = undefined;
        setPhase((current) => {
          const next = (current + 1) % 4;
          remaining.current = PHASE_DURATION_MS[next];
          return next;
        });
      }, remaining.current);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        wake();
      },
      { rootMargin: '40px' },
    );
    io.observe(el);

    const changes = new MutationObserver(wake);
    changes.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-intro', 'data-panel-open'],
    });
    document.addEventListener('visibilitychange', wake);

    return () => {
      stop();
      io.disconnect();
      changes.disconnect();
      document.removeEventListener('visibilitychange', wake);
    };
  }, [phase, paused]);

  return { stage, phase };
}

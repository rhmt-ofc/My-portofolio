import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useMotion } from '../hooks/useMotion';

interface TextGridRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Lightweight Editorial Fade Reveal: single-node paragraph reveal on scroll
 * without extra DOM wrappers or GPU layer proliferation.
 */
export default function TextGridReveal({ children, className = '', delayMs = 0 }: TextGridRevealProps) {
  const reduced = useMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reduced) {
      setRevealed(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <p
      ref={ref}
      className={`text-reveal ${className}`.trim()}
      data-revealed={revealed ? 'true' : 'false'}
      style={{ '--tr-delay': `${delayMs}ms` } as CSSProperties}
    >
      {children}
    </p>
  );
}

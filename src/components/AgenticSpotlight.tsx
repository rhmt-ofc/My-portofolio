import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { ArrowRight, ArrowUpRight, Cpu, Pause, Play } from 'lucide-react';
import { ENGINE_METRICS, PIPELINE_STAGES } from '../data/agenticEngine';

export default function AgenticSpotlight({
  onNavigate,
}: {
  onNavigate?: (path: string) => void;
}) {
  const [stageIndex, setStageIndex] = useState(0);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const stage = PIPELINE_STAGES[stageIndex];
  const showcaseMetrics = [ENGINE_METRICS[0], ENGINE_METRICS[1], ENGINE_METRICS[2]];

  const navigateEngine = (target: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  useEffect(() => {
    const el = videoRef.current;
    if (!previewPlaying || !el) return;
    el.muted = true;
    void el.play().catch(() => {});
  }, [previewPlaying]);

  function togglePreview() {
    if (previewPlaying) {
      videoRef.current?.pause();
      setPreviewPlaying(false);
    } else {
      setPreviewPlaying(true);
    }
  }

  return (
    <article className="ae-spotlight" aria-labelledby="ae-spotlight-title">
      <div className="ae-spotlight-copy">
        <div className="ae-spotlight-meta">
          <span className="ae-spotlight-badge">
            <Cpu size={13} aria-hidden="true" />
            <span>Flagship Architecture</span>
          </span>
          <span className="ae-spotlight-index">Case Study 00</span>
        </div>

        <h3 id="ae-spotlight-title">Autonomous Agentic Engine &amp; Cloud Video Pipeline</h3>
        <p className="ae-spotlight-desc">
          Dari satu prompt Telegram, gateway Dual-VPS mengeksekusi worker AGY, mendeteksi jeda audio Google AI Puck lewat FFmpeg, hingga merender video 1080×1920 di GitHub Actions tanpa membebani RAM VPS.
        </p>

        <div className="ae-spotlight-metrics" aria-label="Ringkasan spesifikasi pipeline">
          {showcaseMetrics.map((metric) => (
            <div className="ae-spotlight-metric" key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>

        <div className="ae-spotlight-flow" aria-label="Pilih tahap arsitektur untuk pratinjau alur">
          <div className="ae-spotlight-tabs" role="tablist" aria-label="Tahap pipeline">
            {PIPELINE_STAGES.map((item, idx) => {
              const selected = idx === stageIndex;
              const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
                const count = PIPELINE_STAGES.length;
                let nextIdx: number | null = null;
                if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
                else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
                else if (e.key === 'Home') nextIdx = 0;
                else if (e.key === 'End') nextIdx = count - 1;
                if (nextIdx !== null) {
                  e.preventDefault();
                  setStageIndex(nextIdx);
                  const tabs = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
                  tabs?.[nextIdx]?.focus();
                }
              };
              return (
                <button
                  key={item.id}
                  id={`ae-spot-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="ae-spot-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`ae-spotlight-tab ${selected ? 'is-active' : ''}`}
                  onClick={() => setStageIndex(idx)}
                  onKeyDown={onTabKeyDown}
                >
                  <span className="ae-spotlight-step">{item.step}</span>
                  <span>{item.shortTitle}</span>
                </button>
              );
            })}
          </div>

          <div
            id="ae-spot-panel"
            className="ae-spotlight-trace"
            role="tabpanel"
            aria-labelledby={`ae-spot-tab-${stage.id}`}
            aria-live="polite"
          >
            <span className="ae-spotlight-layer">{stage.layer}</span>
            <div className="ae-spotlight-route">
              <span>{stage.inputNode}</span>
              <ArrowRight size={13} aria-hidden="true" />
              <span>{stage.processNode}</span>
              <ArrowRight size={13} aria-hidden="true" />
              <strong>{stage.outputNode}</strong>
            </div>
          </div>
        </div>

        <div className="ae-spotlight-actions">
          <a
            className="button button-gold"
            href="/agentic-engine"
            onClick={navigateEngine('/agentic-engine')}
          >
            <span>Bedah Arsitektur</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a
            className="ae-spotlight-secondary"
            href="/agentic-engine#showcase"
            onClick={navigateEngine('/agentic-engine#showcase')}
          >
            <span>Lihat Showcase 9:16</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="ae-spotlight-visual">
        <div className="ae-spotlight-screen">
          {previewPlaying ? (
            <video
              ref={videoRef}
              className="ae-spotlight-media"
              src="/videos/agentic-ops-demo.mp4"
              poster="/videos/agentic-ops-thumb.jpg"
              autoPlay
              muted
              loop
              playsInline
              width={216}
              height={384}
            />
          ) : (
            <img
              className="ae-spotlight-media"
              src="/videos/agentic-ops-thumb.jpg"
              alt="Pratinjau arsitektur Server Kerja Otomatis pada video Remotion 9:16"
              width={216}
              height={384}
              loading="eager"
            />
          )}
        </div>
        <button
          type="button"
          className="ae-spotlight-preview-btn"
          onClick={togglePreview}
          aria-pressed={previewPlaying}
          aria-label={previewPlaying ? 'Jeda pratinjau video' : 'Putar pratinjau video 9:16'}
        >
          {previewPlaying ? (
            <>
              <Pause size={14} aria-hidden="true" />
              <span>Jeda pratinjau</span>
            </>
          ) : (
            <>
              <Play size={14} aria-hidden="true" />
              <span>Putar pratinjau 9:16</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

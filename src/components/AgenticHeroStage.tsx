import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

interface AgenticHeroStageProps {
  paused?: boolean;
}

export default function AgenticHeroStage({ paused = false }: AgenticHeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lastTapRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const raf2Ref = useRef<number>(0);

  // Always start false so we wait for SplashScreen's rhmt:intro-complete on every page load/refresh
  const [introDone, setIntroDone] = useState(false);
  const [inView, setInView] = useState(false);
  const [resetting, setResetting] = useState(false);

  const entered = paused || (!resetting && introDone && inView);

  const replay = useCallback(() => {
    if (paused) return;
    cancelAnimationFrame(rafRef.current);
    cancelAnimationFrame(raf2Ref.current);
    setResetting(true);
    setIntroDone(true);
    setInView(true);

    rafRef.current = requestAnimationFrame(() => {
      // Force synchronous layout flush while transitions are disabled so all layers snap to initial state
      void stageRef.current?.offsetWidth;
      raf2Ref.current = requestAnimationFrame(() => {
        setResetting(false);
      });
    });
  }, [paused]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(raf2Ref.current);
    };
  }, []);

  useEffect(() => {
    if (paused) return;

    const onIntroComplete = () => {
      // Trigger a fresh entrance right when the splash screen clears
      replay();
    };

    window.addEventListener('rhmt:intro-complete', onIntroComplete);

    // If splash screen wasn't mounted (e.g. client-side route return), check after splash's mount effect
    const noSplashCheck = setTimeout(() => {
      if (typeof document !== 'undefined' && document.documentElement.dataset.intro !== 'on') {
        setIntroDone(true);
      }
    }, 220);

    // Safety fallback in case splash screen never dispatches
    const safety = setTimeout(() => {
      setIntroDone(true);
    }, 4500);

    return () => {
      window.removeEventListener('rhmt:intro-complete', onIntroComplete);
      clearTimeout(noSplashCheck);
      clearTimeout(safety);
    };
  }, [paused, replay]);

  useEffect(() => {
    if (paused) return;
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    return () => io.disconnect();
  }, [paused]);

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (paused || e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    stageRef.current.style.setProperty('--px', nx.toFixed(3));
    stageRef.current.style.setProperty('--py', ny.toFixed(3));
  }

  function handlePointerLeave() {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--px', '0');
    stageRef.current.style.setProperty('--py', '0');
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (paused || e.pointerType === 'mouse') return;
    const now = performance.now();
    if (now - lastTapRef.current <= 340) {
      lastTapRef.current = 0;
      replay();
    } else {
      lastTapRef.current = now;
    }
  }

  return (
    <div
      ref={stageRef}
      className={`agentic-stage ${entered ? 'is-entered' : ''} ${resetting ? 'is-resetting' : ''} ${paused ? 'is-static' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerUp}
      onDoubleClick={replay}
      title="Sentuh atau klik 2x untuk mengulang animasi"
      aria-label="Kartu identitas interaktif Rohmatulloh (R_HMT OFC) — Agentic Developer (sentuh 2x untuk mengulang animasi)"
    >
      {/* Layer 1: Tilted Workspace IDE / Terminal Background */}
      <div className="as-workspace" aria-hidden="true">
        <div className="as-col">
          <div className="as-panel">
            <div className="as-panel-head"><span>EXPLORER</span><span>wa-agent-bot</span></div>
            <div className="as-panel-body">
              <div className="as-row active"><i className="as-dot purple" />index.js</div>
              <div className="as-row"><i className="as-dot green" />agyAccountManager.js</div>
              <div className="as-row"><i className="as-dot orange" />nativeTools.js</div>
              <div className="as-row"><i className="as-dot blue" />remotionHelper.js</div>
              <div className="as-row"><i className="as-dot green" />tiktokUploader.js</div>
            </div>
          </div>
          <div className="as-panel">
            <div className="as-panel-head"><span>PM2</span><span>VPS-1</span></div>
            <div className="as-panel-body">
              <div className="as-row active"><i className="as-dot green" />wa-bot-2 · online</div>
              <div className="as-row"><i className="as-dot green" />tg-agent-bot · online</div>
            </div>
          </div>
        </div>

        <div className="as-col">
          <div className="as-panel">
            <div className="as-panel-head"><span>index.js</span><span>Node.js</span></div>
            <div className="as-panel-body as-code">
              <div><span className="kw">const</span> agy = <span className="fn">require</span>(<span className="str">"./agent"</span>);</div>
              <div><span className="cm">// Multi-agent workflow</span></div>
              <div><span className="kw">async function</span> <span className="fn">runTask</span>(p) {'{'}</div>
              <div>&nbsp;&nbsp;<span className="kw">return</span> <span className="fn">spawn</span>(agy.bin, [</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="str">"--model"</span>, <span className="str">"hydrogen"</span>,</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;<span className="str">"-p"</span>, p</div>
              <div>&nbsp;&nbsp;]);</div>
              <div>{'}'}</div>
            </div>
          </div>
          <div className="as-panel">
            <div className="as-panel-head"><span>TERMINAL</span><span>bash</span></div>
            <div className="as-panel-body as-code">
              <div><span className="str">$</span> agy --all-agents</div>
              <div><span className="cm">[✓] Codex CLI ready</span></div>
              <div><span className="cm">[✓] Claude Code ready</span></div>
              <div><span className="cm">[✓] Antigravity active</span></div>
            </div>
          </div>
        </div>

        <div className="as-col">
          <div className="as-panel">
            <div className="as-panel-head"><span>LAYERS</span><span>100%</span></div>
            <div className="as-panel-body">
              <div className="as-row active"><i className="as-dot purple" />Subject (R_hmt)</div>
              <div className="as-row"><i className="as-dot orange" />Claude Tile</div>
              <div className="as-row"><i className="as-dot blue" />Codex Tile</div>
              <div className="as-row"><i className="as-dot green" />AGY Prism Tile</div>
            </div>
          </div>
        </div>
      </div>

      {/* Atmospheric Depth & Subtle Backlight */}
      <div className="as-vignette" aria-hidden="true" />

      {/* Layer 2: 5 Official Agent/Dev Icon Tiles Blooming Out From Behind Character */}
      <div className="as-icons" aria-hidden="true">
        <div className="as-tile as-tile-github">
          <svg viewBox="0 0 24 24" fill="#F0F6FC">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </div>

        <div className="as-tile as-tile-codex">
          <img src="/images/agentic/codex.webp" alt="" width="128" height="128" decoding="async" />
        </div>

        <div className="as-tile as-tile-vscode">
          <svg viewBox="0 0 24 24" fill="#22A7F0">
            <path d="M17.583 2.132l3.82 1.842A1.5 1.5 0 0 1 22.25 5.33v13.34a1.5 1.5 0 0 1-.847 1.356l-3.82 1.842a1.5 1.5 0 0 1-1.716-.282L8.35 14.72l-4.29 3.26a1 1 0 0 1-1.275-.056l-1.36-1.24a1 1 0 0 1-.024-1.454L4.77 12 1.4 8.77a1 1 0 0 1 .024-1.454l1.36-1.24a1 1 0 0 1 1.275-.056l4.29 3.26 7.517-6.866a1.5 1.5 0 0 1 1.717-.282zM17.25 7.05L11.53 12l5.72 4.95V7.05z" />
          </svg>
        </div>

        <div className="as-tile as-tile-claude">
          <img src="/images/tools/claude.svg" alt="" width="128" height="128" decoding="async" />
        </div>

        {/* AGY tile emerges cleanly outward right from behind the lower-right elbow */}
        <div className="as-tile as-tile-agy">
          <img src="/images/tools/antigravity.svg" alt="" width="128" height="128" decoding="async" />
        </div>
      </div>

      {/* Layer 3: Real Subject Cutout */}
      <div className="as-subject">
        <img
          src="/images/agentic/rhmt-subject-960.webp"
          srcSet="/images/agentic/rhmt-subject-640.webp 640w, /images/agentic/rhmt-subject-960.webp 960w"
          sizes="(max-width: 600px) 340px, 400px"
          width="960"
          height="921"
          alt="Rohmatulloh (R_HMT OFC) — Agentic Developer dengan kacamata dan hoodie hitam"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      {/* Layer 4: Editorial Micro-Details */}
      <div className="as-social-pill" aria-hidden="true">
        <span className="as-social-item">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="2" width="20" height="20" rx="5" stroke="#E1306C" strokeWidth="2.4" />
            <circle cx="12" cy="12" r="4.5" stroke="#E1306C" strokeWidth="2.4" />
            <circle cx="17.5" cy="6.5" r="1.4" fill="#E1306C" />
          </svg>
          <span>rahmt_nhw</span>
        </span>
        <span className="as-social-sep" />
        <span className="as-social-item">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#111827">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
          </svg>
          <span>rhmt_ofc</span>
        </span>
      </div>

      <div className="as-focus-box" aria-hidden="true">
        <i className="as-tick tl" />
        <i className="as-tick tr" />
        <i className="as-tick bl" />
        <i className="as-tick br" />
      </div>

      <div className="as-bubbles" aria-hidden="true">
        <span className="as-bubble b1">you prompt it</span>
        <span className="as-bubble b2">agents build it</span>
        <span className="as-bubble b3">you ship it</span>
      </div>

      <div className="as-title-block" aria-hidden="true">
        <span className="as-script">Agentic</span>
        <strong className="as-display">DEVELOPER</strong>
        <span className="as-tags">#SipalingOtomasi #StoryAesthetic</span>
      </div>

      <div className="as-footer-bar" aria-hidden="true">
        <span className="as-corner-tag">
          BUILDING SYSTEMS<br />
          <b>SHIPPING</b> WORKFLOWS
        </span>
        <span className="as-micro-copy">
          Human × AI · 24/7 workflows
        </span>
      </div>
    </div>
  );
}

import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Img,
  staticFile,
  Sequence,
} from 'remotion';

// Snappy spring calculation
const useSnappy = (frame: number, fps: number, delay = 0) => {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {
      damping: 14,
      mass: 0.7,
      stiffness: 150,
    },
  });
};

// Global Fonts and resets from source code
const GlobalStyle = () => (
  <style>{`
    @font-face {
      font-family: 'Space';
      src: url('${staticFile('fonts/spacegrotesk-variable.ttf')}') format('truetype');
      font-weight: 300 900;
    }
    @font-face {
      font-family: 'Manrope';
      src: url('${staticFile('fonts/manrope-variable.ttf')}') format('truetype');
      font-weight: 200 800;
    }
    * { box-sizing: border-box; }
  `}</style>
);

// Synchronized Subtitle Component
const SubtitleBar = ({ text, theme }: { text: string; theme: 'dark' | 'light' }) => {
  const isDark = theme === 'dark';
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 36,
        left: 28,
        right: 28,
        zIndex: 50,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: isDark ? 'rgba(16, 22, 30, 0.95)' : 'rgba(255, 255, 255, 0.96)',
          border: `1.5px solid ${isDark ? 'rgba(175, 191, 218, 0.4)' : 'rgba(65, 83, 109, 0.3)'}`,
          borderRadius: 18,
          padding: '14px 24px',
          boxShadow: isDark
            ? '0 15px 35px rgba(0,0,0,0.8), 0 0 20px rgba(175,191,218,0.15)'
            : '0 15px 35px rgba(51, 75, 107, 0.2)',
          textAlign: 'center',
          width: '100%',
        }}
      >
        <div
          style={{
            fontFamily: "'Space', sans-serif",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 2,
            color: isDark ? '#38bdf8' : '#0284c7',
            marginBottom: 4,
            textTransform: 'uppercase',
          }}
        >
          🎙️ Voiceover · R_HMT Portfolio Narrative
        </div>
        <div
          style={{
            fontFamily: "'Manrope', sans-serif",
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1.4,
            color: isDark ? '#f1f3f6' : '#181e28',
          }}
        >
          "{text}"
        </div>
      </div>
    </div>
  );
};

// Site Header matching source code (glass.css .site-header)
const SourceHeader = ({ theme }: { theme: 'dark' | 'light' }) => {
  const isDark = theme === 'dark';
  return (
    <div
      style={{
        position: 'absolute',
        top: 36,
        left: 28,
        right: 28,
        zIndex: 40,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 24px',
        borderRadius: 16,
        background: isDark ? 'rgba(16, 22, 30, 0.9)' : 'rgba(250, 251, 253, 0.94)',
        border: `1px solid ${isDark ? 'rgba(175, 191, 218, 0.25)' : 'rgba(65, 83, 109, 0.2)'}`,
        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.6)' : '0 10px 25px rgba(51, 75, 107, 0.1)',
        fontFamily: "'Space', sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Img
          src={staticFile('pp.webp')}
          style={{ width: 38, height: 38, borderRadius: '50%', border: '1.5px solid #afbfda' }}
        />
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: isDark ? '#f1f3f6' : '#181e28' }}>
            R_HMT <span style={{ fontSize: 13, color: isDark ? '#a9b1be' : '#616e80' }}>V2.7.0</span>
          </div>
          <div style={{ fontSize: 11, color: isDark ? '#8390a1' : '#616e80', letterSpacing: 1 }}>
            LEARNING IN PROGRESS
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 14px',
          borderRadius: 999,
          background: isDark ? '#1a2331' : '#e4e8ed',
          border: `1px solid ${isDark ? '#afbfda44' : '#41536d33'}`,
          fontSize: 13,
          fontWeight: 700,
          color: isDark ? '#d7e0ec' : '#35445a',
        }}
      >
        <span>{isDark ? '🌙 DARK' : '☀️ LIGHT'}</span>
      </div>
    </div>
  );
};

// SCENE 1: Identitas & Profil (Frames 0 - 360, 0s - 12s) — [DARK MODE]
const Scene1Identity = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = useSnappy(frame, fps, 0);
  const opacity = interpolate(frame, [0, 15, 345, 360], [0, 1, 1, 0]);
  const avatarScale = useSnappy(frame, fps, 8);
  const textTranslate = interpolate(useSnappy(frame, fps, 14), [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        background: '#080b10',
        color: '#f1f3f6',
        opacity,
        fontFamily: "'Space', sans-serif",
      }}
    >
      <Img
        src={staticFile('glass/dark-1680.webp')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.35,
        }}
      />
      <SourceHeader theme="dark" />

      {/* Center Glass Card */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 28,
          right: 28,
          bottom: 180,
          borderRadius: 28,
          background: 'linear-gradient(145deg, rgba(71, 83, 102, 0.9) 0%, rgba(26, 35, 49, 0.95) 58%, rgba(18, 26, 38, 0.98) 100%)',
          border: '1.5px solid rgba(175, 191, 218, 0.35)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px',
          transform: `scale(${scale})`,
        }}
      >
        <div
          style={{
            transform: `scale(${avatarScale})`,
            width: 190,
            height: 190,
            borderRadius: '50%',
            padding: 6,
            background: 'linear-gradient(130deg, #e9eef959, #b9c5d916 28%, #f0f5ff17 63%, #d4e2f566)',
            border: '2px solid rgba(175, 191, 218, 0.6)',
            boxShadow: '0 0 35px rgba(0,0,0,0.6)',
            marginBottom: 24,
          }}
        >
          <Img
            src={staticFile('pp.webp')}
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
          />
        </div>

        <div style={{ transform: `translateY(${textTranslate}px)`, textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-block',
              padding: '6px 18px',
              borderRadius: 8,
              background: 'rgba(215, 224, 236, 0.1)',
              border: '1px solid rgba(215, 224, 236, 0.25)',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2,
              color: '#d7e0ec',
              marginBottom: 12,
            }}
          >
            CHAPTER 00 · IDENTITY
          </div>
          <h1 style={{ fontSize: 56, fontWeight: 800, margin: 0, letterSpacing: -1, color: '#f1f3f6' }}>
            R_HMT
          </h1>
          <div style={{ fontSize: 24, fontWeight: 500, color: '#a9b1be', marginTop: 6 }}>
            Rohmatulloh · Pelajar MA
          </div>
          <div
            style={{
              fontFamily: "'Manrope', sans-serif",
              fontSize: 17,
              color: '#8390a1',
              marginTop: 14,
              maxWidth: 580,
              lineHeight: 1.5,
            }}
          >
            Self-taught web developer & curious explorer asal Indonesia yang mendalami arsitektur web, frontend engineering, dan integrasi AI.
          </div>
        </div>
      </div>

      <SubtitleBar
        theme="dark"
        text="Perkenalkan, R_HMT atau Rohmatulloh. Pelajar MA dan self-taught developer asal Indonesia yang mendalami arsitektur web dan AI."
      />
    </AbsoluteFill>
  );
};

// SCENE 2: The Origin & Oppo A3s (Frames 360 - 720, 12s - 24s) — [DARK MODE]
const Scene2Origin = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = useSnappy(frame, fps, 0);
  const opacity = interpolate(frame, [0, 15, 345, 360], [0, 1, 1, 0]);

  const milestones = [
    { title: 'Tugas Kelompok P5 (Kelas 10)', desc: 'Awal mula ketertarikan pada teknologi', icon: '🏫' },
    { title: 'Oppo A3s (Android 8.1 Oreo)', desc: 'Belajar bertahun-tahun tanpa laptop', icon: '📱' },
    { title: 'Fondasi Trial & Error', desc: 'Memahami HTML, CSS, dan JavaScript mandiri', icon: '💡' },
  ];

  return (
    <AbsoluteFill
      style={{
        background: '#080b10',
        color: '#f1f3f6',
        opacity,
        fontFamily: "'Space', sans-serif",
      }}
    >
      <Img
        src={staticFile('glass/dark-1680.webp')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }}
      />
      <SourceHeader theme="dark" />

      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 28,
          right: 28,
          bottom: 180,
          borderRadius: 28,
          background: 'linear-gradient(145deg, rgba(71, 83, 102, 0.9) 0%, rgba(26, 35, 49, 0.95) 58%, rgba(18, 26, 38, 0.98) 100%)',
          border: '1.5px solid rgba(175, 191, 218, 0.35)',
          padding: '32px 28px',
          display: 'flex',
          flexDirection: 'column',
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '6px 18px',
              borderRadius: 8,
              background: 'rgba(215, 224, 236, 0.1)',
              border: '1px solid rgba(215, 224, 236, 0.25)',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2,
              color: '#d7e0ec',
              marginBottom: 10,
            }}
          >
            CHAPTER 01 · THE SPARK & FOUNDATION
          </div>
          <h2 style={{ fontSize: 38, fontWeight: 800, margin: 0, color: '#f1f3f6' }}>
            Dari Oppo A3s Menuju Web Architect
          </h2>
          <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 17, color: '#a9b1be', marginTop: 8 }}>
            "Keterbatasan perangkat bukan penghalang untuk memahami fundamental."
          </div>
        </div>

        {/* Milestone Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {milestones.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '18px 22px',
                borderRadius: 16,
                background: 'rgba(16, 22, 30, 0.85)',
                border: '1px solid rgba(175, 191, 218, 0.25)',
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 14,
                  background: 'rgba(215, 224, 236, 0.12)',
                  border: '1px solid rgba(175, 191, 218, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  marginRight: 18,
                }}
              >
                {m.icon}
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#f1f3f6' }}>{m.title}</div>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 16, color: '#a9b1be', marginTop: 3 }}>
                  {m.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SubtitleBar
        theme="dark"
        text="Semua bermula dari tugas kelas sepuluh. Tanpa laptop, bertahun-tahun belajar mandiri hanya lewat smartphone Oppo A3s hingga mahir HTML, CSS, dan JavaScript."
      />
    </AbsoluteFill>
  );
};

// SCENE 3: Kolaborasi AI & 19 Tools Orbit (Frames 720 - 1080, 24s - 36s) — [LIGHT MODE TOGGLE!]
const Scene3StackLight = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = useSnappy(frame, fps, 0);
  const opacity = interpolate(frame, [0, 15, 345, 360], [0, 1, 1, 0]);

  const categories = [
    { name: 'AI Models', items: 'Gemini · DeepSeek · Claude · Antigravity', tag: 'Reasoning' },
    { name: 'Frontend', items: 'React 19 · Vite · TypeScript · Three.js', tag: 'Core Web' },
    { name: 'Builders', items: 'Lovable · v0 · OpenCode · AI Studio', tag: 'Prototyping' },
    { name: 'Infrastructure', items: 'Vercel · Upstash · Linux VPS · REST', tag: 'Cloud & API' },
  ];

  return (
    <AbsoluteFill
      style={{
        background: '#eef0f2',
        color: '#181e28',
        opacity,
        fontFamily: "'Space', sans-serif",
      }}
    >
      <Img
        src={staticFile('glass/light-1680.webp')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
      />
      <SourceHeader theme="light" />

      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 28,
          right: 28,
          bottom: 180,
          borderRadius: 28,
          background: 'linear-gradient(145deg, #ffffffed, #e4eaf3ee 65%, #d5deeb)',
          border: '1.5px solid rgba(65, 83, 109, 0.35)',
          boxShadow: '0 25px 60px rgba(51, 75, 107, 0.25)',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '6px 18px',
              borderRadius: 8,
              background: 'rgba(53, 68, 90, 0.12)',
              border: '1px solid rgba(53, 68, 90, 0.25)',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2,
              color: '#35445a',
              marginBottom: 8,
            }}
          >
            CHAPTER 02 · AI COLLABORATION & ORBIT
          </div>
          <h2 style={{ fontSize: 38, fontWeight: 800, margin: 0, color: '#181e28' }}>
            19 Tools dalam Orbit Teknologi
          </h2>
          <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 16, color: '#4d5868', marginTop: 6 }}>
            "Bukan menghafal sintaks, melainkan berdialog dengan AI merancang arsitektur."
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          {categories.map((c, idx) => (
            <div
              key={idx}
              style={{
                padding: '16px 20px',
                borderRadius: 16,
                background: 'rgba(250, 251, 252, 0.95)',
                border: '1.5px solid rgba(65, 83, 109, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#181e28' }}>{c.name}</div>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 16, fontWeight: 600, color: '#35445a', marginTop: 3 }}>
                  {c.items}
                </div>
              </div>
              <div
                style={{
                  padding: '5px 12px',
                  borderRadius: 6,
                  background: '#e4e8ed',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#4d5868',
                }}
              >
                {c.tag}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SubtitleBar
        theme="light"
        text="Berkolaborasi dengan AI melalui vibe coding dan prompt engineering. Memadukan sembilan belas tools dalam orbit, dari React, Vite, hingga AI Agent."
      />
    </AbsoluteFill>
  );
};

// SCENE 4: 18 Karya Nyata & Komunitas (Frames 1080 - 1440, 36s - 48s) — [LIGHT MODE]
const Scene4WorksLight = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = useSnappy(frame, fps, 0);
  const opacity = interpolate(frame, [0, 15, 345, 360], [0, 1, 1, 0]);

  return (
    <AbsoluteFill
      style={{
        background: '#eef0f2',
        color: '#181e28',
        opacity,
        fontFamily: "'Space', sans-serif",
      }}
    >
      <Img
        src={staticFile('glass/light-1680.webp')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
      />
      <SourceHeader theme="light" />

      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 28,
          right: 28,
          bottom: 180,
          borderRadius: 28,
          background: 'linear-gradient(145deg, #ffffffed, #e4eaf3ee 65%, #d5deeb)',
          border: '1.5px solid rgba(65, 83, 109, 0.35)',
          boxShadow: '0 25px 60px rgba(51, 75, 107, 0.25)',
          padding: '26px',
          display: 'flex',
          flexDirection: 'column',
          transform: `scale(${scale})`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div
            style={{
              display: 'inline-block',
              padding: '5px 16px',
              borderRadius: 8,
              background: 'rgba(53, 68, 90, 0.12)',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2,
              color: '#35445a',
              marginBottom: 6,
            }}
          >
            CHAPTER 03 · 18 KARYA & KOMUNITAS
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 800, margin: 0, color: '#181e28' }}>
            Produk Nyata yang Terverifikasi
          </h2>
        </div>

        {/* 2 Featured Projects Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }}>
          {/* Card 1 */}
          <div
            style={{
              display: 'flex',
              background: '#ffffff',
              borderRadius: 16,
              border: '1.5px solid rgba(65, 83, 109, 0.2)',
              overflow: 'hidden',
              boxShadow: '0 6px 18px rgba(51, 75, 107, 0.1)',
            }}
          >
            <Img src={staticFile('tka-banner.webp')} style={{ width: 200, height: 120, objectFit: 'cover' }} />
            <div style={{ padding: '12px 18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#0284c7', letterSpacing: 1 }}>
                LIVE VERIFIED · CBT SIMULATOR
              </div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#181e28', marginTop: 3 }}>
                Latihan TKA SMA
              </div>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: '#4d5868', marginTop: 3 }}>
                Sistem CBT anti-curang, formula lab & 14 modul PDF.
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div
            style={{
              display: 'flex',
              background: '#ffffff',
              borderRadius: 16,
              border: '1.5px solid rgba(65, 83, 109, 0.2)',
              overflow: 'hidden',
              boxShadow: '0 6px 18px rgba(51, 75, 107, 0.1)',
            }}
          >
            <Img src={staticFile('finora-banner.webp')} style={{ width: 200, height: 120, objectFit: 'cover' }} />
            <div style={{ padding: '12px 18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', letterSpacing: 1 }}>
                FINANCIAL OS · NEXT.JS & DEXIE
              </div>
              <div style={{ fontSize: 19, fontWeight: 800, color: '#181e28', marginTop: 3 }}>
                Finora Journey
              </div>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: '#4d5868', marginTop: 3 }}>
                Keuangan pribadi & bisnis dengan AI agent workspace.
              </div>
            </div>
          </div>

          {/* Community Pill */}
          <div
            style={{
              padding: '14px 20px',
              borderRadius: 14,
              background: '#ffffff',
              border: '1.5px solid rgba(65, 83, 109, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#181e28' }}>HIRASAWA.ID & WhatsApp Bot</div>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: '#4d5868' }}>
                Wadah diskusi pemrograman & ekosistem Silvi MD.
              </div>
            </div>
            <div style={{ padding: '4px 10px', borderRadius: 6, background: '#10b98122', color: '#059669', fontWeight: 800, fontSize: 12 }}>
              5 Komunitas Aktif
            </div>
          </div>
        </div>
      </div>

      <SubtitleBar
        theme="light"
        text="Menghasilkan delapan belas karya nyata. Seperti CBT Latihan TKA, Finora Journey, ekosistem bot WhatsApp, dan komunitas HIRASAWA ID."
      />
    </AbsoluteFill>
  );
};

// SCENE 5: Ethos & Outro Call to Action (Frames 1440 - 1800, 48s - 60s) — [DARK MODE FINALE]
const Scene5EthosDark = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = useSnappy(frame, fps, 0);
  const opacity = interpolate(frame, [0, 15], [0, 1]);
  const btnScale = useSnappy(frame, fps, 16);

  return (
    <AbsoluteFill
      style={{
        background: '#080b10',
        color: '#f1f3f6',
        opacity,
        fontFamily: "'Space', sans-serif",
      }}
    >
      <Img
        src={staticFile('glass/dark-1680.webp')}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }}
      />
      <SourceHeader theme="dark" />

      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 28,
          right: 28,
          bottom: 180,
          borderRadius: 28,
          background: 'linear-gradient(145deg, rgba(71, 83, 102, 0.9) 0%, rgba(26, 35, 49, 0.95) 58%, rgba(18, 26, 38, 0.98) 100%)',
          border: '1.5px solid rgba(175, 191, 218, 0.35)',
          padding: '32px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          transform: `scale(${scale})`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 18px',
            borderRadius: 8,
            background: 'rgba(215, 224, 236, 0.1)',
            border: '1px solid rgba(215, 224, 236, 0.25)',
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2,
            color: '#d7e0ec',
            marginBottom: 16,
          }}
        >
          CHAPTER 04 · THE ETHOS & VISION
        </div>

        {/* Personal Quote */}
        <blockquote
          style={{
            fontFamily: "'Manrope', sans-serif",
            fontSize: 20,
            lineHeight: 1.55,
            color: '#f1f3f6',
            fontStyle: 'italic',
            margin: '0 0 24px 0',
            borderLeft: '4px solid #afbfda',
            paddingLeft: 18,
            textAlign: 'left',
          }}
        >
          "Saya tidak berusaha menguasai semua tools. Lebih tertarik memahami fundamental, hubungan antarteknologi, dan mengubah ide menjadi karya nyata."
        </blockquote>

        {/* Personal Touch Pill (Elaina & Arisu) */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 12,
              background: 'rgba(16, 22, 30, 0.85)',
              border: '1px solid rgba(175, 191, 218, 0.3)',
            }}
          >
            <Img src={staticFile('elaina.webp')} style={{ width: 28, height: 28, borderRadius: '50%' }} />
            <span style={{ fontSize: 14, color: '#f1f3f6' }}>Elaina · Wandering Witch</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 12,
              background: 'rgba(16, 22, 30, 0.85)',
              border: '1px solid rgba(175, 191, 218, 0.3)',
            }}
          >
            <Img src={staticFile('arisu.webp')} style={{ width: 28, height: 28, borderRadius: '50%' }} />
            <span style={{ fontSize: 14, color: '#f1f3f6' }}>Arisu · Quiet Intelligence</span>
          </div>
        </div>

        {/* Big Official Button from glass.css .button */}
        <div
          style={{
            transform: `scale(${btnScale})`,
            padding: '18px 40px',
            borderRadius: 12,
            background: '#e4eaf3',
            color: '#111720',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 0.5,
            boxShadow: '0 10px 25px rgba(0,0,0,0.7)',
            marginBottom: 20,
          }}
        >
          Jelajahi: github.com/rhmt-ofc →
        </div>

        <div style={{ fontSize: 16, color: '#a9b1be', display: 'flex', gap: 14 }}>
          <span>GitHub: @rhmt-ofc</span>
          <span>•</span>
          <span>Telegram: @rhmt_ofc</span>
        </div>
      </div>

      <SubtitleBar
        theme="dark"
        text="Memahami fundamental dan membuktikan bahwa keterbatasan bukan halangan untuk berinovasi. Jelajahi portofolio interaktif R_HMT sekarang."
      />
    </AbsoluteFill>
  );
};

// Master 1-Minute Composition (1800 Frames = 60 Seconds @ 30 FPS)
export const MainVideo = () => {
  return (
    <AbsoluteFill>
      <GlobalStyle />

      {/* Chapter 1: 0s - 12s (Frames 0 - 360) */}
      <Sequence from={0} durationInFrames={360}>
        <Scene1Identity />
      </Sequence>

      {/* Chapter 2: 12s - 24s (Frames 360 - 720) */}
      <Sequence from={360} durationInFrames={360}>
        <Scene2Origin />
      </Sequence>

      {/* Chapter 3: 24s - 36s (Frames 720 - 1080) [LIGHT MODE TOGGLE] */}
      <Sequence from={720} durationInFrames={360}>
        <Scene3StackLight />
      </Sequence>

      {/* Chapter 4: 36s - 48s (Frames 1080 - 1440) [LIGHT MODE WORKS] */}
      <Sequence from={1080} durationInFrames={360}>
        <Scene4WorksLight />
      </Sequence>

      {/* Chapter 5: 48s - 60s (Frames 1440 - 1800) [DARK MODE ETHOS & OUTRO] */}
      <Sequence from={1440} durationInFrames={360}>
        <Scene5EthosDark />
      </Sequence>
    </AbsoluteFill>
  );
};

export interface EngineMetric {
  label: string;
  value: string;
  detail: string;
}

export interface PipelineStage {
  id: string;
  step: string;
  title: string;
  shortTitle: string;
  layer: string;
  icon: string;
  summary: string;
  problem: string;
  resolution: string;
  inputNode: string;
  processNode: string;
  outputNode: string;
  tools: string[];
  traceTitle: string;
  traceLang: string;
  tracePayload: string;
}

export interface VideoChapter {
  id: string;
  step: string;
  label: string;
  startSec: number;
  summary: string;
}

export interface EngineeringDecision {
  id: string;
  number: string;
  title: string;
  problem: string;
  solution: string;
  impact: string;
}

export interface StackGroup {
  category: string;
  subtitle: string;
  items: { name: string; role: string; icon?: string }[];
}

export const TOOL_BRAND_ICONS: Record<string, string> = {
  'Telegraf Bot API': '/images/tools/telegram.svg',
  'PM2 Watchdog': '/images/tools/pm2.svg',
  'OpenSSH Tunnel': '/images/tools/bash.svg',
  'systemd-resolved': '/images/tools/ubuntu.svg',
  'TypeScript / React 19': '/images/tools/react.svg',
  'Bash / Git CLI': '/images/tools/github.svg',
  'Ops Deck Telemetry': '/images/tools/antigravity.svg',
  'gemini-2.5-flash-preview-tts': '/images/tools/gemini.svg',
  'Voice: Puck': '/images/tools/google-ai-studio.png',
  'FFmpeg silencedetect': '/images/tools/ffmpeg.svg',
  'FFprobe': '/images/tools/ffmpeg.svg',
  'Remotion 4': '/images/tools/remotion.svg',
  'GitHub Actions API': '/images/tools/githubactions.svg',
  'FFprobe Check': '/images/tools/ffmpeg.svg',
  'Telegram sendVideo': '/images/tools/telegram.svg',
};

export const ENGINE_METRICS: EngineMetric[] = [
  {
    label: 'Output Format',
    value: '1080×1920',
    detail: '30 fps · H.264 + AAC · 70.10 detik',
  },
  {
    label: 'VPS Render Load',
    value: '0 MB RAM',
    detail: 'Render berat di-offload ke GitHub Actions',
  },
  {
    label: 'Sync Accuracy',
    value: '-28 dB',
    detail: 'Deteksi jeda vokal riil via FFmpeg',
  },
  {
    label: 'Infrastructure',
    value: 'Dual-VPS',
    detail: 'Gateway (VPS-1) → SSH → Worker (VPS-2)',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'ingress',
    step: '01',
    title: 'Ingress & Dual-VPS SSH Bridge',
    shortTitle: 'Ingress & Bridge',
    layer: 'Gateway Layer',
    icon: '/images/tools/telegram.svg',
    summary:
      'Satu perintah teks atau lampiran gambar dikirim melalui Telegram atau WhatsApp ke VPS-1 (Gateway), lalu diteruskan lewat jembatan SSH ke VPS-2 (Worker) yang terisolasi.',
    problem:
      'Bot pesan publik tidak aman jika mengeksekusi perintah shell dan manipulasi repositori langsung di server pintu masuk yang sama.',
    resolution:
      'Pemisahan peran dua VPS: VPS-1 menjaga koneksi webhook/polling Telegram & WhatsApp tetap stabil, sementara VPS-2 bekerja khusus sebagai sandbox eksekusi kode.',
    inputNode: 'Prompt Telegram / WA',
    processNode: 'VPS-1 Gateway · PM2',
    outputNode: 'SSH Tunnel → VPS-2 Worker',
    tools: ['Telegraf Bot API', 'PM2 Watchdog', 'OpenSSH Tunnel', 'systemd-resolved'],
    traceTitle: 'vps1-to-vps2-dispatch.json',
    traceLang: 'JSON',
    tracePayload: `{
  "source": "telegram_owner",
  "gateway": "vps-1 (tg-bot @agency_rdev_bot)",
  "transport": "ssh vps2 --session agy-worker",
  "payload": {
    "task": "Update portofolio & render OpsFlowTikTok",
    "workspace": "/root/My-portofolio",
    "guardrails": ["no_premature_pm2_restart", "preview_first"]
  }
}`,
  },
  {
    id: 'execution',
    step: '02',
    title: 'Autonomous Agent & Multi-Account Pool',
    shortTitle: 'Agent Execution',
    layer: 'Orchestration Layer',
    icon: '/images/tools/antigravity.svg',
    summary:
      'Di VPS-2 Worker, AGY Orchestrator membedah kode repositori, melakukan riset web, menjalankan uji tipe/build, dan mengarahkan sub-agen paralel dengan rotasi kuota akun.',
    problem:
      'Tugas pengembangan penuh (riset, modifikasi beberapa modul, verifikasi UI) mudah terhenti jika hanya mengandalkan satu sesi chat atau satu kuota API.',
    resolution:
      'Orkestrator membagi beban ke tools terstruktur (edit file bedah, bash test, Playwright check) sambil memantau kuota multi-akun secara real-time di Ops Deck.',
    inputNode: 'Instruksi Terstruktur',
    processNode: 'AGY Orchestrator · VPS-2',
    outputNode: 'Verified Code & Assets',
    tools: ['TypeScript / React 19', 'Bash / Git CLI', 'Web Search', 'Ops Deck Telemetry'],
    traceTitle: 'agy-worker-execution.log',
    traceLang: 'LOG',
    tracePayload: `[16:04:41] edit_file(/root/remotion-krypton/src/scenes/OpsFlowScenes.tsx) -> OK
[16:04:53] npx tsc --noEmit -> exit 0 (0 errors)
[16:05:08] npx remotion still OpsFlowTikTok --frame 1020 -> verified
[16:07:48] git push origin main (commit ae1cf8d -> remotion-runner)`,
  },
  {
    id: 'audio-sync',
    step: '03',
    title: 'Google AI TTS & FFmpeg Silence Detection',
    shortTitle: 'Audio & Sync',
    layer: 'Forensic Sync Layer',
    icon: '/images/tools/ffmpeg.svg',
    summary:
      'Skrip narasi dibacakan oleh Gemini TTS (voice preset Puck), dikonversi dari PCM 24kHz ke MP3 192k, lalu jeda napas nyatanya dipetakan kata demi kata.',
    problem:
      'Pembagian durasi subtitle secara matematis (rata-rata detik per kata) selalu meleset dan tidak sinkron saat narator berhenti sejenak atau mempercepat intonasi.',
    resolution:
      'Analisis spektrum hening menggunakan ffmpeg silencedetect (-28dB, min 0.2s) untuk menangkap segmen bicara asli sehingga highlight karaoke tepat menempel di tiap kata.',
    inputNode: 'Narasi Puck (PCM 24kHz)',
    processNode: 'FFmpeg silencedetect',
    outputNode: 'ops-timeline.json + Subtitles',
    tools: ['gemini-2.5-flash-preview-tts', 'Voice: Puck', 'FFmpeg silencedetect', 'FFprobe'],
    traceTitle: 'gen_ops_tts.py (sync pipeline)',
    traceLang: 'PYTHON',
    tracePayload: `ffmpeg -i s3-agent.mp3 \\
  -af silencedetect=noise=-28dB:d=0.2 -f null -

# Output segmen vokal terukur:
# s1-hook:   dur=11.28s | speech_segs=4 | end=12.38s
# s2-bridge: dur=11.83s | speech_segs=3 | end=25.21s
# s3-agent:  dur=12.98s | speech_segs=7 | end=39.20s
# s4-web:    dur=10.92s | speech_segs=4 | end=51.12s
# s5-brand:  dur=17.18s | speech_segs=7 | total=70.10s`,
  },
  {
    id: 'cloud-render',
    step: '04',
    title: 'Offloaded Cloud Rendering & Telegram Delivery',
    shortTitle: 'Cloud Render',
    layer: 'Delivery Layer',
    icon: '/images/tools/remotion.svg',
    summary:
      'Setelah still frame terverifikasi di VPS, komposisi didorong ke GitHub agar GitHub Actions Cloud Runner merender seluruh 2.103 frame lewat Chromium headless.',
    problem:
      'Merender video Full HD 1080×1920 dengan Chromium headless langsung di VPS berkapasitas memori kecil memicu OOM Killer (exit code 137) dan memutus koneksi bot.',
    resolution:
      'VPS cukup menjadi orkestrator & penguji frame. Rendering video utuh dilempar via GitHub Actions workflow_dispatch, hasilnya diunduh, dicek ffprobe, dan dikirim ke Telegram.',
    inputNode: 'Git Push → workflow_dispatch',
    processNode: 'GitHub Actions (ubuntu-latest)',
    outputNode: 'MP4 Verified → Telegram Bot',
    tools: ['Remotion 4', 'GitHub Actions API', 'FFprobe Check', 'Telegram sendVideo'],
    traceTitle: 'cloud-render-dispatch.sh',
    traceLang: 'BASH',
    tracePayload: `POST /repos/rhteaster-ui/remotion-runner/actions/workflows/render.yml/dispatches
{"ref":"main","inputs":{"composition":"OpsFlowTikTok","scale":"1","crf":"22"}}

# Run #43734040050 -> completed (success)
# ffprobe: h264 1080x1920 | aac | duration=70.101s | size=7.1 MB
# Telegram API sendVideo -> ok: true (msg_id: 1485)`,
  },
];

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 's1-hook',
    step: '01',
    label: 'Hook & Paradigm Shift',
    startSec: 0,
    summary: 'Perbandingan chat AI pasif vs server agentic otonom yang dibangun Tuan Rahmat.',
  },
  {
    id: 's2-bridge',
    step: '02',
    label: 'Dual-VPS SSH Bridge',
    startSec: 12.38,
    summary: 'Alur pesan Telegram & WhatsApp dari VPS-1 Gateway menuju VPS-2 Worker via SSH.',
  },
  {
    id: 's3-agent',
    step: '03',
    label: 'AGY Agent & Tool Bus',
    startSec: 25.21,
    summary: 'Eksekusi nyata: edit kode, web search, bash build, dan sub-agen paralel.',
  },
  {
    id: 's4-web',
    step: '04',
    label: 'Ops Deck & Task Map',
    startSec: 39.2,
    summary: 'Observabilitas web real-time memantau grafik CPU, memori, dan kuota akun.',
  },
  {
    id: 's5-brand',
    step: '05',
    label: 'RHMT OFC Identity',
    startSec: 51.12,
    summary: 'Penutup arsitektur mandiri dan tautan ekosistem resmi rhmt.biz.id.',
  },
];

export const ENGINEERING_DECISIONS: EngineeringDecision[] = [
  {
    id: 'oom-offload',
    number: '01',
    title: 'Zero-OOM Cloud Render Offloading',
    problem:
      'Merender komposisi React/Remotion 1080×1920 berdurasi >60 detik dengan Chromium headless menyedot RAM tinggi dan memicu OOM Killer di VPS.',
    solution:
      'Memisahkan tahap verifikasi dan kompilasi: VPS hanya merender still frame tunggal (--frame) untuk inspeksi visual, sedangkan render penuh dikirim ke runner GitHub Actions lewat API.',
    impact: '0 MB spike memori saat render penuh; layanan bot & server tetap 100% stabil.',
  },
  {
    id: 'audio-forensic',
    number: '02',
    title: 'Deteksi Jeda Hening Nyata (Anti-Drift)',
    problem:
      'Kalkulasi durasi subtitle berbasis estimasi rata-rata karakter membuat highlight kata makin meleset (drift) di pertengahan hingga akhir scene.',
    solution:
      'Menjalankan ffmpeg silencedetect (-28dB, durasi 0.2s) langsung pada berkas MP3 hasil TTS Puck untuk mengekstrak rentang ucapan riil sebelum memetakan timestamp per kata.',
    impact: 'Highlight kata per kata di layar sinkron 100% mengikuti ritme napas dan jeda narator.',
  },
  {
    id: 'dual-vps',
    number: '03',
    title: 'Isolasi Gateway & Worker (Dual-VPS)',
    problem:
      'Menggabungkan bot penerima pesan publik dengan lingkungan eksekusi kode/build berisiko menghentikan bot setiap kali ada restart atau uji coba sistem.',
    solution:
      'VPS-1 bertugas khusus sebagai gateway bot (Telegram & WhatsApp) dan auto-recovery PM2; VPS-2 bertindak sebagai worker tempat agen mengedit repo dan menjalankan tes.',
    impact: 'Koneksi bot terjaga meski worker menjalankan build berat atau verifikasi browser.',
  },
  {
    id: 'anti-slop-ui',
    number: '04',
    title: 'Disiplin Visual & Verifikasi Browser',
    problem:
      'Antarmuka dan visual video yang hanya mengandalkan asumsi kode sering menyisakan bug tata letak, garis konektor patah, atau kontras teks rendah.',
    solution:
      'Menghilangkan ornamen garis melayang yang ambigu, menggantinya dengan status bar terstruktur, lalu memverifikasi hasil render via screenshot & headless Chromium di ukuran mobile dan desktop.',
    impact: 'Setiap pembaruan visual terverifikasi langsung sebelum masuk ke branch utama.',
  },
];

export const STACK_MATRIX: StackGroup[] = [
  {
    category: 'Ingress & Orchestration',
    subtitle: 'Kendali jarak jauh & eksekusi server',
    items: [
      { name: 'Telegram Bot (Telegraf)', role: 'Antarmuka perintah & pengiriman artefak MP4', icon: '/images/tools/telegram.svg' },
      { name: 'Dual-VPS SSH Bridge', role: 'Pemisahan gateway pesan dan worker eksekusi', icon: '/images/tools/bash.svg' },
      { name: 'PM2 Watchdog', role: 'Menjaga loop polling bot tetap pulih otomatis', icon: '/images/tools/pm2.svg' },
      { name: 'Ops Deck & Task Map', role: 'Pemantauan proses, CPU, dan pool akun live', icon: '/images/tools/antigravity.svg' },
    ],
  },
  {
    category: 'AI & Media Pipeline',
    subtitle: 'Sintesis suara, sinkronisasi, dan video-as-code',
    items: [
      { name: 'Google AI Studio (Puck TTS)', role: 'Narasi suara Indonesia jernih dan natural', icon: '/images/tools/google-ai-studio.png' },
      { name: 'FFmpeg & FFprobe', role: 'Deteksi jeda -28dB dan verifikasi stream MP4', icon: '/images/tools/ffmpeg.svg' },
      { name: 'Remotion (React 19 + TS)', role: 'Komposisi scene vertikal 1080×1920 @ 30fps', icon: '/images/tools/remotion.svg' },
      { name: 'Subtitles Anti-Drift JSON', role: 'Highlight kata sinkron dengan segmen bicara', icon: '/images/tools/gemini.svg' },
    ],
  },
  {
    category: 'Cloud & Quality Gate',
    subtitle: 'Build terotomasi & anti-regression',
    items: [
      { name: 'GitHub Actions Runner', role: 'Offload render Chromium headless bebas OOM', icon: '/images/tools/githubactions.svg' },
      { name: 'Vite + TypeScript + SSR', role: 'Prerendering portofolio statis cepat di Vercel', icon: '/images/tools/vite.svg' },
      { name: 'Playwright Verification', role: 'Uji tampilan multi-viewport 375px hingga 1280px', icon: '/images/tools/playwright.svg' },
      { name: 'WCAG AA Contrast Gate', role: 'Validasi rasio kontras warna di mode dark & light', icon: '/images/tools/typescript.svg' },
    ],
  },
];

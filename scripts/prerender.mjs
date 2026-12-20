import fs from 'node:fs/promises';
import { applySEO } from './seo.mjs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function buildEngineHead(basePage) {
  const title = 'Autonomous Agentic Engine & Cloud Video Pipeline — R_HMT OFC';
  const desc = 'Interactive architecture teardown sistem otomasi Dual-VPS, eksekusi worker AGY, sinkronisasi audio Google AI Puck TTS + FFmpeg silence detect, dan cloud video render Remotion oleh Rohmatulloh (R_HMT OFC).';
  return basePage
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${escape(desc)}"/>`)
    .replace(/<link rel="canonical" href="([^"]*)"\/>/, (_, href) => `<link rel="canonical" href="${href.replace(/\/?$/, '/')}agentic-engine"/>`)
    .replace(/<meta property="og:title" content="[^"]*"\/>/, `<meta property="og:title" content="${escape(title)}"/>`)
    .replace(/<meta property="og:description" content="[^"]*"\/>/, `<meta property="og:description" content="${escape(desc)}"/>`)
    .replace(/<meta property="og:url" content="([^"]*)"\/>/, (_, href) => `<meta property="og:url" content="${href.replace(/\/?$/, '/')}agentic-engine"/>`)
    .replace(/<meta name="twitter:title" content="[^"]*"\/>/, `<meta name="twitter:title" content="${escape(title)}"/>`)
    .replace(/<meta name="twitter:description" content="[^"]*"\/>/, `<meta name="twitter:description" content="${escape(desc)}"/>`);
}

try {
  const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
  let page = await applySEO(await fs.readFile('dist/index.html', 'utf8'));
  // Optimized CSS loading: keep hashed stylesheet with preload to enable browser disk-caching and cut HTML payload in half
  const stylesheet = page.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
  if (stylesheet) {
    page = page.replace(stylesheet[0], `<link rel="preload" href="${stylesheet[1]}" as="style"><link rel="stylesheet" href="${stylesheet[1]}">`);
  }

  const html = render('/');
  if (!html.includes('Learning') || !html.includes('THE DIGITAL ARCHIVE')) throw new Error('Prerender content incomplete');
  const data = JSON.parse(await fs.readFile('shared/content.json', 'utf8'));
  const offlineImages = `<figure><img src="/images/agentic-developer.jpg" alt="Rohmatulloh (RHMT / R_HMT OFC) — Agentic Developer" width="1200" height="1500"/><figcaption>Rohmatulloh (RHMT / R_HMT OFC) — Agentic Developer</figcaption></figure><figure><img src="/images/pp.webp" alt="Rohmatulloh (RHMT / R_HMT OFC) — #JuaraVibeCoding Google Cloud &amp; Google for Developers" width="1080" height="1350"/><figcaption>Rohmatulloh (RHMT / R_HMT OFC) — #JuaraVibeCoding Google Cloud &amp; Google for Developers</figcaption></figure><figure><img src="/images/pp-dev.webp" alt="Avatar R_HMT OFC — Rohmatulloh" width="960" height="960"/><figcaption>Avatar R_HMT OFC — Rohmatulloh</figcaption></figure><figure><img src="/og-banner.jpg" alt="Rohmatulloh (RHMT / R_HMT OFC) — Personal Digital Archive Banner" width="1734" height="907"/><figcaption>Rohmatulloh (RHMT / R_HMT OFC) — Personal Digital Archive Banner</figcaption></figure>`;
  const offlineIndex = `<noscript><style>.intro-screen{display:none!important}.opening-sequence>.hero{position:relative!important;top:auto!important}</style><section style="padding:32px;max-width:1000px;margin:auto"><h2>Indeks arsip tanpa JavaScript</h2><p>Aktifkan JavaScript untuk pencarian, dialog interaktif, chat, dan video. Seluruh karya tetap dapat dibaca di bawah ini.</p>${offlineImages}${data.PROJECTS.map(p => `<article style="padding:20px 0;border-top:1px solid #888"><h3>${escape(p.name)}</h3><p>${escape(p.status)} · ${escape(p.category)}</p><p>${escape(p.description)}</p><p>${p.ecosystem.map(escape).join(' · ')}</p>${/^https:\/\//.test(p.url) ? `<a href="${escape(p.url)}" rel="noopener noreferrer" target="_blank">Tautan arsip ${escape(p.name)}</a>` : '<p>Demo tidak tersedia dalam sumber.</p>'}</article>`).join('')}<h2>Jejaring</h2><p>${data.PEOPLE.map(p => escape(p.name)).join(' · ')}</p><h2>Seluruh tools</h2>${data.ECOSYSTEM.map(g => `<h3>${escape(g.category)}</h3><p>${g.items.map(t => escape(t.name)).join(' · ')}</p>`).join('')}</section></noscript>`;
  await fs.writeFile('dist/index.html', page.replace('<!--app-->', html).replace(/<noscript>[\s\S]*?<\/noscript>/, offlineIndex));

  const engineHtml = render('/agentic-engine');
  if (!engineHtml.includes('Autonomous Agentic Engine')) throw new Error('Agentic engine prerender incomplete');
  const offlineEngine = `<noscript><section style="padding:32px;max-width:1000px;margin:auto"><h2>Autonomous Agentic Engine — R_HMT OFC</h2><p>Aktifkan JavaScript untuk tab trace interaktif dan navigasi chapter video. Konten arsitektur dan video 9:16 tetap tersedia di halaman ini.</p><p><a href="/">Kembali ke Portofolio R_HMT</a></p></section></noscript>`;
  const enginePage = buildEngineHead(page)
    .replace('<!--app-->', engineHtml)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, offlineEngine);
  await fs.writeFile('dist/agentic-engine.html', enginePage);

  console.log(`Prerendered portfolio (${(html.length / 1024).toFixed(1)} KB) & /agentic-engine (${(engineHtml.length / 1024).toFixed(1)} KB)`);
} finally {
  await server.close();
}

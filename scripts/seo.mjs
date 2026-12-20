import fs from 'node:fs/promises';
import { loadEnv } from 'vite';
/** One canonical origin for HTML, social tags, structured data, robots and sitemap. */
export function canonicalOrigin(siteURL,vercelURL){
  const requested=siteURL||(vercelURL?`https://${vercelURL}`:'https://www.rhmt.biz.id/');
  const url=new URL(requested);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw new Error('PORTFOLIO_SITE_URL must be a clean HTTPS root URL.');
  return url.origin+'/';
}
export async function applySEO(page){
  const envUrl = process.env.PORTFOLIO_SITE_URL;
  const productionDomain = (envUrl && !envUrl.includes('vercel.app')) ? envUrl : 'https://www.rhmt.biz.id/';
  const origin = canonicalOrigin(productionDomain);

  const today = new Date().toISOString().slice(0, 10);
  page = page
    .replaceAll('https://www.rhmt.biz.id/', origin)
    .replaceAll('https://rhmt.biz.id/', origin)
    .replace(/"dateModified":"[^"]+"/, `"dateModified":"${today}"`);

  await fs.writeFile('dist/robots.txt', (await fs.readFile('public/robots.txt', 'utf8')).replace(/^Sitemap:.*$/m, `Sitemap: ${origin}sitemap.xml`));

  const sitemapImages = [
    {
      loc: `${origin}images/agentic-developer.jpg`,
      title: 'Rohmatulloh (RHMT / R_HMT OFC) — Agentic Developer',
      caption: 'Rohmatulloh (RHMT / R_HMT OFC), Agentic Developer & Web Engineer dengan ekosistem GitHub, Codex, VS Code, Claude, dan Google Antigravity.'
    },
    {
      loc: `${origin}images/pp.webp`,
      title: 'Rohmatulloh (RHMT / R_HMT OFC) — #JuaraVibeCoding Google Cloud & Google for Developers',
      caption: 'Rohmatulloh (RHMT / R_HMT OFC) peserta #JuaraVibeCoding Google Cloud dan Google for Developers Indonesia — Bangkit Bersama AI.'
    },
    {
      loc: `${origin}images/pp-dev.webp`,
      title: 'Avatar R_HMT OFC — Rohmatulloh',
      caption: 'Avatar resmi Rohmatulloh (R_HMT OFC / RHMT) developer portofolio rhmt.biz.id.'
    },
    {
      loc: `${origin}og-banner.jpg`,
      title: 'Rohmatulloh (RHMT / R_HMT OFC) — Personal Digital Archive Banner',
      caption: 'Banner resmi portofolio Rohmatulloh (RHMT OFC / R_HMT OFC) — Agentic Developer & Web Engineer di rhmt.biz.id.'
    }
  ];

  const imageNodes = sitemapImages
    .map(img => `<image:image><image:loc>${img.loc}</image:loc><image:title>${img.title.replaceAll('&', '&amp;')}</image:title><image:caption>${img.caption.replaceAll('&', '&amp;')}</image:caption></image:image>`)
    .join('');

  await fs.writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>${origin}</loc><lastmod>${today}</lastmod>${imageNodes}</url><url><loc>${origin}agentic-engine</loc><lastmod>${today}</lastmod></url></urlset>\n`
  );
  console.log(`Canonical, sitemap and robots: ${origin}`);
  return page;
}

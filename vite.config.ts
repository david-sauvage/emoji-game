import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * SEO files that need the site's absolute URL (canonical link, Open Graph URL and image, JSON-LD, sitemap).
 * The deploy workflow passes it as SITE_URL; without it (local builds) those tags and the sitemap are left out.
 */
function seo(siteUrl: string | undefined): Plugin {
  const base = siteUrl ? siteUrl.replace(/\/*$/, '/') : undefined;
  return {
    name: 'seo',
    transformIndexHtml() {
      if (!base) return [];
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Emoji Game',
        url: base,
        description:
          "Jeu de devinettes en emojis : retrouve le film, la série TV ou le jeu vidéo caché derrière chaque suite d'emojis.",
        applicationCategory: 'GameApplication',
        genre: ['Quiz', 'Puzzle'],
        operatingSystem: 'Any',
        inLanguage: ['fr', 'en'],
        isAccessibleForFree: true,
        image: `${base}og-image.png`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      };
      const meta = (attr: string, key: string, content: string) => ({
        tag: 'meta',
        attrs: { [attr]: key, content },
        injectTo: 'head' as const,
      });
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: base }, injectTo: 'head' },
        meta('property', 'og:url', base),
        meta('property', 'og:image', `${base}og-image.png`),
        meta('name', 'twitter:image', `${base}og-image.png`),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
      ];
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', ...(base ? ['', `Sitemap: ${base}sitemap.xml`] : [])].join('\n');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` });
      if (!base) return;
      const lastmod = new Date().toISOString().slice(0, 10);
      // Riddles live behind hash routes (#/r/<id>), which search engines do not index: the home page is the only URL.
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>
</urlset>
`;
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
    },
  };
}

// Relative base: the app works on GitHub Pages whatever the repository name.
export default defineConfig({
  base: './',
  plugins: [react(), seo(process.env.SITE_URL)],
});

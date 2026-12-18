import config from "../site.config.js";
import { esc, textoLimpo, urlAbsoluta } from "../src/templates/layout.js";

export function gerarFeed(posts) {
  const itens = posts.slice(0, 30).map((p) => `
    <item>
      <title>${esc(textoLimpo(p.titulo))}</title>
      <link>${urlAbsoluta(p.link)}</link>
      <guid isPermaLink="true">${urlAbsoluta(p.link)}</guid>
      <pubDate>${new Date(p.data).toUTCString()}</pubDate>
      ${p.categorias.map((c) => `<category>${esc(c)}</category>`).join("")}
      <description>${esc(textoLimpo(p.descricao))}</description>
    </item>`).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(config.nome)}</title>
    <link>${config.url}/</link>
    <description>${esc(config.descricao)}</description>
    <language>pt-br</language>
    <atom:link href="${config.url}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${itens}
  </channel>
</rss>
`;
}

export function gerarSitemap(paginas) {
  const urls = paginas.map((p) => `
  <url>
    <loc>${urlAbsoluta(p.caminho === "index.html" ? "" : p.caminho)}</loc>${p.atualizado ? `
    <lastmod>${p.atualizado.slice(0, 10)}</lastmod>` : ""}
  </url>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>
`;
}

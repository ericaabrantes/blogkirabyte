// 🌸 Build do Kirabyte: posts-md/*.md + src/ -> public/
// Uso: npm run build
import fs from "fs";
import path from "path";
import config from "../site.config.js";
import { lerPosts } from "./posts.js";
import { processarImagens, gerarIcones } from "./imagens.js";
import { buscarVideos } from "./youtube.js";
import { imagens } from "../src/templates/components.js";
import { paginas } from "../src/pages/index.js";
import { gerarFeed, gerarSitemap } from "./feeds.js";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public");
const SRC = path.join(ROOT, "src");

const inicio = Date.now();

// 1. Limpa a saída (public/ é 100% gerada — edite sempre em src/ ou posts-md/)
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "posts"), { recursive: true });

// 2. Assets estáticos (CSS/JS) e imagens otimizadas
fs.cpSync(path.join(SRC, "assets/css"), path.join(OUT, "css"), { recursive: true });
fs.cpSync(path.join(SRC, "assets/js"), path.join(OUT, "js"), { recursive: true });
const registro = await processarImagens(path.join(SRC, "assets/images"), path.join(OUT, "assets/images"), "assets/images");
for (const [k, v] of registro) imagens.set(k, v);
await gerarIcones(OUT);
imagens.set("assets/og-default.png", { width: 1200, height: 630 });

// 3. Conteúdo
const posts = lerPosts(path.join(ROOT, "posts-md"));
const videos = await buscarVideos(config.youtubeChannelId, path.join(SRC, "data/youtube.json"));

for (const p of posts) {
  if (!imagens.has(p.thumbnail)) {
    console.warn(`⚠️  Imagem não encontrada em ${p.arquivo}: ${p.thumbnail} (usando a padrão)`);
    p.thumbnail = "assets/og-default.png";
  }
}

// 4. Páginas
const ctx = { posts, videos, config };
const geradas = [];
for (const pagina of paginas(ctx)) {
  const destino = path.join(OUT, pagina.caminho);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, pagina.html, "utf-8");
  geradas.push(pagina);
}

// 5. Dados, feed, sitemap, robots
fs.writeFileSync(
  path.join(OUT, "posts.json"),
  JSON.stringify(
    posts.map(({ slug, titulo, descricao, categorias, data, link, desafio, dia, thumbnail, destaque, minutos }) => ({
      id: slug, titulo, descricao, categorias, data, link, desafio, dia, thumbnail, destaque, minutos,
    })),
    null,
    2
  )
);
fs.writeFileSync(path.join(OUT, "feed.xml"), gerarFeed(posts));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), gerarSitemap(geradas.filter((g) => !g.noindex)));
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${config.url}/sitemap.xml\n`);

console.log(`✅ ${posts.length} posts, ${geradas.length} páginas, ${registro.size} imagens em ${((Date.now() - inicio) / 1000).toFixed(1)}s`);
if (!config.gtmId) console.log("ℹ️  GTM desligado (preencha gtmId em site.config.js)");
if (!config.giscus.repoId) console.log("ℹ️  Comentários desligados (preencha giscus em site.config.js)");

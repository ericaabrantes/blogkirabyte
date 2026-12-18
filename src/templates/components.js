import config from "../../site.config.js";
import { icons } from "./icons.js";
import { esc, urlAbsoluta, textoLimpo } from "./layout.js";

// Registro de imagens otimizadas, preenchido pelo build: caminho original -> { webp, width, height }
export const imagens = new Map();

export function img(caminho, raiz, alt, { eager = false, classe = "", sizes = "100vw" } = {}) {
  const info = imagens.get(caminho);
  const dims = info ? ` width="${info.width}" height="${info.height}"` : "";
  const carregamento = eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  if (info?.webp) {
    return `<picture><source srcset="${raiz}${info.webp}" type="image/webp" sizes="${sizes}"><img src="${raiz}${caminho}" alt="${esc(alt)}"${dims}${carregamento} class="${classe}"></picture>`;
  }
  return `<img src="${raiz}${caminho}" alt="${esc(alt)}"${dims}${carregamento} class="${classe}">`;
}

export const formatarData = (iso) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });

export const dataCurta = (iso) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export function cardPost(post, raiz, { eager = false } = {}) {
  const busca = esc(textoLimpo(`${post.titulo} ${post.descricao} ${post.categorias.join(" ")}`).toLowerCase());
  return `
      <article class="card" data-categorias="${esc(post.categorias.join("|"))}" data-busca="${busca}">
        <a class="card-link" href="${raiz}${post.link}">
          <div class="card-media">${img(post.thumbnail, raiz, "", { eager, sizes: "(min-width: 900px) 360px, 100vw" })}</div>
          <div class="card-body">
            <div class="card-meta">
              ${post.desafio ? `<span class="pill pill-strong">${esc(post.desafio)} · Dia ${post.dia}</span>` : `<span class="pill">${esc(post.categorias[0])}</span>`}
              <time datetime="${post.data}">${dataCurta(post.data)}</time>
            </div>
            <h3 class="card-title">${esc(post.titulo)}</h3>
            <p class="card-excerpt">${esc(textoLimpo(post.descricao))}</p>
          </div>
        </a>
      </article>`;
}

export function compartilhar(post) {
  const url = urlAbsoluta(post.link);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(textoLimpo(post.titulo));
  const redes = [
    ["linkedin", "LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`],
    ["whatsapp", "WhatsApp", `https://api.whatsapp.com/send?text=${t}%20${u}`],
    ["x", "X (Twitter)", `https://twitter.com/intent/tweet?url=${u}&text=${t}`],
    ["telegram", "Telegram", `https://t.me/share/url?url=${u}&text=${t}`],
  ];
  return `
    <div class="share" data-share-url="${esc(url)}" data-share-title="${esc(textoLimpo(post.titulo))}">
      <span class="share-label">Compartilhe</span>
      <div class="share-buttons">
        ${redes.map(([id, nome, href]) => `<a class="share-btn share-${id}" href="${href}" target="_blank" rel="noopener" data-share="${id}" aria-label="Compartilhar no ${nome}">${icons[id]}</a>`).join("")}
        <button type="button" class="share-btn" data-share="copy" aria-label="Copiar link">${icons.link}</button>
        <button type="button" class="share-btn share-native" data-share="native" aria-label="Mais opções de compartilhamento" hidden>${icons.share}</button>
      </div>
      <span class="share-feedback" role="status" aria-live="polite"></span>
    </div>`;
}

export function comentarios() {
  const g = config.giscus;
  if (!g.repoId || !g.categoriaId) {
    return `<!-- Comentários desligados: preencha giscus.repoId e giscus.categoriaId em site.config.js -->`;
  }
  // Carregado sob demanda (quando a seção aparece na tela) pelo main.js.
  return `
    <section class="comments" id="comentarios" aria-labelledby="comentarios-titulo">
      <h2 id="comentarios-titulo">💬 Comentários</h2>
      <p class="muted">Comente com sua conta do GitHub. É gratuito e sem anúncios.</p>
      <div class="giscus" data-giscus
        data-repo="${esc(g.repo)}" data-repo-id="${esc(g.repoId)}"
        data-category="${esc(g.categoria)}" data-category-id="${esc(g.categoriaId)}"></div>
    </section>`;
}

export function secaoTitulo(titulo, { subtitulo = "", link = "", linkTexto = "Ver todos" } = {}) {
  return `
      <div class="section-head">
        <div>
          <h2>${titulo}</h2>
          ${subtitulo ? `<p class="muted">${subtitulo}</p>` : ""}
        </div>
        ${link ? `<a class="link-arrow" href="${link}">${linkTexto} ${icons.arrowRight}</a>` : ""}
      </div>`;
}

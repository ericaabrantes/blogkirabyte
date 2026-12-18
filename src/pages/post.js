import { layout, esc, textoLimpo, resumir, urlAbsoluta } from "../templates/layout.js";
import { img, formatarData, cardPost, compartilhar, comentarios } from "../templates/components.js";
import { icons } from "../templates/icons.js";

const GENERICAS = new Set(["Desafios", "Engenharia de Dados", "Aprendizado", "Geral"]);

function relacionados(post, posts) {
  const minhas = post.categorias.filter((c) => !GENERICAS.has(c));
  return posts
    .filter((p) => p !== post && !(post.desafio && p.desafio === post.desafio))
    .map((p) => ({ p, score: p.categorias.filter((c) => minhas.includes(c)).length * 2 + p.categorias.filter((c) => post.categorias.includes(c)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.localeCompare(a.p.data))
    .slice(0, 3)
    .map((x) => x.p);
}

export function paginaPost(post, { posts, config }) {
  const desafio = post.desafio ? config.desafios[post.desafio] : null;
  const serie = desafio ? posts.filter((p) => p.desafio === post.desafio).sort((a, b) => a.dia - b.dia) : [];
  const idx = serie.indexOf(post);
  const anterior = idx > 0 ? serie[idx - 1] : null;
  const proximo = idx >= 0 && idx < serie.length - 1 ? serie[idx + 1] : null;
  const rel = relacionados(post, posts);
  const comToc = post.toc.length >= 3;
  const tituloLimpo = textoLimpo(post.titulo);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: tituloLimpo,
      description: resumir(post.descricao),
      image: urlAbsoluta(post.thumbnail),
      datePublished: post.data,
      dateModified: post.data,
      inLanguage: "pt-BR",
      keywords: post.categorias.join(", "),
      author: { "@type": "Person", name: config.autora.nome, url: config.autora.site },
      publisher: { "@type": "Organization", name: config.nome, logo: { "@type": "ImageObject", url: urlAbsoluta("assets/apple-touch-icon.png") } },
      mainEntityOfPage: urlAbsoluta(post.link),
      ...(desafio ? { isPartOf: { "@type": "CreativeWorkSeries", name: desafio.titulo, url: urlAbsoluta(`${desafio.slug}.html`) } } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: urlAbsoluta("") },
        desafio
          ? { "@type": "ListItem", position: 2, name: desafio.titulo, item: urlAbsoluta(`${desafio.slug}.html`) }
          : { "@type": "ListItem", position: 2, name: "Posts", item: urlAbsoluta("posts.html") },
        { "@type": "ListItem", position: 3, name: tituloLimpo },
      ],
    },
  ];

  const html = layout({
    caminho: post.link,
    titulo: post.titulo,
    descricao: post.descricao,
    imagem: post.thumbnail,
    tipo: "post",
    jsonLd,
    bodyClass: "page-post",
    dataLayer: {
      page_type: "post",
      content_group: desafio ? desafio.slug : "artigo",
      post_id: post.slug,
      post_title: tituloLimpo,
      post_categories: post.categorias.join("|"),
      post_date: post.data.slice(0, 10),
      reading_time: post.minutos,
      challenge_name: post.desafio || undefined,
      challenge_day: post.dia || undefined,
    },
    conteudo: (raiz) => `
    <div class="read-progress" aria-hidden="true"><span></span></div>
    <article class="post" data-post-id="${esc(post.slug)}">
      <header class="post-header container container-narrow">
        <nav class="breadcrumb" aria-label="Você está em">
          <a href="${raiz}index.html">Início</a> <span>/</span>
          ${desafio ? `<a href="${raiz}${desafio.slug}.html">${esc(desafio.titulo)}</a>` : `<a href="${raiz}posts.html">Posts</a>`}
        </nav>
        <div class="pills">
          ${post.categorias.map((c) => `<a class="pill" href="${raiz}posts.html?categoria=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}
        </div>
        <h1 class="post-title">${esc(post.titulo)}</h1>
        ${post.descricao ? `<p class="post-lead">${esc(post.descricao)}</p>` : ""}
        <div class="post-meta">
          <span>${icons.calendar} <time datetime="${post.data}">${formatarData(post.data)}</time></span>
          <span>${icons.clock} ${post.minutos} min de leitura</span>
          <span>por ${esc(config.autora.nome)}</span>
        </div>
        ${desafio ? `
        <a class="challenge-progress" href="${raiz}${desafio.slug}.html">
          <span class="challenge-progress-label">${desafio.emoji} ${esc(desafio.titulo)} <strong>Dia ${post.dia} de ${desafio.totalDias}</strong></span>
          <span class="bar"><span style="width:${Math.min(100, Math.round((post.dia / desafio.totalDias) * 100))}%"></span></span>
        </a>` : ""}
      </header>

      ${post.thumbnail !== "assets/og-default.png" ? `<figure class="post-cover container">${img(post.thumbnail, raiz, tituloLimpo, { eager: true, sizes: "(min-width: 1100px) 1040px, 100vw" })}</figure>` : ""}

      <div class="post-layout container${comToc ? " has-toc" : ""}">
        ${comToc ? `
        <aside class="toc" aria-label="Neste post">
          <p class="toc-title">Neste post</p>
          <ol>${post.toc.map((t) => `<li><a href="#${t.id}">${t.html}</a></li>`).join("")}</ol>
        </aside>` : ""}
        <div class="post-body prose">
${post.html}
        </div>
      </div>

      <footer class="post-footer container container-narrow">
        ${compartilhar(post)}

        ${anterior || proximo ? `
        <nav class="series-nav" aria-label="Navegação do desafio">
          ${anterior ? `<a class="series-link prev" href="${raiz}${anterior.link}"><span>${icons.arrowLeft} Dia ${anterior.dia}</span><strong>${esc(anterior.titulo)}</strong></a>` : "<span></span>"}
          ${proximo ? `<a class="series-link next" href="${raiz}${proximo.link}"><span>Dia ${proximo.dia} ${icons.arrowRight}</span><strong>${esc(proximo.titulo)}</strong></a>` : "<span></span>"}
        </nav>` : ""}

        <div class="author-box">
          <span class="author-avatar" aria-hidden="true">🌸</span>
          <div>
            <p class="author-name">${esc(config.autora.nome)}</p>
            <p class="muted">Engenheira de Dados, criadora do Kirabyte. Compartilho a jornada de estudos em dados com desafios práticos, simulados e conteúdo no YouTube.</p>
            <p><a class="link-arrow" href="${raiz}sobre-blog.html">Conheça o blog ${icons.arrowRight}</a></p>
          </div>
        </div>

        ${comentarios()}
      </footer>
    </article>

    ${rel.length ? `
    <section class="section container">
      <div class="section-head"><h2>Continue lendo</h2></div>
      <div class="grid grid-3">${rel.map((p) => cardPost(p, raiz)).join("")}</div>
    </section>` : ""}`,
    scripts: [],
  });

  return { caminho: post.link, html, atualizado: post.data };
}

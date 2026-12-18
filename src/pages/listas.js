// Home, listagem de posts e páginas de desafios.
import { layout, esc, urlAbsoluta } from "../templates/layout.js";
import { img, cardPost, secaoTitulo, dataCurta } from "../templates/components.js";
import { icons } from "../templates/icons.js";

function resumoDesafio(nome, d, posts) {
  const serie = posts.filter((p) => p.desafio === nome);
  const feitos = new Set(serie.map((p) => p.dia)).size;
  return { ...d, nome, serie, feitos, pct: Math.min(100, Math.round((feitos / d.totalDias) * 100)) };
}

function cardDesafio(r, raiz) {
  return `
      <a class="card card-challenge" href="${raiz}${r.slug}.html">
        <div class="card-media">${img(r.banner, raiz, "", { sizes: "(min-width: 900px) 360px, 100vw" })}</div>
        <div class="card-body">
          <h3 class="card-title">${r.emoji} ${esc(r.titulo)}</h3>
          <p class="card-excerpt">${esc(r.descricao)}</p>
          <div class="challenge-mini">
            <span class="bar"><span style="width:${r.pct}%"></span></span>
            <span class="muted">${r.feitos === r.totalDias ? "Concluído ✨" : `${r.feitos} de ${r.totalDias} dias`}</span>
          </div>
        </div>
      </a>`;
}

export function home({ posts, videos, config }) {
  const destaques = posts.filter((p) => p.destaque).slice(0, 3);
  const recentes = posts.filter((p) => !destaques.includes(p)).slice(0, 6);
  const desafios = Object.entries(config.desafios).map(([n, d]) => resumoDesafio(n, d, posts));

  const html = layout({
    caminho: "index.html",
    titulo: config.nome,
    descricao: config.descricao,
    bodyClass: "page-home",
    dataLayer: { page_type: "home", content_group: "home" },
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: config.nome,
      url: urlAbsoluta(""),
      inLanguage: "pt-BR",
      author: { "@type": "Person", name: config.autora.nome, url: config.autora.site },
    },
    conteudo: (raiz) => `
    <section class="hero">
      <div class="container hero-inner">
        <p class="eyebrow">🌸 Blog de Engenharia de Dados</p>
        <h1>Dados, <span class="grad">descomplicados</span>.<br>Um dia de cada vez.</h1>
        <p class="hero-lead">Desafios de 30 dias, simulados de certificação e aprendizados reais da carreira em dados, com Databricks, Airflow, SQL e mais.</p>
        <div class="hero-ctas">
          <a class="btn btn-primary" href="${raiz}desafios.html">Ver desafios ${icons.arrowRight}</a>
          <a class="btn btn-ghost" href="${raiz}posts.html">Explorar posts</a>
        </div>
        <dl class="stats">
          <div><dt>Posts</dt><dd>${posts.length}</dd></div>
          <div><dt>Desafios</dt><dd>${desafios.length}</dd></div>
          <div><dt>Questões de simulado</dt><dd>100+</dd></div>
        </dl>
      </div>
    </section>

    ${destaques.length ? `
    <section class="section container">
      ${secaoTitulo("✨ Em destaque")}
      <div class="grid grid-3">${destaques.map((p, i) => cardPost(p, raiz, { eager: i === 0 })).join("")}</div>
    </section>` : ""}

    <section class="section section-tint">
      <div class="container">
        ${secaoTitulo("🔥 Desafios de 30 dias", { subtitulo: "Um conceito por dia, com prática e reflexão.", link: `${raiz}desafios.html` })}
        <div class="grid grid-3">${desafios.map((d) => cardDesafio(d, raiz)).join("")}</div>
      </div>
    </section>

    <section class="section container">
      ${secaoTitulo("📝 Últimos posts", { link: `${raiz}posts.html` })}
      <div class="grid grid-3">${recentes.map((p) => cardPost(p, raiz)).join("")}</div>
    </section>

    <section class="section container">
      <a class="cta-banner" href="${raiz}quizzes.html">
        <div>
          <p class="eyebrow">🧠 Simulados gratuitos</p>
          <h2>Está estudando para certificação?</h2>
          <p>Teste seus conhecimentos em Databricks e Airflow com questões comentadas.</p>
        </div>
        <span class="btn btn-light">Fazer um quiz ${icons.arrowRight}</span>
      </a>
    </section>

    ${videos.length ? `
    <section class="section container">
      ${secaoTitulo("📺 No YouTube", { link: config.autora.youtube, linkTexto: "Ver canal" })}
      <div class="grid grid-3">
        ${videos.map((v) => `
        <a class="card video-card" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-outbound="youtube">
          <div class="card-media video-media"><img src="${v.thumb}" alt="" loading="lazy" width="320" height="180"><span class="play" aria-hidden="true">▶</span></div>
          <div class="card-body"><h3 class="card-title">${esc(v.titulo)}</h3><p class="muted"><time datetime="${v.data}">${dataCurta(v.data)}</time></p></div>
        </a>`).join("")}
      </div>
    </section>` : ""}

    <section class="section container">
      <div class="about-teaser">
        <span class="author-avatar author-avatar-lg" aria-hidden="true">🌸</span>
        <div>
          <h2>Sobre o Kirabyte</h2>
          <p>O Kirabyte nasceu como um espaço para praticar front-end e virou um lugar para <strong>descomplicar dados</strong> e mostrar minha jornada na Engenharia de Dados.</p>
          <a class="link-arrow" href="${raiz}sobre-blog.html">Saiba mais ${icons.arrowRight}</a>
        </div>
      </div>
    </section>`,
  });
  return { caminho: "index.html", html, atualizado: posts[0]?.data };
}

export function listaPosts({ posts }) {
  const contagem = new Map();
  for (const p of posts) for (const c of p.categorias) contagem.set(c, (contagem.get(c) || 0) + 1);
  const categorias = [...contagem.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const html = layout({
    caminho: "posts.html",
    titulo: "Todos os posts",
    descricao: "Todos os posts do Kirabyte sobre Engenharia de Dados: Databricks, Airflow, SQL, carreira e certificações.",
    dataLayer: { page_type: "listing", content_group: "posts" },
    scripts: ["js/posts.js"],
    conteudo: (raiz) => `
    <section class="page-hero">
      <div class="container">
        <h1>Posts</h1>
        <p class="muted">${posts.length} posts sobre dados, desafios e carreira.</p>
      </div>
    </section>
    <section class="section container" id="lista-posts">
      <div class="filters">
        <label class="search">
          ${icons.search}
          <span class="sr-only">Buscar posts</span>
          <input type="search" id="busca-posts" placeholder="Buscar por título, tema ou ferramenta…" autocomplete="off">
        </label>
        <div class="chips" role="group" aria-label="Filtrar por categoria">
          <button type="button" class="chip" data-categoria="" aria-pressed="true">Todos <span>${posts.length}</span></button>
          ${categorias.map(([c, n]) => `<button type="button" class="chip" data-categoria="${esc(c)}" aria-pressed="false">${esc(c)} <span>${n}</span></button>`).join("")}
        </div>
      </div>
      <p class="results-info muted" id="results-info" role="status" aria-live="polite"></p>
      <div class="grid grid-3" id="posts-grid">${posts.map((p) => cardPost(p, raiz)).join("")}</div>
      <p class="empty" id="posts-vazio" hidden>Nenhum post encontrado. Tente outro termo 🌸</p>
      <div class="center"><button type="button" class="btn btn-ghost" id="btn-carregar-mais" hidden>Carregar mais</button></div>
    </section>`,
  });
  return { caminho: "posts.html", html, atualizado: posts[0]?.data };
}

export function hubDesafios({ posts, config }) {
  const desafios = Object.entries(config.desafios).map(([n, d]) => resumoDesafio(n, d, posts));
  const html = layout({
    caminho: "desafios.html",
    titulo: "Desafios de 30 dias",
    descricao: "Desafios de 30 dias de Databricks, Airflow e SQL: um conceito por dia, com prática e reflexão.",
    dataLayer: { page_type: "listing", content_group: "desafios" },
    conteudo: (raiz) => `
    <section class="page-hero">
      <div class="container">
        <h1>🔥 Desafios de 30 dias</h1>
        <p class="muted">Um conceito por dia, com prática e reflexão. Escolha um desafio para acompanhar a jornada.</p>
      </div>
    </section>
    <section class="section container">
      <div class="grid grid-3">${desafios.map((d) => cardDesafio(d, raiz)).join("")}</div>
    </section>`,
  });
  return { caminho: "desafios.html", html };
}

export function paginaDesafio(nome, { posts, config }) {
  const r = resumoDesafio(nome, config.desafios[nome], posts);
  const porDia = new Map(r.serie.map((p) => [p.dia, p]));
  const serie = [...r.serie].sort((a, b) => a.dia - b.dia);

  const html = layout({
    caminho: `${r.slug}.html`,
    titulo: r.titulo,
    descricao: r.descricao,
    imagem: r.banner,
    dataLayer: { page_type: "challenge", content_group: r.slug, challenge_name: nome },
    conteudo: (raiz) => `
    <section class="page-hero challenge-hero">
      <div class="container challenge-hero-inner">
        <div>
          <nav class="breadcrumb" aria-label="Você está em"><a href="${raiz}index.html">Início</a> <span>/</span> <a href="${raiz}desafios.html">Desafios</a></nav>
          <h1>${r.emoji} ${esc(r.titulo)}</h1>
          <p class="muted">${esc(r.descricao)}</p>
          <div class="challenge-mini challenge-mini-lg">
            <span class="bar"><span style="width:${r.pct}%"></span></span>
            <strong>${r.feitos} de ${r.totalDias} dias publicados</strong>
          </div>
          ${serie[0] ? `<a class="btn btn-primary" href="${raiz}${serie[0].link}">Começar pelo Dia ${serie[0].dia} ${icons.arrowRight}</a>` : ""}
        </div>
        <div class="challenge-hero-media">${img(r.banner, raiz, r.titulo, { eager: true, sizes: "(min-width: 900px) 480px, 100vw" })}</div>
      </div>
    </section>

    <section class="section container">
      <h2 class="sr-only">Calendário do desafio</h2>
      <ol class="days">
        ${Array.from({ length: r.totalDias }, (_, i) => i + 1).map((d) => {
          const p = porDia.get(d);
          return p
            ? `<li><a class="day done" href="${raiz}${p.link}" title="${esc(p.titulo)}"><span>Dia</span>${String(d).padStart(2, "0")}</a></li>`
            : `<li><span class="day"><span>Dia</span>${String(d).padStart(2, "0")}</span></li>`;
        }).join("")}
      </ol>
    </section>

    <section class="section container">
      ${secaoTitulo("Todos os dias")}
      ${serie.length ? `<div class="grid grid-3">${serie.map((p) => cardPost(p, raiz)).join("")}</div>` : `<p class="empty">🚧 Os primeiros dias saem em breve!</p>`}
    </section>`,
  });
  return { caminho: `${r.slug}.html`, html, atualizado: r.serie[0]?.data };
}

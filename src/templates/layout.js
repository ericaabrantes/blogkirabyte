import config from "../../site.config.js";
import { icons } from "./icons.js";

// Escapa texto para uso seguro em HTML e atributos.
export const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Remove emojis/markdown para meta tags e dados estruturados.
export const textoLimpo = (s = "") =>
  String(s)
    .replace(/[*_`#>]/g, "")
    .replace(/\p{Extended_Pictographic}️?/gu, "")
    .replace(/\s+/g, " ")
    .trim();

export const resumir = (s, max = 160) => {
  const t = textoLimpo(s);
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
};

export const urlAbsoluta = (caminho) => `${config.url}/${caminho.replace(/^\//, "")}`;

const ano = new Date().getFullYear();

// JSON seguro dentro de <script> (impede que um "</script>" no texto feche a tag).
const jsonScript = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");

function head({ titulo, descricao, caminho, raiz, imagem, tipo, jsonLd, dataLayer, noindex, estilosExtras }) {
  const tituloCompleto = caminho === "index.html" ? `${config.nome} · Engenharia de Dados descomplicada` : `${titulo} · ${config.nome}`;
  const canonical = urlAbsoluta(caminho === "index.html" ? "" : caminho);
  const ogImage = urlAbsoluta(imagem || "assets/og-default.png");
  const desc = resumir(descricao || config.descricao);

  const consentDefault = config.consentimento
    ? `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
  try{if(localStorage.getItem('kb-consent')==='granted'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}`
    : "";

  const gtm = config.gtmId
    ? `<!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${config.gtmId}');</script>
  <!-- End Google Tag Manager -->`
    : "<!-- GTM desligado: preencha gtmId em site.config.js -->";

  return `<!DOCTYPE html>
<html lang="${config.idioma}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(tituloCompleto)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="author" content="${esc(config.autora.nome)}">
  ${noindex ? '<meta name="robots" content="noindex">' : ""}
  <link rel="canonical" href="${canonical}">
  ${config.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(config.googleSiteVerification)}">` : ""}

  <meta property="og:site_name" content="${esc(config.nome)}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:type" content="${tipo === "post" ? "article" : "website"}">
  <meta property="og:title" content="${esc(textoLimpo(titulo))}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(textoLimpo(titulo))}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${ogImage}">

  <link rel="icon" href="${raiz}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${raiz}assets/apple-touch-icon.png">
  <meta name="theme-color" content="#c2255c">
  <link rel="alternate" type="application/rss+xml" title="${esc(config.nome)}" href="${raiz}feed.xml">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${raiz}css/main.css">
  ${estilosExtras || ""}

  <script>
  try{var t=localStorage.getItem('kb-theme');if(t)document.documentElement.dataset.theme=t;}catch(e){}
  window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
  ${consentDefault}
  dataLayer.push(${jsonScript({ site_name: config.nome, ...dataLayer })});
  </script>
  ${gtm}
  ${jsonLd ? `<script type="application/ld+json">${jsonScript(jsonLd)}</script>` : ""}
</head>`;
}

function header(caminho, raiz) {
  const ativo = (href) => {
    if (href === caminho) return true;
    if (href === "posts.html" && caminho.startsWith("posts/")) return true;
    if (href === "desafios.html" && caminho.startsWith("desafio-")) return true;
    if (href === "quizzes.html" && caminho.startsWith("quiz-")) return true;
    return false;
  };
  const links = config.menu
    .map((m) => `<li><a href="${raiz}${m.href}"${ativo(m.href) ? ' aria-current="page"' : ""}>${m.titulo}</a></li>`)
    .join("");

  return `
  ${config.gtmId ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${config.gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : ""}
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${raiz}index.html" aria-label="${config.nome}, página inicial">
        <span class="brand-mark" aria-hidden="true">🌸</span>
        <span class="brand-name">${config.nome}</span>
      </a>
      <nav class="site-nav" id="site-nav" aria-label="Principal">
        <ul>${links}</ul>
      </nav>
      <div class="header-actions">
        <button class="icon-btn" id="theme-toggle" type="button" aria-label="Alternar tema claro/escuro">
          <span class="when-light">${icons.moon}</span><span class="when-dark">${icons.sun}</span>
        </button>
        <button class="icon-btn menu-toggle" id="menu-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="site-nav">
          <span class="when-closed">${icons.menu}</span><span class="when-open">${icons.close}</span>
        </button>
      </div>
    </div>
  </header>`;
}

function footer(raiz) {
  const a = config.autora;
  const social = [
    a.youtube && `<a href="${a.youtube}" target="_blank" rel="noopener" aria-label="YouTube" data-outbound="youtube">${icons.youtube}</a>`,
    a.linkedin && `<a href="${a.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn" data-outbound="linkedin">${icons.linkedin}</a>`,
    a.github && `<a href="${a.github}" target="_blank" rel="noopener" aria-label="GitHub" data-outbound="github">${icons.github}</a>`,
    `<a href="${raiz}feed.xml" aria-label="Feed RSS">${icons.rss}</a>`,
  ].filter(Boolean).join("");

  return `
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <a class="brand" href="${raiz}index.html"><span class="brand-mark" aria-hidden="true">🌸</span><span class="brand-name">${config.nome}</span></a>
        <p class="footer-about">${esc(config.descricao)}</p>
        <div class="social">${social}</div>
      </div>
      <div>
        <h2 class="footer-title">Navegação</h2>
        <ul class="footer-links">${config.menu.map((m) => `<li><a href="${raiz}${m.href}">${m.titulo}</a></li>`).join("")}</ul>
      </div>
      <div>
        <h2 class="footer-title">Desafios</h2>
        <ul class="footer-links">${Object.values(config.desafios).map((d) => `<li><a href="${raiz}${d.slug}.html">${d.titulo}</a></li>`).join("")}</ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <p>© ${ano} ${config.nome} · Criado por <a href="${a.site}" target="_blank" rel="noopener">${esc(a.nome)}</a> 🌸</p>
      ${config.consentimento ? '<button type="button" class="link-btn" id="cookie-prefs">Preferências de cookies</button>' : ""}
    </div>
  </footer>
  ${config.consentimento ? `
  <div class="consent" id="consent" role="dialog" aria-live="polite" aria-label="Consentimento de cookies" hidden>
    <p>Usamos cookies de análise (Google Analytics) para entender quais conteúdos ajudam mais. Você escolhe. 🍪
      <a href="${raiz}privacidade.html">Saiba mais</a></p>
    <div class="consent-actions">
      <button type="button" class="btn btn-ghost" data-consent="denied">Recusar</button>
      <button type="button" class="btn btn-primary" data-consent="granted">Aceitar</button>
    </div>
  </div>` : ""}`;
}

/**
 * Monta uma página completa.
 * @param {object} p
 * @param {string} p.caminho caminho de saída relativo a public/ (ex: "posts/x.html")
 */
export function layout(p) {
  const raiz = "../".repeat(p.caminho.split("/").length - 1);
  const scripts = [`${raiz}js/main.js`, ...(p.scripts || []).map((s) => raiz + s)];
  return `${head({ ...p, raiz })}
<body class="${p.bodyClass || ""}">
  ${header(p.caminho, raiz)}
  <main id="conteudo">
${p.conteudo(raiz)}
  </main>
  ${footer(raiz)}
  ${scripts.map((s) => `<script src="${s}" defer></script>`).join("\n  ")}
</body>
</html>
`;
}

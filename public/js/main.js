// 🌸 Kirabyte: scripts globais (menu, tema, consentimento, compartilhamento, analytics)
(function () {
  "use strict";

  // Envia eventos para o GTM. Os nomes seguem os eventos recomendados do GA4 quando existem.
  window.kbTrack = function (event, params) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: event }, params || {}));
  };
  var track = window.kbTrack;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Menu mobile ----------
  var toggle = $("#menu-toggle");
  var nav = $("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var aberto = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(aberto));
      toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) toggle.click();
    });
  }

  // ---------- Tema claro/escuro ----------
  var root = document.documentElement;
  function temaAtual() {
    return root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  var themeBtn = $("#theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var novo = temaAtual() === "dark" ? "light" : "dark";
      root.dataset.theme = novo;
      store.set("kb-theme", novo);
      track("theme_change", { theme: novo });
      atualizarTemaGiscus();
    });
  }

  // ---------- Consentimento (LGPD + Consent Mode v2) ----------
  var banner = $("#consent");
  function abrirConsentimento() { if (banner) banner.hidden = false; }
  if (banner) {
    if (!store.get("kb-consent")) abrirConsentimento();
    $$("[data-consent]", banner).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var escolha = btn.getAttribute("data-consent");
        store.set("kb-consent", escolha);
        if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: escolha });
        track("consent_update", { consent_analytics: escolha });
        banner.hidden = true;
      });
    });
    $$("#cookie-prefs, [data-open-consent]").forEach(function (b) { b.addEventListener("click", abrirConsentimento); });
  }

  // ---------- Compartilhamento ----------
  $$(".share").forEach(function (box) {
    var url = box.getAttribute("data-share-url");
    var titulo = box.getAttribute("data-share-title");
    var feedback = $(".share-feedback", box);
    var postId = (document.querySelector("[data-post-id]") || {}).dataset;
    postId = postId ? postId.postId : location.pathname;
    var nativo = $("[data-share=native]", box);
    if (nativo && navigator.share) nativo.hidden = false;

    box.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-share]");
      if (!btn) return;
      var metodo = btn.getAttribute("data-share");
      if (metodo === "copy") {
        e.preventDefault();
        var feito = function () { feedback.textContent = "Link copiado! ✨"; setTimeout(function () { feedback.textContent = ""; }, 2500); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(feito); else { prompt("Copie o link:", url); }
      } else if (metodo === "native") {
        e.preventDefault();
        navigator.share({ title: titulo, url: url }).catch(function () {});
      }
      track("share", { method: metodo, content_type: "post", item_id: postId });
    });
  });

  // ---------- Botão copiar código ----------
  $$(".prose pre").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code";
    btn.textContent = "Copiar";
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      navigator.clipboard && navigator.clipboard.writeText(code ? code.innerText : pre.innerText).then(function () {
        btn.textContent = "Copiado!";
        setTimeout(function () { btn.textContent = "Copiar"; }, 2000);
      });
      var lang = code && (code.className.match(/language-(\w+)/) || [])[1];
      track("copy_code", { code_language: lang || "plaintext" });
    });
    pre.appendChild(btn);
  });

  // ---------- Progresso de leitura + evento de leitura completa ----------
  var barra = $(".read-progress span");
  var corpo = $(".post-body");
  if (barra && corpo) {
    var marcos = [25, 50, 75, 100];
    var enviados = {};
    var onScroll = function () {
      var r = corpo.getBoundingClientRect();
      var total = r.height - innerHeight * 0.6;
      var pct = Math.max(0, Math.min(100, (-r.top / Math.max(total, 1)) * 100));
      barra.style.width = pct + "%";
      marcos.forEach(function (m) {
        if (pct >= m && !enviados[m]) {
          enviados[m] = true;
          track("post_read_progress", { percent: m });
        }
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ---------- Sumário: destaca a seção atual ----------
  var tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        tocLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "0px 0px -70% 0px" });
    tocLinks.forEach(function (a) {
      var alvo = document.getElementById(a.getAttribute("href").slice(1));
      if (alvo) obs.observe(alvo);
    });
  }

  // ---------- Links externos (YouTube, redes) ----------
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-outbound]");
    if (a) track("click_social", { network: a.getAttribute("data-outbound"), link_url: a.href });
  });

  // ---------- Comentários (Giscus), carregados só quando aparecem na tela ----------
  var giscus = $("[data-giscus]");
  function temaGiscus() { return temaAtual() === "dark" ? "dark_dimmed" : "light"; }
  function atualizarTemaGiscus() {
    var frame = document.querySelector("iframe.giscus-frame");
    if (frame) frame.contentWindow.postMessage({ giscus: { setConfig: { theme: temaGiscus() } } }, "https://giscus.app");
  }
  if (giscus) {
    var carregar = function () {
      var s = document.createElement("script");
      s.src = "https://giscus.app/client.js";
      s.async = true;
      s.crossOrigin = "anonymous";
      var attrs = {
        "data-repo": giscus.dataset.repo,
        "data-repo-id": giscus.dataset.repoId,
        "data-category": giscus.dataset.category,
        "data-category-id": giscus.dataset.categoryId,
        "data-mapping": "pathname",
        "data-strict": "1",
        "data-reactions-enabled": "1",
        "data-emit-metadata": "1",
        "data-input-position": "top",
        "data-theme": temaGiscus(),
        "data-lang": "pt",
        "data-loading": "lazy",
      };
      Object.keys(attrs).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      giscus.appendChild(s);
      track("comments_view", {});
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { io.disconnect(); carregar(); }
      }, { rootMargin: "400px" });
      io.observe(giscus);
    } else carregar();

    // O Giscus avisa quando a discussão carrega; usamos para medir engajamento.
    addEventListener("message", function (e) {
      if (e.origin !== "https://giscus.app" || !e.data || !e.data.giscus) return;
      var d = e.data.giscus.discussion;
      if (d) track("comments_loaded", { comment_count: d.totalCommentCount || 0, reaction_count: d.reactionCount || 0 });
    });
  }
})();

// Busca, filtro por categoria e paginação da página de posts.
// Os cards já vêm prontos no HTML (bom para SEO); aqui só mostramos/escondemos.
(function () {
  "use strict";
  var POR_PAGINA = 12;
  var grid = document.getElementById("posts-grid");
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
  var input = document.getElementById("busca-posts");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var btnMais = document.getElementById("btn-carregar-mais");
  var vazio = document.getElementById("posts-vazio");
  var info = document.getElementById("results-info");
  var track = window.kbTrack || function () {};

  var params = new URLSearchParams(location.search);
  var categoria = params.get("categoria") || "";
  var termo = params.get("q") || "";
  var limite = POR_PAGINA;
  input.value = termo;

  var normalizar = function (s) {
    return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  };

  function aplicar() {
    var t = normalizar(termo.trim());
    var visiveis = cards.filter(function (c) {
      var okCat = !categoria || c.dataset.categorias.split("|").indexOf(categoria) !== -1;
      var okBusca = !t || normalizar(c.dataset.busca).indexOf(t) !== -1;
      return okCat && okBusca;
    });
    cards.forEach(function (c) { c.hidden = true; });
    visiveis.slice(0, limite).forEach(function (c) { c.hidden = false; });

    btnMais.hidden = visiveis.length <= limite;
    vazio.hidden = visiveis.length > 0;
    info.textContent = categoria || t
      ? visiveis.length + (visiveis.length === 1 ? " post encontrado" : " posts encontrados")
      : "";
    chips.forEach(function (ch) { ch.setAttribute("aria-pressed", String(ch.dataset.categoria === categoria)); });

    var url = new URL(location.href);
    categoria ? url.searchParams.set("categoria", categoria) : url.searchParams.delete("categoria");
    termo ? url.searchParams.set("q", termo) : url.searchParams.delete("q");
    history.replaceState(null, "", url);
    return visiveis.length;
  }

  chips.forEach(function (ch) {
    ch.addEventListener("click", function () {
      categoria = ch.dataset.categoria;
      limite = POR_PAGINA;
      aplicar();
      track("select_content", { content_type: "category", item_id: categoria || "Todos" });
    });
  });

  var timer;
  input.addEventListener("input", function () {
    termo = input.value;
    limite = POR_PAGINA;
    var total = aplicar();
    clearTimeout(timer);
    if (termo.trim().length >= 3) {
      timer = setTimeout(function () { track("search", { search_term: termo.trim(), results_count: total }); }, 1000);
    }
  });

  btnMais.addEventListener("click", function () {
    limite += POR_PAGINA;
    aplicar();
    track("load_more", { items_visible: limite });
  });

  aplicar();
})();

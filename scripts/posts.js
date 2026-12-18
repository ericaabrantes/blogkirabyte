// Lê os posts em Markdown e devolve os metadados + HTML já renderizado.
//
// Formato de cada arquivo em posts-md/:
//   # Título do post
//   Subtítulo / descrição (uma ou mais linhas)
//
//   Categoria: Desafios, SQL        (separadas por vírgula)
//   Data: 2026-03-12                (AAAA-MM-DD)
//   Desafio: SQL                    (opcional, precisa existir em site.config.js)
//   Dia: 1                          (opcional)
//   Imagem: assets/images/...       (opcional)
//   Destaque: true                  (opcional, aparece na home)
//   Rascunho: true                  (opcional, não publica)
//
//   Conteúdo em Markdown...
import fs from "fs";
import path from "path";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js";
import config from "../site.config.js";

const CAMPOS = ["Categoria", "Data", "Desafio", "Dia", "Imagem", "Destaque", "Rascunho"];
const reCampo = new RegExp(`^(${CAMPOS.join("|")}):\\s*(.*)$`);

export const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function criarMarked(toc) {
  const marked = new Marked(
    markedHighlight({
      emptyLangClass: "hljs",
      langPrefix: "hljs language-",
      highlight(code, lang) {
        const language = hljs.getLanguage(lang) ? lang : "plaintext";
        return hljs.highlight(code, { language }).value;
      },
    })
  );
  const usados = new Set();
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        let id = slugify(html) || "secao";
        while (usados.has(id)) id += "-2";
        usados.add(id);
        if (depth === 2) toc.push({ id, html });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const texto = this.parser.parseInline(tokens);
        const externo = /^https?:\/\//.test(href) && !href.startsWith(config.url);
        return `<a href="${href}"${title ? ` title="${title}"` : ""}${externo ? ' target="_blank" rel="noopener"' : ""}>${texto}</a>`;
      },
    },
  });
  return marked;
}

function parseData(raw, arquivo) {
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) {
    console.warn(`⚠️  Data inválida em ${arquivo}: "${raw}"`);
    return null;
  }
  // Meio-dia UTC evita que o fuso horário "volte" a data um dia.
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).toISOString();
}

export function lerPosts(dir) {
  const arquivos = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  const posts = [];

  for (const arquivo of arquivos) {
    const bruto = fs.readFileSync(path.join(dir, arquivo), "utf-8").replace(/\r\n/g, "\n");
    const linhas = bruto.split("\n");

    const meta = {};
    let titulo = null;
    const descricaoLinhas = [];
    const corpo = [];
    let fase = "titulo"; // titulo -> descricao -> corpo
    let corpoIniciado = false; // depois que o texto começa, "Data:" etc. viram conteúdo normal

    for (const linha of linhas) {
      const t = linha.trim();
      const campo = t.match(reCampo);
      if (campo && !corpoIniciado) {
        meta[campo[1]] = campo[2].trim();
        if (fase !== "titulo") fase = "corpo";
        continue;
      }
      if (fase === "titulo") {
        if (!t) continue;
        titulo = t.replace(/^#+\s*/, "");
        fase = "descricao";
      } else if (fase === "descricao") {
        if (t) descricaoLinhas.push(t);
        else if (descricaoLinhas.length) fase = "corpo";
      } else {
        if (t) corpoIniciado = true;
        corpo.push(linha);
      }
    }

    if (/^true$/i.test(meta.Rascunho || "")) continue;

    const slug = arquivo.replace(/\.md$/, "");
    const categorias = (meta.Categoria || "Geral").split(",").map((c) => c.trim()).filter(Boolean);
    const desafio = meta.Desafio || null;
    if (desafio && !config.desafios[desafio]) console.warn(`⚠️  Desafio "${desafio}" em ${arquivo} não existe em site.config.js`);
    const dia = meta.Dia ? parseInt(meta.Dia, 10) : null;

    const toc = [];
    const md = corpo.join("\n");
    let html = criarMarked(toc).parse(md);
    html = html.replace(/<iframe /g, '<iframe loading="lazy" ');
    // Envolve tabelas para rolagem horizontal no celular
    html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>");

    const palavras = md.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;

    posts.push({
      arquivo,
      slug,
      titulo: titulo || "Post sem título",
      descricao: descricaoLinhas.join(" ") || config.descricao,
      categorias,
      data: parseData(meta.Data || "", arquivo) || new Date().toISOString(),
      desafio,
      dia,
      thumbnail: (meta.Imagem || "assets/og-default.png").replace(/^\.?\//, ""),
      destaque: /^true$/i.test(meta.Destaque || ""),
      link: `posts/${slug}.html`,
      html,
      toc,
      minutos: Math.max(1, Math.round(palavras / 200)),
    });
  }

  // Mais recentes primeiro; no mesmo dia, o "dia" maior do desafio vem antes.
  posts.sort((a, b) => b.data.localeCompare(a.data) || (b.dia || 0) - (a.dia || 0) || a.slug.localeCompare(b.slug));
  return posts;
}

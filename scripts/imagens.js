// Otimização de imagens: reduz para no máx. 1600px, recomprime e gera uma versão .webp.
// Resultado fica em cache (.cache/imagens) para builds seguintes serem rápidos.
import fs from "fs";
import path from "path";

let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("⚠️  sharp indisponível: imagens serão copiadas sem otimização.");
}

const LARGURA_MAX = 1600;
const CACHE = path.join(process.cwd(), ".cache/imagens");
const EXT = /\.(jpe?g|png)$/i;

function listar(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listar(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

export async function processarImagens(origem, destino, prefixo) {
  const registro = new Map();
  for (const arquivo of listar(origem)) {
    const rel = path.relative(origem, arquivo);
    const web = `${prefixo}/${rel.split(path.sep).join("/")}`;
    const saida = path.join(destino, rel);
    fs.mkdirSync(path.dirname(saida), { recursive: true });

    if (!EXT.test(arquivo) || !sharp) {
      if (!path.basename(arquivo).startsWith(".")) {
        fs.copyFileSync(arquivo, saida);
        registro.set(web, {});
      }
      continue;
    }

    const stat = fs.statSync(arquivo);
    const chave = `${rel.replace(/[\\/]/g, "__")}-${stat.size}-${Math.round(stat.mtimeMs)}`;
    const cacheBase = path.join(CACHE, chave);
    const cacheMeta = `${cacheBase}.json`;
    let meta;

    if (fs.existsSync(cacheMeta)) {
      meta = JSON.parse(fs.readFileSync(cacheMeta, "utf-8"));
    } else {
      fs.mkdirSync(CACHE, { recursive: true });
      const base = sharp(arquivo).rotate().resize({ width: LARGURA_MAX, withoutEnlargement: true });
      const isPng = /\.png$/i.test(arquivo);
      const original = await (isPng ? base.clone().png({ compressionLevel: 9, palette: true }) : base.clone().jpeg({ quality: 80, mozjpeg: true })).toBuffer({ resolveWithObject: true });
      // Se a recompressão ficou maior que o original, mantém o original.
      fs.writeFileSync(`${cacheBase}.orig`, original.data.length < stat.size ? original.data : fs.readFileSync(arquivo));
      await base.clone().webp({ quality: 78 }).toFile(`${cacheBase}.webp`);
      meta = { width: original.info.width, height: original.info.height };
      fs.writeFileSync(cacheMeta, JSON.stringify(meta));
    }

    fs.copyFileSync(`${cacheBase}.orig`, saida);
    const webpSaida = saida.replace(EXT, ".webp");
    fs.copyFileSync(`${cacheBase}.webp`, webpSaida);
    registro.set(web, { ...meta, webp: web.replace(EXT, ".webp") });
  }
  return registro;
}

const flor = (tam) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${tam}" height="${tam}">
  <rect width="64" height="64" rx="16" fill="#c2255c"/>
  <g transform="translate(32 32)" fill="#fff">
    ${[0, 72, 144, 216, 288].map((r) => `<ellipse rx="8" ry="13" cy="-11" transform="rotate(${r})" opacity="0.95"/>`).join("")}
    <circle r="6" fill="#ffd8e4"/>
  </g>
</svg>`;

export async function gerarIcones(out) {
  fs.mkdirSync(path.join(out, "assets"), { recursive: true });
  fs.writeFileSync(path.join(out, "favicon.svg"), flor(64).trim());
  if (!sharp) return;

  await sharp(Buffer.from(flor(180))).png().toFile(path.join(out, "assets/apple-touch-icon.png"));

  // Imagem padrão de compartilhamento (1200x630) para páginas sem imagem própria.
  const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff0f6"/><stop offset="1" stop-color="#ffd6e7"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1080" cy="90" r="220" fill="#f783ac" opacity="0.25"/>
  <circle cx="1150" cy="560" r="160" fill="#c2255c" opacity="0.12"/>
  <g transform="translate(96 150) scale(1.6)">${flor(64).replace(/<\/?svg[^>]*>/g, "")}</g>
  <text x="96" y="370" font-family="Helvetica, Arial, sans-serif" font-size="92" font-weight="800" fill="#2b1a22">Kirabyte</text>
  <text x="96" y="440" font-family="Helvetica, Arial, sans-serif" font-size="40" fill="#5c3b4a">Engenharia de Dados descomplicada</text>
  <text x="96" y="540" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="#c2255c">kirabyte.com.br</text>
</svg>`;
  await sharp(Buffer.from(og)).png().toFile(path.join(out, "assets/og-default.png"));
}

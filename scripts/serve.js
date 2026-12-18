// Servidor local simples para ver o blog: npm run dev  ->  http://localhost:5502
import http from "http";
import fs from "fs";
import path from "path";

const ROOT = path.join(process.cwd(), "public");
const PORT = process.env.PORT || 5502;
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".txt": "text/plain",
};

http
  .createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const arquivo = path.join(ROOT, path.normalize(p));
    if (!arquivo.startsWith(ROOT) || !fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) {
      res.writeHead(404, { "Content-Type": TIPOS[".html"] });
      return fs.createReadStream(path.join(ROOT, "404.html")).pipe(res);
    }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arquivo).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(arquivo).pipe(res);
  })
  .listen(PORT, () => console.log(`🌸 Kirabyte rodando em http://localhost:${PORT}`));

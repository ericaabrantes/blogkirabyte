// Últimos vídeos do canal via feed RSS público do YouTube (não precisa de chave de API).
// Se a rede falhar no build, usa a última lista salva em src/data/youtube.json.
import fs from "fs";
import path from "path";

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export async function buscarVideos(channelId, arquivoCache, limite = 6) {
  if (!channelId) return [];
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, limite).map(([, e]) => {
      const id = e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)[1];
      return {
        id,
        titulo: decode(e.match(/<title>(.*?)<\/title>/)[1]),
        data: e.match(/<published>(.*?)<\/published>/)[1],
        thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
      };
    });
    fs.mkdirSync(path.dirname(arquivoCache), { recursive: true });
    fs.writeFileSync(arquivoCache, JSON.stringify(videos, null, 2) + "\n");
    return videos;
  } catch (err) {
    console.warn(`⚠️  YouTube indisponível (${err.message}); usando cache.`);
    return fs.existsSync(arquivoCache) ? JSON.parse(fs.readFileSync(arquivoCache, "utf-8")) : [];
  }
}

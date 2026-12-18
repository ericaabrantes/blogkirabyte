// ⚙️ Configuração central do Kirabyte.
// Preencha os IDs abaixo e rode `npm run build`. Campos vazios simplesmente desligam o recurso.

export default {
  nome: "Kirabyte",
  descricao: "Engenharia de Dados descomplicada: desafios de 30 dias, tutoriais, simulados e carreira em tech.",
  url: "https://www.kirabyte.com.br", // sem barra no final
  idioma: "pt-BR",
  autora: {
    nome: "Érica Abrantes Ignatios",
    site: "https://www.ericaignatios.com.br",
    youtube: "https://www.youtube.com/@ericaignatios",
    linkedin: "", // ex: "https://www.linkedin.com/in/seu-perfil"
    github: "https://github.com/ericaabrantes",
  },

  // 📊 Google Tag Manager — o GA4 é configurado DENTRO do GTM (veja docs/gtm-ga4.md).
  gtmId: "", // ex: "GTM-XXXXXXX"

  // 🔎 Google Search Console — código da meta tag de verificação (só o "content").
  googleSiteVerification: "",

  // 🍪 Banner de consentimento (LGPD + Google Consent Mode v2).
  consentimento: true,

  // 💬 Comentários gratuitos via Giscus (GitHub Discussions). Gere os valores em https://giscus.app
  giscus: {
    repo: "ericaabrantes/blogkirabyte",
    repoId: "",      // ex: "R_kgDOxxxxxx"
    categoria: "Comentários",
    categoriaId: "", // ex: "DIC_kwDOxxxxxx"
  },

  // 📺 Canal usado para listar os últimos vídeos na home (via feed RSS público, sem chave de API).
  youtubeChannelId: "UCfbF-WRAt6paMIo-ZUDZtOA",

  // 🔥 Desafios de 30 dias. O campo `Desafio:` do post precisa bater com a chave.
  desafios: {
    Databricks: {
      slug: "desafio-databricks",
      titulo: "30 Dias de Databricks",
      emoji: "🧱",
      descricao: "Explorando a arquitetura Lakehouse, Spark, Delta Lake e Engenharia de Dados.",
      banner: "assets/images/databricks-banner.png",
      totalDias: 30,
    },
    Airflow: {
      slug: "desafio-airflow",
      titulo: "30 Dias de Airflow",
      emoji: "🌬️",
      descricao: "Série de 30 dias explorando operadores, DAGs e boas práticas no Apache Airflow.",
      banner: "assets/images/airflow-banner.jpg",
      totalDias: 30,
    },
    SQL: {
      slug: "desafio-sql",
      titulo: "30 Dias de SQL",
      emoji: "🗄️",
      descricao: "Revisando e dominando consultas e bancos de dados com SQL, do SELECT às window functions.",
      banner: "assets/images/sql-banner.jpg",
      totalDias: 30,
    },
  },

  menu: [
    { titulo: "Início", href: "index.html" },
    { titulo: "Posts", href: "posts.html" },
    { titulo: "Desafios", href: "desafios.html" },
    { titulo: "Quizzes", href: "quizzes.html" },
    { titulo: "Sobre", href: "sobre-blog.html" },
  ],
};

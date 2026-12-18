import { layout, esc } from "../templates/layout.js";
import { icons } from "../templates/icons.js";

export const QUIZZES = [
  {
    id: "databricks",
    caminho: "quiz-databricks.html",
    titulo: "Databricks Data Engineer Associate",
    curto: "Databricks Associate",
    emoji: "🧱",
    descricao: "Questões sobre Lakehouse, Delta Lake, Spark e Arquitetura Medallion, baseadas na prova oficial.",
    questoes: 53,
  },
  {
    id: "airflow",
    caminho: "quiz-airflow.html",
    titulo: "Apache Airflow Fundamentals",
    curto: "Apache Airflow",
    emoji: "🌬️",
    descricao: "DAGs, Operators, Sensors, XComs e orquestração de pipelines.",
    questoes: 50,
  },
];

export function hubQuizzes() {
  const html = layout({
    caminho: "quizzes.html",
    titulo: "Simulados e quizzes",
    descricao: "Simulados gratuitos com questões comentadas de Databricks e Apache Airflow para certificação.",
    dataLayer: { page_type: "listing", content_group: "quizzes" },
    conteudo: (raiz) => `
    <section class="page-hero">
      <div class="container">
        <h1>🧠 Teste seus conhecimentos</h1>
        <p class="muted">Simulados gratuitos com questões comentadas para fixar o aprendizado. Escolha um tema e boa sorte! 🍀</p>
      </div>
    </section>
    <section class="section container">
      <div class="grid grid-3">
        ${QUIZZES.map((q) => `
        <a class="card quiz-card" href="${raiz}${q.caminho}">
          <div class="quiz-card-icon" aria-hidden="true">${q.emoji}</div>
          <div class="card-body">
            <h2 class="card-title">${esc(q.curto)}</h2>
            <p class="card-excerpt">${esc(q.descricao)}</p>
            <div class="card-meta"><span class="pill pill-strong">${q.questoes} questões</span><span class="link-arrow">Começar ${icons.arrowRight}</span></div>
          </div>
        </a>`).join("")}
        <div class="card quiz-card is-disabled" aria-disabled="true">
          <div class="quiz-card-icon" aria-hidden="true">🗄️</div>
          <div class="card-body">
            <h2 class="card-title">SQL</h2>
            <p class="card-excerpt">Consultas complexas, window functions e otimização de queries.</p>
            <div class="card-meta"><span class="pill">Em construção</span></div>
          </div>
        </div>
      </div>
    </section>`,
  });
  return { caminho: "quizzes.html", html };
}

export function paginaQuiz(q) {
  const html = layout({
    caminho: q.caminho,
    titulo: `Quiz: ${q.titulo}`,
    descricao: q.descricao,
    dataLayer: { page_type: "quiz", content_group: "quizzes", quiz_name: q.id },
    scripts: [`js/quiz-data/${q.id}.js`, "js/quiz.js"],
    conteudo: (raiz) => `
    <section class="page-hero">
      <div class="container container-narrow">
        <nav class="breadcrumb" aria-label="Você está em"><a href="${raiz}index.html">Início</a> <span>/</span> <a href="${raiz}quizzes.html">Quizzes</a></nav>
        <h1>${q.emoji} ${esc(q.titulo)}</h1>
        <p class="muted">${esc(q.descricao)}</p>
      </div>
    </section>
    <section class="section container container-narrow">
      <div class="quiz" id="quiz" data-quiz="${q.id}">
        <div id="quiz-screen">
          <div class="quiz-top">
            <span class="muted">Questão <strong id="current-q">1</strong> de <span id="total-q">${q.questoes}</span></span>
            <span class="muted">Acertos: <strong id="score-live">0</strong></span>
          </div>
          <div class="bar quiz-bar"><span id="quiz-bar"></span></div>
          <h2 class="quiz-question" id="question">Carregando…</h2>
          <div class="quiz-options" id="options-container"></div>
          <div class="quiz-explanation" id="explanation" hidden></div>
          <div class="quiz-actions">
            <button type="button" class="btn btn-primary" id="next-btn" hidden>Próxima ${icons.arrowRight}</button>
          </div>
        </div>
        <div id="result-screen" class="quiz-result" hidden>
          <p class="eyebrow">Quiz finalizado ${q.emoji}</p>
          <p class="quiz-score"><span id="final-score">0</span>/<span id="final-total">0</span></p>
          <p id="result-msg" class="muted"></p>
          <div class="hero-ctas">
            <button type="button" class="btn btn-primary" id="restart-btn">Refazer quiz</button>
            <a class="btn btn-ghost" href="${raiz}quizzes.html">Outros quizzes</a>
          </div>
        </div>
        <noscript><p>Ative o JavaScript para fazer o quiz.</p></noscript>
      </div>
    </section>`,
  });
  return { caminho: q.caminho, html };
}

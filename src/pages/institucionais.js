import { layout } from "../templates/layout.js";
import { icons } from "../templates/icons.js";

const pagina = (caminho, titulo, descricao, corpo, extra = {}) => ({
  caminho,
  noindex: extra.noindex,
  html: layout({
    caminho,
    titulo,
    descricao,
    noindex: extra.noindex,
    dataLayer: { page_type: extra.tipo || "page", content_group: "institucional" },
    conteudo: (raiz) => `
    <section class="page-hero">
      <div class="container container-narrow"><h1>${titulo}</h1></div>
    </section>
    <section class="section container container-narrow prose">
${corpo(raiz)}
    </section>`,
  }),
});

export const sobre = ({ config }) =>
  pagina("sobre-blog.html", "Sobre o Kirabyte", "A história do Kirabyte: de um projeto de front-end a um blog para descomplicar Engenharia de Dados.", (raiz) => `
      <p>O <strong>Kirabyte</strong> nasceu no início da minha jornada como desenvolvedora front-end. Eu queria um espaço para praticar, criar layouts simples e compartilhar minhas primeiras experiências.</p>
      <p>Com o tempo, descobri minha paixão por <strong>dados</strong>. O blog então mudou de propósito: passou a ser meu espaço para <strong>registrar aprendizados em Engenharia de Dados</strong>, escrever tutoriais, falar sobre carreira e, principalmente, inspirar quem também quer trilhar esse caminho.</p>
      <p>Hoje, o Kirabyte é um projeto vivo: um lugar para <strong>descomplicar tecnologia</strong>, mostrar que dados são para todos e que aprender pode (e deve) ser leve e divertido.</p>
      <h2>O que você encontra aqui</h2>
      <ul>
        <li><a href="${raiz}desafios.html">Desafios de 30 dias</a>: Databricks, Airflow e SQL, um conceito por dia.</li>
        <li><a href="${raiz}quizzes.html">Simulados</a> com questões comentadas para certificações.</li>
        <li>Posts sobre carreira, certificações e a transição para dados.</li>
      </ul>
      <h2>Quem escreve</h2>
      <p>Sou ${config.autora.nome}, Engenheira de Dados. Você também me encontra no <a href="${config.autora.youtube}" target="_blank" rel="noopener">YouTube</a> e em <a href="${config.autora.site}" target="_blank" rel="noopener">ericaignatios.com.br</a>.</p>
      <p><a class="btn btn-primary" href="${raiz}posts.html">Ler os posts ${icons.arrowRight}</a></p>`);

export const guia = () =>
  pagina("guia.html", "Guia para iniciantes em dados", "Os passos essenciais para construir uma base sólida em dados: fundamentos, engenharia de dados e boas práticas.", (raiz) => `
      <p>Esse guia nasceu para ajudar quem está começando na área de <strong>Dados</strong>. Aqui compartilho minha visão de quais são os passos essenciais para construir uma base sólida e se preparar para os desafios do mercado.</p>
      <h2>1. Fundamentos</h2>
      <ul>
        <li>Aprender SQL e manipulação de dados em bancos relacionais.</li>
        <li>Noções de lógica de programação (Python recomendado).</li>
        <li>Conceitos básicos de estatística.</li>
      </ul>
      <h2>2. Engenharia de Dados</h2>
      <ul>
        <li>Entender o que são pipelines de dados (ETL/ELT).</li>
        <li>Explorar ferramentas como Databricks, Airflow e Spark.</li>
        <li>Conhecer arquiteturas de data lakes e data warehouses.</li>
      </ul>
      <h2>3. Boas práticas</h2>
      <ul>
        <li>Versionamento com Git.</li>
        <li>Testes e validação de dados (ex: Pytest, Great Expectations).</li>
        <li>Documentação e compartilhamento de conhecimento.</li>
      </ul>
      <h2>4. Próximos passos</h2>
      <p>Comece por um dos <a href="${raiz}desafios.html">desafios de 30 dias</a> e teste o que aprendeu nos <a href="${raiz}quizzes.html">simulados</a> 🚀</p>`);

export const privacidade = ({ config }) =>
  pagina("privacidade.html", "Privacidade e cookies", "Como o Kirabyte usa cookies e dados de navegação, em conformidade com a LGPD.", () => `
      <p>Esta página explica, de forma simples, quais dados o ${config.nome} coleta e por quê, conforme a Lei Geral de Proteção de Dados (LGPD).</p>
      <h2>Cookies de análise</h2>
      <p>Usamos o <strong>Google Analytics 4</strong> (por meio do Google Tag Manager) para entender quais conteúdos são mais lidos e melhorar o blog. Esses cookies <strong>só são ativados se você aceitar</strong> no aviso de cookies. Sem o seu aceite, nenhum cookie de análise é gravado.</p>
      <p>Os dados são agregados e não identificam você pessoalmente. Não usamos cookies de publicidade.</p>
      <h2>Comentários</h2>
      <p>Os comentários usam o <strong>Giscus</strong>, que guarda as conversas no GitHub Discussions. Para comentar, você entra com sua conta do GitHub, e o comentário fica sujeito à <a href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">política de privacidade do GitHub</a>.</p>
      <h2>Preferências</h2>
      <p>Você pode mudar sua escolha a qualquer momento:</p>
      <p><button type="button" class="btn btn-ghost" data-open-consent>Alterar preferências de cookies</button></p>
      <h2>Contato</h2>
      <p>Dúvidas sobre privacidade? Fale comigo pelo site <a href="${config.autora.site}" target="_blank" rel="noopener">${config.autora.site.replace("https://", "")}</a>.</p>`);

export const naoEncontrada = () =>
  pagina("404.html", "Página não encontrada", "Essa página não existe ou mudou de endereço.", (raiz) => `
      <p>Ops! Essa página não existe ou mudou de endereço. 🌸</p>
      <p><a class="btn btn-primary" href="${raiz}index.html">Voltar para o início</a> <a class="btn btn-ghost" href="${raiz}posts.html">Ver todos os posts</a></p>`,
  { noindex: true, tipo: "404" });

# 🌸 Kirabyte

Blog de Engenharia de Dados da Érica Abrantes Ignatios: **[www.kirabyte.com.br](https://www.kirabyte.com.br)**

Site estático gerado por um script Node próprio (sem framework): posts em Markdown → HTML otimizado, com SEO, modo escuro, GTM/GA4, consentimento LGPD, comentários e compartilhamento.

## Comandos

```bash
npm install      # uma vez
npm run dev      # gera o site e abre em http://localhost:5502
npm run build    # só gera a pasta public/
```

## Estrutura

```
posts-md/            ✍️  Os posts (é aqui que você escreve)
site.config.js       ⚙️  Nome, links, desafios, IDs do GTM e do Giscus
src/
  assets/images/     🖼️  Imagens originais (o build otimiza e cria .webp)
  assets/css/        🎨  main.css: cores e estilos (variáveis no topo)
  assets/js/         ⚡  main.js (site), posts.js (busca), quiz.js + quiz-data/
  pages/             📄  Templates de cada página (home, post, desafios, quizzes…)
  templates/         🧩  Layout (head, menu, rodapé), componentes e ícones
  rascunhos/         🗃️  Páginas antigas fora do ar (cursos, comunidade, newsletter)
scripts/             🔧  Build: posts, imagens, feed/sitemap, YouTube, servidor local
public/              📦  Saída gerada. NÃO edite à mão: é apagada a cada build
docs/                📚  Guias de GTM/GA4 e de comentários
```

## Escrevendo um post

Crie `posts-md/nome-do-post.md` (o nome do arquivo vira a URL `/posts/nome-do-post.html`):

```markdown
# 📅 Dia 05 de 30 - Desafio de Dados: Versão SQL
✨ Subtítulo que vira a descrição do post

Categoria: Desafios, Engenharia de Dados, SQL
Data: 2026-03-16
Desafio: SQL
Dia: 5
Imagem: assets/images/desafios/sql/dia05sql.jpeg
Destaque: false

Texto do post em **Markdown**…

## Seções com `##` viram o sumário lateral (quando há 3 ou mais)
```

- `Desafio` precisa ser uma das chaves em `site.config.js` → `desafios` (`Databricks`, `Airflow`, `SQL`).
- `Rascunho: true` não publica o post.
- Blocos de código com linguagem (` ```sql `) ganham realce de sintaxe e botão de copiar.
- Coloque a imagem em `src/assets/images/...` e use o caminho `assets/images/...`.

O build gera sozinho: página do post, cards na home/listagem/desafio, navegação "Dia anterior / próximo", posts relacionados, `sitemap.xml`, `feed.xml` (RSS), `posts.json` e as meta tags de compartilhamento.

## Novo desafio

Adicione em `site.config.js` → `desafios`, com banner em `src/assets/images/`. A página `desafio-<slug>.html`, o card na home e o calendário de 30 dias são criados automaticamente.

## Publicação

A Vercel roda `npm run build` e publica a pasta `public/` a cada push na `main` (configurado em `vercel.json`).

## Analytics e comentários

- **GTM + GA4 + consentimento LGPD:** [docs/gtm-ga4.md](docs/gtm-ga4.md)
- **Comentários gratuitos (Giscus):** [docs/comentarios.md](docs/comentarios.md)

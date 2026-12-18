# 📊 Configurando Google Tag Manager + GA4 no Kirabyte

O blog já envia tudo o que importa para o `dataLayer`. Você só precisa criar as contas, colar dois IDs e importar o container pronto.

> **Por que só o GTM no site?** O GA4 é configurado *dentro* do GTM. Assim você nunca mais precisa mexer no código para adicionar ou alterar uma tag, e evita contar visitas em dobro.

---

## 1. Criar a propriedade GA4

1. Acesse [analytics.google.com](https://analytics.google.com) → **Administrador** → **Criar** → **Propriedade**.
2. Nome: `Kirabyte`, fuso **Brasil (São Paulo)**, moeda **BRL**.
3. Crie um **fluxo de dados da Web** com a URL `https://www.kirabyte.com.br`.
4. Copie o **ID da métrica** (`G-XXXXXXXXXX`).
5. No fluxo, deixe a **Medição otimizada** ligada (ela já mede rolagem, cliques externos e vídeos do YouTube embutidos).

## 2. Criar o container do GTM

1. Acesse [tagmanager.google.com](https://tagmanager.google.com) → **Criar conta**.
2. Conta: `Kirabyte`, Container: `www.kirabyte.com.br`, plataforma **Web**.
3. Copie o **ID do container** (`GTM-XXXXXXX`). **Ignore** o código que ele mostra para colar: o blog já faz isso.

## 3. Colar o ID no blog

Em [`site.config.js`](../site.config.js):

```js
gtmId: "GTM-XXXXXXX",
```

Rode `npm run build` e publique (commit + push → a Vercel publica sozinha).

## 4. Importar o container pronto

1. No GTM: **Administrador** → **Importar container**.
2. Arquivo: [`docs/gtm-container-kirabyte.json`](gtm-container-kirabyte.json).
3. Espaço de trabalho: **Existente → Default Workspace**.
4. Opção: **Mesclar → Substituir tags conflitantes**.
5. Depois de importar, abra a variável **`Const - GA4 Measurement ID`** e troque `G-XXXXXXXXXX` pelo seu ID.

O que vem no container:

| Tipo | Nome | O que faz |
|---|---|---|
| Tag | `GA4 - Google Tag (config)` | Carrega o GA4 em todas as páginas e envia o contexto da página (tipo, desafio, dia, categorias…) |
| Tag | `GA4 - Eventos do blog` | Encaminha para o GA4 cada evento que o blog envia (lista abaixo) |
| Acionador | `CE - Eventos Kirabyte` | Dispara nos eventos personalizados do blog |
| Variáveis | `DLV - …` | Leem cada parâmetro do `dataLayer` |

> Se a importação der erro, crie manualmente: (1) uma tag **Google Tag** com o seu ID `G-…`, acionada em **Initialization - All Pages**; (2) uma tag **Evento do GA4** com nome de evento `{{Event}}`, acionada por um **Evento personalizado** com regex `^(share|search|select_content|quiz_start|quiz_answer|quiz_complete|copy_code|post_read_progress|comments_view|comments_loaded|click_social|theme_change|load_more)$`.

## 5. Testar e publicar

1. No GTM, clique em **Visualizar** e abra `https://www.kirabyte.com.br`.
2. Aceite os cookies no banner. Antes disso, o GA4 fica bloqueado (Consent Mode).
3. Navegue, compartilhe um post e responda a um quiz, e veja os eventos aparecendo no Tag Assistant.
4. No GA4: **Administrador → DebugView** mostra os eventos em tempo real.
5. Tudo certo? No GTM, clique em **Enviar → Publicar**.

## 6. Registrar dimensões personalizadas no GA4

Para usar os parâmetros nos relatórios, vá em **Administrador → Definições personalizadas → Criar dimensão** (escopo **Evento**):

| Nome da dimensão | Parâmetro |
|---|---|
| Tipo de página | `page_type` |
| Desafio | `challenge_name` |
| Dia do desafio | `challenge_day` |
| Categorias do post | `post_categories` |
| Post | `post_id` |
| Quiz | `quiz_name` |
| Rede de compartilhamento | `method` |
| Rede social | `network` |

E em **Métricas personalizadas**: `score` (Pontuação do quiz), `percent` (Percentual).

Marque também como **eventos principais (conversões)**: `share`, `quiz_complete` e `comments_loaded`.

---

## 📚 Referência: o que o blog envia

### Contexto de toda página (enviado antes do GTM carregar)

| Chave | Exemplo | Onde |
|---|---|---|
| `page_type` | `home`, `post`, `listing`, `challenge`, `quiz`, `page`, `404` | todas |
| `content_group` | `desafio-databricks`, `artigo`, `quizzes` | todas |
| `post_id`, `post_title`, `post_categories`, `post_date`, `reading_time` | `sql-dia01`, `Desafios\|SQL` | posts |
| `challenge_name`, `challenge_day` | `SQL`, `1` | posts de desafio e páginas de desafio |
| `quiz_name` | `airflow` | quizzes |

O `content_group` também é enviado ao GA4 como **Grupo de conteúdo**, então dá para comparar "Desafio Databricks vs. Airflow vs. SQL" direto nos relatórios.

### Eventos

| Evento | Quando | Parâmetros |
|---|---|---|
| `share` | Clique em LinkedIn/WhatsApp/X/Telegram/copiar link/compartilhar nativo | `method`, `content_type`, `item_id` |
| `search` | Busca na página de posts (≥ 3 letras, após 1s) | `search_term`, `results_count` |
| `select_content` | Clique em uma categoria | `content_type=category`, `item_id` |
| `load_more` | "Carregar mais" posts | `items_visible` |
| `post_read_progress` | Leitura de 25/50/75/100% do texto do post | `percent` |
| `copy_code` | Botão "Copiar" em blocos de código | `code_language` |
| `quiz_start` | Primeira resposta do quiz | `quiz_name` |
| `quiz_answer` | Cada resposta | `quiz_name`, `question_number`, `correct` |
| `quiz_complete` | Fim do quiz | `quiz_name`, `score`, `total`, `percent` |
| `comments_view` | Seção de comentários apareceu na tela | — |
| `comments_loaded` | Giscus carregou a discussão | `comment_count`, `reaction_count` |
| `click_social` | Clique em YouTube/LinkedIn/GitHub | `network`, `link_url` |
| `theme_change` | Troca de tema claro/escuro | `theme` |
| `consent_update` | Aceitou/recusou cookies | `consent_analytics` |

Para disparar um evento novo em qualquer lugar do site:

```js
window.kbTrack("nome_do_evento", { parametro: "valor" });
```

## 🍪 Consentimento (LGPD)

- Por padrão, `analytics_storage` começa **negado** (Google Consent Mode v2). Nada de cookie de análise antes do aceite.
- No aceite, o blog chama `gtag('consent', 'update', { analytics_storage: 'granted' })` e guarda a escolha no navegador.
- Mesmo sem aceite, o GA4 recebe *pings* anônimos sem cookies (modelagem de conversões do Google).
- O visitante pode mudar de ideia pelo link **"Preferências de cookies"** no rodapé ou na página [/privacidade.html](https://www.kirabyte.com.br/privacidade.html).
- Para desligar o banner: `consentimento: false` em `site.config.js`.

## 🔎 Bônus: Google Search Console

1. Acesse [search.google.com/search-console](https://search.google.com/search-console) → **Adicionar propriedade → Prefixo do URL** → `https://www.kirabyte.com.br`.
2. Escolha **Tag HTML**, copie só o valor de `content="..."` e cole em `googleSiteVerification` no `site.config.js`.
3. Depois de verificar, envie o sitemap: `https://www.kirabyte.com.br/sitemap.xml`.
4. Em **GA4 → Administrador → Links do Search Console**, vincule as duas contas.

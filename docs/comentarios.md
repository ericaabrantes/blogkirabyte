# 💬 Ativando os comentários (Giscus, 100% gratuito)

O [Giscus](https://giscus.app) guarda os comentários no **GitHub Discussions** do próprio repositório do blog. É gratuito, sem anúncios, sem rastreamento, e tem reações com emoji. Quem comenta entra com a conta do GitHub, que o público de dados geralmente já tem.

## Passo a passo (uns 5 minutos)

1. **Repositório público**: o `ericaabrantes/blogkirabyte` já é público ✅
2. **Ativar o Discussions**: no GitHub, vá em **Settings → General → Features** e marque **Discussions**.
3. **Criar a categoria**: na aba **Discussions**, clique no lápis ao lado de "Categories" → **New category**:
   - Nome: `Comentários`
   - Formato: **Announcement** (só o Giscus cria tópicos; os leitores respondem)
4. **Instalar o app**: acesse [github.com/apps/giscus](https://github.com/apps/giscus) → **Install** → selecione só o repositório `blogkirabyte`.
5. **Pegar os IDs**: em [giscus.app/pt](https://giscus.app/pt):
   - Repositório: `ericaabrantes/blogkirabyte`
   - Mapeamento: **pathname**
   - Categoria: `Comentários`
   - Desça até "Ativar giscus" e copie os valores de `data-repo-id` e `data-category-id`.
6. **Colar em [`site.config.js`](../site.config.js)**:

   ```js
   giscus: {
     repo: "ericaabrantes/blogkirabyte",
     repoId: "R_kgDO...",
     categoria: "Comentários",
     categoriaId: "DIC_kwDO...",
   },
   ```

7. `npm run build`, commit e push. Os comentários aparecem no fim de cada post.

## Como funciona no site

- O script do Giscus só carrega quando o leitor chega perto do fim do post, então não pesa no carregamento.
- O tema acompanha o modo claro/escuro do blog.
- Você recebe notificação no GitHub a cada comentário e pode moderar (ocultar, apagar, bloquear) direto em **Discussions**.
- Os eventos `comments_view` e `comments_loaded` vão para o GA4 (veja [gtm-ga4.md](gtm-ga4.md)).

## E o compartilhamento?

Já está ativo e também é gratuito: botões de LinkedIn, WhatsApp, X, Telegram, copiar link e o compartilhamento nativo do celular (Web Share API). Não depende de nenhum serviço de terceiros nem de script externo. Cada clique vira o evento `share` no GA4.

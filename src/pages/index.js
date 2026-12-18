// Lista de todas as páginas geradas pelo build.
import { home, listaPosts, hubDesafios, paginaDesafio } from "./listas.js";
import { paginaPost } from "./post.js";
import { hubQuizzes, paginaQuiz, QUIZZES } from "./quizzes.js";
import { sobre, guia, privacidade, naoEncontrada } from "./institucionais.js";

export function paginas(ctx) {
  return [
    home(ctx),
    listaPosts(ctx),
    hubDesafios(ctx),
    ...Object.keys(ctx.config.desafios).map((nome) => paginaDesafio(nome, ctx)),
    ...ctx.posts.map((p) => paginaPost(p, ctx)),
    hubQuizzes(ctx),
    ...QUIZZES.map(paginaQuiz),
    sobre(ctx),
    guia(ctx),
    privacidade(ctx),
    naoEncontrada(ctx),
  ];
}

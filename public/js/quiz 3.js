// Motor de quiz compartilhado. As perguntas vêm de js/quiz-data/<tema>.js (window.KB_QUIZ_QUESTIONS).
(function () {
  "use strict";
  var raiz = document.getElementById("quiz");
  var perguntas = window.KB_QUIZ_QUESTIONS || [];
  if (!raiz || !perguntas.length) return;

  var nome = raiz.dataset.quiz;
  var track = window.kbTrack || function () {};
  var el = function (id) { return document.getElementById(id); };
  var atual = 0;
  var acertos = 0;
  var iniciado = false;

  // Escapa HTML e transforma `trechos` em <code>.
  function formatar(txt) {
    var div = document.createElement("div");
    div.textContent = txt;
    return div.innerHTML.replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function carregar() {
    var q = perguntas[atual];
    el("next-btn").hidden = true;
    el("explanation").hidden = true;
    el("question").innerHTML = formatar(q.question);
    el("current-q").textContent = atual + 1;
    el("total-q").textContent = perguntas.length;
    el("score-live").textContent = acertos;
    el("quiz-bar").style.width = (atual / perguntas.length) * 100 + "%";

    var opcoes = el("options-container");
    opcoes.innerHTML = "";
    q.options.forEach(function (opt, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.innerHTML = '<span class="quiz-letter">' + "ABCDE"[i] + "</span><span>" + formatar(opt) + "</span>";
      btn.addEventListener("click", function () { responder(i, btn); });
      opcoes.appendChild(btn);
    });
  }

  function responder(i, btn) {
    var q = perguntas[atual];
    var botoes = el("options-container").querySelectorAll(".quiz-option");
    botoes.forEach(function (b) { b.disabled = true; });
    var certo = i === q.correctIndex;
    if (!iniciado) { iniciado = true; track("quiz_start", { quiz_name: nome }); }
    if (certo) acertos++;
    btn.classList.add(certo ? "correct" : "wrong");
    botoes[q.correctIndex].classList.add("correct");
    el("score-live").textContent = acertos;

    var exp = el("explanation");
    exp.className = "quiz-explanation " + (certo ? "is-correct" : "is-wrong");
    exp.innerHTML = "<strong>" + (certo ? "Correto! 🎉" : "Ops! 😅") + "</strong> " + formatar(q.explanation);
    exp.hidden = false;
    var next = el("next-btn");
    next.hidden = false;
    next.focus();
    track("quiz_answer", { quiz_name: nome, question_number: atual + 1, correct: certo });
  }

  function resultado() {
    el("quiz-screen").hidden = true;
    el("result-screen").hidden = false;
    el("final-score").textContent = acertos;
    el("final-total").textContent = perguntas.length;
    var pct = Math.round((acertos / perguntas.length) * 100);
    el("result-msg").textContent =
      pct >= 80 ? "Excelente! Você está pronta(o) para a prova. 🏆" :
      pct >= 60 ? "Muito bom! Revise os pontos que errou e tente de novo. 💪" :
      "Bom começo! Revise os conceitos e refaça para fixar. 📚";
    track("quiz_complete", { quiz_name: nome, score: acertos, total: perguntas.length, percent: pct });
  }

  el("next-btn").addEventListener("click", function () {
    atual++;
    atual < perguntas.length ? carregar() : resultado();
  });
  el("restart-btn").addEventListener("click", function () {
    atual = 0; acertos = 0; iniciado = false;
    el("quiz-screen").hidden = false;
    el("result-screen").hidden = true;
    carregar();
  });

  carregar();
})();

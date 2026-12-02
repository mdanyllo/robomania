// RoboMania — comportamentos do site
(function () {
  "use strict";

  // Número do WhatsApp vem do atributo data-whatsapp do <body> (formato 55DDDNUMERO)
  var WHATS = document.body.getAttribute("data-whatsapp") || "";

  // ---------- menu mobile ----------
  var botaoMenu = document.querySelector(".abrir-menu");
  var menu = document.getElementById("menu");
  if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("aberto")) {
        menu.classList.remove("aberto");
        botaoMenu.setAttribute("aria-expanded", "false");
        botaoMenu.focus();
      }
    });
  }

  // ---------- formulários: montam a mensagem e abrem o WhatsApp ----------
  document.querySelectorAll("form[data-assunto]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var erro = form.querySelector(".erro");
      if (!form.checkValidity()) {
        if (erro) erro.textContent = "Preencha os campos obrigatórios marcados com *.";
        form.reportValidity();
        return;
      }
      if (erro) erro.textContent = "";
      var linhas = ["*" + form.getAttribute("data-assunto") + "*"];
      form.querySelectorAll("input, select, textarea").forEach(function (campo) {
        if (!campo.name || !campo.value.trim()) return;
        var rotulo = campo.getAttribute("data-rotulo") || campo.name;
        linhas.push(rotulo + ": " + campo.value.trim());
      });
      var url = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(linhas.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  });

  // ---------- Studio: simulação de execução dos blocos ----------
  var executar = document.getElementById("executar");
  if (executar) {
    var blocos = Array.prototype.slice.call(document.querySelectorAll(".trilho .bloco"));
    var robo = document.querySelector(".robo");
    var status = document.querySelector(".editor-status");
    var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rodando = false;

    var passos = [
      { msg: "Início.", acao: function () { robo.style.left = "8px"; robo.style.backgroundColor = ""; } },
      { msg: "Avançando 2 rotações.", acao: function () { robo.style.left = "40%"; } },
      { msg: "Esperando obstáculo a menos de 10 cm.", acao: function () { robo.style.left = "calc(100% - 80px)"; } },
      { msg: "Obstáculo! Luz azul.", acao: function () { robo.style.backgroundColor = "#0078FF"; } },
      { msg: "Recuando 1 rotação.", acao: function () { robo.style.left = "55%"; } },
      { msg: "Fim.", acao: function () {} }
    ];

    executar.addEventListener("click", function () {
      if (rodando) return;
      rodando = true;
      executar.disabled = true;
      var i = 0;
      var intervalo = reduzido ? 600 : 1100;
      (function proximo() {
        blocos.forEach(function (b) { b.classList.remove("ativo"); });
        if (i >= passos.length) {
          rodando = false;
          executar.disabled = false;
          executar.textContent = "De novo";
          return;
        }
        if (blocos[i]) blocos[i].classList.add("ativo");
        passos[i].acao();
        status.textContent = passos[i].msg;
        i++;
        setTimeout(proximo, intervalo);
      })();
    });
  }

  // ---------- ano no rodapé ----------
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();

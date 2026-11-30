// Lotsman Analytics: калькулятор потерь на главной. Меню, шапку, мобильную кнопку и анимации
// ведут скрипты дизайн-системы (assets/system.js, motion, layout); здесь только расчёт.
(function () {
  "use strict";

  var PHONE = "77007759815";
  var CHECKS = [10000, 20000, 30000, 50000, 75000, 100000, 150000, 200000, 300000, 500000, 750000,
    1000000, 1500000, 2000000, 3000000, 5000000];

  function fmt(n) {
    return Math.round(n).toLocaleString("ru-RU").replace(/ |\s/g, " ");
  }

  function waLink(text) {
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text);
  }

  function calc() {
    var leads = document.getElementById("c-leads");
    if (!leads) return;
    var loss = document.getElementById("c-loss");
    var conv = document.getElementById("c-conv");
    var check = document.getElementById("c-check");
    var inputs = [leads, loss, conv, check];
    var cta = document.getElementById("c-cta");

    function fill(input) {
      var p = ((input.value - input.min) / (input.max - input.min)) * 100;
      input.style.setProperty("--p", p + "%");
    }

    var dots = document.getElementById("c-dots");
    var NS = "http://www.w3.org/2000/svg";
    var cells = [];
    if (dots) {
      for (var i = 0; i < 100; i++) {
        var r = document.createElementNS(NS, "rect");
        r.setAttribute("x", (i % 20) * 15 + 1);
        r.setAttribute("y", Math.floor(i / 20) * 12 + 1);
        r.setAttribute("width", 12);
        r.setAttribute("height", 9);
        r.setAttribute("rx", 2);
        dots.appendChild(r);
        cells.push(r);
      }
    }

    function update() {
      var l = Number(leads.value);
      var lp = Number(loss.value);
      var cp = Number(conv.value);
      var ch = CHECKS[Number(check.value)];
      var lostLeads = (l * lp) / 100;
      var sum = (lostLeads * cp * ch) / 100;
      document.getElementById("o-leads").textContent = fmt(l);
      document.getElementById("o-loss").textContent = lp + "%";
      document.getElementById("o-conv").textContent = cp + "%";
      document.getElementById("o-check").textContent = fmt(ch) + " ₸";
      document.getElementById("c-lost").textContent = fmt(lostLeads);
      document.getElementById("c-month").textContent = fmt(Math.round(sum / 1000) * 1000);
      document.getElementById("c-year").textContent = fmt(Math.round((sum * 12) / 1000) * 1000);
      cta.href = waLink(
        "Здравствуйте! Хочу бесплатную проверку отдела продаж. У нас примерно " + fmt(l) +
          " заявок в месяц, средний чек около " + fmt(ch) + " ₸."
      );
      cells.forEach(function (c, i) { c.classList.toggle("is-lost", i < lp); });
      if (dots) dots.setAttribute("aria-label", lp + " из 100 заявок теряются");
      inputs.forEach(fill);
    }

    inputs.forEach(function (el) {
      el.addEventListener("input", update);
    });
    update();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", calc);
  else calc();
})();

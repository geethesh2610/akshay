/* result_view.js : the parts of The Audit's result that lead back into the site (November 26, 2026; campaign contract,
   part 4; BRIEF_campaign.md, point 4).
   What it does: fills the result's shared parts (#rz, styled by audit/css/result.css): the band's name and the team's
   message, the three bands with "You are here", and the four areas, each with its percent, the team's state word, the
   team's follow up line for each question not answered Yes, and a link to its department page. It also writes the
   WhatsApp message of "Request your audit readiness review" with his result in it. The words come from
   check/engine/check.data.js. A state is Ready at 100, Needs a look from 50, and Gap to close under 50. It sends nothing.
   What it reads: window.AuditMemory (look_c/js/audit_memory.js) and window.CHECK (check/engine/check.data.js), and the
   object it is given. What it writes: the inside of the element it is given, and the href of the link it is given.
   What calls it: audit/check/js/remember.js on the result screen, and audit/js/result_page.js on audit/result/. */
(function () {
  "use strict";
  var WA = "https://wa.me/17802091000?text=";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  /* The eight choices from the code kept beside the result ("YPNY..."), or null when none was kept. */
  function keptAnswers() {
    try {
      var o = window.SiteMemory.read(), c = o && o.result && o.result.answers;
      return /^[YPN]{8}$/.test(c || "") ? c.split("").map(function (x) { return "YPN".indexOf(x); }) : null;
    } catch (e) { return null; }
  }

  /* r: the result object of AuditMemory; answers: the eight choices (0 Yes, 1 Partly, 2 No or not sure) or null.
     Fills the parts of #rz: the band's name and message, the three bands, and the four area cards. */
  function render(r, answers) {
    var M = window.AuditMemory, C = window.CHECK, box = document.getElementById("rz");
    if (!box || !M || !C || !r || !r.areas) return;
    function put(sel, text) { var e = box.querySelector(sel); if (e) e.textContent = text; }
    var en = C.text.en, RANGE = ["85 to 100", "60 to 84", "0 to 59"];
    var bi = 0; C.bands.forEach(function (b, i) { if (b.name === r.band) bi = i; });
    put(".rz-name", r.band);
    put(".rz-msg", C.bands[bi].msg[0]);
    put(".rz-date", r.date ? ", " + M.dateWords(r) : "");

    var low = Math.min.apply(null, r.areas), level = r.areas.every(function (p) { return p === low; });
    put(".rz-weak", low === 100 ? en.prizesAllYes : level ? "All four areas level." : (r.score >= 85 ? "Area to keep an eye on: " : "Weakest area: ") + M.AREAS[r.areas.indexOf(low)].name);

    var bands = box.querySelector(".rz-bands"); bands.innerHTML = "";
    [2, 1, 0].forEach(function (i) {
      var li = el("li", "rz-band" + (i === bi ? " here" : ""));
      li.appendChild(el("b", "", C.bands[i].name));
      li.appendChild(el("span", "", RANGE[i]));
      if (i === bi) { li.appendChild(document.createElement("br")); li.appendChild(el("span", "rz-here", "You are here")); }
      bands.appendChild(li);
    });

    var grid = box.querySelector(".rz-grid"); grid.innerHTML = "";
    r.areas.forEach(function (pct, i) {
      var st = pct === 100 ? "ready" : pct >= 50 ? "look" : "gap";
      var li = el("li", "rz-area " + st + (!level && r.areas.indexOf(low) === i ? " first" : ""));
      li.appendChild(el("span", "rz-state", en.stateWord[st]));
      li.appendChild(el("h3", "", M.AREAS[i].name));
      li.appendChild(el("p", "rz-pct", pct + "%"));
      var bar = el("div", "rz-bar"), fill = el("i"); bar.setAttribute("aria-hidden", "true"); fill.style.width = pct + "%";
      bar.appendChild(fill); li.appendChild(bar);
      if (answers) {
        var look = el("ul", "rz-look");
        C.questions.forEach(function (q, k) { if (q.area === i && answers[k] > 0) look.appendChild(el("li", "", q.followup + ".")); });
        if (look.children.length) li.appendChild(look);
      }
      var a = el("a", "", "About " + M.AREAS[i].name); a.href = M.areaHref(i); li.appendChild(a);
      grid.appendChild(li);
    });
  }

  /* The review request, his result written in; he reads it and sends it himself. */
  function reviewHref(r) {
    var M = window.AuditMemory;
    var lines = ["Hello Prime, I finished The Audit."];
    if (r) {
      lines.push("My result: " + r.score + "% (" + r.band + ")");
      if (r.weakest !== null && M) lines.push("Weakest area: " + M.AREAS[r.weakest].name);
    }
    lines.push("I would like to request my audit readiness review.");
    return WA + encodeURIComponent(lines.join("\n"));
  }

  window.ResultView = { render: render, keptAnswers: keptAnswers, reviewHref: reviewHref };
})();

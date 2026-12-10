/* result_view.js : the parts of The Audit's result that lead back into the site (November 26, 2026; campaign contract,
   part 4; BRIEF_campaign.md, point 4).
   What it does: draws "The areas to look at first" (at most three areas, the weakest first, each a link to its
   department page on the main site, with its result in a hundred and, when the answers are known, the team's own
   follow up line for each question not answered Yes), and writes the WhatsApp message of "Request your audit readiness
   review" with his result in it. Every line an owner reads comes from the team's words in check/engine/check.data.js,
   except the heading and "ready". It invents no advice and sends nothing anywhere.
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

  /* r: the result object of AuditMemory; answers: the eight choices (0 Yes, 1 Partly, 2 No or not sure) or null. */
  function render(box, r, answers) {
    var M = window.AuditMemory, C = window.CHECK;
    if (!box || !M || !r) return;
    box.innerHTML = "";
    box.appendChild(el("h2", "", "The areas to look at first"));
    var first = M.lookFirst(r).slice(0, 3);
    if (!first.length) {
      /* every area answered Yes: the team's own line for that case, and the drivers' page it names */
      var line = (C && C.text && C.text.en.prizesAllYes) || "";
      if (line) box.appendChild(el("p", "lf-all", line));
      var ul0 = el("ul", "lf-list"), li0 = el("li", "lf-item"), h0 = el("div", "lf-head");
      var a0 = el("a", "lf-name", M.AREAS[1].name); a0.href = M.areaHref(1);
      h0.appendChild(a0); h0.appendChild(el("span", "lf-pct", "100% ready"));
      li0.appendChild(h0); ul0.appendChild(li0); box.appendChild(ul0);
      box.hidden = false;
      return;
    }
    box.appendChild(el("p", "lf-sub", "Tap an area to see its page."));
    var ul = el("ul", "lf-list");
    first.forEach(function (a) {
      var li = el("li", "lf-item"), head = el("div", "lf-head");
      var link = el("a", "lf-name", a.name); link.href = a.href;
      head.appendChild(link);
      head.appendChild(el("span", "lf-pct", a.pct + "% ready"));
      li.appendChild(head);
      if (answers && C && C.questions) {
        var lines = el("ul", "lf-lines");
        C.questions.forEach(function (q, i) {
          if (q.area === a.i && answers[i] !== null && answers[i] !== undefined && answers[i] !== 0) lines.appendChild(el("li", "", q.followup));
        });
        if (lines.children.length) li.appendChild(lines);
      }
      ul.appendChild(li);
    });
    box.appendChild(ul);
    box.hidden = false;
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

  window.ResultView = { render: render, reviewHref: reviewHref };
})();

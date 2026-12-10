/* remember.js : keeps The Audit's result on the visitor's device and leads the result back into the site
   (November 26, 2026; campaign contract, parts 4 and 5).
   What it does: notes each answer as it is tapped (the first tap on each question, as the engine counts it, and the
   answer to question one carried in from the landing as #q1-0, #q1-1 or #q1-2). When the engine shows the result, it
   reads the engine's own result and band from the engine's WhatsApp link, works out the four area results by the
   team's rule (Yes 100, Partly 50, No or not sure 0, two questions to an area), checks that they agree with the
   engine, saves them with window.AuditMemory, draws "The areas to look at first" and writes his result into the
   message of "Request your audit readiness review". The engine, its words, its scoring and its bands are untouched;
   this file only listens and reads.
   What it reads: the page's #qcount, #answers, #result, #waBtn and location.hash; window.CHECK; window.AuditMemory;
   window.ResultView. What it writes: the device memory (through AuditMemory), #lookFirst and the href of #reviewBtn.
   What calls it: audit/check/index.html and audit/check/end/index.html, last, after engine/audit.js. */
(function () {
  "use strict";
  var C = window.CHECK, M = window.AuditMemory, V = window.ResultView;
  var result = document.getElementById("result");
  if (!C || !result) return;
  var n = C.questions.length;
  var answers = []; for (var i = 0; i < n; i++) answers.push(null);
  var carried = /^#q1-([0-2])$/.exec(location.hash || "");
  if (carried) answers[0] = +carried[1];

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#answers .answer");
    if (!b) return;
    var qc = document.getElementById("qcount");
    var m = qc && /Question (\d+)/.exec(qc.textContent);
    if (!m) return;
    var q = +m[1] - 1;
    if (q < 0 || q >= n || answers[q] !== null) return;   /* the engine takes one tap a question; so do we */
    answers[q] = [].indexOf.call(b.parentNode.children, b);
  }, true);

  function fromEngine() {
    var wa = document.getElementById("waBtn");
    var text = "";
    try { text = decodeURIComponent((wa && wa.href.split("?text=")[1]) || ""); } catch (e) { return null; }
    var s = /My readiness result: (\d+)% \(([^)]+)\)/.exec(text);
    if (!s) return null;
    var w = /(?:Weakest area|Area to keep an eye on): ([^\n]+)/.exec(text);
    var weakest = w ? C.text.en.areaNames.indexOf(w[1].trim()) : -1;
    return { score: +s[1], band: s[2], weakest: weakest < 0 ? null : weakest };
  }

  function areas() {
    var sum = [0, 0, 0, 0], PTS = [100, 50, 0];
    for (var i = 0; i < n; i++) {
      if (answers[i] === null || PTS[answers[i]] === undefined) return null;
      sum[C.questions[i].area] += PTS[answers[i]];
    }
    return sum.map(function (t) { return Math.round(t / 2); });
  }

  var done = false;
  function onResult() {
    if (done || result.hidden) return;
    done = true;
    var e = fromEngine(), a = areas();
    if (!e) return;
    /* step 3: the answer code, eight letters in question order: Y for Yes, P for Partly, N for No and for Not sure */
    var code = answers.every(function (x) { return x !== null; }) ? answers.map(function (x) { return x === 0 ? "Y" : x === 1 ? "P" : "N"; }).join("") : "";
    var r = { score: e.score, band: e.band, weakest: e.weakest, areas: a, answers: code };
    if (a) {
      var mine = Math.round(a.reduce(function (x, y) { return x + y; }, 0) / 4);
      if (mine !== e.score && window.console) console.warn("The Audit: the area results do not add up to the engine's result; the engine's result is kept.");
    }
    if (M && a) { M.save(r); r = M.read() || r; }
    if (V && a) V.render(document.getElementById("lookFirst"), r, answers);
    var review = document.getElementById("reviewBtn");
    if (V && review) review.href = V.reviewHref(r);
  }

  new MutationObserver(onResult).observe(result, { attributes: true, attributeFilter: ["hidden"] });
  onResult();
})();

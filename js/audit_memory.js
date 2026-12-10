/* audit_memory.js : The Audit's result, kept on the visitor's own device (November 26, 2026; since step 1 of the
   staging personas build, a thin wrapper over the one record of js/memory.js, key prime.memory.v1).
   What it does: gives The Audit's pages one small object, window.AuditMemory, to save The Audit's result after the
   eighth answer, to read it back, and to forget on one tap. Its calls (save, read, clear and the rest) are kept, and
   each passes to window.SiteMemory, so the result sits inside the one record beside his fleet size (result.fleet).
   The old key prime.audit.result.v1 is moved into the record once by js/memory.js and removed.
   It sends nothing anywhere: no network call, no cookie, no form.
   What it reads: window.SiteMemory and window.FleetSizes (load js/fleet_sizes.js and js/memory.js before this file).
   What it writes: through SiteMemory only; it fires "auditmemory:change" whenever the record changes.
   What calls it: audit/check/index.html, audit/check/end/index.html, audit/result/index.html and audit/index.html. No
   page of the main site loads it: the result lives only inside the micro-site (standing decision 117). */
(function () {
  "use strict";
  var S = window.SiteMemory, KEY = S ? S.KEY : "prime.memory.v1";
  /* The team's three band names, exactly as audit/check/engine/check.data.js writes them. A saved band must be one of these. */
  var BANDS = ["Strong Start!", "Almost There!", "Time for a Closer Look!"];
  /* The four areas in the engine's order, the short name a page shows, and the department page of the main site. */
  var AREAS = [
    { name: "Company", page: "departments/company/" },
    { name: "Drivers", page: "departments/drivers/" },
    { name: "Equipment", page: "departments/equipment/" },
    { name: "Compliance", page: "departments/compliance/" }
  ];

  /* The site root, found from this file's own address (".../js/audit_memory.js" gives "..."), so the links work at any
     depth and whether or not the host keeps the last slash. */
  var root = "/";
  try {
    var me = document.currentScript && document.currentScript.src;
    if (me) root = me.replace(/js\/audit_memory\.js(\?.*)?$/, "");
  } catch (e) {}

  function isInt(n, lo, hi) { return typeof n === "number" && isFinite(n) && Math.round(n) === n && n >= lo && n <= hi; }

  /* A saved result is used only when every field is sound; anything odd reads as "nothing saved". */
  function clean(r) {
    if (!r || typeof r !== "object") return null;
    if (!isInt(r.score, 0, 100)) return null;
    if (BANDS.indexOf(r.band) < 0) return null;
    if (!(r.weakest === null || isInt(r.weakest, 0, 3))) return null;
    if (!Array.isArray(r.areas) || r.areas.length !== 4 || !r.areas.every(function (a) { return isInt(a, 0, 100); })) return null;
    if (typeof r.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
    return { score: r.score, band: r.band, weakest: r.weakest, areas: r.areas.slice(), date: r.date };
  }

  window.addEventListener("sitememory:change", function () {
    try { window.dispatchEvent(new CustomEvent("auditmemory:change")); } catch (e) {}
  });

  function today() {
    var d = new Date();
    function two(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }

  var AuditMemory = {
    KEY: KEY,
    AREAS: AREAS,
    BANDS: BANDS,
    root: root,

    /* save({score, band, weakest, areas}) ; date is set to today when missing. Returns true when it was kept. */
    save: function (r) {
      if (!r || typeof r !== "object" || !S) return false;
      var c = clean({ score: r.score, band: r.band, weakest: r.weakest === undefined ? null : r.weakest,
        areas: r.areas, date: r.date || today() });
      if (!c) return false;
      if (typeof r.answers === "string") c.answers = r.answers;
      return S.saveResult(c);
    },

    /* read() gives {score, band, weakest, areas, date} or null; the size kept beside it is in fleet() below. */
    read: function () {
      if (!S) return null;
      var o = S.read(); return o && o.result ? clean(o.result) : null;
    },
    /* The size kept beside his result, an id of js/fleet_sizes.js, or null. */
    fleet: function () { var o = S ? S.read() : null; return o && o.result && o.result.fleet ? o.result.fleet : null; },

    /* clear() is "Forget what this site remembers": the whole record goes, size and place included. */
    clear: function () { if (S) S.forget(); },

    /* The words and the links a page shows; a page never builds these by hand. */
    line: function (r) { return r ? "Your Audit: " + r.score + ". See your result" : ""; },
    resultHref: function () { return root + "audit/result/"; },
    campaignHref: function () { return root + "audit/"; },
    startHref: function () { return root + "audit/check/#start"; },
    areaHref: function (i) { return AREAS[i] ? root + AREAS[i].page : root; },
    /* "November 26", in the visitor's own calendar. */
    dateWords: function (r) {
      if (!r) return "";
      var p = r.date.split("-");
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      try { return d.toLocaleDateString("en-CA", { month: "long", day: "numeric" }); } catch (e) { return r.date; }
    },
    /* The areas to look at first: every area under 100, lowest first; ties keep the engine's order. */
    lookFirst: function (r) {
      if (!r) return [];
      return r.areas.map(function (p, i) { return { i: i, pct: p, name: AREAS[i].name, href: AuditMemory.areaHref(i) }; })
        .filter(function (a) { return a.pct < 100; })
        .sort(function (a, b) { return a.pct - b.pct || a.i - b.i; });
    }
  };

  window.AuditMemory = AuditMemory;
})();

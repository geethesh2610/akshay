/* memory.js : the one record this site keeps on the visitor's own device (step 1, November 26, 2026).
   What it does: sets window.SiteMemory. One localStorage key, prime.memory.v1, holds at most three things: the fleet
   size he picked ("fleet"), the last step he reached on the main site ("station"), and his result from The Audit
   ("result", with the size kept beside it as result.fleet). Each carries its time; the newest wins. It holds no name,
   phone, email or id: on every read, any other field and any field that fails its test is dropped.
   It sends nothing anywhere and makes no network call. forget() removes this key and the say yes key both, so one
   press forgets all the site keeps (BRIEF_CHECK_FIXES item 1).
   Main site pages read only place() (size and station); only The Audit's pages call read() (decision 117).
   What it reads and writes: localStorage keys prime.memory.v1, prime.sayyes.v1 (removed by forget only) and, once,
   the old key prime.audit.result.v1, moved into the record and removed. Events: "sitememory:change" on window. */
(function () {
  "use strict";
  var KEY = "prime.memory.v1", SAYYES = "prime.sayyes.v1", OLD = "prime.audit.result.v1";
  var STATIONS = ["door", "gap", "say-yes", "room"];
  var BANDS = ["Strong Start!", "Almost There!", "Time for a Closer Look!"];
  var YEAR = 365 * 24 * 3600 * 1000;
  var works = true, mem = null, asked = false;

  function now() { return new Date().toISOString(); }
  function isInt(n, lo, hi) { return typeof n === "number" && isFinite(n) && Math.round(n) === n && n >= lo && n <= hi; }
  function isT(t) { return typeof t === "string" && !isNaN(Date.parse(t)); }
  function isSize(id) { return !!(window.FleetSizes && window.FleetSizes.byId(id)); }

  function cleanResult(r) {
    if (!r || typeof r !== "object") return null;
    if (!isInt(r.score, 0, 100) || BANDS.indexOf(r.band) < 0) return null;
    if (!(r.weakest === null || r.weakest === undefined || isInt(r.weakest, 0, 3))) return null;
    if (!Array.isArray(r.areas) || r.areas.length !== 4 || !r.areas.every(function (a) { return isInt(a, 0, 100); })) return null;
    if (typeof r.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
    var out = { score: r.score, band: r.band, weakest: r.weakest === undefined ? null : r.weakest, areas: r.areas.slice(), date: r.date, t: isT(r.t) ? r.t : now() };
    if (isSize(r.fleet)) out.fleet = r.fleet;
    if (typeof r.answers === "string" && /^[YPN]{8}$/.test(r.answers)) out.answers = r.answers; /* step 3: the eight answers as letters */
    return out;
  }
  function clean(x) {
    if (!x || typeof x !== "object") return null;
    var o = { v: 1 };
    if (x.fleet && isSize(x.fleet.id) && (x.fleet.by === "site" || x.fleet.by === "link") && isT(x.fleet.t)) o.fleet = { id: x.fleet.id, by: x.fleet.by, t: x.fleet.t };
    if (x.station && STATIONS.indexOf(x.station.id) >= 0 && isT(x.station.t)) o.station = { id: x.station.id, t: x.station.t };
    var r = cleanResult(x.result); if (r) o.result = r;
    return (o.fleet || o.station || o.result) ? o : null;
  }
  function newest(o) {
    var ts = [o.fleet && o.fleet.t, o.station && o.station.t, o.result && o.result.t].filter(Boolean).map(Date.parse);
    return ts.length ? Math.max.apply(null, ts) : 0;
  }
  function tell() { try { window.dispatchEvent(new CustomEvent("sitememory:change")); } catch (e) {} }

  function load() {
    if (!works) return mem;
    try {
      var raw = window.localStorage.getItem(KEY);
      return raw ? clean(JSON.parse(raw)) : null;
    } catch (e) { works = false; return mem; }
  }
  function store(o) {
    mem = o;
    if (!works) { tell(); return; }
    try { window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { works = false; }
    if (!asked) { asked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(function () {}, function () {}); } catch (e) {} }
    tell();
  }

  /* On load: test storage, move the old key in once, drop a record older than twelve months. */
  try { var probe = "prime.memory.probe"; window.localStorage.setItem(probe, "1"); window.localStorage.removeItem(probe); }
  catch (e) { works = false; }
  if (works) {
    try {
      var oldRaw = window.localStorage.getItem(OLD);
      if (oldRaw) {
        var r0 = JSON.parse(oldRaw); if (r0 && typeof r0 === "object") r0.t = now();
        var r1 = cleanResult(r0), cur = load() || { v: 1 };
        if (r1 && !cur.result) { cur.result = r1; window.localStorage.setItem(KEY, JSON.stringify(cur)); }
        window.localStorage.removeItem(OLD);
      }
      var c = load();
      if (c && Date.now() - newest(c) > YEAR) {
        window.localStorage.removeItem(KEY);
        var h = document.documentElement; h.removeAttribute("data-fleet"); h.removeAttribute("data-return");
      }
    } catch (e) {}
  }

  var SiteMemory = {
    KEY: KEY, STATIONS: STATIONS,
    works: function () { return works; },
    /* The only read a main site page makes: size and station, nothing of the result. */
    place: function () {
      var o = load(); if (!o) return { fleet: null, station: null };
      return { fleet: o.fleet ? { id: o.fleet.id, by: o.fleet.by } : null, station: o.station ? o.station.id : null };
    },
    /* The whole record: called only inside The Audit. */
    read: function () { return load(); },
    /* His own tap or select on a main site page ("site"), or a link door ("link"). A station may ride along. */
    setFleet: function (id, by, station) {
      if (!isSize(id)) return false;
      var o = load() || { v: 1 }, t = now();
      o.fleet = { id: id, by: by === "link" ? "link" : "site", t: t };
      if (STATIONS.indexOf(station) >= 0) o.station = { id: station, t: t };
      store(o); return true;
    },
    /* A link that carries a station: his own act, so it wins even if it moves him back. */
    setStation: function (id) {
      if (STATIONS.indexOf(id) < 0) return false;
      var o = load() || { v: 1 }; o.station = { id: id, t: now() }; store(o); return true;
    },
    /* A visit never creates a record; it only moves the station forward when one exists. */
    visit: function (id) {
      var o = load(); if (!o || STATIONS.indexOf(id) < 0) return;
      var at = o.station ? STATIONS.indexOf(o.station.id) : -1;
      if (STATIONS.indexOf(id) > at) { o.station = { id: id, t: now() }; store(o); }
    },
    /* The Audit only: his result, as The Audit saved it before (score, band, weakest, areas, date). */
    saveResult: function (r) {
      var o = load() || { v: 1 }, keep = o.result && o.result.fleet;
      var c = cleanResult({ score: r.score, band: r.band, weakest: r.weakest, areas: r.areas, date: r.date, t: now(), fleet: keep, answers: r.answers });
      if (!c) return false; o.result = c; store(o); return works;
    },
    /* The Audit only: the size kept beside his result. Never the top level fleet. */
    setResultFleet: function (id) {
      if (!isSize(id)) return false;
      var o = load() || { v: 1 }; if (!o.result) { mem = o; return false; }
      o.result.fleet = id; o.result.t = now(); store(o); return works;
    },
    clearResult: function () {
      var o = load(); if (!o) return; delete o.result;
      if (!o.fleet && !o.station) { this.forget(); return; } store(o);
    },
    forget: function () {
      mem = null;
      try { window.localStorage.removeItem(KEY); window.localStorage.removeItem(SAYYES); window.localStorage.removeItem(OLD); } catch (e) {}
      var h = document.documentElement; h.removeAttribute("data-fleet"); h.removeAttribute("data-return");
      tell();
    },
    /* The fragment door: page#fleet=5-15&station=say-yes, or fleet=9 (a number of units). A wrong value is ignored on
       its own. Written as his own act, then taken off the address. Returns what was written, for the page to scroll. */
    door: function () {
      var h = location.hash || ""; if (!/(^#|&)(fleet|station)=/.test(h)) return null;
      var p; try { p = new URLSearchParams(h.slice(1)); } catch (e) { return null; }
      var f = p.get("fleet"), s = p.get("station"), id = null, done = {};
      if (f) id = isSize(f) ? f : (window.FleetSizes ? window.FleetSizes.band(f) : null);
      if (id) { this.setFleet(id, "link", STATIONS.indexOf(s) >= 0 ? s : undefined); done.fleet = id; }
      if (STATIONS.indexOf(s) >= 0) { if (!id) this.setStation(s); done.station = s; }
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      return (done.fleet || done.station) ? done : null;
    }
  };
  window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === null) tell(); });
  window.addEventListener("pageshow", function () { tell(); });
  window.SiteMemory = SiteMemory;
})();

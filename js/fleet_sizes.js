/* fleet_sizes.js : the one set of fleet sizes for every page of the site and of The Audit (step 1, November 26, 2026;
   decision 141, Soji's words: "Dear all these numbers are old (a) 5 to 15 (b) 15 and above (c) 1 to 4").
   What it does: sets window.FleetSizes with the three sizes in his order, their labels, and band(n), which turns a whole
   number of units into a size. A fleet of exactly 15 belongs to 15 and above, while the label stays written "5 to 15".
   It sends nothing and keeps nothing. Every picker, card line, select and ready message reads its labels from here. */
(function () {
  "use strict";
  var SIZES = [
    { id: "5-15", label: "5 to 15", min: 5, max: 14, way: "Basic", anchor: "basic" },
    { id: "15-up", label: "15 and above", min: 15, max: null, way: "Standard", anchor: "standard" },
    { id: "1-4", label: "1 to 4", min: 1, max: 4, way: "the small door", anchor: "small-fleet" }
  ];
  function byId(id) { for (var i = 0; i < SIZES.length; i++) if (SIZES[i].id === id) return SIZES[i]; return null; }
  function band(n) {
    if (typeof n === "string" && /^\d+$/.test(n)) n = parseInt(n, 10);
    if (typeof n !== "number" || !isFinite(n) || Math.round(n) !== n || n < 1) return null;
    if (n <= 4) return "1-4";
    if (n <= 14) return "5-15";
    return "15-up";
  }
  function label(id) { var s = byId(id); return s ? s.label : ""; }
  function fromLabel(text) { for (var i = 0; i < SIZES.length; i++) if (SIZES[i].label === text) return SIZES[i].id; return null; }
  function fiveUp(id) { return id === "5-15" || id === "15-up"; }
  var api = { SIZES: SIZES, byId: byId, band: band, label: label, fromLabel: fromLabel, fiveUp: fiveUp };
  if (typeof window !== "undefined") window.FleetSizes = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();

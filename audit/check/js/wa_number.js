/* The team's WhatsApp and call number guard (November 27, 2026).
   What it does: it keeps every link on the page on the one number. Every wa.me link is set to
   17802091000 and every tel: link is set to +17802091000, whether the link stands in the page
   or is written by a script. The ready message of a wa.me link is kept.
   It also covers window.open, so a script that opens WhatsApp without a link is kept on the
   same number.
   What it reads: every a[href] on the page, and every address handed to window.open.
   What it writes: the number only.
   What calls it: audit/index.html and audit/end/index.html, after engine/audit.js. */
(function () {
  "use strict";
  var WA = "wa.me/17802091000", TEL = "tel:+17802091000";

  function fixHref(href) {
    if (!href) return href;
    if (/wa\.me\/\d+/.test(href)) return href.replace(/wa\.me\/\d+/, WA);
    if (/^tel:/i.test(href)) return TEL;
    return href;
  }

  var open0 = window.open;
  window.open = function () {
    var args = [].slice.call(arguments);
    if (typeof args[0] === "string") args[0] = fixHref(args[0]);
    return open0.apply(window, args);
  };

  function fix(a) {
    if (!a || !a.hasAttribute || !a.hasAttribute("href")) return;
    var href = a.getAttribute("href");
    var next = fixHref(href);
    if (next !== href) a.setAttribute("href", next);
  }

  function all() { [].forEach.call(document.querySelectorAll("a[href]"), fix); }

  all();
  new MutationObserver(all).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["href"], childList: true });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    fix(a);
  }, true);
})();

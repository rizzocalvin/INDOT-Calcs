/*
 * IDM reference links: turns references in page text into links to the official INDOT chapter PDFs
 * (data/links.js), opening at the PDF page where the figure, section, equation or example appears.
 *
 * Recognised forms (lists continue the link: "Figures 305-4B to 4E", "Figs. 305-4B/C/D", "Chapters 53 to 56"):
 *   Figure 53-1, Fig. 49-2A, Figure 46-4K(1)        -> fig:
 *   Eq. 305-4.1, Equation 42-1.1, Eqs. 49-4.2 to ... -> eq:
 *   Example 44-3.1                                   -> ex:
 *   Chapter 53, Ch. 305, Chp. 305, IDM Ch. 49        -> chapter PDF
 *   305-4.03, 45-1.02(05), Section 46-10.03(01)      -> sec:
 * Only chapters listed in IDM.links are linked. Text in links, buttons, form controls, SVG,
 * fold summaries and equation bodies is left alone. Safe to call repeatedly.
 */
(function () {
  "use strict";
  var R = {};
  var SKIP = "a, button, script, style, svg, select, option, textarea, input, summary, code, .st-b, .mv-in, .no-ref";
  var FIG = "\\d{2,3}-\\d+(?: ?[A-Z](?![a-z]))?(?:\\(\\d+\\))?";
  var SEC = "\\d{2,3}-\\d+\\.\\d+(?:\\(\\d+\\))*";
  var MAIN = new RegExp(
    "([Ff]igures?|[Ff]igs?\\.?)\\s+(" + FIG + ")(?!\\d|\\.\\d)" +             // 1,2
    "|([Ee]quations?|[Ee]qs?\\.?)\\s+(" + SEC + ")" +                      // 3,4
    "|([Ee]xamples?)\\s+(" + SEC + ")" +                                  // 5,6
    "|((?:IDM\\s+)?(?:[Cc]hapters?|Chp?\\.))\\s*(\\d{2,3})(?![\\d-])" +  // 7,8
    "|((?:[Ss]ections?|§)\\s+)?(?<![\\w.+\\-/])(" + SEC + ")(?![\\d])", "g");  // 9,10
  var CONT = /^(\s*(?:,|and|or|to|through|\/|&)\s*)(\d{2,3}-\d+(?: ?[A-Z](?![a-z]))?(?:\(\d+\))?(?:\.\d+(?:\(\d+\))*)?|\d+[A-Z](?:\(\d+\))?(?![a-z\d])|\d+\.\d+(?![\d.])|[A-Z](?:\(\d+\))?(?![a-zA-Z\d])|\d{2,3}(?![\d\-.]))/;

  function data() { return (window.IDM && IDM.links) ? IDM.links : null; }
  function chapterOf(id) { return String(id).split("-")[0]; }

  /* href for a reference; kind = fig | sec | eq | ex | ch */
  R.href = function (kind, id) {
    var L = data(); if (!L) return null;
    id = String(id).replace(/\s+/g, "");
    var ch = kind === "ch" ? id : chapterOf(id);
    var c = L.chapters[ch]; if (!c) return null;
    if (kind === "ch") return { url: c.url, page: null, ch: ch };
    var p = c.pages || {}, k = kind + ":" + id, page = p[k];
    if (page === undefined && kind === "fig") page = p["fig:" + id.replace(/\(\d+\)$/, "")];
    if (page === undefined && kind === "sec") {
      var s = id;
      while (page === undefined && /\(\d+\)$/.test(s)) { s = s.replace(/\(\d+\)$/, ""); page = p["sec:" + s]; }
      if (page === undefined) page = p["sec:" + s.replace(/\.(\d)\d$/, ".0$1")] || p["sec:" + s.replace(/\.\d+$/, ".0")];
    }
    if (page === undefined && (kind === "eq" || kind === "ex")) page = p["sec:" + id.replace(/\.\d+$/, ".0")];
    return { url: c.url + (page ? "#page=" + page : ""), page: page || null, ch: ch };
  };

  function anchor(text, kind, id) {
    var h = R.href(kind, id);
    if (!h) return null;
    var a = document.createElement("a");
    a.className = "idm-ref";
    a.href = h.url;
    a.target = "_blank";
    a.rel = "noopener";
    var what = { fig: "Figure " + id, sec: "Section " + id, eq: "Equation " + id, ex: "Example " + id, ch: "Chapter " + id }[kind];
    a.title = "Open IDM Chapter " + h.ch + (kind === "ch" ? "" : ", " + what) + (h.page ? " (PDF page " + h.page + ")" : "") + " on in.gov";
    a.textContent = text;
    return a;
  }

  /* Split one text string into text and link nodes; returns null if nothing linked. */
  function build(text) {
    var out = [], last = 0, m, any = false;
    MAIN.lastIndex = 0;
    while ((m = MAIN.exec(text))) {
      var kind, id, start = m.index, word = "";
      if (m[2]) { kind = "fig"; id = m[2]; }
      else if (m[4]) { kind = "eq"; id = m[4]; }
      else if (m[6]) { kind = "ex"; id = m[6]; }
      else if (m[8]) { kind = "ch"; id = m[8]; }
      else if (m[10]) { kind = /^\d+-\d+\.\d$/.test(m[10]) ? "eq" : "sec"; id = m[10]; }   // X-Y.Z is an equation, X-Y.0Z a section
      else continue;
      if (!R.href(kind, id)) continue;
      var a = anchor(m[0], kind, id);
      if (!a) continue;
      if (start > last) out.push(document.createTextNode(text.slice(last, start)));
      out.push(a); any = true;
      last = MAIN.lastIndex;
      // list continuation: "to 4E", "/C", ", 54", "and 53-9"
      if (kind !== "sec") {
        var prev = id.replace(/\s+/g, "");
        for (;;) {
          var c = CONT.exec(text.slice(last));
          if (!c) break;
          var tok = c[2], full;
          if (kind === "ch") { if (!/^\d{2,3}$/.test(tok)) break; full = tok; }
          else if (/^\d{2,3}-/.test(tok)) full = tok.replace(/\s+/g, "");
          else if (kind === "fig" && /^\d+[A-Z]/.test(tok)) full = chapterOf(prev) + "-" + tok;
          else if (kind === "fig" && /^[A-Z]/.test(tok) && /\//.test(c[1])) full = prev.replace(/[A-Z](\(\d+\))?$/, "") + tok;
          else if ((kind === "eq" || kind === "ex") && /^\d+\.\d+$/.test(tok)) full = prev.replace(/-\d+\.\d+$/, "") + "-" + tok;
          else break;
          var hh = R.href(kind, full);
          if (!hh || (!hh.page && kind !== "ch")) break;   // a continuation must resolve to a known page
          out.push(document.createTextNode(c[1]));
          out.push(anchor(tok, kind, full));
          last += c[0].length; prev = full;
        }
        MAIN.lastIndex = last;
      }
    }
    if (!any) return null;
    if (last < text.length) out.push(document.createTextNode(text.slice(last)));
    return out;
  }

  R.link = function (root) {
    if (!root || !data() || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!/\d/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var p = n.parentElement;
        if (!p || (p.closest && p.closest(SKIP))) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (t) {
      var parts = build(t.nodeValue);
      if (!parts) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (x) { frag.appendChild(x); });
      t.parentNode.replaceChild(frag, t);
    });
  };

  window.IDMRefs = R;
})();

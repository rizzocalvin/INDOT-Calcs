/*
 * Calculation steps: shows each equation with the user's numbers substituted,
 * so the results can be traced. Rebuilt on every compute() call.
 *
 * Usage inside a page's compute():
 *   var E = IDMSteps.E, W = IDMSteps.start();      // clears the card
 *   W.section("Transition lengths");                // optional sub-heading
 *   W.eq({
 *     title: "Runoff length", ref: "Eq. 305-4.1",
 *     lhs: "L_r",
 *     sym: E.frac(E.row("w", "·", "n_1", "·", "e", "·", "b_w"), "G"),
 *     sub: E.frac(E.row(E.inp(w, "w"), "·", E.inp(n1, "nl"), "·", E.val(e, 1), "·", E.val(bw, 2)), E.val(G, 2)),
 *     result: E.out(Lr, 1, "ft"),
 *     then: ["Round up to 5 ft", E.out(120, 0, "ft")],   // optional extra "= ..." lines
 *     note: "w is at least 12 ft (305-4.04(01) note 2)."
 *   });
 *   W.lookup({ title: "Superelevation rate", ref: "Figure 305-4C",
 *     html: E.row("V", "=", E.inp(55, "V"), "mph,", "R", "=", E.inp(2000, "R"), "ft") , result: E.row("e", "=", E.out(5.0, 1, "%")) });
 *   W.check({ title: "Rollover", ref: "305-4.06(01)", lhs: E.out(6, 1, "%"), op: "≤", rhs: E.c("8%"), ok: true });
 *   W.text("Plain explanatory line.");
 *   W.end();
 *
 * Expression helpers (all return HTML strings):
 *   E.row(a, b, ...)   join parts. Numbers -> constants; strings that are operators
 *                      (+ − × · / = ≤ ≥ < > ±) -> operators; strings starting with "<" -> raw HTML;
 *                      other strings -> symbols via E.sym.
 *   E.sym("L_r")       symbol: L with subscript r. "V^2" superscript, "b_w", "S_normal", "Δ".
 *                      Single letters are italic; multi-letter names (TR, HSO) are upright.
 *   E.inp(v, id, dec)  a value the user typed (orange; click jumps to input #id). dec omitted:
 *                      shows the field's text as typed when it parses to v.
 *   E.val(v, dec)      a value computed earlier or read from a table (blue).
 *   E.c(v)             a constant from the equation (plain).
 *   E.out(v, dec, unit) the result of this step (bold).
 *   E.frac(n, d)       stacked fraction; n and d may be arrays (passed to E.row).
 *   E.sqrt(x), E.pow(base, exp), E.p(x) parentheses, E.abs(x), E.fn("cos", x), E.t(text) plain text.
 * Negative numbers are wrapped in parentheses automatically.
 */
(function () {
  "use strict";

  var OPS = { "+": "+", "-": "−", "−": "−", "×": "×", "*": "×", "·": "·", "/": "/", "=": "=", "≤": "≤", "≥": "≥", "<": "&lt;", ">": "&gt;", "±": "±", "→": "→", "≈": "≈", ",": ",", "≠": "≠" };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function fmtNum(v, dec) {
    if (typeof v !== "number") return esc(v);
    if (!isFinite(v)) return "--";
    var s;
    if (dec === undefined) {
      // up to 4 significant decimals, trailing zeros trimmed
      s = String(Math.round(v * 10000) / 10000);
    } else {
      s = v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: Math.abs(v) >= 10000 });
    }
    return s.replace(/^-/, "−");
  }
  function wrapNeg(v, html) { return typeof v === "number" && v < 0 ? '<span class="mo">(</span>' + html + '<span class="mo">)</span>' : html; }

  var E = {};
  E.sym = function (s) {
    if (s === null || s === undefined || s === "") return "";
    var m = String(s).match(/^([^_^]+)(?:_([^^]+))?(?:\^(.+))?$/);
    if (!m) return esc(s);
    var base = m[1], ital = base.length === 1 && /[A-Za-zα-ωΑ-Ω]/.test(base) && !/[ΔΣΠ]/.test(base);
    var h = '<span class="ms' + (ital ? " mi" : "") + '">' + esc(base) + "</span>";
    if (m[2]) h += "<sub>" + esc(m[2]) + "</sub>";
    if (m[3]) h += "<sup>" + esc(m[3]) + "</sup>";
    return '<span class="msym">' + h + "</span>";
  };
  E.t = function (s) { return '<span class="mt">' + esc(s) + "</span>"; };
  E.c = function (v, dec) { return wrapNeg(v, '<span class="mc">' + fmtNum(v, dec) + "</span>"); };
  E.val = function (v, dec, title) {
    return wrapNeg(v, '<span class="mv-res"' + (title ? ' title="' + esc(title) + '"' : "") + ">" + fmtNum(v, dec) + "</span>");
  };
  E.inp = function (v, id, dec) {
    var txt;
    if (typeof v === "string") txt = esc(v);
    else if (dec === undefined && id && typeof document !== "undefined") {
      var el = document.getElementById(id);
      var raw = el && el.tagName !== "SELECT" ? String(el.value).trim() : "";
      txt = raw !== "" && Number(raw) === v ? esc(raw).replace(/^-/, "−") : fmtNum(v);
    } else txt = fmtNum(v, dec);
    return wrapNeg(v, '<span class="mv-in"' + (id ? ' data-for="' + esc(id) + '" tabindex="0" role="button" title="Your input: click to edit"' : "") + ">" + txt + "</span>");
  };
  E.out = function (v, dec, unit) {
    return '<span class="mv-out">' + (typeof v === "number" ? fmtNum(v, dec) : v) + "</span>" + (unit ? '<span class="mu">' + esc(unit) + "</span>" : "");
  };
  E.unit = function (u) { return '<span class="mu">' + esc(u) + "</span>"; };
  function part(x) {
    if (x === null || x === undefined) return "";
    if (Array.isArray(x)) return E.row.apply(null, x);
    if (typeof x === "number") return E.c(x);
    var s = String(x);
    if (s.charAt(0) === "<") return s;
    if (OPS.hasOwnProperty(s)) return '<span class="mo' + (s === "," ? " mcomma" : "") + '">' + OPS[s] + "</span>";
    return E.sym(s);
  }
  E.row = function () { return '<span class="mrow">' + Array.prototype.map.call(arguments, part).join("") + "</span>"; };
  E.frac = function (n, d) { return '<span class="mf"><span class="mfn">' + part(n) + '</span><span class="mfd">' + part(d) + "</span></span>"; };
  E.sqrt = function (x) { return '<span class="msq"><span class="msq-r">√</span><span class="msq-in">' + part(x) + "</span></span>"; };
  E.pow = function (b, e) { return '<span class="mpow">' + part(b) + "<sup>" + part(e) + "</sup></span>"; };
  E.p = function (x) { return '<span class="mp"><span class="mpl">(</span>' + part(x) + '<span class="mpr">)</span></span>'; };
  E.abs = function (x) { return '<span class="mp"><span class="mpl">|</span>' + part(x) + '<span class="mpr">|</span></span>'; };
  E.fn = function (name, x) { return '<span class="mrow"><span class="mfn-name">' + esc(name) + "</span>" + E.p(x) + "</span>"; };

  // ------------------------------------------------------------ card
  var W = { E: E };
  var buf = null, n = 0;

  function card() {
    var c = document.getElementById("steps");
    if (c) return c;
    var res = document.getElementById("results");
    if (!res) return null;
    var resCard = res.closest ? res.closest(".card") : res.parentNode;
    var col = document.createElement("div");
    col.className = "col-right";
    resCard.parentNode.insertBefore(col, resCard);
    col.appendChild(resCard);
    var s = document.createElement("section");
    s.className = "card steps-card folded";
    var inner = '<div class="steps-key"><span class="mv-in">12</span> your input <span class="mv-res">5.0</span> earlier result or table value</div>' +
      '<div id="steps" aria-live="off"></div>';
    if (window.IDMUI && IDMUI.fold) {
      var f = IDMUI.fold("steps", "<h2>Calculation steps</h2>", false, '<span class="fold-count" id="stepsCount"></span>');
      f.body.innerHTML = inner;
      s.appendChild(f.d);
    } else s.innerHTML = "<h2>Calculation steps</h2>" + inner;
    col.appendChild(s);
    c = s.querySelector("#steps");
    c.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest(".mv-in[data-for]");
      if (t) jump(t.getAttribute("data-for"));
    });
    c.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var t = e.target.closest && e.target.closest(".mv-in[data-for]");
      if (t) { e.preventDefault(); jump(t.getAttribute("data-for")); }
    });
    c.addEventListener("mouseover", function (e) { hover(e, true); });
    c.addEventListener("mouseout", function (e) { hover(e, false); });
    // focusing an input highlights its values in the steps
    var inputs = document.querySelectorAll(".inputs input[id], .inputs select[id]");
    Array.prototype.forEach.call(inputs, function (el) {
      el.addEventListener("focus", function () { mark(el.id, true); });
      el.addEventListener("blur", function () { mark(el.id, false); });
    });
    return c;
  }
  var focused = null;
  function mark(id, on) {
    focused = on ? id : null;
    var c = document.getElementById("steps");
    if (!c) return;
    Array.prototype.forEach.call(c.querySelectorAll(".mv-in[data-for]"), function (s) {
      s.classList.toggle("lit", on && s.getAttribute("data-for") === id);
    });
  }
  function hover(e, on) {
    var t = e.target.closest && e.target.closest(".mv-in[data-for]");
    if (!t) return;
    var el = document.getElementById(t.getAttribute("data-for"));
    var f = el && el.closest(".field");
    if (f) f.classList.toggle("field-lit", on);
  }
  function jump(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
    if (el.select && el.tagName === "INPUT") try { el.select(); } catch (x) { /* number inputs */ }
    var f = el.closest(".field");
    if (f) { f.classList.remove("field-flash"); void f.offsetWidth; f.classList.add("field-flash"); }
  }

  W.start = function () { buf = []; n = 0; return W; };
  W.section = function (title) { buf.push('<h3 class="steps-sec">' + title + "</h3>"); return W; };
  function head(o) {
    n++;
    return '<div class="st-h"><span class="st-n">' + n + '</span><span class="st-t">' + (o.title || "") + "</span>" +
      (o.ref ? '<span class="st-ref">' + o.ref + "</span>" : "") + "</div>";
  }
  function line(lhs, rhs, cls) {
    return '<div class="st-l' + (cls ? " " + cls : "") + '"><span class="st-lhs">' + (lhs ? part(lhs) : "") + '</span><span class="st-eq">' + (rhs === null ? "" : "=") + '</span><span class="st-rhs">' + (rhs === null ? "" : part(rhs)) + "</span></div>";
  }
  /* o: { title, ref, lhs, sym, sub, result, then: [[label, expr], ...] or [label, expr], note, cls } */
  W.eq = function (o) {
    var h = '<div class="step' + (o.gov ? " gov" : "") + '">' + head(o) + '<div class="st-b">';
    if (o.sym) h += line(o.lhs, o.sym, "st-sym");
    if (o.sub) h += line(o.sym ? "" : o.lhs, o.sub, "st-sub");
    if (o.result !== undefined) h += line(o.sym || o.sub ? "" : o.lhs, o.result, "st-res");
    var then = o.then ? (Array.isArray(o.then[0]) ? o.then : [o.then]) : [];
    then.forEach(function (t) {
      h += '<div class="st-l st-then"><span class="st-lhs"></span><span class="st-eq">' + (t[1] === undefined ? "" : "=") + '</span><span class="st-rhs">' + (t[1] === undefined ? "" : part(t[1])) + (t[0] ? ' <span class="st-why">' + t[0] + "</span>" : "") + "</span></div>";
    });
    h += "</div>" + (o.note ? '<div class="st-note">' + o.note + "</div>" : "") + "</div>";
    buf.push(h);
    return W;
  };
  /* Table lookup or rule: o: { title, ref, html (the inputs used), result (expr), note } */
  W.lookup = function (o) {
    buf.push('<div class="step look' + (o.gov ? " gov" : "") + '">' + head(o) + '<div class="st-b"><div class="st-look">' + part(o.html) +
      (o.result !== undefined ? ' <span class="mo">→</span> ' + part(o.result) : "") + "</div></div>" +
      (o.note ? '<div class="st-note">' + o.note + "</div>" : "") + "</div>");
    return W;
  };
  /* Comparison: o: { title, ref, lhs, op, rhs, ok (true/false/null), yes, no, note } */
  W.check = function (o) {
    var badge = o.ok === null || o.ok === undefined ? "" : (o.ok ? '<span class="badge pass">' + (o.yes || "OK") + "</span>" : '<span class="badge fail">' + (o.no || "Not met") + "</span>");
    buf.push('<div class="step chk">' + head(o) + '<div class="st-b"><div class="st-look">' + part(o.lhs) + " " + part(o.op || "≥") + " " + part(o.rhs) + " " + badge + "</div></div>" +
      (o.note ? '<div class="st-note">' + o.note + "</div>" : "") + "</div>");
    return W;
  };
  W.text = function (html) { buf.push('<p class="st-text">' + html + "</p>"); return W; };
  W.end = function (emptyMsg) {
    var c = card();
    if (!c) return;
    c.innerHTML = buf && buf.length ? buf.join("") : '<p class="st-text">' + (emptyMsg || "Enter the inputs to see the calculation.") + "</p>";
    var cnt = document.getElementById("stepsCount");
    if (cnt) cnt.textContent = n ? n + (n === 1 ? " step" : " steps") : "";
    if (focused) mark(focused, true);
    buf = null;
  };
  /* Show only a message (e.g. when inputs are incomplete). */
  W.clear = function (msg) { W.start(); W.end(msg); };

  window.IDMSteps = W;
})();

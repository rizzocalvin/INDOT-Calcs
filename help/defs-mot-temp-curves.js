/* Input help: Temporary Roadway Curves, mot/temp-curves.html. See js/help.js. */
(function (H) {
  "use strict";

  // Profile of a sag curve: falling grade, curve, rising grade. Returns { svg, pvc, pvt, pvi }.
  function sag(S) {
    var pvc = [100, 70], pvi = [160, 110], pvt = [220, 70], pts = [[10, 10]], k;
    for (k = 0; k <= 20; k++) {
      var t = k / 20, x = pvc[0] + (pvt[0] - pvc[0]) * t;
      var y = (1 - t) * (1 - t) * pvc[1] + 2 * (1 - t) * t * pvi[1] + t * t * pvt[1];
      pts.push([x, y]);
    }
    pts.push([310, 10]);
    var out = S.profile(pts, "edge", 150);
    out += S.pline([pvc, pvi, pvt], "ink thin muted");
    out += S.circle(pvc[0], pvc[1], 2.5, "ink-f") + S.circle(pvt[0], pvt[1], 2.5, "ink-f") + S.circle(pvi[0], pvi[1], 2.5, "ink-f");
    out += S.tx(pvi[0], pvi[1] + 14, "PVI", { anchor: "middle", size: 9.5 });
    return { svg: out, pvc: pvc, pvt: pvt, pvi: pvi };
  }

  H.define("mt-tcA", {
    title: "Algebraic difference in grades, A (%)",
    group: "mot",
    what: "The difference between the grade leaving the sag curve and the grade entering it, in percent, ignoring the sign. Example: −2% to +3% gives A = 5.",
    where: "From the temporary road profile: A = |g₂ − g₁|.",
    sketch: function (S) {
      var p = sag(S);
      var out = p.svg + S.tx(40, 34, "g₁ = −2%", { size: 10.5, cls: "hl", bold: true }) + S.tx(250, 34, "g₂ = +3%", { size: 10.5, cls: "hl", bold: true });
      out += S.tx(160, 140, "A = |g₂ − g₁| = 5%", { anchor: "middle", size: 11, cls: "hl", bold: true });
      return S.svg(out, 320, 150, "Sag vertical curve profile with the two grades");
    },
    caption: "The change in grade through the sag.",
    cite: "Figure 503-3D",
    typical: "Temporary runarounds and crossovers often have A of 2% to 6%.",
    mistakes: ["Entering a decimal (0.05) instead of percent (5).", "Adding the grades with their signs: −2% and +3% is A = 5, not 1."]
  });

  H.define("mt-tcLp", {
    title: "Proposed sag curve length (ft)",
    group: "mot",
    what: "The horizontal length of the proposed sag vertical curve, PVC to PVT, in feet. Optional: entered to check it against L = K·A.",
    where: "From the temporary road profile.",
    sketch: function (S) {
      var p = sag(S);
      var out = p.svg + S.tx(p.pvc[0], p.pvc[1] - 8, "PVC", { anchor: "middle", size: 9.5 }) + S.tx(p.pvt[0], p.pvt[1] - 8, "PVT", { anchor: "middle", size: 9.5 });
      out += S.ln(p.pvc[0], p.pvc[1] + 4, p.pvc[0], 130, "ink thin muted") + S.ln(p.pvt[0], p.pvt[1] + 4, p.pvt[0], 130, "ink thin muted");
      out += S.dim(p.pvc[0], 128, p.pvt[0], 128, "L", { cls: "hl", side: -1, size: 13 });
      return S.svg(out, 320, 150, "Sag vertical curve with its length marked");
    },
    caption: "Measured horizontally from PVC to PVT.",
    cite: "Figure 503-3D",
    typical: "At least K·A, with K = 44 at 45 mph and 66 at 55 mph.",
    mistakes: ["Entering the length along the curve or half the curve length."]
  });

  H.pages("mot/temp-curves.html", {
    Vcz: ["mt-czSpeed", "Here: selects the Figure 503-3B row (fmax and minimum radii) and the Figure 503-3D K value. Both figures cover 20 to 55 mph."],
    R: ["radius", "Here: the proposed radius of the temporary curve, optional. Compared with the Figure 503-3B minimums; if smaller than the normal-crown minimum, the page solves e = V²/15R − f (note 3)."],
    A: "mt-tcA",
    Lp: "mt-tcLp"
  });
})(window.IDMHelp);

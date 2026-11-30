/* Input help: Pavement Drop-Off & Temporary Barrier, mot/dropoff.html. See js/help.js. */
(function (H) {
  "use strict";

  // ---------------------------------------------------------------- helpers
  // Cross section looking ahead: travel lane on the left, drop-off to the right.
  // o: { xd (drop-off x), hp (drop-off height px), barrier: x of barrier face or null, defl: true to draw the deflection box }
  var YS = 70, XE = 100;
  function sec(S, o) {
    var xd = o.xd, yb = YS + o.hp, out = "";
    out += S.poly([[0, YS + 7], [xd, YS + 7], [xd, yb], [320, yb], [320, 150], [0, 150]], "earth");
    out += S.rect(10, YS, XE - 10, 7, "pave") + S.rect(XE, YS, xd - XE, 7, "pave2");
    out += S.pline([[10, YS], [xd, YS], [xd, yb], [320, yb]], "edge");
    out += S.tx(55, YS + 22, "travel lane", { anchor: "middle", size: 9.5 });
    out += S.ln(XE, YS - 2, XE, 22, "ink thin muted") + S.tx(XE, 18, "edge of lane", { anchor: "middle", size: 9.5 });
    if (o.barrier !== null && o.barrier !== undefined) {
      var xf = o.barrier, xb = xf + 14, m = (xf + xb) / 2;
      out += S.poly([[xf, YS], [xf + 2, YS - 5], [m - 2, YS - 26], [m + 2, YS - 26], [xb - 2, YS - 5], [xb, YS]], "obj");
      if (o.defl) out += '<rect x="' + xb + '" y="' + (YS - 26) + '" width="44" height="26" class="ink thin muted" fill="none"/>';
    }
    return out;
  }

  // ---------------------------------------------------------------- definitions
  H.define("mt-doFac", {
    title: "Facility type (drop-off)",
    group: "mot",
    what: "The kind of road the drop-off is on. Figure 503-3F applies to freeways and expressways. Other highways follow the general rules in 503-3.05(05) and 503-3.05(02) item 3b. Interstate also sets the end-terminal test level.",
    where: "Interstate: any interstate route. Other freeway or expressway: full or partial access control, divided. Other highway: everything else, including divided highways with at-grade intersections that are not expressways.",
    sketch: function (S) {
      var a = S.planRoad({ x1: 10, x2: 150, y: 34, lanes: 2, lw: 14, cl: false });
      var b = S.planRoad({ x1: 10, x2: 150, y: 80, lanes: 2, lw: 14, cl: false });
      var c = S.planRoad({ x1: 170, x2: 310, y: 52, lanes: [1, 1], lw: 18 });
      return S.svg(a.svg + b.svg + c.svg +
        S.tx(80, 134, "freeway / expressway: Fig. 503-3F", { anchor: "middle", size: 9.5, cls: "hl", bold: true }) +
        S.tx(240, 134, "other highway: 503-3.05(05)", { anchor: "middle", size: 9.5, cls: "hl", bold: true }), 320, 145,
        "Divided freeway compared with a two-lane highway");
    },
    caption: "Freeways and expressways use the Figure 503-3F table.",
    cite: "Figure 503-3F; 503-3.05(02) item 3; 503-3.05(03) item 7a; 503-3.05(05)",
    typical: "Interstate for most shoulder rehabilitation and widening jobs on I-routes.",
    mistakes: ["Choosing \"Other highway\" for an expressway. Expressways use Figure 503-3F."]
  });

  H.define("mt-doH", {
    title: "Drop-off height (in.)",
    group: "mot",
    what: "The vertical difference between the pavement or shoulder surface that traffic can reach and the lower surface beside it, in inches.",
    where: "From the construction phasing: the depth of the shoulder or pavement removal, or the height of new pavement above the existing surface, at the worst point while traffic is next to it.",
    sketch: function (S) {
      var out = sec(S, { xd: 170, hp: 38 });
      out += S.dim(186, YS, 186, YS + 38, "h", { cls: "hl", side: 1, size: 13 });
      out += S.tx(200, 132, "depth of the edge (in.)", { size: 10, cls: "muted" });
      return S.svg(out, 320, 150, "Cross section with the drop-off height marked");
    },
    caption: "Measured vertically at the edge of the drop-off.",
    cite: "Figure 503-3F; 503-3.05(05)",
    typical: "Up to 3 in.: no devices required. 3 to 5 in.: channelizing devices. Over 5 in. close to the lane: barrier or a 3:1 compacted slope.",
    mistakes: ["Entering the final pavement depth when the contractor will work in lifts: use the largest drop-off left open to traffic overnight."]
  });

  H.define("mt-doD", {
    title: "Distance from the travel lane to the drop-off (ft)",
    group: "mot",
    what: "The horizontal distance from the edge of the open travel lane to the edge of the drop-off, in feet.",
    where: "From the phase typical sections: lane edge to the sawcut or removal line. Include any paved shoulder or buffer left between them.",
    sketch: function (S) {
      var out = sec(S, { xd: 190, hp: 30 });
      out += S.ln(190, YS, 190, 34, "ink thin muted");
      out += S.dim(XE, 40, 190, 40, "d", { cls: "hl", size: 13 });
      return S.svg(out, 320, 150, "Cross section with the distance from the lane to the drop-off marked");
    },
    caption: "Lane edge to the edge of the drop-off.",
    cite: "Figure 503-3F",
    typical: "Figure 503-3F rows: 4 ft or less, over 4 to 12 ft, over 12 to 18 ft. Beyond 18 ft no devices are needed (note 4).",
    mistakes: ["Measuring from the centerline or from the edge of the shoulder instead of the edge of the travel lane."]
  });

  H.define("mt-doLen", {
    title: "Length of the drop-off (ft)",
    group: "mot",
    what: "The length along the road over which the drop-off exists at one time.",
    where: "From the phasing plans: the length of shoulder or pavement removed before it is brought back up.",
    sketch: function (S) {
      var r = S.planRoad({ y: 40, lanes: 2, lw: 22, cl: false });
      var out = r.svg + S.rect(60, 84, 220, 12, "hlf2");
      out += S.dim(60, 112, 280, 112, "drop-off length", { cls: "hl", side: 1 });
      out += S.car(30, 73, 1);
      return S.svg(out, 320, 140, "Plan view of a drop-off along the shoulder");
    },
    caption: "Used for the W8-17 sign count and the drum count.",
    cite: "Figure 503-3F note 1; Figure 503-7F",
    typical: "W8-17 with W8-17P at the start of the drop-off and every ½ mile.",
    mistakes: ["Entering the whole project length when the drop-off is opened in shorter sections."]
  });

  H.define("mt-doBOff", {
    title: "Barrier offset from the travel lane (ft)",
    group: "mot",
    what: "The distance from the edge of the temporary travel lane to the traffic face of the temporary concrete barrier. Leave blank if no barrier is planned.",
    where: "From the phase typical section. 503-3.04(02) item 7 sets 2 ft as the minimum.",
    sketch: function (S) {
      var out = sec(S, { xd: 210, hp: 30, barrier: 130 });
      out += S.dim(XE, 40, 130, 40, "offset", { cls: "hl", size: 11 }) + S.ln(130, 44, 130, YS - 2, "ink thin muted");
      out += S.tx(137, YS - 32, "TCB", { anchor: "middle", size: 9.5 });
      return S.svg(out, 320, 150, "Cross section with the barrier offset from the lane edge marked");
    },
    caption: "Lane edge to the barrier face.",
    cite: "503-3.04(02) item 7; Figure 503-3C",
    typical: "2 ft minimum. The flare length is measured from this offset out to the construction clear zone.",
    mistakes: ["Placing barrier right at the lane line (0 ft). 503-3.04(02) item 7 needs at least 2 ft."]
  });

  H.define("mt-doBehind", {
    title: "Clear distance behind the barrier (ft)",
    group: "mot",
    what: "The distance from the back of the barrier to the edge of the drop-off. If blank, the page estimates it as drop-off distance − offset − 2 ft (a typical barrier base, not from the IDM).",
    where: "From the phase typical section. Compare with the 63-in. (5.25-ft) deflection of unanchored INDOT temporary concrete barrier.",
    sketch: function (S) {
      var out = sec(S, { xd: 230, hp: 34, barrier: 120, defl: true });
      out += S.dim(134, 30, 230, 30, "clear distance", { cls: "hl", size: 10.5 }) + S.ln(230, 34, 230, YS - 2, "ink thin muted");
      out += S.tx(156, YS + 22, "63 in.", { anchor: "middle", size: 9.5, cls: "muted" });
      return S.svg(out, 320, 150, "Cross section with the clear distance behind the barrier marked");
    },
    caption: "Back of barrier to the edge of the drop-off.",
    cite: "503-3.05(03) item 3b",
    typical: "63 in. or more lets unanchored barrier deflect without dropping over the edge.",
    mistakes: ["Measuring from the barrier face instead of its back.", "Entering inches. The input is in feet (63 in. = 5.25 ft)."]
  });

  H.define("mt-doAnch", {
    title: "Anchored barrier",
    group: "mot",
    what: "Whether the temporary concrete barrier is pinned or bolted to the pavement or deck. Anchored INDOT barrier deflection can be taken as zero.",
    where: "503-3.05(03) item 3: anchor TTB Type 2 when the 63-in. unanchored deflection cannot be accommodated, such as a phased bridge or a drop-off close behind the barrier. Type 1 (between opposing traffic), Type 3 and Type 4 are not anchored.",
    sketch: function (S) {
      var out = sec(S, { xd: 170, hp: 34, barrier: 130 });
      out += S.ln(134, YS - 4, 134, YS + 12, "hl") + S.ln(140, YS - 4, 140, YS + 12, "hl");
      out += S.tx(200, 40, "anchor pins", { size: 10.5, cls: "hl", bold: true }) + S.ln(198, 42, 142, YS - 2, "hl thin");
      return S.svg(out, 320, 150, "Cross section of anchored barrier next to a drop-off");
    },
    caption: "Anchoring removes the deflection allowance.",
    cite: "503-3.05(03) item 3",
    typical: "No for most barrier on pavement with room behind it; yes next to a drop-off closer than 63 in.",
    mistakes: ["Anchoring TTB Type 1 between opposing traffic. The IDM says it should not be anchored."]
  });

  H.define("mt-doRow", {
    title: "Right-of-way where the barrier is flared",
    group: "mot",
    what: "Whether the right-of-way is restricted where the barrier end is flared, and whether that is a cut or fill section.",
    where: "Figure 503-3E note 1: where ROW is restricted, the construction clear zone in which the barrier is tapered may be reduced to 12 ft in cut and 18 ft in fill.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 110, "grass") + S.rect(0, 110, 320, 40, "pave") + S.ln(0, 110, 320, 110, "edge");
      out += S.ln(0, 30, 320, 30, "hl") + S.tx(316, 25, "right-of-way line", { anchor: "end", size: 10, cls: "hl", bold: true });
      out += S.ln(0, 50, 320, 50, "dimc thin") + S.tx(10, 46, "clear zone", { size: 9.5, cls: "dimc" });
      out += S.pline([[60, 50], [180, 96], [310, 96]], "barrier");
      return S.svg(out, 320, 150, "Plan of a barrier flare limited by the right-of-way");
    },
    caption: "A restricted ROW may reduce the clear zone used for the flare.",
    cite: "Figure 503-3E note 1",
    typical: "Not restricted on most projects.",
    mistakes: ["Using the reduced width where the ROW is not actually restricted."]
  });

  H.pages("mot/dropoff.html", {
    fac: "mt-doFac",
    h: "mt-doH",
    d: "mt-doD",
    len: "mt-doLen",
    Vcz: ["mt-czSpeed", "Here: sets the drum spacing (Figure 503-7F), the construction clear zone (Figure 503-3E, 30 mph and up) and the barrier flare rate (Figure 503-3C, up to 55 mph)."],
    posted: ["mt-posted", "Here: sets the end-terminal test level (503-3.05(03) item 7a): TL-3 on an interstate or a route posted 50 mph or more, TL-2 otherwise."],
    bOff: "mt-doBOff",
    behind: "mt-doBehind",
    anch: "mt-doAnch",
    row: "mt-doRow"
  });
})(window.IDMHelp);

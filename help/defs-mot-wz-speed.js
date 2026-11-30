/* Input help: Construction-Zone Speed page (mot/wz-speed.html). See js/help.js. */
(function (H) {
  "use strict";

  H.define("mt-wsMethod", {
    title: "Facility and construction method",
    group: "mot",
    what: "The row of Figure 503-7A that matches the road and how traffic is carried past the work: a crossover to the other roadway, or a lane closure without a crossover. Pick \"Other road\" for anything the figure does not cover.",
    where: "From the MOT phasing: the number of existing lanes (4-lane or 6-lane Interstate, or a non-Interstate divided highway) and whether traffic is crossed over the median or kept on its own roadway with a lane closed.",
    sketch: function (S) {
      var a = S.planRoad({ y: 26, lanes: 2, lw: 16, cl: false });
      var b = S.planRoad({ y: 90, lanes: 2, lw: 16, cl: false, grass: false });
      return S.svg(a.svg + b.svg +
        S.poly([[120, 58], [160, 58], [220, 90], [180, 90]], "hlf") +
        S.ln(120, 58, 180, 90, "hl") + S.ln(160, 58, 220, 90, "hl") +
        S.car(60, 42, 1) + S.arrow(74, 42, 100, 42, "ink") + S.car(270, 98, -1) + S.arrow(256, 98, 230, 98, "ink") +
        S.tx(170, 78, "crossover", { anchor: "start", size: 10.5, cls: "hl", bold: true, rotate: 0 }) +
        S.tx(10, 146, "Crossover to the other roadway, or a lane closure on its own roadway", { size: 10, cls: "muted" }), 320, 150,
        "Divided highway with a median crossover");
    },
    caption: "Figure 503-7A rows: 4-lane or 6-lane Interstate, or a non-Interstate divided highway; crossover or lane closure.",
    cite: "Figure 503-7A; 503-7.01(02) item 1",
    typical: "Interstate lane closure without a crossover is the most common row.",
    mistakes: [
      "Using Figure 503-7A for an undivided or urban road. The figure is for freeways and expressways; other roads are set project by project with the district.",
      "Choosing the 6-lane row for a 4-lane Interstate that has been widened only within the project."
    ]
  });

  H.define("mt-wsLength", {
    title: "Work zone length (mi)",
    group: "mot",
    what: "Length of the project or work zone where the reduced speed limit would apply, in miles.",
    where: "From the MOT plans: from the first reduced speed limit sign to the end of the work zone.",
    sketch: function (S) {
      var r = S.planRoad({ y: 56, lanes: [1, 1], lw: 20 });
      return S.svg(r.svg + H.motSpeedSign(S, 40, 6, 55) + S.ln(57, 46, 57, 56, "ink") +
        S.rect(110, 78, 140, 18, "hlf") + S.tx(180, 91, "work", { anchor: "middle", size: 10 }) +
        S.dim(57, 120, 280, 120, "L, work zone length (mi)", { side: 1, off: 6, ext: 18 }) +
        S.tx(282, 52, "END", { anchor: "end", size: 10, bold: true }), 320, 150,
        "Work zone length from the first speed sign to the end of the work");
    },
    caption: "Figure 503-7A note 1 recommends work-zone limits only when this is over ½ mile.",
    cite: "Figure 503-7A note 1",
    typical: "Interstate projects: several miles. Spot work: under ½ mile.",
    mistakes: ["Entering feet instead of miles."]
  });

  H.define("mt-wsLaneClosure", {
    title: "Lane closure?",
    group: "mot",
    what: "Yes if a travel lane is closed (or traffic crossed over) during the work. No if the work is on the shoulder or outside the travel lanes.",
    where: "From the MOT phasing and the traffic control plan for each phase.",
    sketch: function (S) {
      var r = S.planRoad({ y: 40, lanes: 2, lw: 24, cl: false });
      var d = "";
      for (var i = 0; i <= 5; i++) d += H.motDrum(S, 90 + i * 16, 88 - i * 4.8);
      for (var j = 1; j <= 7; j++) d += H.motDrum(S, 170 + j * 18, 64);
      return S.svg(r.svg + S.poly([[90, 88], [170, 64], [310, 64], [310, 88]], "hlf") + d +
        S.car(40, 76, 1) + S.arrow(54, 76, 80, 76, "ink") +
        S.tx(240, 81, "closed lane", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 130,
        "Right lane closed with drums");
    },
    caption: "Without a lane closure, work-zone limits are used only case by case.",
    cite: "Figure 503-7A note 1",
    typical: "Yes for most Interstate projects that need a reduced limit.",
    mistakes: ["Answering yes for shoulder-only work."]
  });

  H.define("mt-wsRuralInt", {
    title: "Rural interstate segment?",
    group: "mot",
    what: "Yes if the work zone is on a rural interstate segment. A speed reduction of up to 15 mph may then be made in one step; elsewhere a reduction larger than 10 mph needs two stages.",
    where: "From the urban area boundaries on the straight-line diagram or the district. Rural segments are outside urban limits.",
    sketch: function (S) {
      var r = S.planRoad({ y: 50, lanes: 2, lw: 20, cl: false });
      return S.svg(r.svg + S.tree(30, 30, 8) + S.tree(80, 26, 7) + S.tree(250, 120, 8) + S.tree(290, 116, 7) +
        H.motSpeedSign(S, 130, 4, 70) + S.arrow(170, 24, 200, 24, "hl") + H.motSpeedSign(S, 206, 4, 55) +
        S.tx(160, 140, "one step of up to 15 mph", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Rural interstate with a 70 to 55 mph speed reduction");
    },
    caption: "15 mph single-step limit on rural interstate segments; 10 mph elsewhere.",
    cite: "503-3.04(01) item 1",
    typical: "Yes for rural Interstate projects; no for urban Interstates and other roads.",
    mistakes: ["Applying the 15-mph allowance to an urban Interstate or a non-Interstate highway."]
  });

  H.define("mt-wsProposed", {
    title: "Proposed work-site speed limit (mph, optional)",
    group: "mot",
    what: "The lowest speed limit you propose for the work area. Leave blank to use the Figure 503-7A value. The page checks that it is at least 10 mph below the posted speed and whether the reduction needs two stages.",
    where: "From discussion with the district Traffic Engineer and the District Technical Services or Construction office, which authorizes work-site limits in writing.",
    sketch: function (S) {
      var r = S.planRoad({ y: 70, lanes: [1, 1], lw: 20 });
      return S.svg(r.svg + H.motSpeedSign(S, 30, 16, 65) + H.motSpeedSign(S, 130, 16, 55) + H.motSpeedSign(S, 230, 16, 45) +
        S.rect(226, 4, 42, 56, "hlf") + S.tx(247, 13, "WORKSITE", { anchor: "middle", size: 6.5, bold: true }) +
        S.arrow(70, 36, 120, 36, "ink") + S.arrow(170, 36, 220, 36, "ink") +
        S.rect(200, 92, 100, 16, "pave2") + S.tx(250, 104, "work area", { anchor: "middle", size: 9.5 }) +
        S.tx(247, 140, "proposed limit", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Speed limit signs stepping down to the work-site limit");
    },
    caption: "The limit at the work area itself; a first-stage limit may come before it.",
    cite: "Figure 503-7A note 2; 503-7.01(02) item 1b",
    typical: "Freeways: 45 to 55 mph. Must be at least 10 mph below the posted speed.",
    mistakes: [
      "Proposing a limit only 5 mph below the posted speed. A work-site limit must be at least 10 mph below it.",
      "Dropping more than 10 mph (15 mph on a rural interstate) in one step without a first-stage limit."
    ]
  });

  H.define("mt-wsOp85", {
    title: "85th-percentile operating speed (mph, optional)",
    group: "mot",
    what: "The speed at or below which 85% of free-flowing vehicles travel before the work zone. Leave blank if not known.",
    where: "From a speed study or probe data, or ask the district traffic office.",
    sketch: function (S) {
      var hs = [8, 18, 34, 52, 60, 44, 24, 10], out = "";
      for (var i = 0; i < hs.length; i++) out += S.rect(60 + i * 26, 120 - hs[i] * 1.5, 22, hs[i] * 1.5, "pave");
      out += S.ln(60, 120, 280, 120, "ink");
      out += S.ln(224, 20, 224, 124, "hl") + S.tx(228, 30, "85th percentile", { size: 10.5, cls: "hl", bold: true });
      out += S.tx(170, 140, "speed (mph) →", { anchor: "middle", size: 10, cls: "muted" });
      return S.svg(out, 320, 150, "Speed distribution with the 85th percentile marked");
    },
    caption: "85% of vehicles travel at or below this speed.",
    cite: "503-3.04(01)",
    typical: "Often 5 to 10 mph above the posted speed on freeways.",
    mistakes: ["Entering the average speed. Use the 85th percentile."]
  });

  H.pages("mot/wz-speed.html", {
    posted: ["mt-posted", "Here: selects the Figure 503-7A column (50 to 70 mph) and sets the design speed and staging checks."],
    method: "mt-wsMethod",
    rint: "mt-wsRuralInt",
    len: "mt-wsLength",
    lc: "mt-wsLaneClosure",
    Vcz: ["mt-czSpeed", "Here: checked against the posted speed (desirably equal or higher, generally not more than 10 mph lower) and against the work-zone limit, which should not exceed it (503-7.01(02))."],
    ws: "mt-wsProposed",
    op85: "mt-wsOp85"
  });
})(window.IDMHelp);

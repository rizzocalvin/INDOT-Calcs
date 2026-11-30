/*
 * Input help shared by the Maintenance of Traffic calculators (IDM Chapter 503).
 * Page-specific entries are in help/defs-mot-<page>.js.
 * See js/help.js for the field list and the sketch toolkit (S).
 */
(function (H) {
  "use strict";

  function speedSign(S, x, y, v) {
    return S.rect(x, y, 34, 40, "glass", 3) + '<rect x="' + x + '" y="' + y + '" width="34" height="40" rx="3" class="ink"/>' +
      S.tx(x + 17, y + 11, "SPEED", { anchor: "middle", size: 6.5 }) + S.tx(x + 17, y + 18, "LIMIT", { anchor: "middle", size: 6.5 }) +
      S.tx(x + 17, y + 34, String(v), { anchor: "middle", size: 13, bold: true });
  }
  function drum(S, x, y) { return S.rect(x - 3, y - 3, 6, 6, "hlf") + '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="6" height="6" class="hl thin"/>'; }
  H.motDrum = drum;
  H.motSpeedSign = speedSign;

  H.define("mt-posted", {
    title: "Existing posted speed limit (mph)",
    group: "mot",
    what: "The regulatory speed limit posted on the road before construction, in advance of the work zone. Do not enter a reduced work-zone or work-site speed limit.",
    where: "Take it from the existing speed limit signs, the straight-line diagram or the district traffic office. 503-3.04(03) bases taper lengths on the permanently posted speed in advance of the construction zone (70 mph on interstates and freeways).",
    sketch: function (S) {
      var r = S.planRoad({ y: 70, lanes: [1, 1], lw: 22 });
      return S.svg(r.svg + speedSign(S, 30, 14, 55) + S.ln(47, 54, 47, 68, "ink") +
        S.car(110, 103, 1) + S.arrow(124, 103, 170, 103, "ink") +
        S.rect(230, 92, 70, 22, "hlf2") + S.tx(265, 107, "work zone", { anchor: "middle", size: 10 }) +
        S.tx(30, 140, "Posted speed in advance of the work zone", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Speed limit sign in advance of a work zone");
    },
    caption: "The speed limit drivers see before they reach the work zone.",
    cite: "503-3.04(01), 503-3.04(03), Figure 503-7A",
    typical: "Interstates 55 to 70 mph; rural state routes 45 to 60 mph; urban streets 25 to 45 mph.",
    mistakes: [
      "Entering the reduced work-zone speed limit instead of the permanent posted speed.",
      "On interstates and freeways, expecting a lower posted speed to shorten the taper: 503-3.04(03) bases freeway tapers on 70 mph regardless of the posted speed."
    ]
  });

  H.define("mt-czSpeed", {
    title: "Construction-zone design speed (mph)",
    group: "mot",
    what: "The design speed chosen for the geometric elements through the work zone: crossovers, runarounds, temporary roads, device spacing, clear zone and barrier flares. It is shown on the MOT plan sheets for each phase.",
    where: "Set it with the district traffic engineer (503-3.04(01)). It should desirably match or exceed the current posted speed and generally be no more than 10 mph below it. It is not the work-zone speed limit, which is set separately (503-7.01).",
    sketch: function (S) {
      var r = S.planRoad({ y: 50, lanes: [1, 1], lw: 22 });
      var d = "";
      for (var x = 140; x <= 300; x += 20) d += drum(S, x, 72);
      return S.svg(r.svg + d + S.car(60, 83, 1) + S.arrow(74, 83, 120, 83, "hl") +
        S.tx(96, 112, "V (construction zone)", { anchor: "middle", cls: "hl", bold: true, size: 10.5 }) +
        S.tx(10, 140, "Design speed for the temporary geometry, ≥ posted − 10 mph", { size: 10, cls: "muted" }), 320, 150,
        "Vehicle approaching a channelized work zone at the construction-zone design speed");
    },
    caption: "Design speed for the work-zone geometry, set per phase.",
    cite: "503-3.04(01); used by Figures 503-3B, 503-3C, 503-3D, 503-3E and 503-7F",
    typical: "Equal to the posted speed, or up to 10 mph lower. If the 85th-percentile speed is well above the posted speed, consider a higher design speed.",
    mistakes: [
      "Using the work-site speed limit as the design speed. The design speed comes first; the speed limit is then chosen considering it.",
      "Dropping more than 10 mph below the posted speed in one step (15 mph on a rural interstate): a larger reduction must be made in two stages."
    ]
  });

  H.define("mt-road", {
    title: "Road type",
    group: "mot",
    what: "The kind of facility the work zone is on. It sets the advance warning sign spacing (Figure 503-7B) and whether the interstate and freeway rules apply.",
    where: "Interstate or other freeway: full access control. Expressway: divided, partial access control. Rural highway: outside urban limits. Urban street: inside urban limits (sign spacing then depends on the posted speed).",
    sketch: function (S) {
      var a = S.planRoad({ x1: 10, x2: 150, y: 40, lanes: 2, lw: 16, cl: false });
      var b = S.planRoad({ x1: 10, x2: 150, y: 86, lanes: 2, lw: 16, cl: false });
      var c = S.planRoad({ x1: 170, x2: 310, y: 56, lanes: [1, 1], lw: 18 });
      return S.svg(a.svg + b.svg + c.svg +
        S.tx(80, 136, "freeway / expressway", { anchor: "middle", size: 10, cls: "hl", bold: true }) +
        S.tx(240, 136, "rural or urban highway", { anchor: "middle", size: 10, cls: "hl", bold: true }), 320, 150,
        "Divided freeway compared with a two-lane highway");
    },
    caption: "Freeways and expressways use the longest sign spacing.",
    cite: "Figure 503-7B; 503-3.04(03); 503-7.01(03)",
    typical: "Freeway/expressway: 1000, 1600 and 2600 ft between signs. Rural: 500 ft. Urban: 200 ft (45 mph or lower) or 350 ft (50 mph or higher).",
    mistakes: [
      "Calling a divided highway with at-grade intersections a freeway. The 70-mph taper rule applies to interstates and other freeways only."
    ]
  });

  H.define("mt-opSpeed", {
    title: "Average operating speed (mph, optional)",
    group: "mot",
    what: "The average speed traffic actually travels before the work zone, if it is known to be higher than the speed the taper would otherwise use. Leave blank if unknown.",
    where: "From a speed study, probe data or the district. 503-3.04(03): if average operating speeds exceed 70 mph on a freeway, or the posted speed on other roads, use that speed for the taper length.",
    sketch: function (S) {
      var r = S.planRoad({ y: 50, lanes: [1, 1], lw: 22 });
      return S.svg(r.svg + S.car(70, 83, 1) + S.car(150, 83, 1) + S.car(230, 83, 1) +
        S.arrow(84, 83, 120, 83, "hl") + S.arrow(164, 83, 200, 83, "hl") +
        S.tx(160, 120, "measured average speed", { anchor: "middle", cls: "hl", bold: true, size: 10.5 }), 320, 140,
        "Several vehicles travelling at the measured average speed");
    },
    caption: "Used only when it is higher than the posted (or 70 mph freeway) basis.",
    cite: "503-3.04(03) item 1",
    typical: "Blank in most cases.",
    mistakes: ["Entering a lower operating speed to shorten a taper. A shorter freeway merge taper needs a level 2 design exception (503-3.04(03))."]
  });
})(window.IDMHelp);

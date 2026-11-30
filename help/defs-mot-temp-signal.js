/* Input help: Temporary Signal Timing (One-Lane, Two-Way), mot/temp-signal.html. See js/help.js. */
(function (H) {
  "use strict";

  // ---------------------------------------------------------------- helpers
  // Plan of a one-lane, two-way section: two-lane road, lower lane closed between x1 and x2.
  // Returns svg text; stop bars at x1 (direction 1, lower lane) and x2 (direction 2, upper lane).
  function oneLane(S, o) {
    o = o || {};
    var x1 = o.x1 || 90, x2 = o.x2 || 230, y = o.y || 48, lw = 24;
    var r = S.planRoad({ y: y, lanes: [1, 1], lw: lw });
    var out = r.svg;
    // work area in the lower lane, short tapers at each end
    out += S.poly([[x1 + 6, y + 2 * lw], [x1 + 24, y + lw + 2], [x2 - 24, y + lw + 2], [x2 - 6, y + 2 * lw]], "obj");
    out += S.tx((x1 + x2) / 2, y + lw + 16, "work area", { anchor: "middle", size: 9.5 });
    // stop bars and signals
    out += S.ln(x1, y + lw + 1, x1, y + 2 * lw - 1, "ink") + S.ln(x2, y + 1, x2, y + lw - 1, "ink");
    out += sig(S, x1 - 4, y + 2 * lw + 6) + sig(S, x2 - 4, y - 24);
    return { svg: out, y: y, lw: lw, x1: x1, x2: x2 };
  }
  function sig(S, x, y) {
    return S.rect(x, y, 8, 18, "obj", 1) + S.circle(x + 4, y + 4, 2, "ink-f") + S.circle(x + 4, y + 9, 2, "ink-f") + S.circle(x + 4, y + 14, 2, "ink-f");
  }

  // ---------------------------------------------------------------- definitions
  H.define("mt-sigClass", {
    title: "Functional class of the road",
    group: "mot",
    what: "The class of the road where the one-lane, two-way signal operates. It sets the minimum green (15 s major arterial, 10 s minor arterial or collector) and the maximum green (90 s arterials, 40 s collectors).",
    where: "From the INDOT functional classification map or the project's design criteria (the class used for the permanent design).",
    sketch: function (S) {
      var a = S.planRoad({ x1: 10, x2: 310, y: 18, lanes: [2, 2], lw: 9 });
      var b = S.planRoad({ x1: 10, x2: 310, y: 70, lanes: [1, 1], lw: 10, grass: false });
      var c = S.planRoad({ x1: 10, x2: 310, y: 108, lanes: [1, 1], lw: 8, grass: false });
      return S.svg(a.svg + b.svg + c.svg +
        S.tx(314, 36, "major arterial: min 15 s, max 90 s", { anchor: "end", size: 9.5, cls: "hl", bold: true }) +
        S.tx(314, 84, "minor arterial: min 10 s, max 90 s", { anchor: "end", size: 9.5, cls: "hl", bold: true }) +
        S.tx(314, 120, "collector: min 10 s, max 40 s", { anchor: "end", size: 9.5, cls: "hl", bold: true }), 320, 140,
        "Major arterial, minor arterial and collector with their minimum and maximum greens");
    },
    caption: "The class sets the green time limits for both phases.",
    cite: "503-7.04(02) item 6b(2) and 6b(3)",
    typical: "State highways are usually arterials. County roads and city streets used for the one-lane section are often collectors.",
    mistakes: [
      "Choosing a collector for a minor arterial: the maximum green drops from 90 s to 40 s, so a busy approach may not clear its queue.",
      "Using a lower minimum green without a reason: FHWA Signal Timing Manual Table 5-1 allows lower values only by engineering judgment."
    ]
  });

  H.define("mt-sigVol", {
    title: "Peak-hour volume, each direction (vph)",
    group: "mot",
    what: "The peak-hour volume approaching the one-lane section in one direction, during construction. Enter direction 1 and direction 2 separately.",
    where: "From a turning-movement or tube count, or the directional design-hour volume (DHV × D) from the traffic forecast. Use the volume expected while the signal is in place, including any traffic diverted to or from the route.",
    sketch: function (S) {
      var r = S.planRoad({ y: 48, lanes: [1, 1], lw: 24 });
      return S.svg(r.svg + S.car(60, 84, 1) + S.car(100, 84, 1) + S.car(260, 60, -1) + S.car(220, 60, -1) +
        S.arrow(120, 84, 170, 84, "hl") + S.arrow(200, 60, 150, 60, "hl") +
        S.tx(20, 122, "direction 1: v1 vph →", { size: 10.5, cls: "hl", bold: true }) +
        S.tx(300, 36, "← direction 2: v2 vph", { anchor: "end", size: 10.5, cls: "hl", bold: true }), 320, 140,
        "Two-lane road with traffic in both directions; each direction's peak-hour volume is entered");
    },
    caption: "One peak-hour volume for each approach to the one-lane section.",
    cite: "503-7.04(02) item 6b(3): vehicles in the queue = peak-hour volume ÷ cycles per hour",
    typical: "A few hundred vph per direction on a two-lane rural highway. Busy approaches need longer greens and longer cycles.",
    mistakes: [
      "Entering the two-way volume (or AADT) instead of one direction's peak-hour volume.",
      "Using a volume from before construction when traffic will divert to or from the route."
    ]
  });

  H.define("mt-sigDist", {
    title: "Stop bar to stop bar distance (ft)",
    group: "mot",
    what: "The distance from the stop bar at one end of the one-lane section to the stop bar at the other end. Traffic released on one end must travel this distance before the other direction can go.",
    where: "Measure it on the MOT plan: the length of the closure plus the distance from each end of the work area back to its signal. The IDM calls it the distance from signal to signal.",
    sketch: function (S) {
      var p = oneLane(S, { x1: 70, x2: 250 });
      return S.svg(p.svg + S.dim(p.x1, 126, p.x2, 126, "distance d (ft)", { side: -1, ext: 50 }) +
        S.tx(p.x1 - 6, 120, "stop bar", { anchor: "end", size: 9 }) + S.tx(p.x2 + 6, 120, "stop bar", { size: 9 }), 320, 140,
        "One-lane section with the distance between the two stop bars dimensioned");
    },
    caption: "Signal to signal: sets the all-red clearance time.",
    cite: "503-7.04(02) item 6b(5): T = distance ÷ (1.467 × operating speed)",
    typical: "A few hundred feet for a bridge lane closure; longer for a long closure.",
    mistakes: [
      "Measuring only the work area. The distance runs from stop bar to stop bar.",
      "Leaving the signals far from the work area: every extra foot adds all-red time and lengthens the cycle."
    ]
  });

  H.define("mt-sigSpeed", {
    title: "Average operating speed through the work zone (mph)",
    group: "mot",
    what: "The average speed of traffic travelling through the one-lane section. Used with the distance to compute the all-red clearance time.",
    where: "503-7.04(02) item 6b(5): it depends on truck volume, work zone length, lane width, shoulder width, barrier offset and pavement condition, and can be estimated at 25 mph.",
    sketch: function (S) {
      var p = oneLane(S, { x1: 60, x2: 260 });
      return S.svg(p.svg + S.car(120, p.y + 12, 1) + S.arrow(134, p.y + 12, 200, p.y + 12, "hl") +
        S.tx(160, 136, "average speed through the one-lane section", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 140,
        "Vehicle travelling through the open lane past the work area");
    },
    caption: "Lower speeds give longer all-red times.",
    cite: "503-7.04(02) item 6b(5)",
    typical: "25 mph (the IDM estimate). Use a lower value for narrow lanes, barrier close to the lane or heavy trucks.",
    mistakes: [
      "Entering the posted speed limit. Traffic through a one-lane section usually moves much slower, and a higher speed gives too short an all-red."
    ]
  });

  H.define("mt-sigMonths", {
    title: "Expected duration at the location (months, optional)",
    group: "mot",
    what: "How long the temporary signal is expected to be needed at this one location. Used only for the portable versus fixed signal comparison.",
    where: "From the construction schedule or phasing plan: the time the one-lane, two-way operation is in place at this location.",
    sketch: function (S) {
      var x0 = 30, px = 30, out = "";
      out += S.rect(x0, 60, 8 * px, 22, "pave2");
      out += S.rect(x0, 60, 2.5 * px, 22, "hlf2");
      for (var m = 0; m <= 8; m++) out += S.ln(x0 + m * px, 82, x0 + m * px, 88, "ink thin") + S.tx(x0 + m * px, 100, String(m), { anchor: "middle", size: 9.5 });
      out += S.ln(x0 + 4 * px, 48, x0 + 4 * px, 92, "ink") + S.tx(x0 + 4 * px, 42, "4 months", { anchor: "middle", size: 10, bold: true });
      out += S.tx(x0 + 1.25 * px, 76, "need", { anchor: "middle", size: 9.5 });
      out += S.tx(x0 + 2 * px, 124, "under 4 months: portable usually cheaper", { anchor: "middle", size: 10, cls: "hl", bold: true });
      return S.svg(out + S.tx(x0 + 8 * px, 100, "months", { size: 9.5, anchor: "start" }), 320, 140,
        "Timeline in months with the expected duration highlighted and the 4-month mark");
    },
    caption: "Under 4 months at one location, a portable signal is typically less expensive.",
    cite: "503-7.04(02) item 3a",
    typical: "Bridge deck patching: weeks. Bridge replacement in phases: one or two construction seasons.",
    mistakes: [
      "Entering the whole contract duration when the signal moves between several locations: the rule is per location."
    ]
  });

  H.define("mt-sigService", {
    title: "Cost to bring electric service for a fixed signal ($, optional)",
    group: "mot",
    what: "The estimated cost to bring electric service to the location so a fixed (pole-mounted) temporary signal can run. Used only for the portable versus fixed comparison.",
    where: "From the electric service provider or the district (see 502-3.04(07) for coordinating with the provider). Leave blank if not known yet.",
    sketch: function (S) {
      var out = S.ln(40, 30, 40, 120, "ink") + S.ln(30, 36, 50, 36, "ink") + S.tx(40, 134, "utility pole", { anchor: "middle", size: 9.5 });
      out += S.path("M40,36 C110,70 190,70 262,40", "hl");
      out += S.ln(262, 40, 262, 120, "ink") + sig(S, 266, 44) + S.tx(262, 134, "fixed temporary signal", { anchor: "middle", size: 9.5 });
      out += S.tx(150, 90, "cost of service: over $5,000", { anchor: "middle", size: 10.5, cls: "hl", bold: true });
      out += S.tx(150, 104, "→ portable usually cheaper", { anchor: "middle", size: 10.5, cls: "hl", bold: true });
      return S.svg(out, 320, 140, "Power line from a utility pole to a fixed temporary signal");
    },
    caption: "Portable signals run on battery and solar power, so they need no service.",
    cite: "503-7.04(02) item 3a",
    typical: "Low where existing service is next to the site; several thousand dollars or more at a rural bridge.",
    mistakes: [
      "Comparing only rental cost: the service cost is the IDM's second test for choosing a portable signal."
    ]
  });

  // ---------------------------------------------------------------- page map
  H.pages("mot/temp-signal.html", {
    cls: "mt-sigClass",
    v1: ["mt-sigVol", "Here: direction 1, the approach whose lane is closed (it stops at the first stop bar and travels through the open lane of the opposing direction)."],
    v2: ["mt-sigVol", "Here: direction 2, the approach that keeps its own lane through the one-lane section."],
    dist: "mt-sigDist",
    vwz: "mt-sigSpeed",
    spd: ["mt-posted", "Here: the approach speed limit, which sets the yellow change interval: 4 s at 45 mph or less and 5 s at 50 mph or more (503-7.04(02) item 6b(4), stated for rural state highways)."],
    months: "mt-sigMonths",
    svc: "mt-sigService"
  });
})(window.IDMHelp);

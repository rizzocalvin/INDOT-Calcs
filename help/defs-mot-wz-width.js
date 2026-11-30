/* Input help: Work-Zone Lane & Shoulder Widths page (mot/wz-width.html). See js/help.js. */
(function (H) {
  "use strict";

  // One direction of a temporary cross section, looking ahead: left slope, left shoulder,
  // two lanes, right shoulder, shoulder break, right slope. hl: "sh" | "break" | "extra" | "barrier".
  function sec(S, hl) {
    var y = 84, t = 8, out = "";
    out += S.poly([[0, 116], [30, y + t], [290, y + t], [320, 116], [320, 150], [0, 150]], "earth");
    out += S.rect(44, y, 36, t, hl === "sh" ? "hlf2" : "pave2") + S.rect(220, y, 36, t, hl === "sh" ? "hlf2" : "pave2");
    out += S.rect(80, y, 140, t, "pave");
    out += S.rect(148, y - 1.5, 4, 2.5, "lanef");
    out += S.pline([[14, 112], [44, y], [256, y], [270, y], [300, 112]], "edge");
    out += S.tx(115, y - 6, "lane", { anchor: "middle", size: 10, cls: "muted" }) + S.tx(185, y - 6, "lane", { anchor: "middle", size: 10, cls: "muted" });
    return out;
  }
  function tcb(S, x, y, cls) { return S.poly([[x, y], [x + 14, y], [x + 10, y - 26], [x + 4, y - 26]], cls || "obj"); }

  H.define("mt-wdFacility", {
    title: "Facility type",
    group: "mot",
    what: "The kind of temporary roadway the traffic uses: a freeway (Interstate or other), a divided non-freeway, an undivided highway, a runaround (road closure with diversion), or a median crossover with one lane one-way or several lanes.",
    where: "From the MOT phasing. It selects the minimum lane and shoulder widths in 503-3.04(02) items 1 to 5.",
    sketch: function (S) {
      var a = S.planRoad({ x1: 10, x2: 150, y: 30, lanes: 2, lw: 14, cl: false });
      var b = S.planRoad({ x1: 10, x2: 150, y: 76, lanes: 2, lw: 14, cl: false });
      var c = S.planRoad({ x1: 170, x2: 310, y: 50, lanes: [1, 1], lw: 18 });
      return S.svg(a.svg + b.svg + c.svg + S.path("M180,86 C210,130 270,130 300,86", "hl") +
        S.tx(80, 140, "freeway / divided", { anchor: "middle", size: 10, cls: "hl", bold: true }) +
        S.tx(240, 140, "undivided / runaround", { anchor: "middle", size: 10, cls: "hl", bold: true }), 320, 150,
        "Divided highway and a two-lane road with a runaround");
    },
    caption: "Each type has its own minimum lane and shoulder width.",
    cite: "503-3.04(02) items 1 to 5",
    typical: "Freeway 11/2 ft; divided 11/2 ft; undivided 10/1 ft; runaround 12/6 ft; crossover 16/5 ft (one lane) or 12/5 ft.",
    mistakes: ["Checking a median crossover against the freeway widths. Crossovers need wider lanes and 5-ft shoulders."]
  });

  H.define("mt-wdInterstate", {
    title: "Interstate?",
    group: "mot",
    what: "Yes if the road is an Interstate. A lane narrower than 11 ft on an Interstate needs an IHCP exception, and the AADT capacity trigger applies to non-Interstate roads only.",
    where: "From the route designation.",
    sketch: function (S) {
      return S.svg(S.path("M130,30 L190,30 C196,60 196,90 160,120 C124,90 124,60 130,30 Z", "hl") +
        S.tx(160, 82, "I", { anchor: "middle", size: 34, cls: "hl", bold: true }) +
        S.tx(160, 142, "Interstate route", { anchor: "middle", size: 10.5, cls: "muted" }), 320, 150,
        "Interstate route shield");
    },
    caption: "Interstate work zones also follow the IHCP closure schedules.",
    cite: "503-3.04(02); 503-3.02",
    typical: "Yes for I-routes; no for US and state routes, including other freeways.",
    mistakes: ["Answering yes for a non-Interstate freeway or expressway."]
  });

  H.define("mt-wdTotLanes", {
    title: "Total lanes on the facility",
    group: "mot",
    what: "Number of through lanes on the existing road, both directions together. It selects the AADT threshold for a capacity analysis: over 12,000 for a two-lane highway, over 30,000 for 4 or more lanes.",
    where: "From the existing typical section.",
    sketch: function (S) {
      var r = S.planRoad({ y: 30, lanes: [2, 2], lw: 20 });
      return S.svg(r.svg + S.dim(290, r.top, 290, r.bottom, "4 lanes", { side: -1, off: 6 }), 320, 130,
        "Four-lane road with all lanes counted");
    },
    caption: "Count both directions.",
    cite: "503-3.04(02)",
    typical: "2 or 4; 6 or more on urban freeways.",
    mistakes: ["Entering the lanes in one direction only."]
  });

  H.define("mt-wdOffset", {
    title: "Shoulder or barrier offset (ft)",
    group: "mot",
    what: "Width from the edge of the temporary travel lane to the edge of the usable shoulder, or to the face of temporary barrier, guardrail or wall, on that side.",
    where: "From the MOT typical sections for the phase. Measure from the lane line (not the old edge line) to the barrier face or shoulder edge.",
    sketch: function (S) {
      return S.svg(sec(S, "sh") + S.dim(44, 64, 80, 64, "left", { side: -1, off: 5 }) + S.dim(220, 64, 256, 64, "right", { side: -1, off: 5 }) +
        S.ln(44, 66, 44, 84, "thin muted") + S.ln(80, 66, 80, 84, "thin muted") + S.ln(220, 66, 220, 84, "thin muted") + S.ln(256, 66, 256, 84, "thin muted"), 320, 150,
        "Cross section with the left and right offsets highlighted");
    },
    caption: "One value for each side of the lanes maintained.",
    cite: "503-3.04(02) items 1 to 5 and 7",
    typical: "2 ft on freeways and divided highways (1 ft at freeway bridges under the item 1 allowance); 1 ft on undivided highways.",
    mistakes: [
      "Measuring to the back of the barrier or the shoulder break.",
      "Entering a left shoulder for an undivided road where the left side is the centerline: leave it blank."
    ]
  });

  H.define("mt-wdBarrier", {
    title: "Temporary barrier along the travel way",
    group: "mot",
    what: "Which side of the maintained lanes has temporary barrier, guardrail or wall. On those sides the offset must be at least 2 ft.",
    where: "From the MOT plans for the phase.",
    sketch: function (S) {
      return S.svg(sec(S, "") + tcb(S, 242, 84, "hlf2") + S.dim(220, 46, 242, 46, "≥ 2 ft", { side: -1, off: 5 }) +
        S.ln(220, 48, 220, 84, "thin muted") + S.ln(242, 48, 242, 84, "thin muted") +
        S.tx(276, 70, "TCB", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Temporary concrete barrier beside the right lane");
    },
    caption: "Barrier offset is measured from the lane edge to the barrier face.",
    cite: "503-3.04(02) item 7",
    typical: "Right side for a lane closure with TCB; both sides in a crossover with TCB between directions.",
    mistakes: ["Placing barrier on the lane line with no offset."]
  });

  H.define("mt-wdBreak", {
    title: "Edge of lane to shoulder break (ft, optional)",
    group: "mot",
    what: "Distance from the edge of the temporary travel lane to the point where the shoulder breaks down to the side slope.",
    where: "From the MOT typical sections or field measurements.",
    sketch: function (S) {
      return S.svg(sec(S, "") + S.circle(270, 84, 3, "hl-f") + S.dim(220, 60, 270, 60, "≥ 4 ft", { side: -1, off: 5 }) +
        S.ln(220, 62, 220, 84, "thin muted") + S.ln(270, 62, 270, 84, "thin muted") +
        S.tx(276, 100, "break", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Shoulder break point measured from the lane edge");
    },
    caption: "At least 4 ft from the edge of the travel lane.",
    cite: "503-3.04(02) item 8",
    typical: "4 ft or more.",
    mistakes: ["Measuring from the old edge line instead of the temporary lane edge."]
  });

  H.define("mt-wdExtra", {
    title: "Appurtenance-free width beyond the shoulders (ft, optional)",
    group: "mot",
    what: "Extra width outside the shoulders that is clear of signs, barrier, drums and other appurtenances, so a wide load could use it. Added to the lanes and shoulders to get the clear travel width.",
    where: "From the MOT typical sections. Usually 0 when barrier or devices line the shoulder edge.",
    sketch: function (S) {
      return S.svg(sec(S, "") + S.rect(256, 54, 20, 30, "hlf") + S.dim(256, 46, 276, 46, "free", { side: -1, off: 5 }) +
        S.dim(44, 30, 276, 30, "clear travel width", { side: -1, off: 5, cls: "dimc" }), 320, 150,
        "Clear area beyond the shoulder added to the clear travel width");
    },
    caption: "Clear travel width = lanes + shoulders + appurtenance-free area.",
    cite: "503-3.04(02) item 6",
    typical: "0 ft.",
    mistakes: ["Counting width behind barrier or drums."]
  });

  H.define("mt-wdBridge", {
    title: "At a bridge or its approach?",
    group: "mot",
    what: "Yes if the section checked is on a bridge or its approach. On a freeway, an 11-ft lane with a 1-ft shoulder or barrier offset may then be used when the available width is in the item 1a range or the IHCP closure schedule does not allow a lane reduction.",
    where: "From the plans: the bridge limits and approach slabs.",
    sketch: function (S) {
      var r = S.planRoad({ y: 46, lanes: 2, lw: 22, cl: false });
      return S.svg(r.svg + S.rect(110, 38, 110, 60, "hlf") + S.ln(110, 42, 220, 42, "barrier") + S.ln(110, 94, 220, 94, "barrier") +
        S.tx(165, 120, "bridge and approaches", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 130,
        "Freeway lanes crossing a bridge");
    },
    caption: "Freeway only.",
    cite: "503-3.04(02) item 1",
    typical: "No for most of the work zone; yes for checks at bridge decks.",
    mistakes: ["Using the 1-ft offset along the whole work zone. It applies only at bridges and their approaches."]
  });

  H.define("mt-wdIhcp", {
    title: "IHCP closure schedule does not allow a lane reduction?",
    group: "mot",
    what: "Yes if the Interstate Highway Congestion Policy (IHCP) closure schedule does not allow the number of lanes to be reduced at the time of the work. On a freeway bridge or approach, this allows an 11-ft lane with a 1-ft offset.",
    where: "From the IHCP pre-approved lane closure and restriction times for the route (503-3.02), or the district.",
    sketch: function (S) {
      var r = S.planRoad({ y: 40, lanes: 2, lw: 24, cl: false });
      var d = "";
      for (var i = 0; i < 6; i++) d += H.motDrum(S, 150 + i * 26, 64);
      return S.svg(r.svg + d + S.ln(140, 46, 300, 82, "hl") + S.ln(140, 82, 300, 46, "hl") +
        S.tx(220, 116, "lane reduction not allowed", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 130,
        "Lane closure crossed out");
    },
    caption: "All lanes must stay open, so they are narrowed instead.",
    cite: "503-3.04(02) item 1b; 503-3.02",
    typical: "Yes on high-volume Interstates during peak periods.",
    mistakes: ["Answering yes without checking the IHCP schedule for the hours of work."]
  });

  H.pages("mot/wz-width.html", {
    fac: "mt-wdFacility",
    inter: "mt-wdInterstate",
    tot: "mt-wdTotLanes",
    aadt: ["aadt", "Here: current or construction-year AADT of the facility, compared with 12,000 (two-lane) or 30,000 (4 or more lanes) for the capacity-analysis trigger."],
    n: ["lanesPerDir", "Here: lanes kept open through the work zone in the direction checked."],
    lw: ["laneWidth", "Here: width of each temporary lane maintained through the work zone. Also sets the effective width with drums (lane width − 2 ft) for the tall-cone check."],
    offL: ["mt-wdOffset", "Here: left (median) side. Leave blank on an undivided road, runaround or two-way crossover where the left side is the centerline next to opposing traffic."],
    offR: ["mt-wdOffset", "Here: right (outside) side."],
    bar: "mt-wdBarrier",
    brk: "mt-wdBreak",
    extra: "mt-wdExtra",
    bridge: "mt-wdBridge",
    ihcp: "mt-wdIhcp"
  });
})(window.IDMHelp);

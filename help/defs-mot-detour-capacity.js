/* Input help: Detour Route Capacity page (IDM Figure 503-2A, 503-2.05(02) item 1d, 503-2.07). See js/help.js. */
(function (H) {
  "use strict";

  // Plan of a one-way direction of a detour road, traffic left to right, at y (top edge), n lanes.
  function road(S, y, n, hlLane) {
    return S.planRoad({ y: y, lanes: n, lw: 20, hlLane: hlLane }).svg;
  }
  // Two-way stop intersection: major road left-right, minor approach from the bottom with a stop bar.
  function twsc(S, hl) {
    var out = S.rect(0, 0, 320, 150, "grass");
    out += S.rect(0, 40, 320, 44, "pave") + S.ln(0, 40, 320, 40, "edge") + S.ln(0, 84, 320, 84, "edge");
    out += S.ln(0, 61, 130, 61, "cl") + S.ln(0, 63, 130, 63, "cl") + S.ln(190, 61, 320, 61, "cl") + S.ln(190, 63, 320, 63, "cl");
    out += S.rect(140, 84, 40, 66, "pave") + S.ln(140, 84, 140, 150, "edge") + S.ln(180, 84, 180, 150, "edge") + S.ln(160, 92, 160, 150, "cl");
    out += S.ln(161, 90, 180, 90, "ink");
    out += S.poly([[192, 96], [200, 92], [208, 96], [208, 104], [200, 108], [192, 104]], "obj") + S.tx(200, 103, "S", { anchor: "middle", size: 7 });
    var mc = hl === "conf" ? "hl" : "ink";
    out += S.car(60, 73, 1) + S.arrow(72, 73, 120, 73, mc) + S.car(270, 51, -1) + S.arrow(258, 51, 210, 51, mc);
    var ac = hl === "minor" ? "hl" : "ink";
    out += S.car(170, 128, "up") + S.arrow(170, 116, 170, 96, ac);
    return out;
  }

  H.define("mt-capPt", {
    title: "Trucks (%)",
    group: "mot",
    what: "The share of heavy vehicles in the peak-hour traffic on the detour, existing and detoured combined. Used to convert vehicles per hour to passenger-car equivalents.",
    where: "From classification counts in the INDOT Traffic Count Database System or the traffic forecast. Figure 503-2A capacities are in pce/hr/ln, so trucks must be converted; the conversion factor is from the Highway Capacity Manual, not the IDM.",
    sketch: function (S) {
      return S.svg(road(S, 50, 2) + S.car(50, 60, 1) + S.truck(130, 60, 1, "hlf2") + S.car(220, 60, 1) + S.car(90, 80, 1) + S.truck(200, 80, 1, "hlf2") +
        S.tx(160, 130, "trucks as a % of all vehicles", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Mixed traffic with trucks highlighted");
    },
    caption: "Trucks take more capacity than cars.",
    cite: "Figure 503-2A (capacities in pce/hr/ln)",
    typical: "5% to 15% on state routes; higher on Interstates and freight corridors. A detour of an Interstate can carry a high truck share.",
    mistakes: ["Entering 0 when the detoured route carries significant truck traffic, which understates demand."]
  });

  H.define("mt-capEt", {
    title: "Passenger-car equivalent of a truck, E<sub>T</sub>",
    group: "mot",
    notIDM: "The IDM gives capacities in passenger cars per hour but no truck factor. E<sub>T</sub> is from the Highway Capacity Manual.",
    what: "How many passenger cars one truck is worth. Demand in pce/hr = vph × (1 + P<sub>T</sub>(E<sub>T</sub> − 1)).",
    where: "Highway Capacity Manual heavy-vehicle factors. About 2.0 for level terrain on freeways and multilane highways; higher on grades. At signals and stop-controlled approaches the HCM uses similar values.",
    cite: "Highway Capacity Manual (not the IDM)",
    typical: "2.0 for level terrain; 3 or more on long upgrades.",
    mistakes: ["Using 1.0, which ignores trucks entirely."]
  });

  H.define("mt-capType", {
    title: "Roadway or control type",
    group: "mot",
    what: "The kind of road or traffic control that limits capacity on this part of the detour. Pick the controlling element: a stop-controlled approach or a signal usually governs over the open road between them.",
    where: "Figure 503-2A page 1 lists freeways, ramps, unsignalized divided and two-lane roads, signalized urban streets, roundabouts and all-way stops; page 2 gives two-way stop-controlled minor approaches. 503-2.05(02) item 1d: base a non-freeway leg on its traffic control, and use the lowest capacity estimate where a leg has several signals or stop-controlled approaches.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass") + S.rect(0, 60, 320, 30, "pave") + S.ln(0, 60, 320, 60, "edge") + S.ln(0, 90, 320, 90, "edge");
      out += S.rect(150, 0, 30, 150, "pave") + S.ln(150, 0, 150, 60, "edge") + S.ln(180, 0, 180, 60, "edge") + S.ln(150, 90, 150, 150, "edge") + S.ln(180, 90, 180, 150, "edge");
      out += S.rect(184, 30, 8, 22, "obj") + S.circle(188, 35, 2.5, "hl-f") + S.circle(188, 41, 2.5, "ink-f") + S.circle(188, 47, 2.5, "ink-f");
      out += S.rect(130, 56, 60, 38, "hlf");
      out += S.car(60, 75, 1) + S.arrow(72, 75, 120, 75, "ink");
      out += S.tx(196, 116, "signal controls this leg", { size: 10, cls: "hl", bold: true });
      out += S.tx(10, 140, "open road between: higher capacity", { size: 10, cls: "muted" });
      return S.svg(out, 320, 150, "Detour leg with a signalized intersection that controls capacity");
    },
    caption: "The lowest-capacity element on a leg governs.",
    cite: "Figure 503-2A; 503-2.05(02) item 1d",
    typical: "Rural two-lane detour: 1,700 pce/hr/ln unless a stop-controlled approach or signal is on the route.",
    mistakes: [
      "Checking only the open road between intersections when the detour turns at a stop sign.",
      "Using the freeway value for an urban freeway with close interchange spacing or heavy weaving; Figure 503-2A says it may be further reduced."
    ]
  });

  H.define("mt-capLanes", {
    title: "Lanes in the direction of the detour",
    group: "mot",
    what: "The number of through lanes that carry the detoured traffic in the direction being checked. Figure 503-2A capacities are per lane.",
    where: "Count on the detour route in the peak direction. For a roundabout or all-way stop, use the approach lanes that serve the detour movement. Not used for a two-way stop approach (the table is for a single-lane approach).",
    sketch: function (S) {
      return S.svg(road(S, 40, 2, 1) + S.car(80, 50, 1) + S.car(160, 70, 1) + S.arrow(174, 70, 220, 70, "ink") +
        S.dim(296, 40, 296, 80, "N = 2", { cls: "hl", side: -1 }), 320, 120,
        "Two lanes in one direction of travel");
    },
    caption: "Lanes in one direction only.",
    cite: "Figure 503-2A (pce/hr/ln)",
    typical: "1 on a two-lane road; 2 on a four-lane divided highway.",
    mistakes: ["Counting both directions. Volumes and lanes are for the direction of the detour."]
  });

  H.define("mt-capPerLane", {
    title: "Capacity per lane (pce/hr/ln)",
    group: "mot",
    what: "For types Figure 503-2A gives as a range (urban signalized street, roundabout, 4-leg all-way stop), the value to use within the range. Leave blank to use the low end.",
    where: "Urban signalized: varies with signals, phasing, timings, turn lanes and on-street parking; ask the District Traffic Engineer or Signal Systems Engineer for an estimate. Roundabout: NCHRP Report 672, Exhibit 4-6. All-way stop: HCM Chapter 20.",
    sketch: function (S) {
      var out = "", x0 = 30, x1 = 290, y = 60;
      out += S.ln(20, y, 300, y, "ink thin") + S.rect(x0, y - 12, x1 - x0, 24, "hlf");
      out += S.ln(x0, y - 18, x0, y + 18, "ink") + S.tx(x0, y - 24, "800", { anchor: "middle", size: 10.5 }) + S.tx(x0, y + 32, "blank = low end", { anchor: "start", size: 9.5, cls: "muted" });
      out += S.ln(x1, y - 18, x1, y + 18, "ink") + S.tx(x1, y - 24, "1,750", { anchor: "middle", size: 10.5 });
      out += S.ln(190, y - 18, 190, y + 18, "hl") + S.tx(190, y - 24, "entered", { anchor: "middle", size: 10.5, cls: "hl", bold: true });
      out += S.tx(160, 112, "Urban non-divided, signalized (Figure 503-2A)", { anchor: "middle", size: 10, cls: "muted" });
      return S.svg(out, 320, 122, "Capacity range from 800 to 1,750 with an entered value marked");
    },
    caption: "Pick a value within the figure's range, with a documented basis.",
    cite: "Figure 503-2A",
    typical: "Low end without better information; a signal capacity estimate from the district otherwise.",
    mistakes: ["Using the high end of the range without checking the signal timing and lane use."]
  });

  H.define("mt-capConf", {
    title: "Conflicting volume (pce/hr)",
    group: "mot",
    what: "For a two-way stop-controlled minor approach on the detour: the major-road traffic the minor-road vehicles must cross or merge with, in passenger cars per hour.",
    where: "From turning-movement counts at the intersection, converted to pce. The HCM defines the conflicting flow for each minor movement; for a simple estimate use the major-road through and turning volumes in both directions. Figure 503-2A page 2 tabulates 1 to 2,000 pce/hr; values between rows are interpolated on this page (not from the IDM).",
    sketch: function (S) {
      return S.svg(twsc(S, "conf") + S.tx(10, 30, "conflicting major-road flow", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Two-way stop intersection with major-road flows highlighted");
    },
    caption: "Major-road traffic the stopped minor-road vehicles must yield to.",
    cite: "Figure 503-2A page 2",
    typical: "300 to 1,200 pce/hr on a state route crossing.",
    mistakes: ["Entering only one direction of the major road when minor-road vehicles cross both."]
  });

  H.define("mt-capScen", {
    title: "Two-way stop column",
    group: "mot",
    what: "Which capacity column of Figure 503-2A page 2 to use: potential capacity, Scenario 1 or Scenario 2.",
    where: "Scenarios 1 and 2: the minor road has a single lane each way and the major road has a shared right/through lane and a left-turn lane in each direction. Scenario 1: 80% of the traffic goes through and 20% turns. Scenario 2: 50% through and 50% turning. Potential capacity is the table's base value without those adjustments.",
    sketch: function (S) {
      return S.svg(twsc(S, "minor") + S.tx(196, 136, "minor approach movements", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Two-way stop intersection with the minor approach highlighted");
    },
    caption: "Choose the column that matches the intersection layout and turning share.",
    cite: "Figure 503-2A page 2",
    typical: "Scenario 1 or 2 where the major road has left-turn lanes; potential capacity otherwise.",
    mistakes: ["Using Scenario 1 when half the minor-road traffic turns; Scenario 2 gives lower capacity at high conflicting volumes."]
  });

  H.define("mt-capExist", {
    title: "Existing peak-hour volume (vph)",
    group: "mot",
    what: "The traffic already using this part of the detour in the peak hour, in the direction being checked. For a two-way stop, the existing volume on the minor approach.",
    where: "From the INDOT Traffic Count Database System or turning-movement counts. 503-2.05(02) item 1d: use peak-hour volumes, and check weekend volumes if available (seasonal adjustment factors may be applied).",
    sketch: function (S) {
      return S.svg(road(S, 40, 1, 0) + S.car(70, 50, 1) + S.car(130, 50, 1) + S.car(190, 50, 1) + S.arrow(204, 50, 250, 50, "hl") +
        S.tx(160, 90, "existing peak-hour traffic", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 110,
        "Existing traffic on the detour road");
    },
    caption: "Peak-hour volume in one direction, before the detour.",
    cite: "503-2.05(02) item 1d",
    typical: "About 8% to 12% of AADT in the peak hour, split by direction.",
    mistakes: ["Entering the AADT instead of a peak-hour volume."]
  });

  H.define("mt-capDet", {
    title: "Detoured peak-hour volume added (vph)",
    group: "mot",
    what: "The peak-hour traffic from the closed highway that will use this part of the detour, in the same direction.",
    where: "The closed highway's peak-hour volume in that direction. 503-2.05(02) item 1d: it may be reduced by the amount likely to take other routes; check with District Technical Services on the amount of diversion. If several detour routes share the traffic, enter each route's share.",
    sketch: function (S) {
      return S.svg(road(S, 40, 1) + S.car(70, 50, 1) + S.car(110, 50, 1, "hlf2") + S.car(150, 50, 1) + S.car(190, 50, 1, "hlf2") + S.arrow(204, 50, 250, 50, "ink") +
        S.tx(160, 90, "added detoured traffic", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 110,
        "Detoured vehicles added to the existing traffic");
    },
    caption: "Added to the existing volume on the same segment.",
    cite: "503-2.05(02) item 1d",
    typical: "The closed road's directional peak-hour volume, less expected diversion.",
    mistakes: ["Adding both directions of the closed road to one direction of the detour."]
  });

  var segNote = function (i, extra) { return "Here: segment " + i + (extra ? ". " + extra : "."); };
  var map = { pt: "mt-capPt", et: "mt-capEt" };
  [1, 2, 3].forEach(function (i) {
    map["t" + i] = ["mt-capType", segNote(i, i > 1 ? "Choose \"not used\" to leave it out" : "")];
    map["n" + i] = ["mt-capLanes", segNote(i, "Shown for every type except a two-way stop approach")];
    map["c" + i] = ["mt-capPerLane", segNote(i, "Shown only for types given as a range")];
    map["k" + i] = ["mt-capConf", segNote(i, "Shown only for a two-way stop approach")];
    map["s" + i] = ["mt-capScen", segNote(i, "Shown only for a two-way stop approach")];
    map["e" + i] = ["mt-capExist", segNote(i)];
    map["x" + i] = ["mt-capDet", segNote(i)];
  });
  H.pages("mot/detour-capacity.html", map);
})(window.IDMHelp);

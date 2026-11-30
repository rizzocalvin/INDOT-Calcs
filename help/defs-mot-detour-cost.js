/* Input help: Detour User Cost page (IDM 503-2.07(02)). See js/help.js. */
(function (H) {
  "use strict";

  // Schematic plan: normal route left to right at y = 96 with a closed section, detour loop above.
  // hl: "closed" | "detour" | "veh" | "speedW" | "speedD"
  function plan(S, hl) {
    var y = 96, out = S.rect(0, 0, 320, 150, "grass");
    out += S.rect(6, y - 6, 308, 12, "pave") + S.ln(6, y, 314, y, "lane");
    out += S.rect(120, y - 6, 80, 12, hl === "closed" ? "hlf2" : "pave2");
    out += S.ln(120, y - 11, 120, y + 11, "ink") + S.ln(200, y - 11, 200, y + 11, "ink");
    out += S.tx(160, y + 24, "closed", { anchor: "middle", size: 10, cls: hl === "closed" ? "hl" : "", bold: hl === "closed" });
    var dc = hl === "detour" || hl === "speedD" ? "hl" : "ink";
    out += S.pline([[80, y - 6], [80, 34], [240, 34], [240, y - 6]], dc);
    out += S.head(166, 34, 1, 0, dc === "hl" ? "hl" : "ink");
    out += S.tx(160, 26, "detour route", { anchor: "middle", size: 10, cls: dc === "hl" ? "hl" : "", bold: dc === "hl" });
    return out;
  }

  H.define("mt-dcVeh", {
    title: "Vehicles detoured per day",
    group: "mot",
    what: "The number of vehicles per day that will use the detour instead of the closed road.",
    where: "Usually the AADT of the closed section, from the INDOT Traffic Count Database System, adjusted to the year of the closure. Reduce it by traffic expected to divert to other routes on its own, after checking with District Technical Services (503-2.05(02) item 1d). For an exit-ramp closure, delete the exit-ramp volume from the mainline volume (503-2.07(03) item 2).",
    sketch: function (S) {
      return S.svg(plan(S, "veh") + S.car(40, 99, 1) + S.car(60, 99, 1) + S.arrow(70, 99, 78, 99, "hl") +
        S.tx(10, 140, "Daily traffic that must take the detour", { size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Vehicles approaching a closed section and turning onto the detour");
    },
    caption: "All of these vehicles pay the extra time and distance.",
    cite: "503-2.07(02)",
    typical: "The AADT of the closed road, less any expected diversion.",
    mistakes: [
      "Using the two-way AADT when only one direction is detoured.",
      "Using a peak-hour volume. The equations give a daily cost, so enter vehicles per day."
    ]
  });

  H.define("mt-dcLw", {
    title: "Length of the closed section (mi)",
    group: "mot",
    what: "The distance along the normal route between the point where the detour leaves it and the point where the detour rejoins it. The IDM calls it the length of the work zone; it is the non-detour distance.",
    where: "Measure it on the plans or a map, from where the detour leaves the normal route to where it rejoins it, not just the length of the work.",
    sketch: function (S) {
      return S.svg(plan(S, "closed") + S.dim(80, 128, 240, 128, "normal-route length", { cls: "hl", side: 1, off: 2 }) +
        S.ln(80, 104, 80, 132, "thin muted") + S.ln(240, 104, 240, 132, "thin muted"), 320, 150,
        "Length of the normal route between the detour connections");
    },
    caption: "Measure between the same two points the detour connects.",
    cite: "503-2.07(02)",
    typical: "Slightly longer than the work limits.",
    mistakes: ["Entering only the length of the work when the detour leaves the route well before it. Both lengths must run between the same two points, or the extra distance is overstated."]
  });

  H.define("mt-dcSw", {
    title: "Average travel speed on the closed section (mph)",
    group: "mot",
    what: "The average speed traffic would travel over the closed section if it were open (the IDM's average travel speed through the work zone).",
    where: "Use the existing average running speed from a speed study or probe data, or the posted speed if nothing better is available.",
    sketch: function (S) {
      return S.svg(plan(S, "speedW") + S.car(150, 99, 1) + S.arrow(162, 99, 196, 99, "hl") +
        S.tx(160, 140, "average speed on the normal route", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Vehicle travelling on the normal route through the closed section");
    },
    caption: "Gives the travel time drivers would have had without the detour.",
    cite: "503-2.07(02)",
    typical: "Close to the posted speed on rural routes; lower on urban streets with signals.",
    mistakes: ["Using a speed higher than traffic actually travels, which makes the detour look worse than it is."]
  });

  H.define("mt-dcVot", {
    title: "Value of motorist time ($ per vehicle-hour)",
    group: "mot",
    what: "The cost of one hour of delay for one vehicle. It covers lost wages and lost free time.",
    where: "503-2.07(02): USDOT estimates $9 to $30 per hour per vehicle depending on local or intercity travel and personal or business trips. A value of $16 per hour per vehicle may be used.",
    cite: "503-2.07(02)",
    typical: "$16 per vehicle-hour (IDM). Higher toward $30 for intercity or business traffic.",
    mistakes: ["Using a value outside the $9 to $30 range without a documented reason."]
  });

  H.define("mt-dcVoc", {
    title: "Vehicle operating expense ($ per mile)",
    group: "mot",
    what: "The cost of driving one extra mile: fuel, maintenance and depreciation.",
    where: "503-2.07(02): use the most recent IRS standard mileage rate, for example $0.70 per mile for 2025. Check the IRS rate for the current year.",
    cite: "503-2.07(02)",
    typical: "$0.70 per mile (2025 IRS rate).",
    mistakes: ["Keeping an old IRS rate. The IDM asks for the most recent one."]
  });

  H.define("mt-dcDays", {
    title: "Closure duration (days)",
    group: "mot",
    what: "How many days the detour will be in place. The page multiplies the daily cost by this number and adds the cost of improvements.",
    where: "From the construction schedule or the incentive/disincentive days set for the closure. Leave blank to see the daily cost only.",
    cite: "503-2.07(02); 503-2.07(03) item 2 (user cost over the entire construction period); 503-2.05(02) item 1b",
    typical: "Weeks to a full season. A detour needed for no more than seven days may not be viable (503-2.05(02) item 1b).",
    mistakes: ["Counting working days instead of calendar days when the road stays closed every day."]
  });

  H.define("mt-dcLd", {
    title: "Detour length (mi)",
    group: "mot",
    what: "The length of the detour route from where it leaves the normal route to where it rejoins it.",
    where: "Measure along the signed detour on a map. Use the same two connection points as the closed-section length.",
    sketch: function (S) {
      return S.svg(plan(S, "detour") + S.tx(160, 52, "detour length", { anchor: "middle", size: 10.5, cls: "hl", bold: true }) +
        S.tx(10, 140, "Measured along the whole detour", { size: 10, cls: "muted" }), 320, 150,
        "Detour loop leaving the normal route before the closure and rejoining after");
    },
    caption: "The whole detour, from connection to connection.",
    cite: "503-2.07(02)",
    typical: "Longer than the closed section; often two to five times as long.",
    mistakes: ["Entering only the extra distance. Enter the full detour length; the page subtracts the closed-section length."]
  });

  H.define("mt-dcSd", {
    title: "Average detour travel speed (mph)",
    group: "mot",
    what: "The average speed traffic will travel over the whole detour, including slowing for turns, stops and signals along it.",
    where: "Estimate from the posted speeds and traffic control along the route, or from travel-time runs. The Highway Capacity Manual and HCS may be used to estimate travel times (503-2.07).",
    sketch: function (S) {
      return S.svg(plan(S, "speedD") + S.car(130, 34, 1) + S.arrow(142, 40, 190, 40, "hl") +
        S.tx(160, 70, "average detour speed", { anchor: "middle", size: 10.5, cls: "hl", bold: true }), 320, 150,
        "Vehicle travelling on the detour route");
    },
    caption: "Average over the whole detour, not the highest posted speed on it.",
    cite: "503-2.07(02); 503-2.07",
    typical: "Lower than the posted speed when the detour has stop signs or signals.",
    mistakes: ["Using the posted speed of the fastest leg, which understates the lost time."]
  });

  H.define("mt-dcImp", {
    title: "Cost of improvements along the detour ($)",
    group: "mot",
    what: "One-time cost of work needed so the detour can carry the traffic, such as repaving, widening or signal upgrades. Leave blank if none.",
    where: "From the designer's estimate. 503-2.07(02) says this cost must be included. Indiana law has specific reimbursement requirements when a county road is used as a detour; include them if they apply.",
    cite: "503-2.07(02); 503-2.05(02) item 1",
    typical: "0 for a state-route detour in good condition; signal timing changes, temporary signals, patching or widening otherwise.",
    mistakes: ["Leaving out county-road reimbursement or restoration costs when a local road is used."]
  });

  H.pages("mot/detour-cost.html", {
    veh: "mt-dcVeh",
    Lw: "mt-dcLw",
    Sw: "mt-dcSw",
    vot: "mt-dcVot",
    voc: "mt-dcVoc",
    days: "mt-dcDays",
    L1: ["mt-dcLd", "Here: route 1, required."],
    S1: ["mt-dcSd", "Here: route 1."],
    X1: ["mt-dcImp", "Here: route 1."],
    L2: ["mt-dcLd", "Here: route 2. Leave blank if there is no second route."],
    S2: ["mt-dcSd", "Here: route 2."],
    X2: ["mt-dcImp", "Here: route 2."],
    L3: ["mt-dcLd", "Here: route 3. Leave blank if there is no third route."],
    S3: ["mt-dcSd", "Here: route 3."],
    X3: ["mt-dcImp", "Here: route 3."]
  });
})(window.IDMHelp);

/*
 * IDM Chapter 503, Maintenance of Traffic Design (latest revision Jun. 2026,
 * Design Memo 26-14), and the 2025 Indiana MUTCD (11th Edition, Dec. 2025),
 * Part 6, where Chapter 503 points to it. Values transcribed from the chapter
 * PDF (the copy posted on in.gov on 4 Jun 2026) and the IMUTCD PDF.
 */
window.IDM = window.IDM || {};
IDM.mot = {
  source: { chapter: "503", imutcd: "2025 Indiana MUTCD, 11th Edition (Dec. 2025), Part 6" },

  // ------------------------------------------------------------ tapers and buffers
  // 503-3.04(03), Figures 503-7D and 503-7E; IMUTCD Tables 6B-3 and 6B-4.
  taper: {
    // IMUTCD Table 6B-4: L = W S^2 / 60 for S of 40 mph or less, L = W S for 45 mph or more
    lowSpeedMax: 40,
    // Figure 503-7D: fraction of L by taper type (IMUTCD Table 6B-3 gives 0.33 L for a shoulder taper)
    factor: { merge: 1, shift: 0.5, shoulder: 1 / 3 },
    twoWay: 100,            // Figure 503-7D: two-way traffic taper, 100 ft (IMUTCD: 50 ft min., 100 ft max.)
    downstreamPerLane: 100, // Figure 503-7D: downstream taper (optional), 100 ft per lane
    freewaySpeed: 70,       // 503-3.04(03) item 1: interstate and freeway tapers based on 70 mph
    freewayFullShift: 420,  // 503-3.04(03) item 1: interstate and freeway shift taper for a full 12-ft shift
    truckAdd: 10,           // 503-3.04(03) item 1: base on a speed at least 10 mph higher when truck volumes are high
    stagger: { same: 40, to11: 80 } // 503-3.04(03) item 2: staggered lane-shift line starts (ft)
  },

  // IMUTCD Table 6B-2, Stopping Sight Distance as a Function of Speed; minimum
  // longitudinal buffer space length per 503-3.04(03) item 3. [speed mph, distance ft]
  buffer: [[20, 115], [25, 155], [30, 200], [35, 250], [40, 305], [45, 360], [50, 425], [55, 495], [60, 570], [65, 645], [70, 730], [75, 820]],

  // Figure 503-7F, Suggested Maximum Spacing of Channelization Devices (ft), by construction-zone design speed.
  spacing: [
    { maxV: 45, taper: 25, tangent: 50, label: "45 mph or less" },
    { maxV: Infinity, taper: 50, tangent: 100, label: "50 mph or greater" }
  ],
  // 503-7.02(03): two-lane, two-way operation tapers
  spacingTwoWay: [[50, 10], [100, 20]],

  // Figure 503-7B, Advance Warning Signs: distance between signs (ft). A = sign A to the
  // transition or point of restriction; B = sign B to sign A; C = sign C to sign B.
  signs: {
    urbanLow:  { label: "Urban (posted 45 mph or lower)", A: 200, B: 200, C: 200 },
    urbanHigh: { label: "Urban (posted 50 mph or higher)", A: 350, B: 350, C: 350 },
    rural:     { label: "Rural", A: 500, B: 500, C: 500 },
    freeway:   { label: "Freeway/Expressway", A: 1000, B: 1600, C: 2600 }
  },
  // 503-7.01(03): Worksite Added Penalty sign, distance in advance of the first ROAD WORK AHEAD sign (ft)
  penaltySign: { freeway: 2640, rural: 500, urban: 100 },

  // Figure 503-7C, Suggested Use and Location of Arrow Boards
  arrowBoards: [
    { type: "A", use: "Allowed on a facility with a speed lower than 35 mph; low-speed urban facility", legibility: "½ mile" },
    { type: "B", use: "Not used by INDOT", legibility: "¾ mile" },
    { type: "C", use: "Allowed on every facility; high-speed, high-volume projects", legibility: "1 mile" }
  ],

  // ------------------------------------------------------------ temporary signals
  // 503-7.04(02) item 6b, simple one-lane, two-way operation
  signal: {
    minGreen: { major: 15, minor: 10, collector: 10 },
    maxGreen: { major: 90, minor: 90, collector: 40 },
    gq: { a: 3, b: 2 },          // Gq = 3 + 2n
    yellow: [[45, 4], [Infinity, 5]], // 4 s at 45 mph or less, 5 s at 50 mph or more
    allRedK: 1.467,              // T = distance / (1.467 x operating speed)
    wzSpeed: 25                  // average operating speed through the work zone may be estimated at 25 mph
  },

  // ------------------------------------------------------------ detour user cost
  // 503-2.07(02)
  detour: { valueTime: 16, valueTimeRange: [9, 30], mileage: 0.70, mileageYear: 2025 },

  // ------------------------------------------------------------ construction-zone speed
  // 503-3.04(01) and Figure 503-7A
  speed: {
    maxDrop: 10,          // design speed should not be more than 10 mph below the posted speed
    stageDrop: 10,        // larger reductions are made in two stages ...
    stageDropRuralInt: 15, // ... or more than 15 mph on a rural interstate segment
    wsMinDrop: 10,        // Fig. 503-7A note 2: work-site limit at least 10 mph below the maximum
    twoStepOver: 15,      // Fig. 503-7A note 2: reductions greater than 15 mph in two increments
    wzMinLength: 0.5,     // Fig. 503-7A note 1: work-zone limits only for projects over 1/2 mile
    postedCols: [50, 55, 60, 65, 70],
    // Figure 503-7A rows; each cell [WZ text or null, WS text or null, note]; "NA" = not applicable
    rows: [
      { id: "int4x", label: "4-lane Interstate with crossover to a 2-lane facility",
        cells: ["NA", ["WZ 45 mph with TCB", "WS 45 mph"], ["WZ 50 mph with TCB", "WS 50 mph"], ["WZ 55 mph with TCB", "WS 55 mph"], ["WZ 55 mph with TCB", "WS 55 mph"]] },
      { id: "int4c", label: "4-lane Interstate with lane closure without a crossover",
        cells: ["NA", [null, "WS 45 mph"], ["WZ 50 mph", "WS 50 mph"], ["WZ 55 mph", "WS 55 mph"], ["WZ 55 mph", "WS 55 mph"]] },
      { id: "int6x", label: "6-lane Interstate with crossover to a 4-lane facility with TCB",
        cells: [[null, "WS 40 mph"], [null, "WS 45 mph"], ["WZ 50 mph", "WS 50 mph"], ["WZ 55 mph", "WS 55 mph"], ["WZ 55 mph", "WS 55 mph"]] },
      { id: "int6c", label: "6-lane Interstate with lane closure without a crossover",
        cells: [[null, "WS 40 mph"], [null, "WS 45 mph"], ["WZ 50 mph", "WS 50 mph"], ["WZ 55 mph", "WS 55 mph"], ["WZ 55 mph", "WS 55 mph"]] },
      { id: "divx", label: "Non-Interstate divided highway with crossover",
        cells: [["Project-by-project", "WS 40 mph"], ["WZ 45 mph with TTM & TDSYL", null], ["WZ 50 mph with TTM & TDSYL", "WS 50 mph"], ["WZ 55 mph with TCB or TTM & TDSYL", "WS 55 mph"], "NA"] },
      { id: "divc", label: "Non-Interstate divided highway with lane closure without a crossover",
        cells: [["Project-by-project", "WS 40 mph"], [null, "WS 45 mph"], [null, "WS 50 mph"], ["WZ 55 mph", "WS 55 mph"], "NA"] }
    ]
  },

  // ------------------------------------------------------------ lane and shoulder widths
  // 503-3.04(02)
  widths: {
    capacityAADT: { twoLane: 12000, fourPlus: 30000 },
    wideLoad: 12 + 4 / 12,   // clear travel width below 12 ft 4 in. needs wide-load restriction signs
    wideLoadSigns: { freeway: [2, 1], other: [1, 0.5] }, // miles ahead of the restriction
    barrierOffset: 2,        // item 7
    shoulderBreak: 4,        // item 8
    // bridge exception for freeways (item 1a): available cross section for n lanes [min, max) ft
    bridgeRange: { 1: [13, 15], 2: [24, 26], 3: [35, 37] },
    facility: {
      freeway:   { label: "Freeway (Interstate or other)", lane: 11, prefLane: 12, sh: 2, bridgeLane: 11, bridgeSh: 1 },
      divided:   { label: "Divided non-freeway", lane: 11, sh: 2, restricted: [[11, 1], [10, 1.5]] },
      undivided: { label: "Undivided highway", lane: 10, sh: 1 },
      runaround: { label: "Road closure with diversion (runaround)", lane: 12, sh: 6 },
      xover1:    { label: "Median crossover, one-lane one-way", lane: 16, sh: 5 },
      xoverN:    { label: "Median crossover, multi-lane or two-way", lane: 12, sh: 5 }
    }
  },

  // ------------------------------------------------------------ drop-offs and barrier
  // Figure 503-3E, Construction Clear Zone Width (ft); note 1: may be reduced to 12 ft (cut) or 18 ft (fill) where ROW is restricted
  clearZone: [{ min: 30, max: 40, w: 13 }, { min: 45, max: 50, w: 16 }, { min: 55, max: 55, w: 23 }, { min: 60, max: 70, w: 30 }],
  clearZoneRestricted: { cut: 12, fill: 18 },
  // Figure 503-3C, Flare Rates for Temporary Concrete Barrier, by construction-zone design speed
  tcbFlare: [[40, 10], [45, 12], [50, 14], [55, 16]],
  // 503-3.05(03) item 3b: INDOT unanchored temporary concrete barrier dynamic deflection, NCHRP 350 TL-3 (in.)
  tcbDeflection: 63,
  // Figure 503-3F, Traffic Control for Pavement Drop-Offs (freeways and expressways)
  dropoff: {
    heights: [{ max: 3, label: "≤ 3 in." }, { max: 5, label: "> 3 in. to 5 in." }, { max: 12, label: "> 5 in. to 12 in." }, { max: Infinity, label: "> 12 in." }],
    dists: [{ max: 4, label: "≤ 4 ft" }, { max: 12, label: "> 4 ft to 12 ft" }, { max: 18, label: "> 12 ft to 18 ft" }],
    // treatment codes: none, chan, tcb, slope; notes are the figure's note numbers
    cells: [
      [["none"], ["chan", [1, 2, 4]], ["tcb", [3]], ["tcb", []]],
      [["none"], ["chan", [1, 2, 4]], ["slope", []], ["tcb", [3]]],
      [["none"], ["chan", [1, 4]], ["chan", [1, 4]], ["chan", [1, 4]]]
    ],
    signInterval: 2640, // note 1: W8-17 / W8-17P at the start and at 1/2-mile intervals
    notes: {
      1: "Use the Shoulder Drop-off symbol sign and plaque (W8-17 and W8-17P): the first at the start of the drop-off, then at ½-mile intervals throughout.",
      2: "May use a temporary shoulder with a mix design from the Pavement Division, or on asphalt pavements a 1:1 or flatter safety wedge.",
      3: "May use a 3:1 slope of suitable material that is compacted to non-movement.",
      4: "No channelizing devices are needed if the drop-off is outside the right-of-way, behind guardrail or curb, or more than 18 ft from the travel lane.",
      5: "Figure applies to any work zone duration."
    }
  },

  // ------------------------------------------------------------ temporary roadway geometry
  // Figure 503-3B, Minimum Radius for Horizontal Curve in Construction Zone (AASHTO Method 2)
  // [V mph, fmax, Rmin normal crown (e = -0.02), Rmin superelevated (e = +0.08)]
  curve: { eCrown: -0.02, eMax: 0.08, table: [[20, 0.27, 110, 80], [25, 0.23, 200, 140], [30, 0.20, 340, 220], [35, 0.18, 510, 320], [40, 0.16, 770, 450], [45, 0.15, 1040, 590], [50, 0.14, 1390, 760], [55, 0.13, 1840, 960]] },
  // Figure 503-3D, K Value for Sag Vertical Curve (Comfort Criteria): K = V^2 / 46.5. [V, calculated, design]
  sagK: { div: 46.5, table: [[20, 8.6, 9], [25, 13.4, 14], [30, 19.4, 20], [35, 26.3, 27], [40, 34.4, 35], [45, 43.5, 44], [50, 53.8, 54], [55, 65.1, 66]] },

  // ------------------------------------------------------------ detour route capacity
  // Figure 503-2A, Typical Highway Capacity (Unrestricted Parallel Route Used as a Detour), pce/hr/ln at the LOS E/F breakpoint
  capacity: {
    types: [
      { id: "fwy70", label: "Freeway, 70 mph", cap: 2400 },
      { id: "fwy65", label: "Freeway, 65 mph", cap: 2350 },
      { id: "fwy60", label: "Freeway, 60 mph", cap: 2300 },
      { id: "fwy55", label: "Freeway, 55 mph", cap: 2250 },
      { id: "rampH", label: "Ramp, high speed (directional or system)", cap: 2200 },
      { id: "rampI", label: "Ramp, intermediate speed", cap: 2000 },
      { id: "rampL", label: "Ramp, low speed (loop)", cap: 1800 },
      { id: "divU", label: "Non-freeway divided, unsignalized", cap: 2100 },
      { id: "ruralU", label: "Rural non-divided, unsignalized", cap: 1700 },
      { id: "urbanS", label: "Urban non-divided, signalized", range: [800, 1750] },
      { id: "rbt", label: "Roundabout", range: [300, 1150] },
      { id: "awsc4", label: "All-way stop control, 4 leg", range: [300, 355] },
      { id: "awsc3", label: "All-way stop control, 3 leg", cap: 445 },
      { id: "twsc", label: "Two-way stop control (minor approach)", twsc: true }
    ],
    // Figure 503-2A page 2: [conflicting volume, potential capacity, scenario 1, scenario 2] (pce/hr)
    twsc: [[1, 1027, 1029, 1029], [100, 876, 907, 880], [200, 746, 798, 750], [300, 635, 702, 638], [400, 540, 618, 541], [500, 458, 542, 457],
      [600, 389, 475, 386], [700, 330, 415, 324], [800, 280, 362, 271], [900, 237, 316, 225], [1000, 200, 275, 186], [1100, 169, 239, 154],
      [1200, 143, 207, 126], [1300, 121, 179, 102], [1400, 102, 155, 82], [1500, 86, 133, 65], [1600, 72, 115, 51], [1700, 61, 98, 40],
      [1800, 51, 84, 30], [1900, 43, 72, 22], [2000, 36, 61, 15]]
  }
};

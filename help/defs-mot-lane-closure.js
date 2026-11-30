/* Input help: Lane Closure Layout (mot/lane-closure.html). See js/help.js and help/defs-mot.js. */
(function (H) {
  "use strict";

  // channelizing device dot used in these sketches
  function dev(S, x, y) { return S.circle(x, y, 2.2, "hl-f"); }
  function devLine(S, pts, step) {
    var out = "";
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.round(L / step));
      for (var j = i ? 1 : 0; j <= n; j++) out += dev(S, a[0] + dx * j / n, a[1] + dy * j / n);
    }
    return out;
  }

  H.define("mt-lcTrucks", {
    title: "High truck volumes",
    group: "mot",
    what: "Choose <b>Yes</b> when trucks are a large share of the traffic. The taper is then based on a speed 10 mph higher, and the buffer becomes mandatory for the first merge or shift on any highway.",
    where: "From traffic counts or the district. 503-3.04(03) item 1: when truck volumes are high, consider taper lengths based on a speed at least 10 mph above the normal posted speed, particularly for the first taper, since large trucks need more distance to adjust their speed.",
    sketch: function (S) {
      var r = S.planRoad({ y: 46, lanes: 2, lw: 24 });
      return S.svg(r.svg + S.truck(70, 58, 1) + S.truck(150, 82, 1) + S.car(230, 58, 1) +
        S.poly([[200, 94], [300, 70], [310, 70], [310, 94]], "pave2") + devLine(S, [[200, 94], [300, 70]], 12) +
        S.tx(160, 128, "many trucks: base the taper on S + 10 mph", { anchor: "middle", cls: "hl", bold: true, size: 10.5 }), 320, 140,
        "Trucks approaching a merging taper");
    },
    caption: "Longer tapers give trucks room to slow down and merge.",
    cite: "503-3.04(03) items 1 and 3",
    typical: "No for most projects. Yes on freight corridors and interstates with a high truck percentage.",
    mistakes: ["Adding the 10 mph to the buffer speed as well. This page looks up the buffer at the basis speed without the truck add (an assumption, not from the IDM)."]
  });

  H.define("mt-lcOpType", {
    title: "Type of operation",
    group: "mot",
    what: "The traffic control the taper is for. <b>Lane closure</b>: a merging taper (L). <b>Lane shift</b>: a shifting taper (½ L), no lane dropped. <b>Shoulder closure</b>: a shoulder taper (⅓ L). <b>One-lane, two-way</b>: a 100-ft taper at each end with flaggers or a temporary signal.",
    where: "From the MOT phasing and the IMUTCD typical application used. Figure 503-7D lists the taper lengths and Figure 503-7E shows how each is laid out.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass");
      out += S.rect(10, 30, 300, 44, "pave") + S.ln(10, 30, 310, 30, "edge") + S.ln(10, 74, 310, 74, "edge") + S.ln(10, 52, 310, 52, "lane");
      out += S.poly([[110, 74], [190, 52], [310, 52], [310, 74]], "hlf") + devLine(S, [[110, 74], [190, 52], [310, 52]], 12);
      out += S.dim(110, 20, 190, 20, "L", { cls: "hl" }) + S.car(50, 63, 1) + S.arrow(64, 63, 96, 63, "ink");
      out += S.tx(160, 100, "merge L · shift ½ L · shoulder ⅓ L", { anchor: "middle", size: 10.5, cls: "hl", bold: true });
      out += S.tx(160, 118, "two-way 100 ft · downstream 100 ft per lane", { anchor: "middle", size: 10, cls: "muted" });
      return S.svg(out, 320, 130, "Merging taper closing the right lane");
    },
    caption: "Figure 503-7D taper types.",
    cite: "Figures 503-7D and 503-7E; 503-3.04(03)",
    typical: "Lane closure on multilane roads; one-lane, two-way on two-lane roads.",
    mistakes: ["Using a lane closure on a two-lane road: with one lane per direction there is no lane left to merge into. Use one-lane, two-way operation."]
  });

  H.define("mt-lcW", {
    title: "Width closed or shifted (ft)",
    group: "mot",
    what: "W in the taper formula. For a lane closure, the width of the lane closed. For a lane shift, the lateral distance the lanes move. For a shoulder closure, the shoulder width.",
    where: "From the existing typical section (lane and shoulder widths) or the MOT plan (shift distance). IMUTCD Table 6B-4 defines W as the width of offset in feet.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass");
      out += S.rect(10, 40, 300, 60, "pave") + S.ln(10, 40, 310, 40, "edge") + S.ln(10, 100, 310, 100, "edge") + S.ln(10, 70, 310, 70, "lane");
      out += S.poly([[90, 100], [200, 70], [310, 70], [310, 100]], "hlf") + devLine(S, [[90, 100], [200, 70], [310, 70]], 12);
      out += S.dim(250, 70, 250, 100, "W", { cls: "hl", side: 1 });
      out += S.car(40, 85, 1) + S.tx(160, 130, "width of the lane closed (or the shift)", { anchor: "middle", size: 10.5, cls: "hl", bold: true });
      return S.svg(out, 320, 140, "Closed lane width W at a merging taper");
    },
    caption: "W is the lateral offset the taper covers.",
    cite: "IMUTCD Table 6B-4; 503-3.04(03) item 1",
    typical: "12 ft for a lane closure on a state route; 10 to 12 ft for a shoulder; a full 12-ft shift on a freeway gives a 420-ft taper.",
    mistakes: ["Entering the total width of two closed lanes. Each merging taper closes one lane; the page adds a second taper for a double lane closure."]
  });

  H.define("mt-lcLanes", {
    title: "Total lanes, both directions",
    group: "mot",
    what: "The number of through lanes on the road before the work zone, counting both directions.",
    where: "From the existing typical section. It selects the sign sequence (A-B-C for a highway with four or more lanes, 503-7.01(03)) and, halved, the lanes per direction drawn in the diagram.",
    sketch: function (S) {
      var x = S.xsec({ cx: 160, y: 70, lanes: [2, 2], lw: 34, sh: [16, 16], hl: "lanes" });
      return S.svg(x.svg + S.dim(x.pts.eL[0], 46, x.pts.eR[0], 46, "4 lanes", { cls: "hl" }), 320, 130, "Cross section of a four-lane road");
    },
    caption: "Count every through lane in both directions.",
    cite: "503-7.01(03)",
    typical: "2 (two-lane highway), 4 (four-lane divided), 6 or more (urban freeway).",
    mistakes: ["Entering lanes in one direction only."]
  });

  H.define("mt-lcClosed", {
    title: "Lanes closed",
    group: "mot",
    what: "How many adjacent lanes in one direction the closure takes. With 2, the page adds a second merge taper after a 2L tangent and a second arrow board.",
    where: "From the MOT phasing. The 2L tangent comes from IMUTCD Figure 6P-37 (double lane closure on a freeway), not from the IDM. The downstream taper is 100 ft per lane closed (Figure 503-7D).",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass");
      out += S.rect(10, 30, 300, 66, "pave") + S.ln(10, 30, 310, 30, "edge") + S.ln(10, 96, 310, 96, "edge") + S.ln(10, 52, 310, 52, "lane") + S.ln(10, 74, 310, 74, "lane");
      out += S.poly([[40, 96], [100, 74], [170, 74], [230, 52], [310, 52], [310, 96]], "hlf") + devLine(S, [[40, 96], [100, 74], [170, 74], [230, 52], [310, 52]], 12);
      out += S.dim(40, 112, 100, 112, "L", { cls: "dimc", side: 1 }) + S.dim(100, 112, 170, 112, "2L", { cls: "dimc", side: 1 }) + S.dim(170, 112, 230, 112, "L", { cls: "dimc", side: 1 });
      out += S.tx(270, 20, "2 lanes closed", { anchor: "middle", cls: "hl", bold: true, size: 10.5 });
      return S.svg(out, 320, 140, "Double lane closure with two merging tapers");
    },
    caption: "Two merging tapers, one per lane closed.",
    cite: "Figure 503-7D; 503-7.01(06) item 6",
    typical: "1. Use 2 only where three or more lanes run in the direction.",
    mistakes: ["Closing two lanes with one long taper: each lane gets its own merging taper and arrow board."]
  });

  H.define("mt-lcWorkLen", {
    title: "Work area length (ft)",
    group: "mot",
    what: "The length of the activity area where the work takes place, from the end of the buffer to the start of the downstream taper.",
    where: "From the construction limits of the phase. It is added to the taper, buffer, signs and downstream taper for the total length, and sets the number of devices along the tangent.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass");
      out += S.rect(10, 40, 300, 50, "pave") + S.ln(10, 40, 310, 40, "edge") + S.ln(10, 90, 310, 90, "edge") + S.ln(10, 65, 310, 65, "lane");
      out += S.rect(150, 65, 120, 25, "hlf2") + devLine(S, [[20, 90], [70, 65], [300, 65]], 12);
      out += S.tx(110, 82, "buffer", { anchor: "middle", size: 9.5 });
      out += S.dim(150, 108, 270, 108, "work area", { cls: "hl", side: 1 });
      return S.svg(out, 320, 135, "Work area along a closed lane after the buffer");
    },
    caption: "Only the activity area; the buffer and tapers are added by the page.",
    cite: "Figure 503-7E",
    typical: "A few hundred feet for spot work to several thousand feet for a paving or bridge phase.",
    mistakes: ["Including the taper and buffer in the work area length; they are counted separately."]
  });

  H.define("mt-lcAfter", {
    title: "Lane width after the shift",
    group: "mot",
    what: "The width of the temporary lanes after a lane shift. It sets the stagger between the start of each temporary edge and lane line.",
    where: "503-3.04(03) item 2: stagger 40 ft line to line when lanes stay 12 ft (they widen to 14 ft through the shift), or 80 ft when lanes go from 12 ft to 11 ft. Required on interstates and freeways (Standard Drawings 801-TCLC); consider elsewhere.",
    sketch: function (S) {
      var out = S.rect(0, 0, 320, 150, "grass");
      out += S.rect(10, 50, 120, 50, "pave") + S.poly([[130, 50], [210, 34], [310, 34], [310, 78], [210, 78], [130, 100]], "pave");
      out += S.pline([[10, 50], [130, 50], [210, 34], [310, 34]], "edge") + S.pline([[10, 100], [130, 100], [210, 78], [310, 78]], "edge");
      out += S.pline([[10, 75], [150, 75], [230, 56], [310, 56]], "lane");
      out += S.dim(40, 50, 40, 75, "12 ft", { cls: "dimc", side: -1, size: 9.5 }) + S.dim(280, 34, 280, 56, "11 ft", { cls: "hl", side: 1 });
      out += S.dim(130, 118, 150, 118, "", { cls: "hl" }) + S.tx(140, 136, "stagger", { anchor: "middle", cls: "hl", bold: true, size: 10.5 });
      return S.svg(out, 320, 145, "Lane shift with the lane line start staggered after the edge line");
    },
    caption: "Each line starts its shift a little after the one before it.",
    cite: "503-3.04(03) item 2",
    typical: "12 ft (40-ft stagger) on most freeway shifts; 11 ft (80-ft stagger) where the shift also narrows the lanes.",
    mistakes: ["Starting all the temporary lines at the same point, which squeezes the lanes through the shift."]
  });

  H.pages("mot/lane-closure.html", {
    road: ["mt-road", "Here: an interstate or other freeway bases the taper on 70 mph and makes the buffer and arrow board required for a lane closure. Expressways use the freeway sign spacing but the posted-speed taper."],
    posted: ["mt-posted", "Here: the taper basis on non-freeways, the urban sign spacing (45 mph or lower vs 50 or higher) and the arrow-board type (Type A only below 35 mph)."],
    op: ["mt-opSpeed", "Here: used for the taper and the buffer only when higher than 70 mph (freeway) or the posted speed (other roads)."],
    trucks: "mt-lcTrucks",
    opType: "mt-lcOpType",
    W: ["mt-lcW", "Here: not used for one-lane, two-way operation, which uses a fixed 100-ft taper."],
    lanes: "mt-lcLanes",
    nClosed: "mt-lcClosed",
    after: "mt-lcAfter",
    Vcz: ["mt-czSpeed", "Here: sets the device spacing only (Figure 503-7F: 45 mph or less, or 50 mph or more)."],
    workLen: "mt-lcWorkLen"
  });
})(window.IDMHelp);

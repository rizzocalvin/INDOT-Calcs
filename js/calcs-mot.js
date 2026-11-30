/*
 * Maintenance of Traffic calculations (IDM Chapter 503 and IMUTCD Part 6).
 * Adds functions to IDMCalc; load after js/calcs.js and data/mot.js.
 * No DOM access, so tests/spot-checks.js runs them in Node.
 */
(function (root) {
  "use strict";
  var C = root.IDMCalc, M = root.IDM.mot;

  // ------------------------------------------------------------ tapers (IMUTCD Table 6B-4, Fig. 503-7D)
  // Merging taper length L for offset W (ft) at speed S (mph)
  // (the table lists 40 mph or less and 45 mph or more; a speed between 40 and 45 uses the low-speed formula)
  C.wzTaperL = function (W, S) {
    return S < 45 ? W * S * S / 60 : W * S;
  };
  C.wzTaperFormula = function (S) { return S < 45 ? "low" : "high"; };

  /*
   * Speed the taper is based on (503-3.04(03) item 1).
   * road: "freeway" (interstate or other freeway) or other; posted, op (average operating speed, optional);
   * trucks: true to add 10 mph for high truck volumes.
   */
  C.wzTaperSpeed = function (road, posted, op, trucks) {
    var base = road === "freeway" ? M.taper.freewaySpeed : posted, why = road === "freeway" ? "freeway" : "posted";
    if (isFinite(op) && op > base) { base = op; why = "operating"; }
    var S = base + (trucks ? M.taper.truckAdd : 0);
    return { S: S, base: base, why: why, trucks: !!trucks };
  };

  // Longitudinal buffer (IMUTCD Table 6B-2): row at or above S
  C.wzBuffer = function (S) {
    var t = M.buffer;
    for (var i = 0; i < t.length; i++) if (t[i][0] >= S - 1e-9) return { V: t[i][0], L: t[i][1] };
    return null;
  };

  // Device spacing (Fig. 503-7F) by construction-zone design speed
  C.wzSpacing = function (Vcz) {
    for (var i = 0; i < M.spacing.length; i++) if (Vcz <= M.spacing[i].maxV) return M.spacing[i];
    return null;
  };

  // devices along a length at a spacing, counting both ends
  C.devicesOver = function (len, sp) { return len > 0 && sp > 0 ? Math.floor(len / sp + 1e-9) + 1 : 0; };

  /*
   * Advance warning sign sequence (503-7.01(03)).
   * op: merge | shift | shoulder | twoway | outside; road: freeway | expressway | rural | urban; lanes: total lanes both directions
   */
  C.wzSignSequence = function (op, road, lanes) {
    var limited = road === "freeway" || road === "expressway";
    if (op === "outside") return { seq: "A", why: "Work outside the shoulder (503-7.01(03) item 1)." };
    if (op === "shoulder") return { seq: "A-B", why: "Work on a shoulder (503-7.01(03) item 2a)." };
    if (op === "twoway") return { seq: "A-B-C", why: "Lane closure for one-lane, two-way traffic control (503-7.01(03) item 3b)." };
    if (op === "merge") {
      if (limited || lanes >= 4) return { seq: "A-B-C", why: "Lane closure on a highway with four or more lanes or a freeway (503-7.01(03) item 3c)." };
      return { seq: "A-B", why: "Lane closure on a minor street (503-7.01(03) item 2c)." };
    }
    // lane shift: not listed by name; a multi-lane shift on a limited-access facility is a major decision point
    if (limited) return { seq: "A-B-C", why: "A multi-lane shift on a limited-access facility needs a multiple-sign sequence (503-7.01(03)); A-B-C used." };
    return { seq: "A-B", why: "Lane shifts are not listed by name in 503-7.01(03); A-B is assumed. Confirm with the district." };
  };
  C.wzSignTable = function (road, posted) {
    if (road === "freeway" || road === "expressway") return M.signs.freeway;
    if (road === "rural") return M.signs.rural;
    return posted <= 45 ? M.signs.urbanLow : M.signs.urbanHigh;
  };

  // ------------------------------------------------------------ temporary signal (503-7.04(02) item 6b)
  C.sigYellow = function (speed) { for (var i = 0; i < M.signal.yellow.length; i++) if (speed <= M.signal.yellow[i][0]) return M.signal.yellow[i][1]; return null; };
  C.sigAllRed = function (dist, v) { return dist / (M.signal.allRedK * v); };
  C.sigGq = function (n) { return M.signal.gq.a + M.signal.gq.b * n; };
  /*
   * Iterate green times until the queue-clearance green settles.
   * p: { v1, v2 (peak-hour vph each direction), gmin, gmax, Y, AR }
   * Returns { iters: [{C, N, n1, n2, gq1, gq2, g1, g2}], g1, g2, C, n1, n2, gq1, gq2, ok1, ok2, converged }
   */
  // Greens are kept in whole seconds: each pass sets G = Gq rounded up, between the minimum and maximum green,
  // and the pass is repeated until neither green changes (greens only grow, so this always ends).
  C.sigTiming = function (p) {
    var G1 = Math.ceil(p.gmin - 1e-9), G2 = G1, lost = 2 * (p.Y + p.AR), iters = [], conv = false, row;
    for (var k = 0; k < 200; k++) {
      var Cy = G1 + G2 + lost, N = 3600 / Cy, n1 = p.v1 / N, n2 = p.v2 / N;
      var q1 = C.sigGq(n1), q2 = C.sigGq(n2);
      var ng1 = Math.min(Math.max(G1, Math.ceil(q1 - 1e-9)), p.gmax), ng2 = Math.min(Math.max(G2, Math.ceil(q2 - 1e-9)), p.gmax);
      row = { G1: G1, G2: G2, C: Cy, N: N, n1: n1, n2: n2, gq1: q1, gq2: q2, next1: ng1, next2: ng2 };
      iters.push(row);
      if (ng1 === G1 && ng2 === G2) { conv = true; break; }
      G1 = ng1; G2 = ng2;
    }
    return {
      iters: iters, converged: conv, G1: G1, G2: G2, C: row.C, N: row.N, n1: row.n1, n2: row.n2, gq1: row.gq1, gq2: row.gq2,
      ok1: row.gq1 <= G1 + 1e-9, ok2: row.gq2 <= G2 + 1e-9, lost: lost
    };
  };

  // ------------------------------------------------------------ detour user cost (503-2.07(02))
  // p: { veh (vehicles detoured per day), Ld (detour mi), Sd (detour mph), Lw (work zone mi), Sw (mph through work zone), vot ($/hr), voc ($/mi) }
  C.detourCost = function (p) {
    var dT = p.Ld / p.Sd - p.Lw / p.Sw, dL = p.Ld - p.Lw;
    var time = p.veh * dT * p.vot, dist = p.veh * dL * p.voc;
    return { dT: dT, dL: dL, time: time, dist: dist, daily: time + dist };
  };

  // ------------------------------------------------------------ construction-zone speed (503-3.04(01), Fig. 503-7A)
  C.wzSpeedRow = function (id) { return M.speed.rows.filter(function (r) { return r.id === id; })[0] || null; };
  C.wzSpeedCell = function (id, posted) {
    var r = C.wzSpeedRow(id), i = M.speed.postedCols.indexOf(posted);
    if (!r || i < 0) return null;
    return r.cells[i];
  };
  // mph number from "WS 45 mph" / "WZ 50 mph with TCB"
  C.mph = function (s) { var m = /(\d+)\s*mph/.exec(s || ""); return m ? Number(m[1]) : null; };

  // ------------------------------------------------------------ lane and shoulder widths (503-3.04(02))
  C.wzBridgeRange = function (n) { return [11 * n + 2, 11 * n + 4]; };

  // ------------------------------------------------------------ drop-offs and barrier
  C.wzClearZone = function (V) {
    var t = M.clearZone;
    for (var i = 0; i < t.length; i++) if (V >= t[i].min && V <= t[i].max) return t[i].w;
    return null;
  };
  C.tcbFlareRate = function (V) {
    var t = M.tcbFlare;
    if (V <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (V === t[i][0]) return t[i][1];
    return null;
  };
  // Figure 503-3F lookup: h = drop-off height (in.), d = distance from the travel lane (ft)
  C.dropoffTreatment = function (h, d) {
    var D = M.dropoff, hi = -1, di = -1;
    for (var i = 0; i < D.heights.length; i++) if (h <= D.heights[i].max + 1e-9) { hi = i; break; }
    for (var j = 0; j < D.dists.length; j++) if (d <= D.dists[j].max + 1e-9) { di = j; break; }
    if (hi < 0) return null;
    if (di < 0) return { code: "none", notes: [4], hi: hi, di: -1 };
    var c = D.cells[di][hi];
    return { code: c[0], notes: c[1] || [], hi: hi, di: di };
  };
  C.dropoffSigns = function (lenFt) { return lenFt > 0 ? Math.floor(lenFt / M.dropoff.signInterval + 1e-9) + 1 : 0; };

  // ------------------------------------------------------------ temporary roadway curves (Figs. 503-3B, 503-3D)
  C.wzCurveRow = function (V) { return M.curve.table.filter(function (r) { return r[0] === V; })[0] || null; };
  C.wzRmin = function (V, e, f) { return V * V / (15 * (e + f)); };
  C.wzEforR = function (V, R, f) { return V * V / (15 * R) - f; };
  C.wzSagK = function (V) { return V * V / M.sagK.div; };
  C.wzSagRow = function (V) { return M.sagK.table.filter(function (r) { return r[0] === V; })[0] || null; };

  // ------------------------------------------------------------ detour route capacity (Fig. 503-2A)
  C.capType = function (id) { return M.capacity.types.filter(function (t) { return t.id === id; })[0] || null; };
  // two-way stop: col 1 potential capacity, 2 scenario 1, 3 scenario 2; linear interpolation between rows
  C.twscCapacity = function (conflict, col) {
    var t = M.capacity.twsc, xs = t.map(function (r) { return r[0]; }), ys = t.map(function (r) { return r[col]; });
    if (conflict < xs[0] || conflict > xs[xs.length - 1]) return NaN;
    return C.interp(conflict, xs, ys);
  };
})(typeof window !== "undefined" ? window : globalThis);

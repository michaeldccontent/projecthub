(function () {
  // The Android wrapper serves its bundled assets from this local HTTPS origin.
  var demo = location.origin !== "https://appassets.androidplatform.net";
  var demoActivities = ["piano", "str", "dino", "wrap", "g2048", "mar"];
  function activityAllowed(id) {
    return !demo || id == "apps0" || demoActivities.includes(id);
  }
  function storageKey(key) {
    return demo ? "neurobox_demo_" + key : key;
  }
  if (demo) document.title = "Neuro-Box Free Demo";
  var cv = document.getElementById("cv"),
    x = cv.getContext("2d"),
    W = 600,
    C = 300,
    R = 292,
    TAU = Math.PI * 2,
    K = 466 / 600,
    F = "'Bebas Neue',Impact,sans-serif",
    NP = 14;
  var H = 600,
    OY = 0,
    SQ = false;
  var ACCS = ["#FF3B3B", "#5CC8FF", "#7CFFB2", "#FFC85C", "#C58CFF", "#FFFFFF"],
    ai = 0,
    ACC = ACCS[0];
  var PAGES = [
      "apps0",
      "apps1",
      "bub",
      "mar",
      "zip",
      "dial",
      "sw",
      "wrap",
      "spin",
      "str",
      "piano",
      "glass",
      "bill",
      "dino",
      "pong",
      "raid",
    ],
    EN = {},
    PG = "apps0";
  PAGES.forEach(function (id) {
    EN[id] = true;
  });
  var mode = "off",
    bootT = 0,
    page = 0,
    px = 0,
    drag = null,
    now = 0,
    last = 0,
    hx = 300,
    hy = 300,
    openA = null,
    lpR = null;
  var tlx = 0,
    tly = 0,
    ttx = 0,
    tty = 0,
    gyro = false,
    askT = 0,
    rip = [],
    tE = 0,
    tA = 0,
    trail = [];
  var SL = 2,
    SND = true,
    VIB = true,
    MOT = true,
    NS = false,
    BT = false,
    RF = false,
    OV = null,
    OVH = null,
    PTRS = {},
    F2 = "'Atkinson Hyperlegible',Verdana,sans-serif";
  function sk() {
    return [0.4, 0.7, 1][SL];
  }
  function FS(n) {
    return RF ? "700 " + Math.round(n * 0.76) + "px " + F2 : n + "px " + F;
  }
  var HZ = { t: -9, n: 1 },
    LV = { ev: null },
    BD = { on: false, snd: 0, play: -1, a: 0 },
    BDS = [
      ["RAIN", 0],
      ["WAVES", 1],
      ["SOFT TONES", 3],
      ["SILENT", -1],
    ],
    GT = null,
    GH = [],
    GST = [5, 10, 15, 20, 25, 30, 45, 60, 90],
    CALM = false,
    STK = { streak: 0, today: 0, min: 0, wins: 0, day: "" },
    NOWQ = [],
    NW = { i: 0, dt: -9 },
    PR = null,
    HU = { t: -9 },
    BURST = [];
  var wifi = true,
    VOL = 0.8,
    BRI = 1,
    hbOn = true,
    tiltOn = true,
    sleepIdx = 1,
    ringStyle = 0,
    lastIn = 0,
    toast = null,
    stats = { pop: 0, clears: 0, pong: 0, raid: 0, wrap: 0, spin: 0 };
  try {
    document.fonts.load('300px "Bebas Neue"');
  } catch (e) {}
  function cl(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function ease(p) {
    return 1 - Math.pow(1 - p, 3);
  }
  function nrm(a) {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  }
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function fmt(s) {
    s = Math.floor(s);
    return Math.floor(s / 60) + ":" + pad(s % 60);
  }
  var ac = null;
  function A() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state == "suspended") ac.resume();
    } catch (e) {}
    return ac;
  }
  var feedbackGesture = false;
  var lastHaptic = -Infinity;
  ["pointerdown", "pointerup", "click", "change", "keydown"].forEach(
    function (event) {
      document.addEventListener(
        event,
        function (e) {
          if (!e.isTrusted) return;
          feedbackGesture = true;
          setTimeout(function () {
            feedbackGesture = false;
          }, 0);
        },
        true,
      );
    },
  );
  function haptic(pattern) {
    if (!VIB || document.visibilityState != "visible") return;
    var time = performance.now();
    if (typeof pattern == "number" && pattern <= 24 && time - lastHaptic < 30)
      return;
    var feedback =
      typeof pattern == "number" && NS ? Math.min(pattern, 30) : pattern;
    try {
      if (window.NeuroBoxHaptics) {
        window.NeuroBoxHaptics.pulse(JSON.stringify(feedback));
        lastHaptic = time;
      } else if (typeof navigator.vibrate == "function") {
        navigator.vibrate(feedback);
        lastHaptic = time;
      }
    } catch (e) {}
  }
  function tone(f, d, v, type, f2) {
    if (feedbackGesture && !OV) haptic(8);
    var a = A();
    if (!a || VOL <= 0 || !SND || (OV && !AL.ring)) return;
    v *= sk();
    try {
      var o = a.createOscillator(),
        g = a.createGain(),
        t = a.currentTime;
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      if (NS) {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(
          Math.max(0.0002, v * VOL * 0.8),
          t + Math.min(0.06, d * 0.5),
        );
        d += 0.04;
      } else g.gain.setValueAtTime(Math.max(0.0001, v * VOL), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + d + 0.02);
    } catch (e) {}
  }
  var NB = null;
  function noiseBuf(a) {
    if (!NB) {
      var n = a.sampleRate,
        b = a.createBuffer(1, n, a.sampleRate),
        d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      NB = b;
    }
    return NB;
  }
  function thump(a, t, f0, f1, dur, v, dst) {
    var o = a.createOscillator(),
      g = a.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dst || a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function heart(lub) {
    var a = A();
    if (!a || VOL <= 0 || !SND || OV) return;
    try {
      var t = a.currentTime,
        V =
          Math.max(VOL, 0.85) * (CALM ? 0.6 : 1) * (mode == "boot" ? 1 : 0.85),
        f = lub ? 1 : 1.18,
        L = lub ? 0.34 : 0.26,
        cp = a.createDynamicsCompressor(),
        mg = a.createGain();
      cp.threshold.value = -22;
      cp.knee.value = 6;
      cp.ratio.value = 12;
      cp.attack.value = 0.002;
      cp.release.value = 0.15;
      mg.gain.value = 3.4;
      cp.connect(mg);
      mg.connect(a.destination);
      thump(a, t, 62 * f, 34 * f, L, 1.6 * V, cp);
      thump(a, t + 0.004, 124 * f, 62 * f, L * 0.75, 1.2 * V, cp);
      thump(a, t + 0.006, 186 * f, 95 * f, L * 0.5, 0.7 * V, cp);
      thump(a, t + 0.008, 250 * f, 130 * f, L * 0.35, 0.45 * V, cp);
      var s = a.createBufferSource(),
        lp = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = noiseBuf(a);
      lp.type = "lowpass";
      lp.frequency.value = lub ? 160 : 210;
      lp.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.9 * V, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + L * 0.75);
      s.connect(lp);
      lp.connect(g);
      g.connect(cp);
      s.start(t, Math.random() * 0.5);
      s.stop(t + L);
    } catch (e) {}
  }
  function zipClick(v) {
    var a = A();
    if (!a || VOL <= 0 || !SND) return;
    try {
      var t = a.currentTime,
        V = v * VOL * (CALM ? 0.4 : 1),
        o = a.createOscillator(),
        g = a.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(3400, t);
      o.frequency.exponentialRampToValueAtTime(2600, t + 0.03);
      g.gain.setValueAtTime(V * 0.5, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.04);
      var o2 = a.createOscillator(),
        g2 = a.createGain();
      o2.type = "triangle";
      o2.frequency.value = 1150;
      g2.gain.setValueAtTime(V * 0.35, t);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
      o2.connect(g2);
      g2.connect(a.destination);
      o2.start(t);
      o2.stop(t + 0.02);
    } catch (e) {}
  }
  var ZE = null,
    ZE_r = 0;
  function zipEngine(rate) {
    var a = A();
    if (!a) return;
    try {
      if (!ZE) {
        var o = a.createOscillator(),
          bp = a.createBiquadFilter(),
          hp = a.createBiquadFilter(),
          g = a.createGain();
        o.type = "sawtooth";
        o.frequency.value = 60;
        bp.type = "bandpass";
        bp.frequency.value = 2200;
        bp.Q.value = 2.5;
        hp.type = "highpass";
        hp.frequency.value = 700;
        g.gain.value = 0;
        o.connect(hp);
        hp.connect(bp);
        bp.connect(g);
        g.connect(a.destination);
        o.start();
        ZE = { o: o, g: g, bp: bp };
      }
      var t = a.currentTime,
        on = rate > 18 && VOL > 0 && SND,
        f = cl(rate, 18, 420);
      ZE.o.frequency.setTargetAtTime(f, t, 0.02);
      ZE.bp.frequency.setTargetAtTime(1800 + f * 3, t, 0.03);
      ZE.g.gain.setTargetAtTime(
        on ? cl((rate - 18) / 120, 0, 1) * 0.55 * VOL * (CALM ? 0.4 : 1) : 0,
        t,
        on ? 0.015 : 0.04,
      );
    } catch (e) {}
  }
  function chime(k) {
    k = k || 1;
    tone(880, 0.3, 0.3 * k, "sine");
    setTimeout(function () {
      tone(1320, 0.35, 0.25 * k, "sine");
    }, 220);
  }
  function T(s, X, Y, sz, col) {
    x.font = FS(sz);
    x.fillStyle = col || "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(s, X, Y);
  }
  function TL(s, X, Y, sz, col, al) {
    x.font = FS(sz);
    x.fillStyle = col || "#fff";
    x.textAlign = al || "left";
    x.textBaseline = "middle";
    x.fillText(s, X, Y);
  }
  function circ(X, Y, r) {
    x.beginPath();
    x.arc(X, Y, r, 0, TAU);
  }
  function rr(X, Y, w, h, r) {
    x.beginPath();
    x.moveTo(X + r, Y);
    x.arcTo(X + w, Y, X + w, Y + h, r);
    x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r);
    x.arcTo(X, Y, X + w, Y, r);
    x.closePath();
  }
  function hit(p, X, Y, r) {
    return Math.hypot(p[0] - X, p[1] - Y) < r * (BT ? 1.3 : 1);
  }
  function inBox(p, X, Y, w, h) {
    return (
      Math.abs(p[0] - X) < (w / 2) * (BT ? 1.15 : 1) &&
      Math.abs(p[1] - Y) < (h / 2) * (BT ? 1.35 : 1)
    );
  }
  function pill(X, Y, w, h, label, on) {
    if (BT) {
      w *= 1.1;
      h *= 1.15;
    }
    rr(X - w / 2, Y - h / 2, w, h, h / 2);
    if (on) {
      x.fillStyle = ACC;
      x.fill();
    } else {
      x.strokeStyle = "rgba(255,255,255,.6)";
      x.lineWidth = 2;
      x.stroke();
    }
    T(label, X, Y + 1, Math.round(h * 0.6), on ? "#000" : "#fff");
  }
  function toggleDraw(X, Y, on) {
    rr(X - 24, Y - 12, 48, 24, 12);
    if (on) {
      x.fillStyle = ACC;
      x.fill();
    } else {
      x.strokeStyle = "rgba(255,255,255,.5)";
      x.lineWidth = 2;
      x.stroke();
    }
    x.fillStyle = "#fff";
    circ(on ? X + 12 : X - 12, Y, 9);
    x.fill();
  }
  function swatches(y) {
    ACCS.forEach(function (c, j) {
      var sx = 300 + (j - 2.5) * 36;
      x.fillStyle = c;
      circ(sx, y, 11);
      x.fill();
      if (j == ai) {
        x.strokeStyle = "#fff";
        x.lineWidth = 2;
        circ(sx, y, 16);
        x.stroke();
      }
    });
  }
  function swatchHit(p, y) {
    if (Math.abs(p[1] - y) > 18) return false;
    var j = Math.round((p[0] - 300) / 36 + 2.5);
    if (j < 0 || j > 5) return false;
    ai = j;
    ACC = ACCS[j];
    tone(880, 0.08, 0.08);
    return true;
  }
  function say(s) {
    toast = { s: s, t: now };
  }
  function breath() {
    if (!MOT) return 0.5;
    return 0.5 + 0.5 * Math.sin((now * TAU) / [8, 6.5, 5][SL]);
  }
  function chordHalf(y) {
    var dy = y - C;
    return Math.sqrt(Math.max(0, 262 * 262 - dy * dy));
  }

  var beats = [0.8, 1.12, 2.5, 2.82, 4.2, 4.52],
    played = 0;
  function drawBoot(el) {
    while (played < beats.length && el >= beats[played]) {
      if (hbOn) heart(played % 2 == 0);
      played++;
    }
    var pulse = 0;
    beats.forEach(function (b) {
      if (el > b) pulse += Math.exp(-(el - b) * 7);
    });
    x.font = FS(300);
    x.textAlign = "left";
    x.textBaseline = "alphabetic";
    var m = x.measureText("S3");
    var asc = m.actualBoundingBoxAscent || 210,
      des = m.actualBoundingBoxDescent || 0,
      l = m.actualBoundingBoxLeft || 0,
      r = m.actualBoundingBoxRight || m.width || 150;
    x.font = FS(52);
    var m2 = x.measureText("FIDGET BOX");
    var a2 = m2.actualBoundingBoxAscent || 37,
      d2 = m2.actualBoundingBoxDescent || 0,
      l2 = m2.actualBoundingBoxLeft || 0,
      r2 = m2.actualBoundingBoxRight || m2.width || 250;
    var hS = asc + des,
      gap = 34,
      tot = hS + gap + a2 + d2,
      top = C - tot / 2,
      sCy = top + hS / 2;
    beats.forEach(function (b, i) {
      if (el > b && i % 2 == 0) {
        var k = el - b;
        if (k < 1.6) {
          x.strokeStyle = ACC;
          x.globalAlpha = (1 - k / 1.6) * 0.7;
          x.lineWidth = 2.5;
          circ(C, C, 140 + k * 170);
          x.stroke();
        }
      }
    });
    x.globalAlpha = 1;
    var p = cl((el - 0.3) / 2.6, 0, 1);
    x.save();
    x.translate(C, sCy);
    var s = 1 + 0.035 * pulse;
    x.scale(s, s);
    x.translate(-C, -sCy);
    x.font = FS(300);
    x.textAlign = "left";
    x.textBaseline = "alphabetic";
    x.strokeStyle = "#fff";
    x.lineWidth = 3;
    x.lineJoin = "round";
    x.setLineDash([3200, 3200]);
    x.lineDashOffset = 3200 * (1 - p);
    x.strokeText("S3", C - (r - l) / 2, top + asc);
    x.setLineDash([]);
    x.restore();
    x.globalAlpha = cl((el - 3.4) / 0.9, 0, 1);
    x.font = FS(52);
    x.fillStyle = "#fff";
    x.textAlign = "left";
    x.textBaseline = "alphabetic";
    x.fillText("FIDGET BOX", C - (r2 - l2) / 2, top + hS + gap + a2);
    x.globalAlpha = 1;
    if (el > 6.6) {
      x.fillStyle = "#000";
      x.globalAlpha = cl((el - 6.6) / 0.8, 0, 1);
      circ(C, C, R);
      x.fill();
      x.globalAlpha = 1;
    }
    if (el > 7.4) {
      mode = "home";
      lastIn = now;
    }
  }

  var od = { a: -1.2, w: 0.6, dash: 0 };
  var rwv = [];
  function ringOff(th, ri) {
    var dd = nrm(th - tA),
      o = tE * 16 * (1 - ri * 0.2) * Math.exp(-dd * dd * 5);
    for (var k = 0; k < rwv.length; k++) {
      var w = rwv[k],
        age = now - w.t - ri * 0.08;
      if (age <= 0) continue;
      var d = Math.abs(nrm(th - w.a)),
        fr = age * 2.8,
        env =
          Math.exp(-(d - fr) * (d - fr) * 5) +
          (age < 0.3 ? Math.exp(-d * d * 8) * (1 - age / 0.3) : 0);
      o += w.A * Math.exp(-1.6 * age) * env * Math.sin(d * 10 - age * 16);
    }
    return o;
  }
  function ringPath(cx, cy, r, ri) {
    x.beginPath();
    for (var i = 0; i <= 120; i++) {
      var a = (i / 120) * TAU,
        q = r + ringOff(a, ri);
      var X = cx + Math.cos(a) * q,
        Y = cy + Math.sin(a) * q;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.closePath();
  }
  function drawRings() {
    var b = breath(),
      n = ringStyle == 2 ? 1 : 3;
    x.lineWidth = ringStyle == 1 ? 3 : 1.8;
    if (ringStyle == 1) x.setLineDash([2, 10]);
    for (var i = 0; i < n; i++) {
      x.strokeStyle = ACC;
      x.globalAlpha =
        Math.max(0.05, 0.16 + 0.14 * b - i * 0.04) * (ringStyle == 1 ? 1.6 : 1);
      ringPath(
        C - tlx * 7 * (i + 1),
        C - tly * 7 * (i + 1),
        225 + i * 18 + b * 8,
        i,
      );
      x.stroke();
    }
    x.setLineDash([]);
    var ri = n - 1,
      orr = 225 + ri * 18 + b * 8,
      ocx = C - tlx * 7 * (ri + 1),
      ocy = C - tly * 7 * (ri + 1),
      sg = od.w < 0 ? -1 : 1,
      sp = Math.min(3.5, Math.abs(od.w) / 0.6);
    for (var j = 1; j <= 12; j++) {
      var aa = od.a - j * 0.035 * sg * sp,
        rq = orr + ringOff(aa, ri);
      x.globalAlpha = 0.35 * (1 - j / 12);
      x.fillStyle = ACC;
      circ(
        ocx + Math.cos(aa) * rq,
        ocy + Math.sin(aa) * rq,
        Math.max(1, 6.5 - j * 0.45),
      );
      x.fill();
    }
    x.globalAlpha = 1;
    x.fillStyle = ACC;
    var dr = 7 + b * 1.5 + od.dash * 3,
      r0 = orr + ringOff(od.a, ri);
    circ(ocx + Math.cos(od.a) * r0, ocy + Math.sin(od.a) * r0, dr);
    x.fill();
    if (drag && drag.kind == "ring" && !drag.moved && !drag.lp) {
      var k = cl((now - drag.t0 - 0.15) / 0.65, 0, 1);
      if (k > 0) {
        var nx = ACCS[(ai + 1) % ACCS.length];
        x.strokeStyle = nx;
        x.lineWidth = 6;
        x.lineCap = "round";
        x.beginPath();
        x.arc(C, C, 282, -Math.PI / 2, -Math.PI / 2 + k * TAU);
        x.stroke();
      }
    }
  }

  var APPS = [
    [
      ["Settings", "gear"],
      ["Music", "note"],
      ["Weather", "sun"],
      ["Timer", "timer"],
      ["Alarm", "bell"],
      ["Calculator", "calc"],
    ],
    [
      ["Focus", "focus"],
      ["Routines", "list"],
      ["Calm", "calm"],
      ["Phone", "phone"],
      ["Gallery", "image"],
      ["Games", "pad"],
    ],
  ];
  var IPS = [
      [
        [195, 262],
        [300, 262],
        [405, 262],
        [195, 382],
        [300, 382],
        [405, 382],
      ],
      [
        [195, 262],
        [300, 262],
        [405, 262],
        [195, 382],
        [300, 382],
        [405, 382],
      ],
      [
        [195, 300],
        [300, 300],
        [405, 300],
      ],
    ],
    SSID = "HOME-5G",
    HD = 0,
    MAGH = 0,
    GPS = { fix: 0, h: 0, t: -99 },
    hasCompass = false;
  function glyph(g, lw) {
    x.strokeStyle = "#fff";
    x.fillStyle = "#fff";
    x.lineWidth = lw || 2.5;
    x.lineCap = "round";
    x.lineJoin = "round";
    var i, a;
    switch (g) {
      case "gear":
        circ(0, 0, 7);
        x.stroke();
        circ(0, 0, 12);
        x.stroke();
        for (i = 0; i < 8; i++) {
          a = (i / 8) * TAU;
          x.beginPath();
          x.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
          x.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
          x.stroke();
        }
        break;
      case "note":
        x.beginPath();
        x.ellipse(-5, 9, 6, 4.5, -0.4, 0, TAU);
        x.stroke();
        x.beginPath();
        x.moveTo(1, 8);
        x.lineTo(1, -14);
        x.lineTo(11, -8);
        x.stroke();
        break;
      case "sun":
        circ(0, 0, 7);
        x.stroke();
        for (i = 0; i < 8; i++) {
          a = (i / 8) * TAU;
          x.beginPath();
          x.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
          x.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
          x.stroke();
        }
        break;
      case "timer":
        circ(0, 2, 13);
        x.stroke();
        x.beginPath();
        x.moveTo(0, 2);
        x.lineTo(0, -6);
        x.moveTo(0, 2);
        x.lineTo(6, 5);
        x.moveTo(-4, -15);
        x.lineTo(4, -15);
        x.stroke();
        break;
      case "image":
        rr(-15, -11, 30, 22, 4);
        x.stroke();
        x.beginPath();
        x.moveTo(-11, 7);
        x.lineTo(-3, -1);
        x.lineTo(3, 4);
        x.lineTo(7, 0);
        x.lineTo(11, 7);
        x.stroke();
        circ(6, -5, 2);
        x.fill();
        break;
      case "notes":
        rr(-11, -14, 22, 28, 3);
        x.stroke();
        for (i = 0; i < 3; i++) {
          x.beginPath();
          x.moveTo(-6, -6 + i * 6);
          x.lineTo(6, -6 + i * 6);
          x.stroke();
        }
        break;
      case "calc":
        rr(-11, -15, 22, 30, 3);
        x.stroke();
        rr(-6, -10, 12, 6, 1);
        x.stroke();
        for (i = 0; i < 6; i++) {
          circ(-5 + (i % 3) * 5, 3 + Math.floor(i / 3) * 6, 1.3);
          x.fill();
        }
        break;
      case "bell":
        x.beginPath();
        x.moveTo(-11, 8);
        x.lineTo(-9, 5);
        x.lineTo(-9, -3);
        x.arc(0, -3, 9, Math.PI, 0);
        x.lineTo(9, 5);
        x.lineTo(11, 8);
        x.closePath();
        x.stroke();
        circ(0, 12, 2.5);
        x.stroke();
        break;
      case "mic":
        rr(-5, -15, 10, 18, 5);
        x.stroke();
        x.beginPath();
        x.arc(0, -2, 10, 0.2, Math.PI - 0.2);
        x.moveTo(0, 8);
        x.lineTo(0, 14);
        x.stroke();
        break;
      case "pad":
        rr(-17, -9, 34, 18, 9);
        x.stroke();
        x.beginPath();
        x.moveTo(-11, 0);
        x.lineTo(-5, 0);
        x.moveTo(-8, -3);
        x.lineTo(-8, 3);
        x.stroke();
        circ(7, -2, 1.8);
        x.fill();
        circ(11, 2, 1.8);
        x.fill();
        break;
      case "brush":
        x.beginPath();
        x.moveTo(10, -12);
        x.lineTo(-3, 4);
        x.stroke();
        x.beginPath();
        x.ellipse(-6, 8, 5, 4, -0.8, 0, TAU);
        x.stroke();
        break;
      case "focus":
        circ(0, 0, 13);
        x.stroke();
        circ(0, 0, 7);
        x.stroke();
        circ(0, 0, 2);
        x.fill();
        break;
      case "phone":
        rr(-8, -15, 16, 30, 4);
        x.stroke();
        x.beginPath();
        x.moveTo(-3, 10);
        x.lineTo(3, 10);
        x.stroke();
        break;
      case "home":
        x.beginPath();
        x.moveTo(-14, -1);
        x.lineTo(0, -13);
        x.lineTo(14, -1);
        x.moveTo(-10, -4);
        x.lineTo(-10, 12);
        x.lineTo(10, 12);
        x.lineTo(10, -4);
        x.stroke();
        rr(-3, 3, 6, 9, 1);
        x.stroke();
        break;
      case "pc":
        rr(-15, -12, 30, 20, 3);
        x.stroke();
        x.beginPath();
        x.moveTo(-6, 14);
        x.lineTo(6, 14);
        x.moveTo(0, 8);
        x.lineTo(0, 14);
        x.stroke();
        break;
      case "list":
        for (i = 0; i < 3; i++) {
          x.beginPath();
          x.moveTo(-13, -9 + i * 9);
          x.lineTo(-10, -6 + i * 9);
          x.lineTo(-6, -12 + i * 9);
          x.moveTo(-1, -9 + i * 9);
          x.lineTo(13, -9 + i * 9);
          x.stroke();
        }
        break;
      case "calm":
        circ(0, 0, 5);
        x.stroke();
        x.globalAlpha = 0.6;
        circ(0, 0, 10);
        x.stroke();
        x.globalAlpha = 0.3;
        circ(0, 0, 15);
        x.stroke();
        x.globalAlpha = 1;
        break;
      case "sliders":
        for (i = 0; i < 3; i++) {
          var sy2 = -9 + i * 9,
            kx = [-5, 6, -1][i];
          x.beginPath();
          x.moveTo(-14, sy2);
          x.lineTo(14, sy2);
          x.stroke();
          x.fillStyle = "#000";
          circ(kx, sy2, 3.5);
          x.fill();
          x.stroke();
        }
        x.fillStyle = "#fff";
        break;
      case "drop":
        x.beginPath();
        x.moveTo(0, -15);
        x.bezierCurveTo(8, -4, 11, 2, 11, 6);
        x.arc(0, 6, 11, 0, Math.PI);
        x.bezierCurveTo(-11, 2, -8, -4, 0, -15);
        x.stroke();
        break;
      case "shirt":
        x.beginPath();
        x.moveTo(-6, -13);
        x.lineTo(-15, -7);
        x.lineTo(-11, 0);
        x.lineTo(-8, -2);
        x.lineTo(-8, 13);
        x.lineTo(8, 13);
        x.lineTo(8, -2);
        x.lineTo(11, 0);
        x.lineTo(15, -7);
        x.lineTo(6, -13);
        x.quadraticCurveTo(0, -7, -6, -13);
        x.stroke();
        break;
      case "tooth":
        x.beginPath();
        x.moveTo(-10, -12);
        x.quadraticCurveTo(0, -8, 10, -12);
        x.quadraticCurveTo(15, -4, 9, 4);
        x.lineTo(6, 14);
        x.lineTo(2, 4);
        x.lineTo(-2, 4);
        x.lineTo(-6, 14);
        x.lineTo(-9, 4);
        x.quadraticCurveTo(-15, -4, -10, -12);
        x.stroke();
        break;
      case "bag":
        rr(-13, -6, 26, 20, 4);
        x.stroke();
        x.beginPath();
        x.moveTo(-6, -6);
        x.lineTo(-6, -12);
        x.lineTo(6, -12);
        x.lineTo(6, -6);
        x.moveTo(-13, 2);
        x.lineTo(13, 2);
        x.stroke();
        break;
      case "broom":
        x.beginPath();
        x.moveTo(8, -15);
        x.lineTo(-1, 3);
        x.moveTo(-9, 0);
        x.lineTo(6, 7);
        x.lineTo(1, 15);
        x.lineTo(-15, 8);
        x.closePath();
        x.stroke();
        break;
      case "hanger":
        x.beginPath();
        x.arc(0, -10, 4, Math.PI, Math.PI * 2.3);
        x.lineTo(0, -4);
        x.lineTo(-15, 8);
        x.lineTo(15, 8);
        x.lineTo(0, -4);
        x.stroke();
        break;
      case "plug":
        x.beginPath();
        x.moveTo(-5, -14);
        x.lineTo(-5, -7);
        x.moveTo(5, -14);
        x.lineTo(5, -7);
        x.stroke();
        rr(-9, -7, 18, 12, 3);
        x.stroke();
        x.beginPath();
        x.moveTo(0, 5);
        x.lineTo(0, 15);
        x.stroke();
        break;
      case "moon":
        x.beginPath();
        x.arc(0, 0, 13, Math.PI * 0.35, Math.PI * 1.65);
        x.arc(7, 0, 10, Math.PI * 1.3, Math.PI * 0.7, true);
        x.stroke();
        break;
      case "info":
        circ(0, 0, 13);
        x.stroke();
        circ(0, -6, 1.8);
        x.fill();
        x.beginPath();
        x.moveTo(0, -1);
        x.lineTo(0, 7);
        x.stroke();
        break;
    }
  }
  function drawApps(pi) {
    drawRings();
    if (pi == 0) drawNowCard();
    APPS[pi].forEach(function (a, i) {
      var IP = IPS[pi],
        ix = IP[i][0] + tlx * 10,
        iy = IP[i][1] + tly * 10;
      var lx = cl((hx - ix) * 0.04, -5, 5),
        ly = cl((hy - iy) * 0.04, -5, 5),
        bob = MOT ? Math.sin((now * TAU) / 5 + i * 0.7) * 1.5 * sk() : 0;
      var pr =
          drag &&
          drag.kind == "icon" &&
          drag.pi == pi &&
          drag.ii == i &&
          !drag.moved,
        near = drag && !pr && Math.hypot(drag.x - ix, drag.y - iy) < 95;
      x.save();
      x.translate(ix + lx, iy + ly + bob);
      if (pr) x.scale(0.9, 0.9);
      else if (near) x.scale(1.06, 1.06);
      x.strokeStyle = pr ? ACC : "#fff";
      x.globalAlpha = 0.9;
      x.lineWidth = 2;
      circ(0, 0, 38);
      x.stroke();
      x.globalAlpha = 1;
      glyph(a[1]);
      x.restore();
      T(a[0].toUpperCase(), ix, iy + 58, 21, "#fff");
    });
  }
  function drawClock() {
    var ca = px <= 1 ? 1 : cl(1 - (px - 1) * 1.6, 0, 1);
    if (ca <= 0) return;
    var d = new Date(),
      h = d.getHours() % 12 || 12,
      m = d.getMinutes(),
      tm = h + ":" + pad(m),
      ap = d.getHours() < 12 ? "AM" : "PM";
    x.globalAlpha = ca;
    x.font = FS(84);
    var w1 = x.measureText(tm).width;
    x.font = FS(34);
    var w2 = x.measureText(ap).width,
      sx = C - (w1 + 8 + w2) / 2;
    TL(tm, sx, 152, 84);
    TL(ap, sx + w1 + 8, 169, 34, "rgba(255,255,255,.85)");
    statusLine();
    drawSeconds(d);
    drawCompass();
    x.globalAlpha = 1;
  }
  function winsLine() {
    return (
      STK.streak +
      (STK.today ? 1 : 0) +
      " FOCUS DAYS · " +
      Math.floor(STK.min) +
      " MIN · " +
      STK.wins +
      (STK.wins == 1 ? " WIN" : " WINS")
    );
  }
  function statusLine() {
    var m = "";
    if (FO.st == "run" || FO.st == "break")
      m =
        (FO.st == "run"
          ? FO.mini
            ? "JUST 2 MIN · "
            : "FOCUS · "
          : "BREAK · ") + fmt(FO.rem);
    else if (TM.st == "run") m = "TIMER · " + fmt(TM.rem);
    else if (AL.snz)
      m = "ALARM SNOOZED · " + fmt(Math.max(0, (AL.snz - Date.now()) / 1000));
    if (LV.ev) {
      var lv = LV.ev.rem > 0 ? fmt(LV.ev.rem) : "NOW";
      m = m ? m + " · LEAVE " + lv : "LEAVE IN " + lv + " · " + LV.ev.name;
    }
    if (m) T(m, C, 206, 18, ACC);
    else T(winsLine(), C, 206, 16, "rgba(255,255,255,.5)");
  }
  function lvTick(dt) {
    if (!LV.ev) return;
    var e = LV.ev,
      pr = e.rem;
    e.rem -= dt;
    [900, 300, 60].forEach(function (th) {
      if (pr > th && e.rem <= th) {
        HU.t = now;
        buzz(th == 60 ? 2 : 1);
        tone(980, 0.06, 0.08);
        setTimeout(function () {
          tone(980, 0.06, 0.08);
        }, 170);
        say("LEAVE IN " + th / 60 + " MIN · " + e.name);
      }
    });
    if (e.rem <= 0 && pr > 0)
      ask("leave", "TIME TO LEAVE", e.name, "ON MY WAY", "+5 MIN");
  }
  function win(n) {
    STK.wins += n || 1;
  }
  function burst() {
    if (!MOT) return;
    for (var i = 0; i < 26; i++) {
      var a = (i / 26) * TAU + Math.random() * 0.2,
        v = 180 + Math.random() * 160;
      BURST.push({
        x: C,
        y: SQ ? 498 : HY.now,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 80,
        t: now,
        c: i % 3 ? ACC : "#fff",
      });
    }
  }
  function drawBurst(dt) {
    for (var i = BURST.length - 1; i >= 0; i--) {
      var b = BURST[i],
        k = (now - b.t) / 0.9;
      if (k > 1) {
        BURST.splice(i, 1);
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 420 * dt;
      x.globalAlpha = 1 - k;
      x.fillStyle = b.c;
      circ(b.x, b.y, 3.5 * (1 - k) + 1);
      x.fill();
    }
    x.globalAlpha = 1;
  }
  function nowText() {
    return NW.i < NOWQ.length ? NOWQ[NW.i] : null;
  }
  function drawNowCard() {
    var t = nowText(),
      k = cl((now - NW.dt) / 0.5, 0, 1),
      a =
        NW.dt > 0 && now - NW.dt < 1.2
          ? cl((now - NW.dt - 0.7) / 0.5, 0, 1)
          : 1;
    x.globalAlpha = a;
    var lab = t ? "NOW · " + t : "ALL CLEAR · TAP TO ADD A TASK";
    x.font = FS(20);
    var w = Math.max(200, x.measureText(lab).width + 56);
    rr(C - w / 2, 477, w, 42, 21);
    x.fillStyle = "#0b0b0b";
    x.fill();
    x.strokeStyle = t ? ACC : "rgba(255,255,255,.35)";
    x.lineWidth = 2;
    x.stroke();
    if (t) {
      x.strokeStyle = "rgba(255,255,255,.7)";
      x.lineWidth = 2;
      circ(C - w / 2 + 22, 498, 8);
      x.stroke();
      T(lab, C + 10, 499, 20);
    } else T(lab, C, 499, 20, "rgba(255,255,255,.6)");
    x.globalAlpha = 1;
  }
  function nowHit(p) {
    if (PG != "apps0" || Math.abs(px) > 0.05) return false;
    var t = nowText();
    x.font = FS(20);
    var w = Math.max(
      200,
      x.measureText(t ? "NOW · " + t : "ALL CLEAR · TAP TO ADD A TASK").width +
        56,
    );
    return inBox(p, C, SQ ? 498 : HY.now, w, 46);
  }
  function nowDone() {
    if (!nowText()) {
      var nt = prompt("What are you working on right now?", "");
      if (nt && nt.trim()) {
        NOWQ.push(nt.trim().toUpperCase().slice(0, 30));
        NW.dt = -9;
        tone(880, 0.08, 0.1);
        say("GOT IT · TAP IT WHEN DONE");
      }
      return;
    }
    var fin = nowText();
    if (GT && GT.task == fin) {
      var took = Math.max(1, Math.round((now - GT.t0 + GT.ff) / 60)),
        r = took / GT.g;
      GH.push(r);
      GT = null;
      setTimeout(function () {
        ask(
          "gres",
          r > 1.15
            ? "LONGER THAN YOU GUESSED"
            : r < 0.85
              ? "QUICKER THAN YOU GUESSED"
              : "SPOT ON!",
          "GUESSED " + Math.round(took / r) + " · TOOK " + took,
          "NICE",
          null,
        );
      }, 900);
    }
    NW.i++;
    NW.dt = now;
    win();
    burst();
    tone(880, 0.12, 0.15);
    setTimeout(function () {
      tone(1320, 0.18, 0.15);
    }, 110);
    setTimeout(function () {
      tone(1760, 0.25, 0.12);
    }, 220);
    say("DONE · NICE WORK");
  }
  var SEC = { m: -1, t: -9 };
  function drawSeconds(d) {
    var sec = d.getSeconds() + d.getMilliseconds() / 1000,
      m = d.getMinutes();
    if (SEC.m >= 0 && m != SEC.m) SEC.t = now;
    SEC.m = m;
    var ga = x.globalAlpha,
      fr = sec / 60;
    x.lineCap = "round";
    x.strokeStyle = "#fff";
    x.globalAlpha = ga * 0.08;
    x.lineWidth = 4;
    circ(C, C, 288);
    x.stroke();
    x.strokeStyle = ACC;
    x.globalAlpha = ga * 0.9;
    x.lineWidth = 4;
    x.beginPath();
    x.arc(C, C, 288, -Math.PI / 2, -Math.PI / 2 + Math.max(0.003, fr) * TAU);
    x.stroke();
    var ea = -Math.PI / 2 + fr * TAU;
    x.fillStyle = "#fff";
    x.globalAlpha = ga;
    circ(C + Math.cos(ea) * 288, C + Math.sin(ea) * 288, 3);
    x.fill();
    var k = cl(1 - (now - SEC.t) / 0.7, 0, 1);
    if (k > 0 && MOT) {
      x.strokeStyle = ACC;
      x.globalAlpha = ga * k * 0.8;
      x.lineWidth = 4 + 6 * k;
      circ(C, C, 288);
      x.stroke();
    }
    x.globalAlpha = ga;
  }
  function drawCompass() {
    var ga = x.globalAlpha;
    for (var b = 0; b < 360; b += 10) {
      var a = ((b - HD - 90) * Math.PI) / 180,
        card = b % 90 == 0;
      if (card) continue;
      var big = b % 30 == 0;
      x.strokeStyle = "#fff";
      x.globalAlpha = ga * (big ? 0.6 : 0.3);
      x.lineWidth = big ? 2 : 1.5;
      x.beginPath();
      x.moveTo(
        C + Math.cos(a) * (big ? 283 : 286),
        C + Math.sin(a) * (big ? 283 : 286),
      );
      x.lineTo(C + Math.cos(a) * 291, C + Math.sin(a) * 291);
      x.stroke();
    }
    ["N", "E", "S", "W"].forEach(function (l, i) {
      var a = ((i * 90 - HD - 90) * Math.PI) / 180;
      x.globalAlpha = ga * (i == 0 ? 1 : 0.75);
      x.save();
      x.translate(C + Math.cos(a) * 279, C + Math.sin(a) * 279);
      x.rotate(a + Math.PI / 2);
      T(l, 0, 1, 17, i == 0 ? ACC : "#fff");
      x.restore();
    });
    x.globalAlpha = ga;
  }
  function VIS() {
    var v = [];
    PAGES.forEach(function (id, i) {
      if (activityAllowed(id) && (i == 0 || EN[id])) v.push(i);
    });
    if (demo) {
      v.sort(function (a, b) {
        return (
          demoActivities.indexOf(PAGES[a]) - demoActivities.indexOf(PAGES[b])
        );
      });
    }
    return v;
  }
  function posOf() {
    return VIS().indexOf(page);
  }
  function goHome() {
    if (!navigationReady()) return;
    if (openA) {
      closeApp(true);
      openA = null;
    }
    setPos(0);
    px = posOf();
    OV = null;
    OVH = null;
    PR = null;
    drag = null;
    PTRS = {};
    lastIn = tnow();
    tone(700, 0.05, 0.06);
    updateNavigation();
  }
  var homeButton = document.getElementById("home-button");
  var weatherButton = document.getElementById("weather-button");
  var weatherStatus = document.getElementById("weather-status");
  var activityPicker = document.getElementById("activity-picker");
  var stage = document.getElementById("stage");
  var focusStatus = document.getElementById("focus-status");
  var toyShelf = document.getElementById("toy-shelf");
  var toysDialog = document.getElementById("toys-dialog");
  var cityButton = document.getElementById("city-button");
  var cityDialog = document.getElementById("city-dialog");
  var cityResults = document.getElementById("city-results");
  var cityStatus = document.getElementById("city-status");
  var favorites = [];
  var manualWeather = null;
  try {
    var savedFavorites = JSON.parse(lsGet("neurobox_favorites", "[]"));
    if (Array.isArray(savedFavorites)) favorites = savedFavorites.slice(0, 3);
    var savedCity = JSON.parse(lsGet("neurobox_weather_city", "null"));
    if (
      savedCity &&
      typeof savedCity.name == "string" &&
      Number.isFinite(savedCity.lat) &&
      Number.isFinite(savedCity.lon)
    )
      manualWeather = savedCity;
  } catch (e) {}
  focusStatus.addEventListener("click", function () {
    lastIn = tnow();
    openNamed("Focus", C, HY.dock);
    openA.parent = "Mindfulness";
  });
  toyShelf.addEventListener("click", function () {
    lastIn = tnow();
    drawToyShelf();
    toysDialog.showModal();
  });
  function drawToyShelf() {
    var shelf = document.getElementById("toy-favorites");
    shelf.replaceChildren();
    var choices = Array.from(activityPicker.options).filter(function (option) {
      return (
        option.value != "apps0" &&
        option.value != "apps1" &&
        activityAllowed(option.value)
      );
    });
    for (var i = 0; i < 3; i++) {
      addToySlot(shelf, choices, i);
    }
  }
  function addToySlot(shelf, choices, index) {
    var row = document.createElement("label");
    row.append("Toy " + (index + 1));
    var select = document.createElement("select");
    select.add(new Option("Choose a toy", ""));
    choices.forEach(function (choice) {
      var option = new Option(choice.textContent, choice.value);
      option.disabled =
        favorites.includes(choice.value) && favorites[index] != choice.value;
      select.add(option);
    });
    select.value = favorites[index] || "";
    select.addEventListener("change", function () {
      favorites[index] = select.value;
      lsSet("neurobox_favorites", JSON.stringify(favorites));
      drawToyShelf();
      shelf.children[index].querySelector("select").focus();
    });
    row.append(select);
    var play = document.createElement("button");
    play.type = "button";
    play.textContent = "Play";
    play.disabled = !select.value;
    play.addEventListener("click", function () {
      toysDialog.close();
      lastIn = tnow();
      goPage(select.value);
    });
    row.append(play);
    shelf.append(row);
  }
  cityButton.addEventListener("click", function () {
    lastIn = tnow();
    cityStatus.textContent = manualWeather
      ? "Selected: " + manualWeather.name
      : "";
    cityDialog.showModal();
  });
  document
    .getElementById("device-location")
    .addEventListener("click", function () {
      cityDialog.close();
      lastIn = tnow();
      wxFetch();
    });
  var citySearchId = 0;
  document
    .getElementById("city-search")
    .addEventListener("submit", async function (event) {
      event.preventDefault();
      var term = document.getElementById("city-name").value.trim();
      if (term.length < 2) return;
      var request = ++citySearchId;
      cityResults.replaceChildren();
      cityStatus.textContent = "Searching…";
      try {
        var response = await fetch(
          "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=" +
            encodeURIComponent(term),
        );
        if (!response.ok) throw new Error("City search failed");
        var reply = await response.json();
        if (request != citySearchId) return;
        cityStatus.textContent =
          reply.results && reply.results.length
            ? "Choose a match"
            : "No matches. Try a nearby city.";
        (reply.results || []).forEach(function (city) {
          if (
            !Number.isFinite(city.latitude) ||
            !Number.isFinite(city.longitude)
          )
            return;
          var label = [city.name, city.admin1, city.country]
            .filter(Boolean)
            .join(", ");
          var option = document.createElement("button");
          option.type = "button";
          option.textContent = label;
          option.addEventListener("click", function () {
            manualWeather = {
              name: city.name,
              lat: city.latitude,
              lon: city.longitude,
            };
            lsSet("neurobox_weather_city", JSON.stringify(manualWeather));
            cityDialog.close();
            WX.st = "idle";
            WX.city = city.name;
            WX.tt = Date.now();
            WX.lat = city.latitude;
            WX.lon = city.longitude;
            wxGet();
          });
          cityResults.append(option);
        });
      } catch (e) {
        if (request == citySearchId)
          cityStatus.textContent = "City search is unavailable. Try again.";
      }
    });
  if (demo) {
    document.querySelector(".desktop-navigation h1").textContent =
      "Neuro-Box Free Demo";
    demoActivities.forEach(function (id) {
      var option = activityPicker.querySelector('[value="' + id + '"]');
      if (id == "str") option.textContent = "Guitar";
      activityPicker.appendChild(option);
    });
  }

  function navigationReady() {
    return mode == "home" && !AL.ring && !PR && TM.st != "done";
  }

  homeButton.addEventListener("click", goHome);
  weatherButton.addEventListener("click", function () {
    lastIn = tnow();
    refreshWeather();
  });
  activityPicker.addEventListener("change", function () {
    if (!navigationReady()) return;
    var position = VIS().indexOf(PAGES.indexOf(activityPicker.value));
    if (position < 0) return;
    goHome();
    setPos(position);
    px = posOf();
    updateNavigation();
  });

  function updateNavigation() {
    var ready = navigationReady();
    var showWeather =
      ready && !openA && !OV && !OVH && PG == "apps0" && Math.abs(px) < 0.03;
    var pendingWeather = WX.st == "locating" || WX.st == "loading";
    var focusShown =
      ready && !OV && (!openA || openA.n != "Focus") && FO.st != "idle";
    if (focusStatus.hidden == focusShown) focusStatus.hidden = !focusShown;
    if (focusShown) {
      var focusLabel =
        (FO.st == "run" ? "Focus active · " : "Break · ") +
        fmt(Math.max(0, Math.ceil(FO.rem)));
      if (focusStatus.textContent != focusLabel)
        focusStatus.textContent = focusLabel;
    }
    if (toyShelf.hidden == showWeather) toyShelf.hidden = !showWeather;
    var weatherPanel = ready && !OV && openA && openA.n == "Weather";
    cityButton.parentElement.classList.toggle("in-weather-panel", !!weatherPanel);
    var showCity =
      wifi && !pendingWeather && (weatherPanel || (showWeather && WX.temp == null));
    if (cityButton.hidden == showCity) cityButton.hidden = !showCity;
    var cityLabel = WX.temp == null ? "Choose city" : "Change weather location";
    if (cityButton.textContent != cityLabel) cityButton.textContent = cityLabel;
    var weatherHidden = !showWeather || WX.temp != null;
    var weatherDisabled = !wifi || pendingWeather;
    if (weatherButton.hidden != weatherHidden)
      weatherButton.hidden = weatherHidden;
    if (weatherButton.disabled != weatherDisabled)
      weatherButton.disabled = weatherDisabled;
    var weatherLabel = !wifi
      ? "Weather offline"
      : pendingWeather
        ? WX.st == "locating"
          ? "Finding your location…"
          : "Loading weather…"
        : WX.err
          ? "Retry weather"
          : "Allow location for weather";
    if (weatherButton.textContent != weatherLabel)
      weatherButton.textContent = weatherLabel;
    var status =
      showWeather && WX.temp == null && wifi && !pendingWeather ? WX.err : "";
    if (weatherStatus.textContent != status) weatherStatus.textContent = status;
    if (homeButton.hidden == ready) homeButton.hidden = !ready;
    if (activityPicker.disabled == ready) activityPicker.disabled = !ready;
    if (activityPicker.value != PG) activityPicker.value = PG;
    for (var option of activityPicker.options) {
      var available =
        activityAllowed(option.value) &&
        (option.value == "apps0" || EN[option.value]);
      if (option.hidden == available) option.hidden = !available;
      if (option.disabled == available) option.disabled = !available;
    }
  }

  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || mode != "home")
      return;
    if (
      e.target &&
      (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
        e.target.isContentEditable)
    )
      return;
    // Do not intercept an active alarm or modal prompt.
    if (AL.ring || PR || TM.st == "done") return;
    if (e.key == "Home") {
      e.preventDefault();
      goHome();
      return;
    }
    if (e.key == "Escape") {
      if (OV || openA) {
        e.preventDefault();
        goHome();
      }
      return;
    }
    // Arrow navigation is limited to launcher pages, not active games.
    if (
      !openA &&
      !OV &&
      page <= 1 &&
      (e.key == "ArrowLeft" || e.key == "ArrowRight")
    ) {
      e.preventDefault();
      lastIn = tnow();
      setPos(posOf() + (e.key == "ArrowRight" ? 1 : -1));
    }
  });

  var NAV_BOTTOM = 70;

  function drawArrows() {
    var k = posOf(),
      n = VIS().length;
    [
      [92, -1],
      [508, 1],
    ].forEach(function (a) {
      if (a[1] < 0 ? k <= 0 : k >= n - 1) return;
      var X = a[0],
        Y = H - NAV_BOTTOM,
        dr = a[1],
        pr = drag && drag.kind == "arrow" && drag.dir == dr;
      x.strokeStyle = pr ? ACC : "rgba(255,255,255,.6)";
      x.lineWidth = 2;
      circ(X, Y, BT ? 26 : 22);
      x.stroke();
      x.lineCap = "round";
      x.lineJoin = "round";
      x.beginPath();
      x.moveTo(X - 3 * dr, Y - 7);
      x.lineTo(X + 4 * dr, Y);
      x.lineTo(X - 3 * dr, Y + 7);
      x.stroke();
    });
  }

  /* ---------- apps ---------- */

  var ST = {
      sy: 0,
      rows: [
        ["BRIGHTNESS", "sl"],
        ["VOLUME", "sl"],
        ["ACCENT COLOR", "sw"],
        ["INTERNET", "tg"],
        ["HEARTBEAT BOOT", "tg"],
        ["TILT EFFECTS", "tg"],
        ["COMFORT", "go"],
        ["SLEEP AFTER", "cy"],
        ["THEMES", "go"],
        ["ABOUT", "go"],
      ],
    },
    SLEEPS = ["10 SEC", "30 SEC", "1 MIN", "NEVER"];
  function stY(i) {
    return ST.offsets[i] - ST.sy;
  }
  var SCR = { t: -9 };
  function LISTH(h) {
    return openA && APPTOP[openA.n] ? H - 60 - 124 - 140 : h;
  }
  function scrollBar(sy, max, vis) {
    if (max <= 0) return;
    if (openA && APPTOP[openA.n]) {
      var kk = cl(1 - (now - SCR.t - 0.6) / 0.8, 0, 1),
        top = 150,
        len = H - 60 - 150 - 160,
        f2 = Math.min(1, LISTH(vis) / (LISTH(vis) + max)),
        sl = len * f2,
        st2 = top + (len - sl) * cl(sy / max, 0, 1);
      x.lineCap = "round";
      x.strokeStyle = "#fff";
      x.lineWidth = 3;
      x.globalAlpha = 0.07 + 0.08 * kk;
      x.beginPath();
      x.moveTo(566, top);
      x.lineTo(566, top + len);
      x.stroke();
      x.globalAlpha = 0.25 + 0.35 * kk;
      x.beginPath();
      x.moveTo(566, st2);
      x.lineTo(566, st2 + sl);
      x.stroke();
      x.globalAlpha = 1;
      return;
    }
    var k = cl(1 - (now - SCR.t - 0.6) / 0.8, 0, 1),
      a0 = -0.5,
      a1 = 0.5,
      f = vis / (vis + max),
      span = (a1 - a0) * f,
      st = a0 + (a1 - a0 - span) * cl(sy / max, 0, 1);
    x.lineCap = "round";
    x.strokeStyle = "#fff";
    x.lineWidth = 3;
    x.globalAlpha = 0.07 + 0.08 * k;
    x.beginPath();
    x.arc(C, C, 272, a0, a1);
    x.stroke();
    x.globalAlpha = 0.25 + 0.35 * k;
    x.beginPath();
    x.arc(C, C, 272, st, st + span);
    x.stroke();
    x.globalAlpha = 1;
  }
  function stDraw() {
    T("SETTINGS", C, 104, 30);
    x.save();
    x.beginPath();
    x.rect(0, 124, W, LISTH(420));
    x.clip();
    ST.rows.forEach(function (r, i) {
      var y = stY(i);
      T(r[0], C, y - 14, 21, "rgba(255,255,255,.7)");
      if (r[1] == "sl") {
        var v = i == 0 ? BRI : VOL,
          a = 200,
          b = 400;
        x.lineCap = "round";
        x.strokeStyle = "rgba(255,255,255,.3)";
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(a, y + 16);
        x.lineTo(b, y + 16);
        x.stroke();
        x.strokeStyle = ACC;
        x.beginPath();
        x.moveTo(a, y + 16);
        x.lineTo(a + (b - a) * v, y + 16);
        x.stroke();
        x.fillStyle = "#fff";
        circ(a + (b - a) * v, y + 16, 9);
        x.fill();
      } else if (r[1] == "sw") swatches(y + 16);
      else if (r[1] == "tg") {
        var on = i == 3 ? wifi : i == 4 ? hbOn : tiltOn;
        if (i == 3) {
          T(
            wifi ? "ONLINE" : "OFFLINE",
            C,
            y + 16,
            24,
            wifi ? ACC : "rgba(255,255,255,.55)",
          );
        } else toggleDraw(C, y + 16, on);
        if (i == 6)
          TL(CALM ? "SOFTER" : "", 336, y + 16, 15, "rgba(255,255,255,.55)");
      } else if (r[1] == "go") T("TAP TO OPEN  >", C, y + 16, 20, ACC);
      else T("<   " + SLEEPS[sleepIdx] + "   >", C, y + 16, 24);
    });
    x.restore();
    scrollBar(ST.sy, 322, 420);
  }
  function stDown(p, d) {
    d.row = -1;
    if (p[0] < 38 || p[0] > 562 || p[1] < 124 || p[1] > 124 + LISTH(420))
      return;
    ST.rows.forEach(function (r, i) {
      var y = stY(i);
      if (Math.abs(p[1] - y) < 32) {
        d.row = i;
        if (
          r[1] == "sl" &&
          Math.abs(p[1] - (y + 16)) < 22 &&
          p[0] > 180 &&
          p[0] < 420
        ) {
          d.sl = 1;
          stSlide(p, i);
        }
      }
    });
  }
  function stSlide(p, i) {
    var v = cl((p[0] - 200) / 200, 0, 1);
    if (i == 0) BRI = Math.max(0.2, v);
    else VOL = v;
  }
  function stMove(p, d, dx, dy) {
    if (d.sl) stSlide(p, d.row);
    else if (d.moved) {
      ST.sy = cl(ST.sy - dy, 0, 322);
      SCR.t = now;
    }
  }
  function stUp(p, d) {
    if (d.sl) {
      if (d.row == 1) tone(880, 0.1, 0.2);
      return;
    }
    if (d.moved || d.row < 0) return;
    var i = d.row,
      r = ST.rows[i];
    if (r[1] == "sw") swatchHit(p, stY(i) + 16);
    else if (r[1] == "tg") {
      if (i == 3) {
      } else if (i == 4) hbOn = !hbOn;
      else if (i == 5) tiltOn = !tiltOn;
      else {
        CALM = !CALM;
        say(CALM ? "CALM MODE ON" : "CALM MODE OFF");
      }
      tone(700, 0.05, 0.08);
    } else if (r[1] == "go") {
      openA.parent = "Settings";
      openA.n = i == 6 ? "Comfort" : i == 8 ? "Themes" : "About";
      tone(800, 0.05, 0.08);
    } else if (r[1] == "cy") {
      sleepIdx = (sleepIdx + (p[0] < C ? 3 : 1)) % 4;
      tone(700, 0.05, 0.08);
    }
  }

  var MU = { ti: 0, pos: 37, play: true, calm: -1, nodes: null },
    TRK = [
      ["MIDNIGHT CITY", "M83", 244],
      ["INTRO", "THE XX", 128],
      ["NIGHTCALL", "KAVINSKY", 258],
    ],
    CALM = ["RAIN", "WAVES", "WHITE NOISE", "SOFT TONES"];
  function calmStop() {
    if (MU.nodes) {
      MU.nodes.forEach(function (n) {
        try {
          if (n.stop) n.stop();
        } catch (e) {}
        try {
          n.disconnect();
        } catch (e) {}
      });
      MU.nodes = null;
    }
    MU.calm = -1;
  }
  function calmStart(k) {
    calmStop();
    var a = A();
    if (!a || !SND) return;
    MU.calm = k;
    var ns = [],
      out = a.createGain();
    out.connect(a.destination);
    ns.push(out);
    try {
      if (k < 3) {
        var len = a.sampleRate * 2,
          buf = a.createBuffer(1, len, a.sampleRate),
          dd = buf.getChannelData(0);
        for (var i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
        var src = a.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        var f = a.createBiquadFilter();
        if (k == 0) {
          f.type = "bandpass";
          f.frequency.value = 1400;
          f.Q.value = 0.6;
          out.gain.value = 0.6 * VOL;
        } else if (k == 1) {
          f.type = "lowpass";
          f.frequency.value = 500;
          out.gain.value = 0.4 * VOL;
          var lfo = a.createOscillator(),
            lg = a.createGain();
          lfo.frequency.value = 0.12;
          lg.gain.value = 0.35 * VOL;
          lfo.connect(lg);
          lg.connect(out.gain);
          lfo.start();
          ns.push(lfo);
        } else {
          f.type = "lowpass";
          f.frequency.value = 9000;
          out.gain.value = 0.18 * VOL;
        }
        src.connect(f);
        f.connect(out);
        src.start();
        ns.push(src);
      } else {
        out.gain.value = VOL;
        [220, 277.2, 329.6].forEach(function (fr, i) {
          var o = a.createOscillator(),
            g = a.createGain();
          o.frequency.value = fr;
          g.gain.value = 0.05;
          var l = a.createOscillator(),
            lg = a.createGain();
          l.frequency.value = 0.07 + i * 0.03;
          lg.gain.value = 0.04;
          l.connect(lg);
          lg.connect(g.gain);
          o.connect(g);
          g.connect(out);
          o.start();
          l.start();
          ns.push(o, l);
        });
      }
    } catch (e) {}
    MU.nodes = ns;
  }
  function drawPrev(X, Y) {
    x.fillStyle = "#fff";
    x.beginPath();
    x.moveTo(X + 10, Y - 12);
    x.lineTo(X - 6, Y);
    x.lineTo(X + 10, Y + 12);
    x.closePath();
    x.fill();
    x.fillRect(X - 12, Y - 12, 4, 24);
  }
  function drawNext(X, Y) {
    x.fillStyle = "#fff";
    x.beginPath();
    x.moveTo(X - 10, Y - 12);
    x.lineTo(X + 6, Y);
    x.lineTo(X - 10, Y + 12);
    x.closePath();
    x.fill();
    x.fillRect(X + 8, Y - 12, 4, 24);
  }
  function calmIcon(k, X, Y, on) {
    x.save();
    x.translate(X, Y);
    x.strokeStyle = on ? ACC : "#fff";
    x.lineWidth = 2.5;
    x.lineCap = "round";
    var i;
    if (k == 0) {
      for (i = 0; i < 4; i++) {
        var o = on ? (now * 40 + i * 9) % 14 : i * 3;
        x.beginPath();
        x.moveTo(-12 + i * 8, -10 + o);
        x.lineTo(-15 + i * 8, -4 + o);
        x.stroke();
      }
    } else if (k == 1) {
      for (var j = 0; j < 2; j++) {
        x.beginPath();
        for (var X2 = -16; X2 <= 16; X2 += 2) {
          var Y2 = -4 + j * 9 + Math.sin(X2 / 5 + (on ? now * 2 : 0)) * 3;
          X2 == -16 ? x.moveTo(X2, Y2) : x.lineTo(X2, Y2);
        }
        x.stroke();
      }
    } else if (k == 2) {
      for (i = 0; i < 7; i++) {
        var h = 4 + Math.abs(Math.sin(i * 1.7 + (on ? now * 6 : 0))) * 10;
        x.beginPath();
        x.moveTo(-15 + i * 5, -h / 2);
        x.lineTo(-15 + i * 5, h / 2);
        x.stroke();
      }
    } else {
      circ(0, 0, 6);
      x.stroke();
      circ(0, 0, 12 + (on ? Math.sin(now * 2) * 2 : 0));
      x.stroke();
    }
    x.restore();
  }
  var MUB = [
    [225, 240],
    [375, 240],
    [225, 380],
    [375, 380],
  ];
  // ================= connected: storage, weather (Open-Meteo), Spotify (Web API, PKCE)
  function lsGet(k, d) {
    try {
      var v = localStorage.getItem(storageKey(k));
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  }
  function lsSet(k, v) {
    try {
      localStorage.setItem(storageKey(k), v);
    } catch (e) {}
  }
  function fitT(s, X, Y, sz, col, maxW) {
    x.font = FS(sz);
    while (sz > 12 && x.measureText(s).width > maxW) {
      sz -= 2;
      x.font = FS(sz);
    }
    if (x.measureText(s).width > maxW) {
      while (s.length > 3 && x.measureText(s + "...").width > maxW)
        s = s.slice(0, -1);
      s += "...";
    }
    T(s, X, Y, sz, col);
  }
  var WX = {
    st: "idle",
    t: 0,
    lat: null,
    lon: null,
    city: "",
    temp: null,
    code: 0,
    day: 1,
    hi: null,
    lo: null,
    hrs: [],
    err: "",
  };
  function wxType(c) {
    return c <= 1 ? 0 : c == 2 ? 1 : c == 3 || c == 45 || c == 48 ? 3 : 2;
  }
  function wxDesc(c) {
    return c == 0
      ? "CLEAR"
      : c == 1
        ? "MOSTLY CLEAR"
        : c == 2
          ? "PARTLY CLOUDY"
          : c == 3
            ? "CLOUDY"
            : c == 45 || c == 48
              ? "FOG"
              : c >= 51 && c <= 57
                ? "DRIZZLE"
                : c >= 61 && c <= 67
                  ? "RAIN"
                  : c >= 71 && c <= 77
                    ? "SNOW"
                    : c >= 80 && c <= 82
                      ? "SHOWERS"
                      : c == 85 || c == 86
                        ? "SNOW SHOWERS"
                        : c >= 95
                          ? "THUNDERSTORMS"
                          : "—";
  }
  function wxLoad() {
    try {
      var s = JSON.parse(lsGet("breathe_wx", "null"));
      if (s && s.temp != null) {
        for (var k in s) WX[k] = s[k];
        WX.st = "cached";
      }
    } catch (e) {}
  }
  function wxHour(t) {
    var h = +t.slice(11, 13);
    return (h % 12 || 12) + (h < 12 ? "AM" : "PM");
  }
  function wxLocationError(code) {
    WX.st = WX.temp != null ? "cached" : "denied";
    WX.err =
      code == "denied"
        ? "Allow location in your device or browser settings."
        : code == "unavailable"
          ? "Turn on Location on your device and try again."
          : "Location timed out. Try again with Wi-Fi or mobile data on.";
  }
  function wxLocationReady(lat, lon) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      wxLocationError("unavailable");
      return;
    }
    if (manualWeather) {
      manualWeather = null;
      WX.city = "";
      lsSet("neurobox_weather_city", "null");
    }
    WX.lat = lat;
    WX.lon = lon;
    GPS.fix = 1;
    wxGet();
  }
  window.neuroBoxWeatherResult = function (lat, lon, error) {
    if (WX.st != "locating") return;
    if (error) wxLocationError(error);
    else wxLocationReady(lat, lon);
  };
  function refreshWeather() {
    if (!manualWeather) return wxFetch();
    if (!wifi || WX.st == "locating" || WX.st == "loading") return;
    WX.tt = Date.now();
    wxGet();
  }
  function wxFetch() {
    if (!wifi || WX.st == "locating" || WX.st == "loading") return;
    WX.tt = Date.now();
    WX.st = "locating";
    WX.err = "";
    if (!demo && window.NeuroBoxWeather) {
      window.NeuroBoxWeather.locate();
      return;
    }
    if (!navigator.geolocation) {
      wxLocationError("unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        if (pos.coords.heading != null && (pos.coords.speed || 0) > 0.7) {
          GPS.h = pos.coords.heading;
          GPS.t = tnow();
        }
        wxLocationReady(pos.coords.latitude, pos.coords.longitude);
      },
      function (e) {
        wxLocationError(
          e.code == 1 ? "denied" : e.code == 2 ? "unavailable" : "timeout",
        );
      },
      { maximumAge: 600000, timeout: 20000 },
    );
  }
  function wxGet() {
    WX.st = "loading";
    var requestTime = WX.tt;
    var manual = manualWeather;
    var la = WX.lat.toFixed(3),
      lo = WX.lon.toFixed(3);
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
        la +
        "&longitude=" +
        lo +
        "&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&temperature_unit=fahrenheit&timezone=auto&forecast_days=2",
    )
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (WX.tt != requestTime) return;
        WX.temp = Math.round(j.current.temperature_2m);
        WX.code = j.current.weather_code;
        WX.day = j.current.is_day;
        WX.hi = Math.round(j.daily.temperature_2m_max[0]);
        WX.lo = Math.round(j.daily.temperature_2m_min[0]);
        try {
          var s1 = new Date(j.daily.sunrise[0]),
            s2 = new Date(j.daily.sunset[0]);
          WX.sr = s1.getHours() + s1.getMinutes() / 60;
          WX.ss = s2.getHours() + s2.getMinutes() / 60;
        } catch (e) {}
        var hh = j.current.time.slice(0, 13) + ":00",
          i0 = j.hourly.time.indexOf(hh);
        if (i0 < 0) i0 = 0;
        WX.hrs = [];
        for (var i = 0; i < 5 && i0 + i < j.hourly.time.length; i++)
          WX.hrs.push([
            i ? wxHour(j.hourly.time[i0 + i]) : "NOW",
            wxType(i ? j.hourly.weather_code[i0 + i] : WX.code),
            Math.round(i ? j.hourly.temperature_2m[i0 + i] : WX.temp),
          ]);
        WX.t = Date.now();
        WX.st = "ok";
        WX.err = "";
        lsSet(
          "breathe_wx",
          JSON.stringify({
            sr: WX.sr,
            ss: WX.ss,
            t: WX.t,
            city: WX.city,
            temp: WX.temp,
            code: WX.code,
            day: WX.day,
            hi: WX.hi,
            lo: WX.lo,
            hrs: WX.hrs,
          }),
        );
      })
      .catch(function () {
        if (WX.tt != requestTime) return;
        WX.st = WX.temp != null ? "cached" : "error";
        WX.err = "WEATHER UNAVAILABLE RIGHT NOW";
      });
    if (manual) return;
    fetch(
      "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
        la +
        "&longitude=" +
        lo +
        "&localityLanguage=en",
    )
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (WX.tt != requestTime || manualWeather) return;
        var c = j.city || j.locality || j.principalSubdivision || "";
        if (c) {
          WX.city = c;
          try {
            var s = JSON.parse(lsGet("breathe_wx", "{}"));
            s.city = c;
            lsSet("breathe_wx", JSON.stringify(s));
          } catch (e) {}
        }
      })
      .catch(function () {});
  }
  var SPF = {
      cid: lsGet("sp_cid", ""),
      tok: lsGet("sp_tok", ""),
      ref: lsGet("sp_ref", ""),
      exp: +lsGet("sp_exp", "0"),
      track: null,
      artist: "",
      dur: 0,
      pos: 0,
      at: 0,
      playing: false,
      img: null,
      imgUrl: "",
      t: 0,
      err: "",
      calm: false,
    },
    SP_REDIR = location.origin + location.pathname;
  function b64u(buf) {
    var s = "",
      b = new Uint8Array(buf);
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function spConnect() {
    if (!wifi) {
      say("SPOTIFY NEEDS INTERNET");
      return;
    }
    if (!SPF.cid) {
      var c = prompt(
        "Paste your Spotify Client ID\n(one-time setup, see the README on GitHub)",
        "",
      );
      if (!c || !c.trim()) return;
      SPF.cid = c.trim();
      lsSet("sp_cid", SPF.cid);
    }
    var v = b64u(crypto.getRandomValues(new Uint8Array(48)));
    lsSet("sp_ver", v);
    crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(v))
      .then(function (h) {
        location.href =
          "https://accounts.spotify.com/authorize?client_id=" +
          encodeURIComponent(SPF.cid) +
          "&response_type=code&redirect_uri=" +
          encodeURIComponent(SP_REDIR) +
          "&code_challenge_method=S256&code_challenge=" +
          b64u(h) +
          "&scope=" +
          encodeURIComponent(
            "user-read-playback-state user-modify-playback-state user-read-currently-playing",
          );
      });
  }
  function spSaveTok(j) {
    SPF.tok = j.access_token;
    SPF.exp = Date.now() + (j.expires_in - 60) * 1000;
    if (j.refresh_token) SPF.ref = j.refresh_token;
    lsSet("sp_tok", SPF.tok);
    lsSet("sp_exp", String(SPF.exp));
    lsSet("sp_ref", SPF.ref);
  }
  function spToken(body) {
    return fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body,
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (j.access_token) {
          spSaveTok(j);
          return true;
        }
        throw new Error(j.error || "token");
      });
  }
  function spCallback() {
    var q = new URLSearchParams(location.search),
      code = q.get("code"),
      er = q.get("error");
    if (!code && !er) return;
    history.replaceState(null, "", SP_REDIR);
    if (er) {
      SPF.err = "SPOTIFY CONNECT WAS CANCELLED";
      return;
    }
    spToken(
      "grant_type=authorization_code&code=" +
        encodeURIComponent(code) +
        "&redirect_uri=" +
        encodeURIComponent(SP_REDIR) +
        "&client_id=" +
        encodeURIComponent(SPF.cid) +
        "&code_verifier=" +
        encodeURIComponent(lsGet("sp_ver", "")),
    )
      .then(function () {
        SPF.err = "";
        SPF.t = 0;
        say("SPOTIFY CONNECTED");
      })
      .catch(function () {
        SPF.err = "CONNECT FAILED · CHECK THE CLIENT ID";
      });
  }
  function spOff() {
    SPF.tok = "";
    SPF.ref = "";
    SPF.exp = 0;
    SPF.track = null;
    SPF.img = null;
    SPF.imgUrl = "";
    ["sp_tok", "sp_ref", "sp_exp"].forEach(function (k) {
      try {
        localStorage.removeItem(storageKey(k));
      } catch (e) {}
    });
  }
  function spAuth() {
    if (!SPF.tok) return Promise.reject(new Error("no"));
    if (Date.now() < SPF.exp) return Promise.resolve();
    if (!SPF.ref) return Promise.reject(new Error("no"));
    return spToken(
      "grant_type=refresh_token&refresh_token=" +
        encodeURIComponent(SPF.ref) +
        "&client_id=" +
        encodeURIComponent(SPF.cid),
    ).catch(function (e) {
      spOff();
      SPF.err = "RECONNECT SPOTIFY";
      throw e;
    });
  }
  function spApi(m, path) {
    return spAuth().then(function () {
      return fetch("https://api.spotify.com/v1" + path, {
        method: m,
        headers: { Authorization: "Bearer " + SPF.tok },
      });
    });
  }
  function spPoll() {
    if (!SPF.tok || !wifi) return;
    SPF.t = Date.now();
    spApi("GET", "/me/player/currently-playing?additional_types=episode")
      .then(function (r) {
        if (r.status == 204) {
          SPF.track = null;
          SPF.playing = false;
          return null;
        }
        if (r.status == 401) {
          SPF.exp = 0;
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then(function (j) {
        if (!j || !j.item) {
          if (j) SPF.track = null;
          return;
        }
        var it = j.item;
        SPF.track = it.name;
        SPF.artist = it.artists
          ? it.artists
              .map(function (a) {
                return a.name;
              })
              .join(", ")
          : it.show
            ? it.show.name
            : "";
        SPF.dur = (it.duration_ms || 1) / 1000;
        SPF.pos = (j.progress_ms || 0) / 1000;
        SPF.at = performance.now() / 1000;
        SPF.playing = !!j.is_playing;
        var im = (it.album && it.album.images) || it.images || [],
          u = im.length ? im[Math.min(1, im.length - 1)].url : "";
        if (u && u != SPF.imgUrl) {
          SPF.imgUrl = u;
          var I = new Image();
          I.onload = function () {
            SPF.img = I;
          };
          I.src = u;
        }
      })
      .catch(function () {});
  }
  function spPos() {
    return SPF.playing
      ? Math.min(SPF.dur, SPF.pos + (performance.now() / 1000 - SPF.at))
      : SPF.pos;
  }
  function spCtl(a) {
    var m = {
      play: ["PUT", "/me/player/play"],
      pause: ["PUT", "/me/player/pause"],
      next: ["POST", "/me/player/next"],
      prev: ["POST", "/me/player/previous"],
    }[a];
    tone(800, 0.05, 0.08);
    if (a == "play" || a == "pause") {
      SPF.pos = spPos();
      SPF.at = performance.now() / 1000;
      SPF.playing = a == "play";
    }
    spApi(m[0], m[1])
      .then(function (r) {
        if (r.status == 403) say("CONTROLS NEED SPOTIFY PREMIUM");
        else if (r.status == 404) say("OPEN SPOTIFY ON YOUR PHONE FIRST");
        setTimeout(spPoll, 600);
      })
      .catch(function () {
        say("RECONNECT SPOTIFY IN MUSIC");
      });
  }
  function spArt(X, Y, s) {
    if (SPF.img) {
      x.save();
      rr(X, Y, s, s, 10);
      x.clip();
      x.drawImage(SPF.img, X, Y, s, s);
      x.restore();
    } else {
      x.save();
      rr(X, Y, s, s, 10);
      x.fillStyle = "#111";
      x.fill();
      x.clip();
      for (var i = 0; i < 6; i++) {
        x.strokeStyle = i % 2 ? ACC : "#fff";
        x.globalAlpha = 0.85;
        x.lineWidth = 3;
        x.beginPath();
        for (var X2 = X; X2 <= X + s; X2 += 4) {
          var Y2 =
            Y +
            22 +
            i * 16 +
            Math.sin(X2 / 14 + i + (SPF.playing ? now * 1.5 : 0)) * 8;
          X2 == X ? x.moveTo(X2, Y2) : x.lineTo(X2, Y2);
        }
        x.stroke();
      }
      x.restore();
      x.globalAlpha = 1;
    }
    x.strokeStyle = "rgba(255,255,255,.6)";
    x.lineWidth = 2;
    rr(X, Y, s, s, 10);
    x.stroke();
  }
  function muDraw() {
    var connected = wifi && SPF.tok;
    if (connected && !SPF.calm) {
      if (MU.calm >= 0) calmStop();
      T("SPOTIFY", C, 104, 22, "rgba(255,255,255,.6)");
      spArt(C - 62, 143, 124);
      if (SPF.track) {
        fitT(SPF.track.toUpperCase(), C, 300, 36, "#fff", 330);
        fitT(SPF.artist.toUpperCase(), C, 332, 22, "rgba(255,255,255,.7)", 300);
        T(
          fmt(spPos()) + " / " + fmt(SPF.dur),
          C,
          362,
          18,
          "rgba(255,255,255,.55)",
        );
      } else {
        T("NOTHING PLAYING", C, 300, 32);
        T(
          "START SOMETHING IN SPOTIFY ON YOUR PHONE",
          C,
          334,
          15,
          "rgba(255,255,255,.55)",
        );
      }
      x.lineCap = "round";
      x.strokeStyle = "rgba(255,255,255,.18)";
      x.lineWidth = 5;
      circ(C, C, 272);
      x.stroke();
      if (SPF.track) {
        x.strokeStyle = ACC;
        x.beginPath();
        x.arc(
          C,
          C,
          272,
          -Math.PI / 2,
          -Math.PI / 2 + Math.max(0.002, spPos() / SPF.dur) * TAU,
        );
        x.stroke();
      }
      drawPrev(215, 420);
      drawNext(385, 420);
      x.fillStyle = ACC;
      circ(C, 420, 34);
      x.fill();
      x.fillStyle = "#000";
      if (SPF.playing) {
        x.fillRect(C - 10, 408, 7, 24);
        x.fillRect(C + 3, 408, 7, 24);
      } else {
        x.beginPath();
        x.moveTo(C - 8, 406);
        x.lineTo(C + 12, 420);
        x.lineTo(C - 8, 434);
        x.closePath();
        x.fill();
      }
      T("CALM SOUNDS  ·  DISCONNECT", C, 488, 15, "rgba(255,255,255,.5)");
      return;
    }
    if (wifi && !SPF.calm) {
      T("MUSIC", C, 104, 30);
      var b = breath();
      x.strokeStyle = ACC;
      x.lineWidth = 4;
      x.lineCap = "round";
      for (var k = 0; k < 3; k++) {
        x.globalAlpha = 0.5 + 0.5 * b - k * 0.1;
        x.beginPath();
        x.arc(C, 250 + k * 18, 46 - k * 12, Math.PI * 1.18, Math.PI * 1.82);
        x.stroke();
      }
      x.globalAlpha = 1;
      x.strokeStyle = "#fff";
      x.lineWidth = 2;
      circ(C, 240, 62);
      x.stroke();
      T("CONNECT YOUR SPOTIFY", C, 334, 28);
      T(
        "SEE WHAT'S PLAYING AND CONTROL IT FROM HERE",
        C,
        364,
        14,
        "rgba(255,255,255,.55)",
      );
      pill(C, 414, 200, 40, "CONNECT SPOTIFY", true);
      pill(C, 466, 150, 30, "CALM SOUNDS", false);
      if (SPF.err) T(SPF.err, C, 506, 14, ACC);
      return;
    }
    T("CALM SOUNDS", C, 104, 30);
    T(
      wifi
        ? SPF.tok
          ? "TAP HERE FOR SPOTIFY"
          : "TAP HERE TO CONNECT SPOTIFY"
        : "OFFLINE · THESE WORK ANYWHERE",
      C,
      136,
      16,
      "rgba(255,255,255,.55)",
    );
    var b2 = breath();
    CALM.forEach(function (n, k) {
      var bx = MUB[k][0],
        by = MUB[k][1],
        on = MU.calm == k;
      if (on) {
        x.strokeStyle = ACC;
        x.globalAlpha = 0.4;
        x.lineWidth = 2;
        circ(bx, by, 58 + b2 * 6);
        x.stroke();
        x.globalAlpha = 1;
      }
      x.strokeStyle = on ? ACC : "#fff";
      x.lineWidth = 2;
      circ(bx, by, 50);
      x.stroke();
      calmIcon(k, bx, by - 10, on);
      T(n, bx, by + 24, 17, on ? ACC : "#fff");
    });
    T(
      MU.calm >= 0 ? "TAP AGAIN TO STOP" : "TAP A SOUND TO PLAY",
      C,
      478,
      16,
      "rgba(255,255,255,.55)",
    );
  }
  function muUp(p, d) {
    if (d.moved) return;
    var connected = wifi && SPF.tok;
    if (connected && !SPF.calm) {
      if (hit(p, 215, 420, 30)) spCtl("prev");
      else if (hit(p, 385, 420, 30)) spCtl("next");
      else if (hit(p, C, 420, 38)) spCtl(SPF.playing ? "pause" : "play");
      else if (Math.abs(p[1] - 488) < 16) {
        if (p[0] < C) {
          SPF.calm = true;
          tone(700, 0.05, 0.08);
        } else if (confirm("Disconnect Spotify from Neuro-Box?")) {
          spOff();
          say("SPOTIFY DISCONNECTED");
        }
      }
      return;
    }
    if (wifi && !SPF.calm) {
      if (inBox(p, C, 414, 204, 44)) spConnect();
      else if (inBox(p, C, 466, 154, 34)) {
        SPF.calm = true;
        tone(700, 0.05, 0.08);
      }
      return;
    }
    if (wifi && Math.abs(p[1] - 136) < 16) {
      SPF.calm = false;
      calmStop();
      tone(700, 0.05, 0.08);
      return;
    }
    for (var k = 0; k < 4; k++)
      if (hit(p, MUB[k][0], MUB[k][1], 52)) {
        if (MU.calm == k) calmStop();
        else calmStart(k);
      }
  }
  function muTick(dt) {}
  var WE = { f: true },
    HRS = [
      ["NOW", 1, 72],
      ["1PM", 0, 74],
      ["2PM", 0, 75],
      ["3PM", 1, 73],
      ["4PM", 2, 70],
    ];
  function cloud() {
    x.beginPath();
    x.arc(-12, 3, 8, Math.PI * 0.5, Math.PI * 1.5);
    x.arc(2, -3, 12, Math.PI * 1.15, Math.PI * 1.9);
    x.arc(14, 4, 7, Math.PI * 1.5, Math.PI * 0.5);
    x.closePath();
  }
  function wIcon(t, X, Y, s) {
    x.save();
    x.translate(X, Y);
    x.scale(s, s);
    x.lineWidth = (2.5 / s) * 1.2;
    x.lineCap = "round";
    x.lineJoin = "round";
    if (t == 0 || t == 1) {
      var ox = t == 1 ? -8 : 0,
        oy = t == 1 ? -8 : 0,
        rs = t == 1 ? 0.7 : 1;
      x.strokeStyle = ACC;
      circ(ox, oy, 9 * rs);
      x.stroke();
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * TAU + now * 0.4;
        x.beginPath();
        x.moveTo(ox + Math.cos(a) * 13 * rs, oy + Math.sin(a) * 13 * rs);
        x.lineTo(ox + Math.cos(a) * 18 * rs, oy + Math.sin(a) * 18 * rs);
        x.stroke();
      }
    }
    if (t >= 1) {
      x.save();
      x.translate(t == 1 ? 4 : 0, t == 1 ? 4 : 0);
      cloud();
      x.fillStyle = "#000";
      x.fill();
      x.strokeStyle = "#fff";
      x.stroke();
      x.restore();
    }
    if (t == 2) {
      x.strokeStyle = ACC;
      for (var j = 0; j < 3; j++) {
        var o = (now * 18 + j * 5) % 10;
        x.beginPath();
        x.moveTo(-8 + j * 8, 14 + o);
        x.lineTo(-10 + j * 8, 18 + o);
        x.stroke();
      }
    }
    x.restore();
  }
  function weDraw() {
    var tc = function (f) {
      return WE.f ? f + "°" : Math.round((f - 32) / 1.8) + "°";
    };
    if (WX.temp == null) {
      T("WEATHER", C, 104, 30);
      wIcon(1, C, 225, 2.4);
      var msg = !wifi
        ? "OFFLINE"
        : WX.st == "denied" || WX.st == "error"
          ? WX.err
          : WX.st == "locating" || WX.st == "loading"
            ? "GETTING YOUR WEATHER..."
            : "TAP TO LOAD YOUR WEATHER";
      T(msg, C, 330, msg.length > 22 ? 20 : 28);
      if (WX.st == "denied")
        T(
          "CHROME SETTINGS · SITE SETTINGS · LOCATION",
          C,
          366,
          13,
          "rgba(255,255,255,.5)",
        );
      return;
    }
    fitT(
      (WX.city || "YOUR LOCATION").toUpperCase(),
      C,
      104,
      26,
      "rgba(255,255,255,.75)",
      260,
    );
    wIcon(wxType(WX.code), C, 195, 2.4);
    T(tc(WX.temp), C, 288, 100);
    T(wxDesc(WX.code), C, 348, 24);
    T(
      "H " + tc(WX.hi) + "    L " + tc(WX.lo),
      C,
      380,
      20,
      "rgba(255,255,255,.7)",
    );
    WX.hrs.forEach(function (h, i) {
      var hx2 = 180 + i * 60;
      T(h[0], hx2, 424, 15, "rgba(255,255,255,.6)");
      wIcon(h[1], hx2, 454, 0.75);
      T(tc(h[2]), hx2, 488, 17);
    });
    var age = Math.round((Date.now() - WX.t) / 60000);
    T(
      WX.st == "loading" || WX.st == "locating"
        ? "UPDATING..."
        : (age < 1 ? "UPDATED JUST NOW" : "UPDATED " + age + " MIN AGO") +
            " · TAP °F / °C",
      C,
      522,
      13,
      "rgba(255,255,255,.45)",
    );
  }
  function weUp(p, d) {
    if (d.moved) return;
    if (WX.temp == null || Date.now() - WX.t > 300000) refreshWeather();
    if (WX.temp != null) {
      WE.f = !WE.f;
      tone(700, 0.05, 0.08);
    }
  }

  var TM = { tab: 0, set: 300, rem: 300, st: "set", lc: 0, kp: false, ent: "" },
    TPR = [1, 5, 10, 25],
    SW = { run: false, t0: 0, acc: 0, laps: [] },
    TKEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "DEL", "0", "OK"];
  function swEl() {
    return SW.acc + (SW.run ? now - SW.t0 : 0);
  }
  function ticks(Rr) {
    for (var i = 0; i < 60; i++) {
      var a = -Math.PI / 2 + (i / 60) * TAU,
        l = i % 5 ? 6 : 12;
      x.strokeStyle = "rgba(255,255,255," + (i % 5 ? 0.25 : 0.5) + ")";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(C + Math.cos(a) * (Rr + 16), C + Math.sin(a) * (Rr + 16));
      x.lineTo(
        C + Math.cos(a) * (Rr + 16 + l),
        C + Math.sin(a) * (Rr + 16 + l),
      );
      x.stroke();
    }
  }
  function tkpos(i) {
    return [300 + ((i % 3) - 1) * 74, 222 + Math.floor(i / 3) * 64];
  }
  function entStr() {
    var d = ("0000" + TM.ent).slice(-4);
    return d.slice(0, 2) + ":" + d.slice(2);
  }
  function tmTabs(y) {
    ["TIMER", "STOPWATCH"].forEach(function (t, i) {
      var tx = i ? 352 : 248,
        on = TM.tab == i;
      T(t, tx, y, 22, on ? "#fff" : "rgba(255,255,255,.45)");
      if (on) {
        x.fillStyle = ACC;
        x.fillRect(tx - 20, y + 15, 40, 3);
      }
    });
  }
  function tmDraw() {
    if (TM.kp) {
      T("TYPE A TIME", C, 104, 20, "rgba(255,255,255,.6)");
      T(entStr(), C, 158, 64, TM.ent ? "#fff" : "rgba(255,255,255,.35)");
      TKEYS.forEach(function (k, i) {
        var q = tkpos(i),
          ok = k == "OK";
        circ(q[0], q[1], 28);
        if (ok) {
          x.fillStyle = ACC;
          x.fill();
        } else {
          x.strokeStyle = "rgba(255,255,255,.55)";
          x.lineWidth = 2;
          x.stroke();
        }
        T(k, q[0], q[1] + 1, k.length > 1 ? 22 : 30, ok ? "#000" : "#fff");
      });
      return;
    }
    var Rr = 210;
    ticks(Rr);
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.15)";
    x.lineWidth = 10;
    circ(C, C, Rr);
    x.stroke();
    if (TM.tab == 0) {
      var v = TM.st == "set" ? TM.set : TM.rem,
        fr = Math.min(1, v / 3600);
      x.strokeStyle = ACC;
      x.globalAlpha =
        TM.st == "done" ? (Math.floor(now * 4) % 2 ? 1 : 0.25) : 1;
      x.beginPath();
      x.arc(C, C, Rr, -Math.PI / 2, -Math.PI / 2 + Math.max(0.002, fr) * TAU);
      x.stroke();
      x.globalAlpha = 1;
      var ka = -Math.PI / 2 + fr * TAU;
      x.fillStyle = "#fff";
      circ(C + Math.cos(ka) * Rr, C + Math.sin(ka) * Rr, 12);
      x.fill();
      var s = Math.ceil(v);
      T(pad(Math.floor(s / 60)) + ":" + pad(s % 60), C, 268, 96);
      if (TM.st == "set" || TM.st == "pause") {
        x.strokeStyle = "rgba(255,255,255,.25)";
        x.lineWidth = 1.5;
        x.setLineDash([4, 6]);
        x.beginPath();
        x.moveTo(205, 312);
        x.lineTo(395, 312);
        x.stroke();
        x.setLineDash([]);
      }
      if (TM.st == "pause") {
        pill(245, 345, 96, 32, "RESET", false);
        pill(355, 345, 96, 32, "RESUME", true);
      } else
        pill(
          C,
          345,
          120,
          32,
          TM.st == "set" ? "START" : TM.st == "run" ? "PAUSE" : "STOP",
          true,
        );
      TPR.forEach(function (m, i) {
        pill(
          210 + i * 60,
          402,
          50,
          30,
          m + "M",
          TM.st == "set" && TM.set == m * 60,
        );
      });
      T(
        TM.st == "set" ? "DRAG THE RING OR TAP THE NUMBERS" : "",
        C,
        182,
        15,
        "rgba(255,255,255,.45)",
      );
    } else {
      var el = swEl(),
        sf = (el % 60) / 60;
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, C, Rr, -Math.PI / 2, -Math.PI / 2 + Math.max(0.002, sf) * TAU);
      x.stroke();
      var sa = -Math.PI / 2 + sf * TAU;
      x.fillStyle = "#fff";
      circ(C + Math.cos(sa) * Rr, C + Math.sin(sa) * Rr, 12);
      x.fill();
      var tot = Math.floor(el),
        cs = Math.floor((el - tot) * 100);
      T(pad(Math.floor(tot / 60)) + ":" + pad(tot % 60), C, 250, 96);
      T("." + pad(cs), C, 308, 36, "rgba(255,255,255,.7)");
      pill(242, 362, 100, 34, SW.run ? "LAP" : "RESET", false);
      pill(358, 362, 100, 34, SW.run ? "STOP" : "START", true);
      SW.laps.slice(-2).forEach(function (l, i, arr) {
        var n = SW.laps.length - arr.length + i + 1,
          y = 408 + i * 26;
        TL("LAP " + n, 205, y, 18, "rgba(255,255,255,.65)");
        var lt = Math.floor(l);
        TL(
          pad(Math.floor(lt / 60)) +
            ":" +
            pad(lt % 60) +
            "." +
            pad(Math.floor((l - lt) * 100)),
          395,
          y,
          18,
          "#fff",
          "right",
        );
      });
      if (!SW.laps.length)
        T(
          el > 0 ? "TAP LAP WHILE RUNNING" : "TAP START",
          C,
          415,
          16,
          "rgba(255,255,255,.45)",
        );
    }
    tmTabs(468);
  }
  function tmSetAng(p) {
    var a = (Math.atan2(p[1] - C, p[0] - C) + Math.PI / 2 + TAU) % TAU,
      m = Math.max(1, Math.round((a / TAU) * 60));
    if (m * 60 != TM.set) {
      TM.set = m * 60;
      tone(1800, 0.02, 0.05, "square");
    }
    TM.rem = TM.set;
    TM.st = "set";
  }
  function tmDown(p, d) {
    if (TM.kp || TM.tab != 0) return;
    var dc = Math.hypot(p[0] - C, p[1] - C);
    if (dc > 175 && dc < 255 && TM.st != "run") {
      d.sk = 1;
      tmSetAng(p);
    }
  }
  function tmMove(p, d) {
    if (d.sk) tmSetAng(p);
  }
  function swToggle() {
    if (SW.run) {
      SW.acc += now - SW.t0;
      SW.run = false;
      tone(600, 0.08, 0.1);
    } else {
      SW.t0 = now;
      SW.run = true;
      tone(900, 0.08, 0.1);
    }
  }
  function tmKey(k) {
    if (k == "DEL") {
      TM.ent = TM.ent.slice(0, -1);
      tone(600, 0.04, 0.08);
      return;
    }
    if (k == "OK") {
      var d = ("0000" + TM.ent).slice(-4),
        t = +d.slice(0, 2) * 60 + +d.slice(2);
      if (t > 0) {
        TM.set = Math.min(t, 99 * 60 + 59);
        TM.rem = TM.set;
        TM.st = "set";
        TM.kp = false;
        tone(900, 0.08, 0.1);
      } else tone(300, 0.08, 0.1);
      return;
    }
    if (TM.ent.length < 4 && !(TM.ent == "" && k == "0")) {
      TM.ent += k;
      tone(1000, 0.03, 0.08);
    }
  }
  function tmUp(p, d) {
    if (d.sk || d.moved) return;
    if (TM.kp) {
      for (var j = 0; j < 12; j++) {
        var q = tkpos(j);
        if (hit(p, q[0], q[1], 32)) {
          tmKey(TKEYS[j]);
          return;
        }
      }
      return;
    }
    if (Math.abs(p[1] - 468) < 22 && p[0] > 190 && p[0] < 410) {
      var t = p[0] < C ? 0 : 1;
      if (t != TM.tab) {
        TM.tab = t;
        tone(700, 0.04, 0.06);
      }
      return;
    }
    if (TM.tab == 1) {
      if (inBox(p, 242, 362, 104, 38)) {
        if (SW.run) {
          SW.laps.push(swEl());
          tone(1100, 0.05, 0.08);
        } else {
          SW.acc = 0;
          SW.laps = [];
          tone(500, 0.06, 0.08);
        }
        return;
      }
      if (inBox(p, 358, 362, 104, 38) || inBox(p, C, 265, 220, 110)) {
        swToggle();
      }
      return;
    }
    for (var i = 0; i < 4; i++)
      if (inBox(p, 210 + i * 60, 402, 54, 34)) {
        TM.set = TPR[i] * 60;
        TM.rem = TM.set;
        TM.st = "set";
        tone(900, 0.05, 0.08);
        return;
      }
    if ((TM.st == "set" || TM.st == "pause") && inBox(p, C, 268, 220, 90)) {
      TM.kp = true;
      TM.ent = "";
      if (TM.st == "pause") {
        TM.st = "set";
        TM.rem = TM.set;
      }
      tone(800, 0.05, 0.08);
      return;
    }
    if (TM.st == "pause") {
      if (inBox(p, 245, 345, 100, 36)) {
        TM.st = "set";
        TM.rem = TM.set;
        tone(500, 0.08, 0.1);
      } else if (inBox(p, 355, 345, 100, 36)) {
        TM.st = "run";
        tone(900, 0.08, 0.1);
      }
      return;
    }
    if (inBox(p, C, 345, 124, 36)) {
      if (TM.st == "set") {
        TM.st = "run";
        tone(900, 0.08, 0.1);
      } else if (TM.st == "run") {
        TM.st = "pause";
        tone(600, 0.08, 0.1);
      } else {
        TM.st = "set";
        TM.rem = TM.set;
      }
    }
  }
  function tmTick(dt) {
    if (TM.st == "run") {
      var pr = TM.rem;
      TM.rem -= dt;
      warn(pr, TM.rem, TM.set, "TIMER");
      if (TM.rem <= 0) {
        TM.rem = 0;
        TM.st = "done";
        TM.lc = 0;
        TM.rt = now;
      }
    }
    if (TM.st == "done" && now - TM.lc > 1.2) {
      TM.lc = now;
      chime(NS ? cl((now - (TM.rt || now)) / 8, 0.2, 1) : 1);
    }
  }

  var GA = { i: 0, vi: 0, dr: 0 },
    GN = ["SUNSET", "OCEAN", "NIGHT SKY", "CITY", "FOREST"];
  function rnd(i) {
    var s = Math.sin(i * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  }
  function scene(k, ox) {
    x.save();
    x.translate(ox, 0);
    x.beginPath();
    x.arc(C, C, 230, 0, TAU);
    x.fillStyle = "#060606";
    x.fill();
    x.clip();
    x.lineWidth = 2.5;
    x.lineCap = "round";
    x.lineJoin = "round";
    var i;
    if (k == 0) {
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, 370, 70, Math.PI, 0);
      x.stroke();
      for (i = 0; i < 4; i++) {
        x.beginPath();
        x.moveTo(C - 60 + i * 8, 330 + i * 10);
        x.lineTo(C + 60 - i * 8, 330 + i * 10);
        x.stroke();
      }
      x.strokeStyle = "#fff";
      x.beginPath();
      x.moveTo(70, 400);
      x.lineTo(180, 280);
      x.lineTo(240, 340);
      x.lineTo(320, 240);
      x.lineTo(420, 350);
      x.lineTo(470, 310);
      x.lineTo(540, 400);
      x.stroke();
      x.beginPath();
      x.moveTo(60, 400);
      x.lineTo(540, 400);
      x.stroke();
      x.setLineDash([10, 12]);
      for (i = 0; i < 3; i++) {
        x.beginPath();
        x.moveTo(C - 50 + i * 15, 420 + i * 14);
        x.lineTo(C + 50 - i * 15, 420 + i * 14);
        x.stroke();
      }
      x.setLineDash([]);
    } else if (k == 1) {
      x.strokeStyle = "#fff";
      circ(390, 190, 26);
      x.stroke();
      for (i = 0; i < 6; i++) {
        x.strokeStyle = i % 2 ? ACC : "#fff";
        x.beginPath();
        for (var X = 60; X <= 540; X += 6) {
          var Y = 300 + i * 30 + Math.sin(X / 30 + now * 1.2 + i) * 7;
          X == 60 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      }
    } else if (k == 2) {
      for (i = 0; i < 70; i++) {
        var sx = 80 + rnd(i) * 440,
          sy = 90 + rnd(i + 99) * 420,
          tw = 0.4 + 0.6 * Math.abs(Math.sin(now * 2 + i));
        x.globalAlpha = tw;
        x.fillStyle = i % 9 ? "#fff" : ACC;
        circ(sx, sy, 1 + rnd(i + 7) * 1.6);
        x.fill();
      }
      x.globalAlpha = 1;
      x.strokeStyle = "rgba(255,255,255,.5)";
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(200, 200);
      x.lineTo(250, 230);
      x.lineTo(300, 215);
      x.lineTo(345, 250);
      x.lineTo(380, 230);
      x.stroke();
      var st = (now * 0.5) % 1;
      x.strokeStyle = ACC;
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(150 + st * 300, 140 + st * 120);
      x.lineTo(120 + st * 300, 128 + st * 120);
      x.stroke();
    } else if (k == 3) {
      x.strokeStyle = "#fff";
      circ(420, 170, 20);
      x.stroke();
      var bx = 90;
      for (i = 0; bx < 510; i++) {
        var bw = 40 + rnd(i + 3) * 40,
          bh = 80 + rnd(i + 11) * 170;
        x.strokeStyle = "#fff";
        x.strokeRect(bx, 430 - bh, bw, bh);
        for (var wy = 430 - bh + 14; wy < 420; wy += 18)
          for (var wx = bx + 8; wx < bx + bw - 6; wx += 12) {
            if (rnd(wx * 7 + wy) > 0.55) {
              x.fillStyle = ACC;
              x.fillRect(wx, wy, 5, 6);
            }
          }
        bx += bw + 6;
      }
      x.beginPath();
      x.moveTo(60, 430);
      x.lineTo(540, 430);
      x.stroke();
    } else {
      x.strokeStyle = ACC;
      circ(400, 190, 30);
      x.stroke();
      for (i = 0; i < 9; i++) {
        var tx = 90 + i * 52 + rnd(i) * 12,
          th = 110 + rnd(i + 20) * 120,
          sw = Math.sin(now + i) * 3;
        x.strokeStyle = "#fff";
        x.beginPath();
        x.moveTo(tx - 26, 420);
        x.lineTo(tx + sw, 420 - th);
        x.lineTo(tx + 26, 420);
        x.closePath();
        x.stroke();
        x.beginPath();
        x.moveTo(tx, 420);
        x.lineTo(tx, 440);
        x.stroke();
      }
      x.beginPath();
      x.moveTo(60, 440);
      x.lineTo(540, 440);
      x.stroke();
    }
    x.restore();
  }
  function gaDraw() {
    for (var k = Math.max(0, GA.i - 1); k <= Math.min(4, GA.i + 1); k++) {
      var ox = (k - GA.vi) * 500 + GA.dr;
      if (Math.abs(ox) < 520) scene(k, ox);
    }
    x.fillStyle = "rgba(0,0,0,.55)";
    rr(C - 70, 86, 140, 34, 17);
    x.fill();
    T(GA.i + 1 + " / 5", C, 104, 22);
    x.fillStyle = "rgba(0,0,0,.55)";
    rr(C - 80, 480, 160, 34, 17);
    x.fill();
    T(GN[GA.i], C, 498, 22);
    T("PHOTOS FROM MICROSD · SWIPE", C, 542, 14, "rgba(255,255,255,.5)");
  }
  function gaMove(p, d) {
    if (d.moved) GA.dr = p[0] - d.x0;
  }
  function gaUp(p, d) {
    var dx = d.moved ? p[0] - d.x0 : 0;
    if (!d.moved) dx = p[0] < C ? 100 : -100;
    if (dx < -60 && GA.i < 4) {
      GA.i++;
      GA.vi -= GA.dr / 500;
    } else if (dx > 60 && GA.i > 0) {
      GA.i--;
      GA.vi -= GA.dr / 500;
    } else GA.vi -= GA.dr / 500;
    GA.dr = 0;
    tone(700, 0.04, 0.06);
  }
  function gaTick(dt) {
    if (!(drag && drag.kind == "app"))
      GA.vi += (GA.i - GA.vi) * Math.min(1, dt * 10);
  }

  var CA = { e: "", r: null, pk: -1, pt: -9 },
    KEYS = [
      "7",
      "8",
      "9",
      "÷",
      "4",
      "5",
      "6",
      "×",
      "1",
      "2",
      "3",
      "-",
      "C",
      "0",
      "=",
      "+",
    ];
  function kpos(i) {
    return [300 + ((i % 4) - 1.5) * 64, 226 + Math.floor(i / 4) * 62];
  }
  function caDraw() {
    var s = CA.e || (CA.r !== null ? CA.r : "0");
    T(s, C, 150, s.length > 10 ? 38 : 56);
    KEYS.forEach(function (k, i) {
      var q = kpos(i),
        op = i % 4 == 3 || k == "=",
        pr = CA.pk == i && now - CA.pt < 0.15;
      circ(q[0], q[1], 26);
      if (pr) {
        x.fillStyle = ACC;
        x.fill();
      }
      x.strokeStyle = op ? ACC : "rgba(255,255,255,.55)";
      x.lineWidth = 2;
      x.stroke();
      T(k, q[0], q[1] + 1, 30, pr ? "#000" : op ? ACC : "#fff");
    });
  }
  function caPress(k) {
    var ops = "+-×÷";
    if (k == "C") {
      CA.e = "";
      CA.r = null;
      return;
    }
    if (k == "=") {
      var ex = CA.e.replace(/×/g, "*").replace(/÷/g, "/");
      if (!ex) return;
      if (/^[0-9.+\-*\/]+$/.test(ex)) {
        try {
          var v = Function("return (" + ex + ")")();
          CA.r = isFinite(v)
            ? String(parseFloat(v.toPrecision(10)))
            : "HMM · TRY AGAIN";
        } catch (e) {
          CA.r = "HMM · TRY AGAIN";
        }
      } else CA.r = "HMM · TRY AGAIN";
      CA.e = "";
      return;
    }
    if (ops.indexOf(k) >= 0) {
      if (!CA.e && CA.r !== null && CA.r != "HMM · TRY AGAIN") CA.e = CA.r;
      if (!CA.e && k != "-") return;
      var lc = CA.e.slice(-1);
      if (ops.indexOf(lc) >= 0) CA.e = CA.e.slice(0, -1);
      CA.e += k;
      return;
    }
    if (!CA.e) CA.r = null;
    if (CA.e.length < 14) CA.e += k;
  }
  function caUp(p, d) {
    if (d.moved) return;
    for (var i = 0; i < 16; i++) {
      var q = kpos(i);
      if (hit(p, q[0], q[1], 30)) {
        CA.pk = i;
        CA.pt = now;
        tone(1000, 0.03, 0.08);
        caPress(KEYS[i]);
        return;
      }
    }
  }

  var AL = {
    h: 7,
    m: 30,
    on: true,
    days: [0, 1, 1, 1, 1, 1, 0],
    fired: "",
    ring: false,
    lc: 0,
    sc: 0,
    snz: 0,
  };
  function chev(X, Y, dir) {
    x.strokeStyle = "rgba(255,255,255,.7)";
    x.lineWidth = 3;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(X - 12, Y - 6 * dir);
    x.lineTo(X, Y + 6 * dir);
    x.lineTo(X + 12, Y - 6 * dir);
    x.stroke();
  }
  function alNext() {
    var d = new Date();
    for (var k = 0; k < 8; k++) {
      var dd = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate() + k,
        AL.h,
        AL.m,
        0,
      );
      if (AL.days[dd.getDay()] && dd > d) {
        var mins = Math.round((dd - d) / 60000);
        return "RINGS IN " + Math.floor(mins / 60) + "H " + (mins % 60) + "M";
      }
    }
    return "PICK A DAY";
  }
  function alDraw() {
    T("ALARM", C, 104, 26, "rgba(255,255,255,.75)");
    var h12 = AL.h % 12 || 12,
      col = AL.on ? "#fff" : "rgba(255,255,255,.4)";
    chev(245, 160, -1);
    chev(355, 160, -1);
    chev(245, 302, 1);
    chev(355, 302, 1);
    T(pad(h12), 245, 232, 100, col);
    T(":", C, 228, 90, col);
    T(pad(AL.m), 355, 232, 100, col);
    T(AL.h < 12 ? "AM" : "PM", C, 300, 22, "rgba(255,255,255,.6)");
    toggleDraw(C, 350, AL.on);
    "SMTWTFS".split("").forEach(function (dch, i) {
      var dx = 300 + (i - 3) * 44,
        on = AL.days[i];
      circ(dx, 405, 17);
      if (on) {
        x.fillStyle = ACC;
        x.fill();
      }
      x.strokeStyle = on ? ACC : "rgba(255,255,255,.4)";
      x.lineWidth = 2;
      x.stroke();
      T(dch, dx, 406, 20, on ? "#000" : "#fff");
    });
    pill(C, 458, 140, 32, "TEST ALARM", false);
    T(AL.on ? alNext() : "ALARM OFF", C, 502, 17, "rgba(255,255,255,.55)");
  }
  function alUp(p, d) {
    if (d.moved) return;
    var b = function () {
      tone(900, 0.04, 0.08);
    };
    if (hit(p, 245, 160, 28)) {
      AL.h = (AL.h + 1) % 24;
      b();
    } else if (hit(p, 355, 160, 28)) {
      AL.m = (AL.m + 5) % 60;
      b();
    } else if (hit(p, 245, 302, 28)) {
      AL.h = (AL.h + 23) % 24;
      b();
    } else if (hit(p, 355, 302, 28)) {
      AL.m = (AL.m + 55) % 60;
      b();
    } else if (inBox(p, C, 350, 60, 32)) {
      AL.on = !AL.on;
      b();
    } else if (inBox(p, C, 458, 144, 36)) {
      closeApp(true);
      AL.ring = true;
      AL.lc = 0;
      AL.rt = now;
      AL.sc = 0;
      AL.snz = 0;
    } else
      for (var i = 0; i < 7; i++)
        if (hit(p, 300 + (i - 3) * 44, 405, 20)) {
          AL.days[i] = AL.days[i] ? 0 : 1;
          b();
        }
  }
  function alCheck() {
    var d = new Date(),
      key = d.toDateString() + d.getHours() + ":" + d.getMinutes();
    if (
      AL.on &&
      AL.days[d.getDay()] &&
      d.getHours() == AL.h &&
      d.getMinutes() == AL.m &&
      AL.fired != key
    ) {
      AL.fired = key;
      AL.ring = true;
      AL.lc = 0;
      AL.rt = now;
      AL.sc = 0;
    }
    if (AL.snz && Date.now() >= AL.snz) {
      AL.snz = 0;
      AL.ring = true;
      AL.lc = 0;
      AL.rt = now;
    }
    if (AL.ring && now - AL.lc > 1.2) {
      AL.lc = now;
      chime(NS ? cl((now - AL.rt) / 8, 0.2, 1) : 1);
    }
  }
  var BLC = document.createElement("canvas");
  BLC.width = BLC.height = 48;
  var blx = BLC.getContext("2d");
  function blurBack(a) {
    blx.clearRect(0, 0, 48, 48);
    blx.drawImage(cv, 0, 0, 48, 48);
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = a;
    x.imageSmoothingEnabled = true;
    x.drawImage(BLC, 0, 0, cv.width, cv.height);
    x.restore();
    x.save();
    x.globalAlpha = 0.5 * a;
    x.fillStyle = "#000";
    x.fillRect(-20, -OY - 20, W + 40, H + 40);
    x.restore();
  }
  function drawAlert(rt, label, big, a, b) {
    var el = now - rt,
      fa = ease(cl(el / (NS ? 1.2 : 0.3), 0, 1)),
      fill = cl(el / 1.1, 0, 1),
      pu = 0.5 + 0.5 * Math.sin((now * TAU) / 1.2),
      sq = CALM || !MOT ? 0 : fill < 1 ? 0 : Math.min(1, (el - 1.1) * 2);
    if (CALM) pu = 0.5 + 0.2 * Math.sin((now * TAU) / 3);
    blurBack(fa);
    x.strokeStyle = ACC;
    x.lineCap = "round";
    x.lineJoin = "round";
    x.globalAlpha = 0.75 + 0.25 * pu;
    x.lineWidth = 10 + 6 * pu;
    x.beginPath();
    var N = 180,
      end = Math.max(2, Math.round(N * fill));
    for (var i = 0; i <= end; i++) {
      var th = -Math.PI / 2 + (i / N) * TAU,
        r =
          262 +
          sq *
            (Math.sin(th * 12 + now * 7) * 5 + Math.sin(th * 5 - now * 3) * 4) *
            (0.6 + 0.4 * pu);
      var X = C + Math.cos(th) * r,
        Y = C + Math.sin(th) * r;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
    x.globalAlpha = (1 - pu) * 0.5 * sq;
    x.lineWidth = 3;
    circ(C, C, 274 + pu * 12);
    x.stroke();
    var sc = 0.85 + 0.15 * ease(cl(el / 0.35, 0, 1));
    x.save();
    x.translate(C, C);
    x.scale(sc, sc);
    x.translate(-C, -C);
    x.globalAlpha = fa;
    x.fillStyle = "rgba(8,8,8,.82)";
    circ(C, C, 196);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 2;
    x.globalAlpha = fa * (0.35 + 0.3 * pu);
    circ(C, C, 196);
    x.stroke();
    x.globalAlpha = fa;
    T(label, C, 196, 28, ACC);
    big();
    if (a) {
      pill(240, 384, 112, 36, a, false);
      pill(360, 384, 112, 36, b, true);
    } else pill(C, 384, 130, 36, b, true);
    x.restore();
    x.globalAlpha = 1;
  }
  function drawAlarmRing() {
    drawAlert(
      AL.rt,
      "ALARM",
      function () {
        x.font = FS(104);
        var tm = pad(AL.h % 12 || 12) + ":" + pad(AL.m),
          w1 = x.measureText(tm).width;
        x.font = FS(36);
        var ap = AL.h < 12 ? "AM" : "PM",
          w2 = x.measureText(ap).width,
          sx = C - (w1 + 10 + w2) / 2;
        TL(tm, sx, 296, 104);
        TL(ap, sx + w1 + 10, 314, 36, "rgba(255,255,255,.85)");
        T(
          AL.sc ? "SNOOZED " + AL.sc + "×" : "",
          C,
          338,
          15,
          "rgba(255,255,255,.5)",
        );
      },
      AL.sc < 2 ? "SNOOZE 5M" : "",
      "STOP",
    );
  }
  function drawTimerAlert() {
    drawAlert(
      TM.rt || now,
      "TIMER",
      function () {
        T("TIME'S UP", C, 290, 86);
      },
      "+1 MIN",
      "STOP",
    );
  }

  var GL = [
      ["BUBBLES", "bub"],
      ["MARBLE", "mar"],
      ["ZIPPER", "zip"],
      ["DIAL", "dial"],
      ["SWITCHES", "sw"],
      ["BUBBLE WRAP", "wrap"],
      ["SPINNER", "spin"],
      ["STRINGS", "str"],
      ["PIANO", "piano"],
      ["GLASS", "glass"],
      ["BILLIARDS", "bill"],
      ["HOP", "dino"],
      ["PONG", "pong"],
      ["SPACE RAID", "raid"],
    ],
    GM = { sy: 0 };
  function gmStat(g) {
    if (!EN[g]) return "HIDDEN";
    return g == "deck"
      ? "PC SHORTCUTS"
      : g == "bub"
        ? "BEST " + Math.max(stats.pop, popped)
        : g == "dial"
          ? "CLICKS " + DL.v[3]
          : g == "wrap"
            ? "BEST " + Math.max(stats.wrap, BW.cnt)
            : g == "spin"
              ? "BEST " + Math.round(Math.max(stats.spin, SP.best)) + " RPM"
              : g == "bill"
                ? "CLEARS " + stats.clears
                : g == "dino"
                  ? "BEST " + dn.best
                  : g == "pong"
                    ? "WINS " + stats.pong
                    : g == "raid"
                      ? "HIGH " + Math.max(stats.raid, sv.score)
                      : "JUST FOR FUN";
  }
  function gmDraw() {
    T("GAMES & FIDGETS", C, 100, 28);
    T("UNCHECK TO HIDE A PAGE", C, 126, 14, "rgba(255,255,255,.5)");
    x.save();
    x.beginPath();
    x.rect(0, 142, W, LISTH(388));
    x.clip();
    GL.forEach(function (g, i) {
      var y = 168 + i * 46 - GM.sy,
        on = EN[g[1]];
      x.strokeStyle = "rgba(255,255,255,.15)";
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(150, y + 23);
      x.lineTo(450, y + 23);
      x.stroke();
      rr(152, y - 10, 20, 20, 4);
      if (on) {
        x.fillStyle = ACC;
        x.fill();
        x.strokeStyle = "#000";
        x.lineWidth = 2.5;
        x.lineCap = "round";
        x.beginPath();
        x.moveTo(157, y);
        x.lineTo(161, y + 4);
        x.lineTo(167, y - 4);
        x.stroke();
      } else {
        x.strokeStyle = "rgba(255,255,255,.5)";
        x.lineWidth = 2;
        x.stroke();
      }
      TL(g[0], 184, y, 24, on ? "#fff" : "rgba(255,255,255,.4)");
      TL(gmStat(g[1]), 440, y, 16, on ? ACC : "rgba(255,255,255,.35)", "right");
    });
    x.restore();
    if (gamesScrollMax()) scrollBar(GM.sy, gamesScrollMax(), 388);
  }
  function gamesScrollMax() {
    return Math.max(0, GL.length * 46 - LISTH(388));
  }
  function gmMove(p, d, dx, dy) {
    if (d.moved) {
      GM.sy = cl(GM.sy - dy, 0, gamesScrollMax());
      SCR.t = now;
    }
  }
  function gmUp(p, d) {
    if (d.moved || p[1] < 142 || p[1] > 530) return;
    for (var i = 0; i < GL.length; i++) {
      var y = 168 + i * 46 - GM.sy,
        id = GL[i][1];
      if (Math.abs(p[1] - y) < 22 && p[0] > 140 && p[0] < 460) {
        if (p[0] < 180) {
          EN[id] = !EN[id];
          tone(EN[id] ? 900 : 500, 0.05, 0.1, "square");
        } else {
          closeApp(true);
          goPage(id);
          tone(700, 0.08, 0.1);
        }
        return;
      }
    }
  }

  var DL = { a: 0, w: 0, mode: 3, last: 0, v: [80, 40, 5, 0] },
    DMODES = ["VOLUME", "PC VOLUME", "TIMER", "CLICKS"];
  function dlStep(n) {
    var m = DL.mode;
    if (m == 0) {
      DL.v[0] = cl(DL.v[0] + n * 2, 0, 100);
      VOL = DL.v[0] / 100;
    } else if (m == 1) {
      DL.v[1] = cl(DL.v[1] + n * 2, 0, 100);
    } else if (m == 2) {
      DL.v[2] = cl(DL.v[2] + n, 1, 99);
      if (TM.st != "run") {
        TM.set = DL.v[2] * 60;
        TM.rem = TM.set;
        TM.st = "set";
      }
    } else DL.v[3] += Math.abs(n);
    var o = VOL;
    if (VOL < 0.15) VOL = 0.15;
    tone(m < 2 ? 1700 : 2100, 0.012, 0.14, "square");
    VOL = o;
  }
  function dlRotate(da) {
    DL.a += da;
    var k = Math.floor(DL.a / (TAU / 48));
    if (k != DL.last) {
      var n = k - DL.last;
      DL.last = k;
      dlStep(n);
    }
  }
  function drawDial() {
    T("DIAL", C, 96, 36);
    var mv =
      DL.mode < 2 ? DL.v[DL.mode] / 100 : DL.mode == 2 ? DL.v[2] / 99 : 0;
    for (var i = 0; i < 48; i++) {
      var a = -Math.PI / 2 + (i / 48) * TAU;
      x.strokeStyle = "#fff";
      x.globalAlpha = i % 4 ? 0.25 : 0.5;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(C + Math.cos(a) * 244, C + Math.sin(a) * 244);
      x.lineTo(
        C + Math.cos(a) * (i % 4 ? 252 : 256),
        C + Math.sin(a) * (i % 4 ? 252 : 256),
      );
      x.stroke();
    }
    x.globalAlpha = 1;
    if (mv > 0) {
      x.strokeStyle = ACC;
      x.lineWidth = 4;
      x.lineCap = "round";
      x.beginPath();
      x.arc(C, C, 262, -Math.PI / 2, -Math.PI / 2 + mv * TAU);
      x.stroke();
    }
    x.strokeStyle = "rgba(255,255,255,.7)";
    x.lineWidth = 2.5;
    circ(C, C, 232);
    x.stroke();
    circ(C, C, 150);
    x.stroke();
    for (i = 0; i < 24; i++) {
      var g = DL.a + (i / 24) * TAU;
      x.strokeStyle = "#fff";
      x.globalAlpha = 0.5;
      x.lineWidth = 3;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(C + Math.cos(g) * 165, C + Math.sin(g) * 165);
      x.lineTo(C + Math.cos(g) * 217, C + Math.sin(g) * 217);
      x.stroke();
    }
    x.globalAlpha = 1;
    var ma = DL.a - Math.PI / 2;
    x.fillStyle = ACC;
    circ(C + Math.cos(ma) * 191, C + Math.sin(ma) * 191, 10);
    x.fill();
    T(DMODES[DL.mode], C, 238, 20, "rgba(255,255,255,.6)");
    T(
      DL.mode < 2
        ? DL.v[DL.mode] + "%"
        : DL.mode == 2
          ? DL.v[2] + " MIN"
          : String(DL.v[3]),
      C,
      292,
      72,
    );
    T(
      DL.mode == 1
        ? "SENT TO YOUR PC OVER USB"
        : DL.mode == 2
          ? TM.st == "run"
            ? "RUNNING " + fmt(TM.rem) + " · TAP TO STOP"
            : "TAP TO START"
          : "SPIN THE RING",
      C,
      340,
      15,
      "rgba(255,255,255,.55)",
    );
    [].forEach(function (q, i) {
      var t = q[1],
        tx = 262 + i * 76,
        on = DL.mode == q[0];
      T(t, tx, 388, 17, on ? "#fff" : "rgba(255,255,255,.4)");
      if (on) {
        x.fillStyle = ACC;
        x.fillRect(tx - 12, 400, 24, 2);
      }
    });
  }
  function dlTap(p) {
    if (Math.abs(p[1] - 390) < 18 && p[0] > 220 && p[0] < 380) {
      DL.mode = p[0] < C ? 3 : 2;
      if (DL.mode == 0) DL.v[0] = Math.round(VOL * 100);
      if (DL.mode == 2 && TM.st != "run") DL.v[2] = Math.round(TM.set / 60);
      tone(800, 0.04, 0.06);
      return;
    }
    if (DL.mode == 2 && inBox(p, C, 300, 220, 110)) {
      if (TM.st == "run") {
        TM.st = "set";
        TM.rem = TM.set;
        tone(500, 0.08, 0.1);
      } else {
        TM.set = DL.v[2] * 60;
        TM.rem = TM.set;
        TM.st = "run";
        say("TIMER STARTED · " + DL.v[2] + " MIN");
        tone(900, 0.08, 0.1);
      }
    }
  }

  var DK = { mic: 0, pt: [-9, -9, -9, -9, -9, -9] },
    DKB = [
      ["MUTE MIC", "mic"],
      ["PLAY / PAUSE", "play"],
      ["NEXT", "next"],
      ["SCREENSHOT", "shot"],
      ["LOCK PC", "lock"],
      ["LAUNCH", "rocket"],
    ],
    DKP = [
      [200, 228],
      [300, 228],
      [400, 228],
      [200, 352],
      [300, 352],
      [400, 352],
    ];
  function dkGlyph(g, c) {
    x.strokeStyle = c;
    x.fillStyle = c;
    x.lineWidth = 2.5;
    x.lineCap = "round";
    x.lineJoin = "round";
    if (g == "mic") {
      rr(-5, -15, 10, 18, 5);
      x.stroke();
      x.beginPath();
      x.arc(0, -2, 10, 0.2, Math.PI - 0.2);
      x.moveTo(0, 8);
      x.lineTo(0, 14);
      x.stroke();
      if (DK.mic) {
        x.beginPath();
        x.moveTo(-13, -15);
        x.lineTo(13, 13);
        x.stroke();
      }
    } else if (g == "play") {
      x.beginPath();
      x.moveTo(-13, -11);
      x.lineTo(-13, 11);
      x.lineTo(1, 0);
      x.closePath();
      x.fill();
      x.fillRect(5, -11, 4, 22);
      x.fillRect(11, -11, 4, 22);
    } else if (g == "next") {
      x.beginPath();
      x.moveTo(-11, -11);
      x.lineTo(3, 0);
      x.lineTo(-11, 11);
      x.closePath();
      x.fill();
      x.fillRect(6, -11, 4, 22);
    } else if (g == "shot") {
      rr(-14, -9, 28, 20, 4);
      x.stroke();
      circ(0, 1, 6);
      x.stroke();
      x.fillRect(-8, -13, 8, 4);
    } else if (g == "lock") {
      rr(-11, -3, 22, 17, 3);
      x.stroke();
      x.beginPath();
      x.arc(0, -3, 7, Math.PI, 0);
      x.stroke();
      circ(0, 5, 2);
      x.fill();
    } else {
      x.beginPath();
      x.moveTo(0, -16);
      x.quadraticCurveTo(10, -4, 6, 8);
      x.lineTo(-6, 8);
      x.quadraticCurveTo(-10, -4, 0, -16);
      x.closePath();
      x.stroke();
      circ(0, -3, 3);
      x.stroke();
      x.beginPath();
      x.moveTo(-3, 12);
      x.lineTo(-4, 17);
      x.moveTo(3, 12);
      x.lineTo(4, 17);
      x.stroke();
    }
  }
  function drawDeck() {
    T("DECK", C, 96, 36);
    T("USB · CONNECTED TO PC", C, 130, 16, ACC);
    DKB.forEach(function (b, i) {
      var q = DKP[i],
        pr = now - DK.pt[i] < 0.22,
        act = i == 0 && DK.mic;
      x.save();
      x.translate(q[0], q[1]);
      if (pr) x.scale(0.9, 0.9);
      circ(0, 0, 40);
      if (pr || act) {
        x.fillStyle = ACC;
        x.fill();
      }
      x.strokeStyle = act || pr ? ACC : "rgba(255,255,255,.7)";
      x.lineWidth = 2;
      x.stroke();
      dkGlyph(b[1], pr || act ? "#000" : "#fff");
      x.restore();
      T(
        i == 0 && DK.mic ? "MIC MUTED" : b[0],
        q[0],
        q[1] + 56,
        15,
        act ? ACC : "#fff",
      );
    });
    T("PICK SHORTCUTS IN AMOLED STUDIO", C, 462, 14, "rgba(255,255,255,.45)");
  }
  function dkTap(p) {
    for (var i = 0; i < 6; i++) {
      var q = DKP[i];
      if (hit(p, q[0], q[1], 44)) {
        DK.pt[i] = now;
        tone(1500, 0.02, 0.2, "square");
        if (i == 0) {
          DK.mic = 1 - DK.mic;
          say(DK.mic ? "PC · MIC MUTED" : "PC · MIC ON");
        } else say("SENT TO PC · " + DKB[i][0]);
        return;
      }
    }
  }

  var FO = {
      st: "idle",
      len: 25,
      rem: 1500,
      sess: 0,
      brk: 300,
      mini: false,
      hy: 0,
      ck: 5400,
    },
    FIDG = [
      "bub",
      "wrap",
      "str",
      "piano",
      "spin",
      "zip",
      "glass",
      "mar",
      "sw",
      "dial",
    ];
  function dotLine(on, t, y) {
    x.fillStyle = on ? ACC : "rgba(255,255,255,.35)";
    circ(208, y, 5);
    x.fill();
    TL(t, 222, y, 17, on ? "#fff" : "rgba(255,255,255,.45)");
  }
  function buzz(n) {
    if (!VIB || OV) return;
    HZ.t = now;
    HZ.n = n;
    haptic(NS ? (n > 1 ? [25, 90, 25] : 30) : n > 1 ? [55, 80, 55] : 70);
  }
  function warn(pr, r, tot, lab) {
    [300, 60].forEach(function (th) {
      if (tot > th + 30 && pr > th && r <= th) {
        HU.t = now;
        buzz(th == 300 ? 1 : 2);
        tone(1180, 0.05, 0.08);
        setTimeout(function () {
          tone(1180, 0.05, 0.08);
        }, 180);
        say((th == 300 ? "5 MIN" : "1 MIN") + " LEFT · " + lab);
      }
    });
  }
  function foTotal() {
    return FO.st == "break" ? FO.brk : FO.mini ? 120 : FO.len * 60;
  }
  function mindfulDraw() {
    T("MINDFULNESS", C, 104, 30);
    pill(
      C,
      188,
      265,
      48,
      FO.st == "idle" ? "FOCUS SESSION" : "VIEW SESSION",
      false,
    );
    pill(C, 259, 265, 48, "OPEN CALM SPACE", false);
    T("QUICK RESET", C, 333, 23);
    pill(235, 392, 117, 46, "30 SEC", false);
    pill(365, 392, 117, 46, "60 SEC", false);
  }
  function mindfulUp(p, d) {
    if (d.moved) return;
    if (inBox(p, C, 188, 265, 48)) {
      openA.n = "Focus";
      openA.parent = "Mindfulness";
      return;
    }
    if (inBox(p, C, 259, 265, 48)) {
      OV = { t: now };
    } else if (inBox(p, 235, 392, 117, 46) || inBox(p, 365, 392, 117, 46)) {
      OV = { t: now, duration: p[0] < C ? 30 : 60 };
    }
  }
  function foDraw() {
    T("FOCUS", C, 104, 26, "rgba(255,255,255,.75)");
    var Rr = 205,
      tot = foTotal(),
      fr = FO.st == "idle" ? 0 : 1 - FO.rem / tot;
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.15)";
    x.lineWidth = 12;
    circ(C, C, Rr);
    x.stroke();
    if (fr > 0) {
      x.strokeStyle = FO.st == "break" ? "#fff" : ACC;
      x.beginPath();
      x.arc(C, C, Rr, -Math.PI / 2, -Math.PI / 2 + fr * TAU);
      x.stroke();
    }
    T(
      FO.st == "idle"
        ? "READY"
        : FO.st == "run"
          ? FO.mini
            ? "JUST 2 MINUTES"
            : "FOCUSING"
          : "BREAK",
      C,
      172,
      20,
      FO.st == "run" ? ACC : "rgba(255,255,255,.6)",
    );
    var v = FO.st == "idle" ? FO.len * 60 : FO.rem;
    T(pad(Math.floor(v / 60)) + ":" + pad(Math.floor(v % 60)), C, 236, 88);
    if (FO.st == "idle") {
      pill(255, 290, 70, 30, "25M", FO.len == 25);
      pill(345, 290, 70, 30, "50M", FO.len == 50);
      pill(C, 332, 120, 34, "START", true);
      pill(C, 374, 150, 30, "JUST 2 MINUTES", false);
      TL("BODY DOUBLE", 186, 418, 20, BD.on ? "#fff" : "rgba(255,255,255,.6)");
      toggleDraw(398, 418, BD.on);
      T(
        BD.on
          ? "SOUND · " + BDS[BD.snd][0] + "  >"
          : "A QUIET BUDDY WORKS WITH YOU",
        C,
        450,
        15,
        BD.on ? ACC : "rgba(255,255,255,.45)",
      );
      T(
        GH.length ? guessLine() : "HARD TO START? TRY 2 MINUTES",
        C,
        486,
        14,
        "rgba(255,255,255,.45)",
      );
      return;
    }
    if (FO.st == "break") {
      pill(245, 320, 100, 34, "SKIP BREAK", false);
      pill(355, 320, 100, 34, "STOP", false);
    } else pill(C, 320, 120, 34, "STOP", false);
    var on = FO.st == "run";
    dotLine(on, "PHONE SILENCED", 392);
    if (on && BD.on) dotLine(true, "BODY DOUBLE · " + BDS[BD.snd][0], 420);
    if (on && GT)
      T(
        "GUESS · " + GT.g + " MIN FOR " + GT.task,
        C,
        462,
        13,
        "rgba(255,255,255,.55)",
      );
    T(
      FO.st == "break" ? "BREAK · TRY A FIDGET" : FO.sess + " SESSIONS TODAY",
      C,
      488,
      14,
      "rgba(255,255,255,.45)",
    );
  }
  function guessLine() {
    var a =
        GH.reduce(function (s, v) {
          return s + v;
        }, 0) / GH.length,
      pc = Math.round(Math.abs(a - 1) * 100);
    return pc < 15
      ? "YOUR TIME GUESSES ARE SPOT ON"
      : "TASKS TAKE ~" +
          pc +
          "% " +
          (a > 1 ? "LONGER" : "LESS") +
          " THAN YOU GUESS";
  }
  function foGo(mini) {
    var t = nowText();
    if (t && !GT) {
      PR = {
        kind: "guess",
        t: now,
        title: "HOW LONG WILL IT TAKE?",
        sub: t,
        a: "START",
        b: "SKIP",
        gi: 2,
        mini: mini,
      };
      tone(800, 0.05, 0.08);
    } else foStart(mini);
  }
  function foStart(mini, len) {
    FO.mini = !!mini;
    FO.st = "run";
    FO.rem = mini ? 120 : (len || FO.len) * 60;
    say(mini ? "JUST 2 MINUTES · YOU GOT THIS" : "FOCUS ACTIVE");
    heart(true);
  }
  function foBreak() {
    FO.st = "break";
    FO.rem = FO.brk;
    FO.mini = false;
    var ids = FIDG.filter(function (id) {
      return activityAllowed(id) && EN[id];
    });
    chime();
    if (openA) closeApp(true);
    if (ids.length) {
      var id = ids[FO.sess % ids.length];
      goPage(id);
      say(
        "BREAK · 5 MIN · " +
          id
            .replace("bub", "BUBBLES")
            .replace("wrap", "BUBBLE WRAP")
            .replace("spin", "SPINNER")
            .replace("zip", "ZIPPER")
            .replace("mar", "MARBLE")
            .replace("sw", "SWITCHES")
            .replace("dial", "DIAL")
            .replace("piano", "PIANO")
            .replace("str", "STRINGS")
            .replace("glass", "GLASS")
            .toUpperCase(),
      );
    } else say("NICE WORK · 5 MIN BREAK");
  }
  function foUp(p, d) {
    if (d.moved) return;
    if (FO.st == "idle") {
      if (inBox(p, 255, 290, 74, 34)) {
        FO.len = 25;
        tone(900, 0.04, 0.08);
      } else if (inBox(p, 345, 290, 74, 34)) {
        FO.len = 50;
        tone(900, 0.04, 0.08);
      } else if (inBox(p, C, 332, 124, 38)) foGo(false);
      else if (inBox(p, C, 374, 154, 34)) foGo(true);
      else if (inBox(p, 398, 418, 64, 34)) {
        BD.on = !BD.on;
        tone(700, 0.05, 0.08);
      } else if (BD.on && inBox(p, C, 450, 220, 28)) {
        BD.snd = (BD.snd + 1) % BDS.length;
        tone(800, 0.04, 0.08);
      }
    } else if (FO.st == "break" && inBox(p, 245, 320, 104, 38)) {
      FO.st = "run";
      FO.mini = false;
      FO.rem = FO.len * 60;
      say("BACK TO IT");
      tone(900, 0.08, 0.1);
    } else if (
      inBox(
        p,
        FO.st == "break" ? 355 : C,
        320,
        FO.st == "break" ? 104 : 124,
        38,
      )
    ) {
      FO.st = "idle";
      FO.mini = false;
      FO.hy = 0;
      FO.ck = 5400;
      tone(500, 0.08, 0.1);
      say("STOPPED · EVERY BIT COUNTS");
    }
  }
  function ask(kind, title, sub, a, b) {
    if (PR && PR.kind == kind) return;
    PR = { kind: kind, t: now, title: title, sub: sub, a: a, b: b };
    chime();
  }
  function foTick(dt) {
    if (FO.st == "idle") return;
    var pr = FO.rem;
    FO.rem -= dt;
    if (FO.st == "run") {
      STK.min += dt / 60;
      FO.hy += dt;
      warn(pr, FO.rem, foTotal(), FO.mini ? "FOCUS" : "FOCUS");
      if (FO.hy >= FO.ck && !PR)
        ask(
          "hyper",
          Math.round(FO.hy / 60) + " MIN STRAIGHT",
          "STILL ON TRACK?",
          "KEEP GOING",
          "TAKE A BREAK",
        );
    } else warn(pr, FO.rem, FO.brk, "BREAK");
    if (FO.rem <= 0) {
      if (FO.st == "run") {
        STK.today = 1;
        pipQueue("focus");
        win();
        if (FO.mini) {
          FO.st = "idle";
          FO.rem = 0;
          ask(
            "mini",
            "2 MINUTES DONE",
            "KEEP GOING?",
            "KEEP GOING",
            "STOP HERE",
          );
        } else {
          FO.sess++;
          foBreak();
        }
      } else {
        FO.st = "idle";
        FO.hy = 0;
        FO.ck = 5400;
        ask(
          "brk",
          "BREAK'S OVER",
          "READY FOR ANOTHER?",
          "START " + FO.len + "M",
          "NOT YET",
        );
      }
    }
  }
  function prAnswer(yes) {
    var k = PR.kind,
      P = PR;
    PR = null;
    if (k == "guess") {
      if (yes) GT = { task: P.sub, g: GST[P.gi], t0: now, ff: 0 };
      foStart(P.mini);
      if (yes) say("GUESS · " + GST[P.gi] + " MIN · GO");
      return;
    }
    if (k == "leave") {
      if (yes) {
        LV.ev = null;
        say("HAVE A GOOD ONE");
      } else {
        LV.ev.rem = 300;
        say("LEAVE IN 5 MIN");
      }
      return;
    }
    if (k == "gres") return;
    tone(yes ? 900 : 600, 0.06, 0.1);
    if (k == "mini") {
      if (yes) {
        FO.st = "run";
        FO.mini = false;
        FO.rem = (FO.len - 2) * 60;
        say("NICE · " + (FO.len - 2) + " MORE MIN");
      } else say("2 MINUTES COUNTS · NICE");
    } else if (k == "hyper") {
      if (yes) {
        FO.ck = FO.hy + 1800;
        say("CHECKING AGAIN IN 30 MIN");
      } else {
        FO.hy = 0;
        FO.ck = 5400;
        foBreak();
      }
    } else if (k == "brk") {
      if (yes) {
        if (openA) closeApp(true);
        foStart(false);
      }
    }
  }
  function drawPrompt() {
    var el = now - PR.t,
      fa = ease(cl(el / (NS ? 1.2 : 0.3), 0, 1)),
      pu = 0.5 + 0.5 * Math.sin((now * TAU) / (CALM ? 4 : 2.4));
    blurBack(fa);
    var sc = 0.85 + 0.15 * ease(cl(el / 0.35, 0, 1));
    x.save();
    x.translate(C, C);
    x.scale(sc, sc);
    x.translate(-C, -C);
    x.globalAlpha = fa;
    x.fillStyle = "rgba(8,8,8,.85)";
    circ(C, C, 196);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 2;
    x.globalAlpha = fa * (0.3 + 0.3 * pu);
    circ(C, C, 196);
    x.stroke();
    x.globalAlpha = fa;
    if (PR.kind == "guess") {
      T(PR.title, C, 190, 22, ACC);
      T(PR.sub, C, 226, 24, "rgba(255,255,255,.8)");
      T(GST[PR.gi] + " MIN", C, 288, 56);
      [
        [190, "-"],
        [410, "+"],
      ].forEach(function (q) {
        x.strokeStyle = "rgba(255,255,255,.6)";
        x.lineWidth = 2;
        circ(q[0], 288, 24);
        x.stroke();
        x.beginPath();
        x.moveTo(q[0] - 9, 288);
        x.lineTo(q[0] + 9, 288);
        if (q[1] == "+") {
          x.moveTo(q[0], 279);
          x.lineTo(q[0], 297);
        }
        x.stroke();
      });
    } else {
      T(PR.title, C, 226, 24, ACC);
      var ss = 50;
      x.font = FS(ss);
      while (x.measureText(PR.sub).width > 330 && ss > 24) {
        ss -= 2;
        x.font = FS(ss);
      }
      T(PR.sub, C, 282, ss);
    }
    if (PR.b)
      (pill(236, 358, 116, 36, PR.a, true),
        pill(364, 358, 116, 36, PR.b, false));
    else pill(C, 358, 130, 36, PR.a, true);
    x.restore();
    x.globalAlpha = 1;
  }
  function bdSync(dt) {
    BD.a += (dt * TAU) / 60;
    var want = BD.on && FO.st == "run" ? BDS[BD.snd][1] : -1;
    if (openA && openA.n == "Music") return;
    if (want != BD.play) {
      if (BD.play >= 0) calmStop();
      if (want >= 0) calmStart(want);
      BD.play = want;
    }
  }
  function drawBuddy() {
    if (!(BD.on && FO.st == "run")) return;
    var b = breath();
    for (var j = 0; j < 8; j++) {
      var a = BD.a - j * 0.03;
      x.globalAlpha = 0.25 * (1 - j / 8);
      x.fillStyle = "#fff";
      circ(
        C + Math.cos(a) * 271,
        C + Math.sin(a) * 271,
        Math.max(1, 4 - j * 0.4),
      );
      x.fill();
    }
    x.globalAlpha = 0.9;
    x.fillStyle = "#fff";
    circ(C + Math.cos(BD.a) * 271, C + Math.sin(BD.a) * 271, 4.5 + b);
    x.fill();
    x.globalAlpha = 0.25;
    x.strokeStyle = "#fff";
    x.lineWidth = 1.5;
    circ(C + Math.cos(BD.a) * 271, C + Math.sin(BD.a) * 271, 9 + b * 4);
    x.stroke();
    x.globalAlpha = 1;
  }
  function homeView() {
    return !openA && px < 1.5;
  }
  function LR() {
    return homeView() ? 265 : 279;
  }
  function drawLeaveArc() {
    if (!LV.ev) return;
    var fr = cl(LV.ev.rem / 3600, 0, 1),
      pu = cl(1 - (now - HU.t) / 2.4, 0, 1);
    x.lineCap = "round";
    x.setLineDash([2, 7]);
    x.strokeStyle = "#fff";
    x.globalAlpha = 0.75;
    x.lineWidth = 3 + 3 * pu;
    x.beginPath();
    x.arc(C, C, LR(), -Math.PI / 2, -Math.PI / 2 + Math.max(0.01, fr) * TAU);
    x.stroke();
    x.setLineDash([]);
    var a = -Math.PI / 2 + fr * TAU;
    x.globalAlpha = 1;
    x.fillStyle = "#fff";
    circ(C + Math.cos(a) * LR(), C + Math.sin(a) * LR(), 4);
    x.fill();
  }
  function drawOV() {
    var el = now - OV.t,
      fa = cl(el / 1, 0, 1),
      cyc = el % 10,
      inh = cyc < 4,
      k = inh ? ease(cyc / 4) : 1 - ease((cyc - 4) / 6),
      r = MOT ? 70 + k * 110 : 120;
    x.globalAlpha = fa;
    x.fillStyle = "#000";
    x.fillRect(-20, -OY - 20, W + 40, H + 40);
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.globalAlpha = fa * 0.8;
    circ(C, C, r);
    x.stroke();
    x.globalAlpha = fa * 0.25;
    x.lineWidth = 2;
    circ(C, C, r + 16);
    x.stroke();
    circ(C, C, r * 0.6);
    x.stroke();
    x.globalAlpha = fa * 0.9;
    T(inh ? "BREATHE IN" : "BREATHE OUT", C, C, 30, "#fff");
    if (OV.duration)
      T(fmt(Math.max(0, Math.ceil(OV.duration - el))), C, C + 44, 19, "#fff");
    x.globalAlpha = fa * cl((el - 6) / 2, 0, 1) * 0.5;
    T("TAP WHEN YOU'RE READY", C, 500, 15);
    if (PR || TM.st == "done" || (LV.ev && LV.ev.rem <= 0)) {
      x.globalAlpha = fa * 0.4;
      T("SOMETHING IS WAITING · NO RUSH", C, 110, 13);
    }
    x.globalAlpha = 1;
  }
  function drawOVH() {
    var k = cl((now - OVH.t) / 1, 0, 1);
    x.strokeStyle = ACC;
    x.lineWidth = 4;
    x.globalAlpha = 0.6;
    x.beginPath();
    x.arc(C, C, 80, -Math.PI / 2, -Math.PI / 2 + k * TAU);
    x.stroke();
    x.globalAlpha = 0.6;
    T("CALM SPACE", C, C, 20);
    x.globalAlpha = 1;
  }
  function drawTimeArc() {
    drawLeaveArc();
    drawBuddy();
    var fr,
      col = ACC,
      tot;
    if (FO.st == "run" || FO.st == "break") {
      tot = foTotal();
      fr = FO.rem / tot;
      if (FO.st == "break") col = "#fff";
    } else if (TM.st == "run") {
      fr = TM.rem / Math.max(1, TM.set);
    } else return;
    if (openA && !openA.closing && (openA.n == "Focus" || openA.n == "Timer"))
      return;
    var k = cl(1 - (now - HU.t) / 2.4, 0, 1),
      pu = k * (0.5 + 0.5 * Math.sin((now - HU.t) * TAU * 1.5));
    var r0 = homeView() ? 272 : 288;
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.08)";
    x.lineWidth = 3;
    circ(C, C, r0);
    x.stroke();
    x.strokeStyle = col;
    x.globalAlpha = 0.85;
    x.lineWidth = 3 + 5 * pu * (CALM ? 0.5 : 1);
    x.beginPath();
    x.arc(C, C, r0, -Math.PI / 2, -Math.PI / 2 + cl(fr, 0, 1) * TAU);
    x.stroke();
    if (k > 0) {
      x.globalAlpha = k * 0.35;
      x.lineWidth = 2;
      circ(C, C, r0 - 8 * pu);
      x.stroke();
    }
    x.globalAlpha = 1;
  }

  var PH = { batt: null, chg: false };
  try {
    if (navigator.getBattery)
      navigator.getBattery().then(function (b) {
        function u() {
          PH.batt = Math.round(b.level * 100);
          PH.chg = b.charging;
        }
        u();
        b.addEventListener("levelchange", u);
        b.addEventListener("chargingchange", u);
      });
  } catch (e) {}
  function phDraw() {
    T("PHONE", C, 104, 26, "rgba(255,255,255,.75)");
    T("THIS PHONE", C, 132, 16, ACC);
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.2)";
    x.lineWidth = 6;
    circ(C, 206, 40);
    x.stroke();
    if (PH.batt != null) {
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, 206, 40, -Math.PI / 2, -Math.PI / 2 + (PH.batt / 100) * TAU);
      x.stroke();
    }
    T(PH.batt != null ? PH.batt + "%" : "--", C, 208, 24);
    T(PH.chg ? "CHARGING" : "BATTERY", C, 268, 14, "rgba(255,255,255,.55)");
    [
      ["INTERNET", wifi ? "ONLINE" : "OFFLINE"],
      ["WEATHER", WX.temp != null ? (WX.city || "ON").toUpperCase() : "OFF"],
      ["COMPASS", GPS.fix ? "GPS + COMPASS" : hasCompass ? "COMPASS" : "IDLE"],
    ].forEach(function (r, i) {
      var y = 318 + i * 38;
      TL(r[0], 175, y, 19, "rgba(255,255,255,.6)");
      TL(r[1], 425, y, 19, "#fff", "right");
    });
    T("NO NOTIFICATIONS · BY DESIGN", C, 480, 13, "rgba(255,255,255,.4)");
  }
  function phUp(p, d) {}

  var HM = { on: [1, 0, 0, 1], dim: 0.7 },
    HMN = ["LIVING ROOM", "DESK LAMP", "BEDROOM", "FAN"],
    HMP = [
      [240, 214],
      [360, 214],
      [240, 328],
      [360, 328],
    ];
  function bulb(c, fan) {
    x.strokeStyle = c;
    x.lineWidth = 2.5;
    x.lineCap = "round";
    if (fan) {
      for (var i = 0; i < 3; i++) {
        x.save();
        x.rotate((i / 3) * TAU + (HM.on[3] ? now * 8 : 0));
        x.beginPath();
        x.ellipse(0, -8, 4, 8, 0, 0, TAU);
        x.stroke();
        x.restore();
      }
      circ(0, 0, 2.5);
      x.stroke();
      return;
    }
    circ(0, -5, 9);
    x.stroke();
    x.beginPath();
    x.moveTo(-4, 6);
    x.lineTo(4, 6);
    x.moveTo(-3, 10);
    x.lineTo(3, 10);
    x.stroke();
  }
  function hmDraw() {
    T("HOME", C, 104, 26, "rgba(255,255,255,.75)");
    T("VIA HOME ASSISTANT", C, 132, 15, "rgba(255,255,255,.5)");
    HMN.forEach(function (n, i) {
      var q = HMP[i],
        on = HM.on[i];
      circ(q[0], q[1], 50);
      if (on) {
        x.fillStyle = ACC;
        x.globalAlpha = i == 1 ? 0.4 + 0.6 * HM.dim : 1;
        x.fill();
        x.globalAlpha = 1;
      }
      x.strokeStyle = on ? ACC : "rgba(255,255,255,.6)";
      x.lineWidth = 2;
      x.stroke();
      x.save();
      x.translate(q[0], q[1] - 10);
      bulb(on ? "#000" : "#fff", i == 3);
      x.restore();
      T(n, q[0], q[1] + 22, 13, on ? "#000" : "#fff");
    });
    T(
      "DESK LAMP " + Math.round(HM.dim * 100) + "%",
      C,
      400,
      16,
      "rgba(255,255,255,.65)",
    );
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.25)";
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(200, 428);
    x.lineTo(400, 428);
    x.stroke();
    x.strokeStyle = ACC;
    x.beginPath();
    x.moveTo(200, 428);
    x.lineTo(200 + 200 * HM.dim, 428);
    x.stroke();
    x.fillStyle = "#fff";
    circ(200 + 200 * HM.dim, 428, 11);
    x.fill();
  }
  function hmDown(p, d) {
    if (Math.abs(p[1] - 428) < 20 && p[0] > 185 && p[0] < 415) {
      d.sl = 1;
      HM.dim = cl((p[0] - 200) / 200, 0.05, 1);
      HM.on[1] = 1;
    }
  }
  function hmMove(p, d) {
    if (d.sl) {
      HM.dim = cl((p[0] - 200) / 200, 0.05, 1);
    }
  }
  function hmUp(p, d) {
    if (d.sl || d.moved) return;
    for (var i = 0; i < 4; i++) {
      var q = HMP[i];
      if (hit(p, q[0], q[1], 52)) {
        HM.on[i] = 1 - HM.on[i];
        tone(HM.on[i] ? 900 : 500, 0.05, 0.1);
        say((HM.on[i] ? "ON · " : "OFF · ") + HMN[i]);
        return;
      }
    }
  }

  function pcVals() {
    var t = now;
    return [
      [
        "CPU",
        cl(34 + 12 * Math.sin(t * 0.7) + 5 * Math.sin(t * 2.3), 2, 99),
        "%",
        100,
      ],
      ["GPU", 58 + 6 * Math.sin(t * 0.4), "°C", 100],
      ["RAM", 61 + 2 * Math.sin(t * 0.2), "%", 100],
      ["NET", Math.max(0.2, 8 + 7 * Math.sin(t * 1.1)), "MB/S", 20],
    ];
  }
  function pcDraw() {
    T("PC", C, 104, 26, "rgba(255,255,255,.75)");
    T("DESKTOP · VIA AMOLED STUDIO", C, 132, 15, "rgba(255,255,255,.5)");
    pcVals().forEach(function (v, i) {
      var q = HMP[i],
        fr = cl(v[1] / v[3], 0, 1);
      x.lineCap = "round";
      x.strokeStyle = "rgba(255,255,255,.15)";
      x.lineWidth = 7;
      circ(q[0], q[1], 46);
      x.stroke();
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(q[0], q[1], 46, -Math.PI / 2, -Math.PI / 2 + fr * TAU);
      x.stroke();
      T(String(Math.round(v[1])), q[0], q[1] - 4, 30);
      T(v[0] + " " + v[2], q[0], q[1] + 22, 13, "rgba(255,255,255,.6)");
    });
    T("LIVE · UPDATES EVERY SECOND", C, 410, 14, "rgba(255,255,255,.45)");
  }

  var SB = {};
  function sbReset() {
    SB = {
      tg: [0, 1, 0],
      ta: [0, 1, 0],
      sl: [0.3, 0.7],
      st: [3, 7],
      btn: -1,
      bt: [-9, -9, -9, -9],
      big: 0,
      bigT: -9,
    };
  }
  sbReset();
  var SBX = [215, 300, 385],
    SLY = [252, 306],
    BTX = [210, 270, 330, 390];
  function drawSB() {
    T("SWITCHES", C, 104, 30);
    var i;
    for (i = 0; i < 3; i++) {
      SB.ta[i] += (SB.tg[i] - SB.ta[i]) * 0.3;
      var X = SBX[i],
        k = SB.ta[i];
      rr(X - 35, 157, 70, 36, 18);
      x.fillStyle = k > 0.5 ? ACC : "#000";
      x.globalAlpha = k > 0.5 ? 1 : 1;
      x.fill();
      x.strokeStyle = k > 0.5 ? ACC : "rgba(255,255,255,.55)";
      x.lineWidth = 2;
      x.stroke();
      x.fillStyle = "#fff";
      circ(X - 17 + 34 * k, 175, 13);
      x.fill();
    }
    for (i = 0; i < 2; i++) {
      var y = SLY[i],
        v = SB.sl[i];
      for (var t = 0; t <= 10; t++) {
        x.strokeStyle = "rgba(255,255,255,.3)";
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(175 + t * 25, y + 12);
        x.lineTo(175 + t * 25, y + 18);
        x.stroke();
      }
      x.lineCap = "round";
      x.strokeStyle = "rgba(255,255,255,.25)";
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(175, y);
      x.lineTo(425, y);
      x.stroke();
      x.strokeStyle = ACC;
      x.beginPath();
      x.moveTo(175, y);
      x.lineTo(175 + 250 * v, y);
      x.stroke();
      x.fillStyle = "#fff";
      circ(175 + 250 * v, y, 14);
      x.fill();
    }
    for (i = 0; i < 4; i++) {
      var bx = BTX[i],
        pr = SB.btn == i,
        gl = cl(1 - (now - SB.bt[i]) / 0.6, 0, 1);
      x.save();
      x.translate(bx, 378);
      if (pr) x.scale(0.88, 0.88);
      circ(0, 0, 22);
      x.fillStyle = pr ? ACC : "#000";
      x.fill();
      if (gl > 0 && !pr) {
        x.globalAlpha = gl * 0.5;
        x.fillStyle = ACC;
        x.fill();
        x.globalAlpha = 1;
      }
      x.strokeStyle = pr ? ACC : "#fff";
      x.lineWidth = 2.5;
      x.stroke();
      x.restore();
    }
    var bp = SB.big,
      bg = cl(1 - (now - SB.bigT) / 0.8, 0, 1);
    x.save();
    x.translate(C, 456);
    if (bp) x.scale(0.9, 0.9);
    circ(0, 0, 34);
    x.fillStyle = bp ? ACC : "#000";
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 4;
    x.stroke();
    circ(0, 0, 24);
    x.strokeStyle = bp ? "#000" : ACC;
    x.lineWidth = 2;
    x.stroke();
    x.restore();
    if (bg > 0 && !bp) {
      x.strokeStyle = ACC;
      x.globalAlpha = bg;
      x.lineWidth = 3;
      circ(C, 456, 34 + (1 - bg) * 40);
      x.stroke();
      x.globalAlpha = 1;
    }
    T("PUSH", C, 457, 16, bp ? "#000" : ACC);
  }
  function sbSlide(p, i) {
    var v = cl((p[0] - 175) / 250, 0, 1),
      st = Math.round(v * 10);
    SB.sl[i] = v;
    if (st != SB.st[i]) {
      SB.st[i] = st;
      tone(1300 + st * 60, 0.015, 0.1, "square");
    }
  }
  function sbDown(p, d) {
    var i;
    for (i = 0; i < 3; i++)
      if (inBox(p, SBX[i], 175, 76, 44)) {
        SB.tg[i] = SB.tg[i] ? 0 : 1;
        tone(SB.tg[i] ? 520 : 380, 0.05, 0.22, "square", SB.tg[i] ? 300 : 220);
        d.kind = "sb";
        return;
      }
    for (i = 0; i < 2; i++)
      if (Math.abs(p[1] - SLY[i]) < 22 && p[0] > 160 && p[0] < 440) {
        d.kind = "sb";
        d.sl = i + 1;
        sbSlide(p, i);
        return;
      }
    for (i = 0; i < 4; i++)
      if (hit(p, BTX[i], 378, 27)) {
        SB.btn = i;
        d.kind = "sb";
        tone(1500, 0.02, 0.2, "square");
        return;
      }
    if (hit(p, C, 456, 40)) {
      SB.big = 1;
      d.kind = "sb";
      tone(160, 0.12, 0.6, "sine", 70);
      tone(2200, 0.01, 0.08, "square");
    }
  }
  function sbUp() {
    if (SB.btn >= 0) {
      SB.bt[SB.btn] = now;
      tone(1100, 0.02, 0.12, "square");
      SB.btn = -1;
    }
    if (SB.big) {
      SB.big = 0;
      SB.bigT = now;
      tone(240, 0.08, 0.3, "sine", 120);
    }
  }

  var BW = { b: [], cnt: 0, refT: 0, pend: 0 },
    BWC = [C, 338];
  function bwInit() {
    BW.b = [];
    var sp = 46;
    for (var r = -16; r <= 16; r++)
      for (var c = -6; c <= 6; c++) {
        var bx = C + c * sp + (Math.abs(r) % 2 ? sp / 2 : 0),
          by = BWC[1] + r * sp * 0.866;
        if (bx > 48 && bx < 552 && by > 178 && by < H - 128)
          BW.b.push({ x: bx, y: by, p: 0, ia: Math.random() * 0.35 });
      }
    BW.refT = now;
    BW.pend = 0;
  }
  function drawWrap() {
    T("BUBBLE WRAP", C, 82, 30);
    T("POPPED " + BW.cnt, C, 110, 20, "rgba(255,255,255,.65)");
    T("TAP OR DRAG TO POP", C, 134, 14, "rgba(255,255,255,.4)");
    BW.b.forEach(function (b) {
      var s = ease(cl((now - BW.refT - b.ia) / 0.35, 0, 1));
      if (s <= 0) return;
      if (!b.p) {
        x.globalAlpha = 0.09;
        x.fillStyle = ACC;
        circ(b.x, b.y, 21 * s);
        x.fill();
        x.globalAlpha = 0.85;
        x.strokeStyle = "#fff";
        x.lineWidth = 2;
        circ(b.x, b.y, 21 * s);
        x.stroke();
        x.beginPath();
        x.arc(b.x, b.y, 13 * s, Math.PI * 1.1, Math.PI * 1.5);
        x.stroke();
        x.globalAlpha = 1;
      } else {
        x.strokeStyle = "rgba(255,255,255,.3)";
        x.lineWidth = 1.5;
        x.setLineDash([3, 4]);
        circ(b.x, b.y, 19);
        x.stroke();
        x.setLineDash([]);
        x.beginPath();
        for (var k = 0; k < 5; k++) {
          var a = (k / 5) * TAU + b.x;
          x.moveTo(b.x, b.y);
          x.lineTo(b.x + Math.cos(a) * 9, b.y + Math.sin(a) * 9);
        }
        x.stroke();
      }
    });
  }
  function bwPop(p) {
    var n = 0;
    BW.b.forEach(function (b) {
      if (
        !b.p &&
        now - BW.refT > 0.3 &&
        Math.hypot(p[0] - b.x, p[1] - b.y) < 22
      ) {
        b.p = 1;
        BW.cnt++;
        n++;
        tone(450 + Math.random() * 500, 0.05, 0.22, "triangle", 150);
        tone(3000 + Math.random() * 2000, 0.01, 0.06, "square");
        rip.push({ x: b.x, y: b.y, t: now });
      }
    });
    if (n) haptic(15);
    if (
      n &&
      BW.b.every(function (b) {
        return b.p;
      })
    ) {
      BW.pend = now + 0.8;
      win();
    }
  }
  function bwTick() {
    if (BW.pend && now > BW.pend) {
      bwInit();
      say("FRESH SHEET");
      tone(700, 0.15, 0.08, "sine", 1200);
    }
  }

  var SP = { a: 0, w: 0, spins: 0, best: 0, lob: 0 };
  function spinBody() {
    var i,
      L = 104;
    for (var pass = 0; pass < 2; pass++) {
      x.fillStyle = "#000";
      x.strokeStyle = "#fff";
      x.lineWidth = 7;
      for (i = 0; i < 3; i++) {
        var a = (i / 3) * TAU;
        x.save();
        x.rotate(a);
        x.beginPath();
        x.rect(0, -24, L, 48);
        if (pass) x.fill();
        else x.stroke();
        x.restore();
        circ(Math.cos(a) * L, Math.sin(a) * L, 56);
        if (pass) x.fill();
        else x.stroke();
      }
      circ(0, 0, 50);
      if (pass) x.fill();
      else x.stroke();
    }
    for (i = 0; i < 3; i++) {
      var b = (i / 3) * TAU,
        bx = Math.cos(b) * L,
        by = Math.sin(b) * L;
      x.strokeStyle = ACC;
      x.lineWidth = 3;
      circ(bx, by, 30);
      x.stroke();
      x.fillStyle = ACC;
      circ(bx, by, 8);
      x.fill();
    }
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    circ(0, 0, 26);
    x.stroke();
    x.fillStyle = ACC;
    circ(0, 0, 13);
    x.fill();
  }
  function drawSpin() {
    T("SPINNER", C, 96, 30);
    var rpm = (Math.abs(SP.w) * 60) / TAU;
    T(
      Math.round(rpm) + " RPM",
      C,
      128,
      24,
      rpm > 1 ? ACC : "rgba(255,255,255,.6)",
    );
    x.save();
    x.translate(C, 318);
    if (Math.abs(SP.w) > 8) {
      for (var g = 3; g >= 1; g--) {
        x.save();
        x.globalAlpha = 0.12;
        x.rotate(SP.a - Math.sign(SP.w) * g * 0.06);
        spinBody();
        x.restore();
      }
      x.globalAlpha = 1;
    }
    x.rotate(SP.a);
    spinBody();
    x.restore();
    T("SPINS " + Math.floor(SP.spins), C, 490, 24);
    T(
      "BEST " + Math.round(SP.best) + " RPM · FLICK IT",
      C,
      518,
      15,
      "rgba(255,255,255,.5)",
    );
  }
  function spTick(dt) {
    if (!(drag && drag.kind == "spin")) {
      SP.a += SP.w * dt;
      SP.w *= Math.pow(0.8, dt);
      if (Math.abs(SP.w) < 0.6) SP.w *= Math.pow(0.1, dt);
      if (Math.abs(SP.w) < 0.02) SP.w = 0;
    }
    SP.spins += (Math.abs(SP.w) * dt) / TAU;
    SP.best = Math.max(SP.best, (Math.abs(SP.w) * 60) / TAU);
    var lb = Math.floor(SP.a / (TAU / 3));
    if (lb != SP.lob) {
      SP.lob = lb;
      if (Math.abs(SP.w) > 0.5)
        tone(260 + Math.min(900, Math.abs(SP.w) * 20), 0.02, 0.05, "triangle");
    }
  }

  var RSN = ["RINGS", "DOTS", "MINIMAL"],
    OT = [
      ["NEON RING", "#00E5FF"],
      ["SPIDER-VERSE", "#FF2D55"],
      ["IRON MONARCH", "#C9A227"],
    ];
  function thDraw() {
    T("THEMES", C, 104, 30);
    T("NEURO-BOX · ACTIVE", C, 140, 18, ACC);
    T("ACCENT", C, 178, 17, "rgba(255,255,255,.6)");
    swatches(208);
    T("RING STYLE", C, 250, 17, "rgba(255,255,255,.6)");
    RSN.forEach(function (s, i) {
      pill(210 + i * 90, 284, 80, 30, s, ringStyle == i);
    });
    T("OTHER THEMES", C, 332, 17, "rgba(255,255,255,.6)");
    OT.forEach(function (t, i) {
      var y = 370 + i * 40;
      x.strokeStyle = t[1];
      x.lineWidth = 2.5;
      circ(185, y, 11);
      x.stroke();
      TL(t[0], 208, y, 22);
      TL("IN STUDIO", 420, y, 15, "rgba(255,255,255,.45)", "right");
    });
  }
  function thUp(p, d) {
    if (d.moved) return;
    if (swatchHit(p, 208)) return;
    for (var i = 0; i < 3; i++)
      if (inBox(p, 210 + i * 90, 284, 84, 34)) {
        ringStyle = i;
        tone(800, 0.05, 0.08);
        return;
      }
    for (var j = 0; j < 3; j++)
      if (Math.abs(p[1] - (370 + j * 40)) < 18 && p[0] > 165 && p[0] < 430) {
        say("INSTALL FROM AMOLED STUDIO");
        tone(600, 0.06, 0.08);
        return;
      }
  }

  var AB = { pulse: -9 },
    T0 = Date.now();
  function abDraw() {
    var k = Math.exp(-(now - AB.pulse) * 5);
    x.save();
    x.translate(C, 172);
    x.scale(1 + 0.08 * k, 1 + 0.08 * k);
    x.font = FS(120);
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    x.strokeText("S3", 0, 0);
    x.restore();
    if (k > 0.05) {
      x.strokeStyle = ACC;
      x.globalAlpha = k;
      x.lineWidth = 2;
      circ(C, 172, 70 + (1 - k) * 60);
      x.stroke();
      x.globalAlpha = 1;
    }
    T("NEURO-BOX", C, 250, 32);
    var up = Math.floor((Date.now() - T0) / 1000);
    [
      ["APP", "NEURO-BOX FOR PHONE"],
      ["VERSION", "NEURO-BOX 1.0"],
      ["INTERNET", wifi ? "ONLINE" : "OFFLINE"],
      [
        "UPTIME",
        Math.floor(up / 3600) +
          ":" +
          pad(Math.floor(up / 60) % 60) +
          ":" +
          pad(up % 60),
      ],
      ["UPDATES", "AUTOMATIC"],
    ].forEach(function (r, i) {
      var y = 292 + i * 34;
      TL(r[0], 165, y, 18, "rgba(255,255,255,.55)");
      TL(r[1], 435, y, 18, "#fff", "right");
    });
  }
  function abUp(p, d) {
    if (!d.moved && hit(p, C, 172, 70)) {
      AB.pulse = now;
      heart(true);
      setTimeout(function () {
        heart(false);
      }, 320);
    }
  }

  var CF = { sy: 0 },
    CFR = [
      ["SENSORY LEVEL", "lvl"],
      ["SOUND", "SND"],
      ["VIBRATION", "VIB"],
      ["MOTION", "MOT"],
      ["NO-SURPRISE MODE", "NS"],
      ["BIGGER TARGETS", "BT"],
      ["READABLE FONT", "RF"],
      ["CALM SPACE", "ov"],
    ],
    CFH = {
      SND: "",
      VIB: "",
      MOT: "STILL SCREEN",
      NS: "SOFT STARTS",
      BT: "EASIER TAPS",
      RF: "CLEARER LETTERS",
    };
  function cfGet(k) {
    return k == "SND"
      ? SND
      : k == "VIB"
        ? VIB
        : k == "MOT"
          ? MOT
          : k == "NS"
            ? NS
            : k == "BT"
              ? BT
              : RF;
  }
  function cfSet(k) {
    if (k == "SND") SND = !SND;
    else if (k == "VIB") VIB = !VIB;
    else if (k == "MOT") MOT = !MOT;
    else if (k == "NS") NS = !NS;
    else if (k == "BT") BT = !BT;
    else RF = !RF;
    if (k == "VIB" && VIB) buzz(1);
  }
  function cfY(i) {
    return 170 + i * 72 - CF.sy;
  }
  function cfDraw() {
    T("COMFORT", C, 104, 30);
    x.save();
    x.beginPath();
    x.rect(0, 124, W, LISTH(420));
    x.clip();
    CFR.forEach(function (r, i) {
      var y = cfY(i);
      T(r[0], C, y - 14, 21, "rgba(255,255,255,.7)");
      if (r[1] == "lvl") {
        ["LOW", "MEDIUM", "FULL"].forEach(function (l, j) {
          pill(212 + j * 88, y + 16, 80, 30, l, SL == j);
        });
      } else if (r[1] == "ov") {
        pill(C, y + 16, 130, 30, "OPEN NOW", false);
        T(
          "OR HOLD TWO FINGERS ANYWHERE",
          C,
          y + 46,
          13,
          "rgba(255,255,255,.45)",
        );
      } else {
        var on = cfGet(r[1]);
        toggleDraw(C, y + 16, on);
        if (CFH[r[1]] && (r[1] == "MOT" ? !on : on))
          TL(CFH[r[1]], 336, y + 16, 15, "rgba(255,255,255,.55)");
      }
    });
    x.restore();
    scrollBar(CF.sy, 240, 420);
  }
  function cfMove(p, d, dx, dy) {
    if (d.moved) {
      CF.sy = cl(CF.sy - dy, 0, 240);
      SCR.t = now;
    }
  }
  function cfUp(p, d) {
    if (d.moved) return;
    for (var i = 0; i < CFR.length; i++) {
      var y = cfY(i),
        r = CFR[i];
      if (Math.abs(p[1] - (y + 10)) > 32) continue;
      if (r[1] == "lvl") {
        for (var j = 0; j < 3; j++)
          if (inBox(p, 212 + j * 88, y + 16, 84, 34)) {
            SL = j;
            CALM = SL == 0;
            tone(700 + j * 150, 0.06, 0.1);
            say(["LOW · GENTLE AND QUIET", "MEDIUM", "FULL"][j]);
          }
      } else if (r[1] == "ov") {
        if (inBox(p, C, y + 16, 134, 34)) {
          closeApp(true);
          OV = { t: now };
        }
      } else {
        cfSet(r[1]);
        tone(700, 0.05, 0.08);
      }
      return;
    }
  }
  var RT = { r: -1, i: 0, t0: 0, doneT: -9 },
    RTS = [
      [
        "MORNING",
        "sun",
        [
          ["DRINK WATER", "drop", 2],
          ["GET DRESSED", "shirt", 5],
          ["BRUSH TEETH", "tooth", 3],
          ["PACK YOUR BAG", "bag", 3],
        ],
      ],
      [
        "EVENING",
        "moon",
        [
          ["5 MIN TIDY", "broom", 5],
          ["SET OUT CLOTHES", "hanger", 3],
          ["PHONE ON CHARGER", "plug", 1],
          ["LIGHTS DOWN", "moon", 2],
        ],
      ],
    ];
  function rtTotal(k) {
    return RTS[k][2].reduce(function (a, s) {
      return a + s[2];
    }, 0);
  }
  function bigGlyph(g, X, Y, s) {
    x.save();
    x.translate(X, Y);
    x.scale(s, s);
    glyph(g, (2.5 / s) * 1.3);
    x.restore();
  }
  function rtDraw() {
    if (RT.r < 0) {
      T("ROUTINES", C, 104, 30);
      RTS.forEach(function (r, k) {
        var X = k ? 385 : 215;
        x.strokeStyle = "#fff";
        x.lineWidth = 2;
        circ(X, 262, 66);
        x.stroke();
        bigGlyph(r[1], X, 248, 1.6);
        T(r[0], X, 298, 24);
        T(
          r[2].length + " STEPS · ~" + rtTotal(k) + " MIN",
          X,
          354,
          14,
          "rgba(255,255,255,.55)",
        );
      });
      T("ONE STEP AT A TIME", C, 418, 18, "rgba(255,255,255,.7)");
      T("EDIT YOUR STEPS ON YOUR PHONE", C, 446, 13, "rgba(255,255,255,.45)");
      return;
    }
    var R = RTS[RT.r],
      st = R[2],
      n = st.length;
    if (RT.i >= n) {
      var k = cl((now - RT.doneT) / 0.6, 0, 1);
      x.globalAlpha = k;
      bigGlyph(R[1], C, 206, 2.2);
      T(R[0] + " DONE", C, 286, 48);
      T("NICE WORK · " + n + " OF " + n + " STEPS", C, 326, 18, ACC);
      pill(C, 392, 130, 36, "FINISH", true);
      x.globalAlpha = 1;
      return;
    }
    var S = st[RT.i],
      el = (now - RT.t0) / 60,
      fr = cl(el / S[2], 0, 1);
    T(R[0] + " · STEP " + (RT.i + 1) + " OF " + n, C, 104, 18, ACC);
    for (var j = 0; j < n; j++) {
      var dx = C + (j - (n - 1) / 2) * 26;
      x.fillStyle = j < RT.i ? ACC : "rgba(255,255,255,.2)";
      circ(dx, 130, j == RT.i ? 6 : 5);
      x.fill();
      if (j == RT.i) {
        x.strokeStyle = "#fff";
        x.lineWidth = 2;
        circ(dx, 130, 9);
        x.stroke();
      }
    }
    x.lineCap = "round";
    x.strokeStyle = "rgba(255,255,255,.15)";
    x.lineWidth = 5;
    circ(C, 214, 58);
    x.stroke();
    x.strokeStyle = ACC;
    x.beginPath();
    x.arc(C, 214, 58, -Math.PI / 2, -Math.PI / 2 + Math.max(0.01, fr) * TAU);
    x.stroke();
    bigGlyph(S[1], C, 214, 2.2);
    T(S[0], C, 312, 40);
    T(
      fr < 1 ? Math.max(1, Math.ceil(S[2] - el)) + " MIN" : "TAKE YOUR TIME",
      C,
      346,
      17,
      "rgba(255,255,255,.6)",
    );
    pill(C, 396, 150, 40, "DONE", true);
    pill(C, 446, 100, 28, "SKIP", false);
    if (RT.i + 1 < n)
      T("NEXT UP · " + st[RT.i + 1][0], C, 490, 14, "rgba(255,255,255,.5)");
    else T("LAST STEP", C, 490, 14, "rgba(255,255,255,.5)");
  }
  function rtUp(p, d) {
    if (d.moved) return;
    if (RT.r < 0) {
      for (var k = 0; k < 2; k++)
        if (hit(p, k ? 385 : 215, 262, 66)) {
          RT.r = k;
          RT.i = 0;
          RT.t0 = now;
          tone(700, 0.08, 0.1);
        }
      return;
    }
    var n = RTS[RT.r][2].length;
    if (RT.i >= n) {
      if (inBox(p, C, 392, 134, 40)) {
        RT.r = -1;
        tone(700, 0.06, 0.1);
      }
      return;
    }
    if (inBox(p, C, 396, 154, 44)) {
      RT.i++;
      RT.t0 = now;
      tone(880, 0.08, 0.12);
      if (RT.i >= n) {
        RT.doneT = now;
        win();
        chime();
        say(RTS[RT.r][0] + " ROUTINE DONE");
      }
    } else if (inBox(p, C, 446, 104, 32)) {
      RT.i++;
      RT.t0 = now;
      tone(600, 0.05, 0.08);
      say("MOVED ON · THAT IS OK");
      if (RT.i >= n) {
        RT.doneT = now;
        win();
      }
    }
  }
  var APP = {
    Settings: { d: stDraw, dn: stDown, mv: stMove, up: stUp },
    Music: { d: muDraw, up: muUp, cl: calmStop },
    Weather: { d: weDraw, up: weUp },
    Timer: {
      d: tmDraw,
      dn: tmDown,
      mv: tmMove,
      up: tmUp,
      cl: function () {
        TM.kp = false;
      },
    },
    Gallery: { d: gaDraw, mv: gaMove, up: gaUp },
    Calculator: { d: caDraw, up: caUp },
    Focus: { d: foDraw, up: foUp },
    Mindfulness: { d: mindfulDraw, up: mindfulUp },
    Phone: { d: phDraw, up: phUp },
    Home: { d: hmDraw, dn: hmDown, mv: hmMove, up: hmUp },
    PC: { d: pcDraw },
    Alarm: { d: alDraw, up: alUp },
    Games: { d: gmDraw, mv: gmMove, up: gmUp },
    Themes: { d: thDraw, up: thUp },
    Comfort: { d: cfDraw, mv: cfMove, up: cfUp },
    Routines: { d: rtDraw, up: rtUp },
    About: { d: abDraw, up: abUp },
  };
  function drawBack() {
    var by = 92 - APPOY();
    x.strokeStyle = "rgba(255,255,255,.6)";
    x.lineWidth = 2;
    circ(C, by, 22);
    x.stroke();
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(290, by - 4);
    x.lineTo(300, by + 5);
    x.lineTo(310, by - 4);
    x.stroke();
  }
  function drawOpen() {
    var o = openA,
      p = ease(cl((now - o.t0) / 0.45, 0, 1));
    if (o.closing) {
      var q = (now - o.tc) / (o.fast ? 0.2 : 0.35);
      if (q >= 1) {
        openA = null;
        return;
      }
      p = 1 - ease(q);
    }
    var cx = o.x + (C - o.x) * p,
      cy = o.y + (C - o.y) * p,
      r = 38 + (R - 38) * p;
    x.fillStyle = "#000";
    circ(cx, cy, r);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.globalAlpha = 1 - p * 0.6;
    circ(cx, cy, r);
    x.stroke();
    x.globalAlpha = 1;
    var ca = cl((p - 0.6) / 0.4, 0, 1);
    if (ca < 1) {
      x.globalAlpha = 1 - ca;
      x.save();
      x.translate(cx, cy - 30 * p);
      var gs = 1 + 2 * p;
      x.scale(gs, gs);
      glyph(o.g, (2.5 / gs) * 1.4);
      x.restore();
      x.globalAlpha = 1;
    }
    if (ca > 0) {
      x.save();
      circ(cx, cy, r);
      x.clip();
      x.globalAlpha = ca;
      APP[o.n].d();
      x.globalAlpha = ca;
      drawBack();
      x.restore();
      x.globalAlpha = 1;
    }
  }
  function openApp(pi, ii) {
    var q = IPS[pi][ii],
      a = APPS[pi][ii];
    if (a[0] == "Calm") {
      OV = { t: now };
      tone(440, 0.6, 0.05, "sine", 520);
      return;
    }
    openA = {
      x: q[0] + tlx * 10,
      y: q[1] + tly * 10,
      n: a[0],
      g: a[1],
      t0: now,
    };
    if (a[0] == "Gallery") {
      GA.vi = GA.i;
      GA.dr = 0;
    }
    tone(300, 0.25, 0.08, "sine", 600);
  }
  function closeApp(fast) {
    if (openA && !openA.closing) {
      openA.closing = true;
      openA.fast = !!fast;
      openA.tc = now;
      var ap = APP[openA.n];
      if (ap.cl) ap.cl();
      if (!fast) tone(600, 0.2, 0.06, "sine", 300);
    }
  }

  /* ---------- games ---------- */
  var bub = [],
    popped = 0,
    parts = [];
  function newBub(y) {
    return {
      x: 60 + Math.random() * 480,
      y: y,
      r: 16 + Math.random() * 26,
      v: 30 + Math.random() * 40,
      ph: Math.random() * 6,
    };
  }
  function resetBub() {
    stats.pop = Math.max(stats.pop, popped);
    bub = [];
    popped = 0;
    parts = [];
    for (var i = 0; i < 15; i++)
      bub.push(newBub(170 + Math.random() * (H - 170)));
  }
  resetBub();
  function drawBub() {
    T("BUBBLES", C, 96, 40);
    T("POPPED " + popped, C, 132, 26, "rgba(255,255,255,.75)");
    bub.forEach(function (b) {
      x.globalAlpha = 0.08;
      x.fillStyle = ACC;
      circ(b.x, b.y, b.r);
      x.fill();
      x.globalAlpha = 0.85;
      x.strokeStyle = "#fff";
      x.lineWidth = 2;
      circ(b.x, b.y, b.r);
      x.stroke();
      x.beginPath();
      x.arc(b.x, b.y, b.r * 0.7, Math.PI * 1.1, Math.PI * 1.45);
      x.stroke();
      x.globalAlpha = 1;
    });
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.l -= 0.04;
      if (p.l <= 0) {
        parts.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      x.globalAlpha = p.l;
      x.strokeStyle = i % 2 ? ACC : "#fff";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(p.x, p.y);
      x.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
      x.stroke();
    }
    x.globalAlpha = 1;
  }

  var INS = [
      [
        "GUITAR",
        [82.4, 98, 110, 130.8, 146.8, 164.8, 196, 220],
        0.997,
        2,
        "pluck",
      ],
      ["HARP", [262, 294, 330, 392, 440, 523, 587, 659], 0.9965, 0, "pluck"],
    ],
    INI = demo ? 0 : 1,
    STN = INS[INI][1],
    STX = [],
    ST2 = [],
    KSC = {};
  for (var q1 = 0; q1 < 8; q1++) {
    STX.push(160 + q1 * 40);
    ST2.push({ a: 0, t: -9, y: C, v: 0 });
  }
  function ksBuf(a, f, br) {
    var I = INS[INI],
      key = f + "_" + br + "_" + INI;
    if (KSC[key]) return KSC[key];
    var sr = a.sampleRate,
      len = Math.floor(sr * 2.4),
      b = a.createBuffer(1, len, sr),
      d = b.getChannelData(0),
      N = Math.max(2, Math.round(sr / f));
    for (var i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    for (var p2 = 0; p2 < (br ? 0 : 3) + I[3]; p2++)
      for (i = 1; i < N; i++) d[i] = (d[i] + d[i - 1]) * 0.5;
    var dec = I[2] - (br ? 0 : 0.001);
    for (i = N; i < len; i++) d[i] = (d[i - N] + d[i - N + 1]) * 0.5 * dec;
    var fo = Math.floor(sr * 0.004);
    for (i = 0; i < fo; i++) d[i] *= i / fo;
    KSC[key] = b;
    return b;
  }
  function bow(a, f, v) {
    var t = a.currentTime,
      g = a.createGain(),
      lp = a.createBiquadFilter(),
      o1 = a.createOscillator(),
      o2 = a.createOscillator(),
      lf = a.createOscillator(),
      lg = a.createGain();
    o1.type = "sawtooth";
    o2.type = "sawtooth";
    o1.frequency.value = f;
    o2.frequency.value = f * 1.004;
    lf.frequency.value = 6;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * 0.0055, t + 0.3);
    lf.connect(lg);
    lg.connect(o1.frequency);
    lg.connect(o2.frequency);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1400 + v * 900, t);
    lp.frequency.linearRampToValueAtTime(2600 + v * 2400, t + 0.12);
    lp.Q.value = 2.2;
    var pk = (0.07 + 0.18 * v) * VOL * sk();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.09);
    g.gain.setValueAtTime(pk, t + 0.35 + v * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8 + v);
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(a.destination);
    var h = a.createOscillator(),
      hg = a.createGain();
    h.frequency.value = f * 2;
    hg.gain.setValueAtTime(0.0001, t);
    hg.gain.linearRampToValueAtTime(pk * 0.35, t + 0.1);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 1.4 + v);
    h.connect(hg);
    hg.connect(a.destination);
    [o1, o2, lf, h].forEach(function (o) {
      o.start(t);
      o.stop(t + 2.9);
    });
  }
  function pluck(i, v, py) {
    pipNote();
    var S = ST2[i],
      I = INS[INI];
    S.a =
      Math.min(16, 4 + v * 12) * (MOT ? 1 : 0.4) * (I[4] == "bow" ? 0.6 : 1);
    S.t = now;
    S.y = py;
    haptic(11);
    if (!SND || OV) return;
    var a = A();
    if (!a || VOL <= 0) return;
    try {
      if (I[4] == "bow") {
        bow(a, STN[i], cl(v, 0, 1));
        return;
      }
      var br = v > 0.55 || Math.abs(py - C) > 110 ? 1 : 0,
        src = a.createBufferSource(),
        g = a.createGain();
      src.buffer = ksBuf(a, STN[i], br);
      g.gain.value = (0.18 + 0.5 * cl(v, 0, 1)) * VOL * sk();
      src.connect(g);
      g.connect(a.destination);
      src.start();
      if (STN[i] < 120) {
        var h = a.createOscillator(),
          hg = a.createGain(),
          t = a.currentTime;
        h.frequency.value = STN[i] * 2;
        hg.gain.setValueAtTime(g.gain.value * 0.45, t);
        hg.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        h.connect(hg);
        hg.connect(a.destination);
        h.start(t);
        h.stop(t + 1.3);
      }
    } catch (e) {}
  }
  function strHalf(X) {
    var dx = X - C;
    return Math.sqrt(Math.max(0, 250 * 250 - dx * dx));
  }
  function drawStrings() {
    T(demo ? "GUITAR" : "STRINGS", C, 88, 30);
    if (!demo)
      INS.forEach(function (I, k) {
        pill(262 + k * 76, 124, 70, 26, I[0], INI == k);
      });
    var fd = drag && drag.kind == "strum",
      I = INS[INI],
      dk = I[4] == "bow" ? 0.9 : 2.2;
    STX.forEach(function (X, i) {
      var S = ST2[i],
        hh = Math.min(strHalf(X), 205),
        y0 = 170,
        y1 = H - 150,
        age = now - S.t,
        amp = S.a * Math.exp(-age * dk),
        ph = age * (INI == 0 ? 24 + i * 4 : 30 + i * 5);
      var bend = 0,
        by = C;
      if (fd && Math.abs(drag.x - X) < 22) {
        bend = (drag.x - X) * 0.7;
        by = cl(drag.y, y0 + 10, y1 - 10);
      }
      x.strokeStyle = amp > 0.6 ? ACC : "rgba(255,255,255,.75)";
      x.lineWidth = INI == 0 ? 2.6 - i * 0.18 : 1.5 + i * 0.25;
      x.beginPath();
      for (var q = 0; q <= 40; q++) {
        var u = q / 40,
          y = y0 + u * (y1 - y0),
          pu = cl((S.y - y0) / (y1 - y0), 0.1, 0.9),
          shape = u < pu ? u / pu : (1 - u) / (1 - pu),
          off =
            amp * Math.sin(Math.PI * u) * Math.cos(ph) * 0.6 +
            amp * shape * Math.cos(ph * 1.7) * 0.4;
        if (bend) {
          var bu = cl((by - y0) / (y1 - y0), 0.05, 0.95);
          off += bend * (u < bu ? u / bu : (1 - u) / (1 - bu));
        }
        var X2 = X + off;
        q ? x.lineTo(X2, y) : x.moveTo(X2, y);
      }
      x.stroke();
      x.fillStyle = "#fff";
      x.globalAlpha = 0.5;
      circ(X, y0, 3);
      x.fill();
      circ(X, y1, 3);
      x.fill();
      x.globalAlpha = 1;
    });
  }
  function strum(x0, y0, x1, y1, sp) {
    STX.forEach(function (X, i) {
      if ((x0 - X) * (x1 - X) < 0 || x0 == X) {
        var u = (X - x0) / (x1 - x0 || 1),
          yy = y0 + (y1 - y0) * u;
        if (yy > 165 && yy < H - 145) pluck(i, cl(sp / 1800, 0.05, 1), yy);
      }
    });
  }
  var GLS = { n: 0, cr: [], sh: null, shT: -9, reT: -9 };
  function glassReset() {
    GLS.n = 0;
    GLS.cr = [];
    GLS.sh = null;
    GLS.reT = now;
  }
  function crackAt(X, Y) {
    if (GLS.sh) return;
    GLS.n++;
    var rays = 5 + Math.floor(Math.random() * 4) + Math.min(4, GLS.n >> 1),
      base = Math.random() * TAU,
      pts = [];
    for (var i = 0; i < rays; i++) {
      var a = base + (i / rays) * TAU + (Math.random() - 0.5) * 0.5,
        L = 50 + Math.random() * 80 + GLS.n * 14,
        seg = [[X, Y]],
        cx = X,
        cy = Y,
        st = 8;
      for (var k = 1; k <= st; k++) {
        a += (Math.random() - 0.5) * 0.45;
        cx += (Math.cos(a) * L) / st;
        cy += (Math.sin(a) * L) / st;
        seg.push([cx, cy]);
        if (k == 3) pts.push([cx, cy]);
        if (k > 2 && Math.random() < 0.18) {
          var ba =
              a + (Math.random() < 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.5),
            bx = cx,
            by = cy,
            br = [[bx, by]];
          for (var m = 0; m < 4; m++) {
            ba += (Math.random() - 0.5) * 0.4;
            bx += ((Math.cos(ba) * L) / st) * 0.8;
            by += ((Math.sin(ba) * L) / st) * 0.8;
            br.push([bx, by]);
          }
          GLS.cr.push({ p: br, t: now, w: 0.9 });
        }
      }
      GLS.cr.push({ p: seg, t: now, w: 1.3 });
    }
    pts.push(pts[0]);
    GLS.cr.push({ p: pts, t: now, w: 1, ring: 1 });
    GLS.cr.push({ chip: [X, Y], t: now });
    var a2 = A();
    if (a2 && SND && !OV && VOL > 0) {
      try {
        var t = a2.currentTime,
          s = a2.createBufferSource(),
          hp = a2.createBiquadFilter(),
          g = a2.createGain();
        s.buffer = noiseBuf(a2);
        hp.type = "highpass";
        hp.frequency.value = 2500;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(
          Math.min(0.9, 0.35 + GLS.n * 0.05) * VOL * sk(),
          t + 0.003,
        );
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09 + GLS.n * 0.01);
        s.connect(hp);
        hp.connect(g);
        g.connect(a2.destination);
        s.start(t, Math.random() * 0.8);
        s.stop(t + 0.2);
      } catch (e) {}
    }
    tone(3200 + Math.random() * 1200, 0.08, 0.06, "sine");
    buzz(1);
    if (GLS.n >= 10) shatter(X, Y);
  }
  function shatter(X, Y) {
    var sh = [],
      SA = 14,
      RB = [0, 110, 260, 440, 720];
    for (var i = 0; i < SA; i++)
      for (var j = 0; j < 4; j++) {
        var a0 = (i / SA) * TAU + (Math.random() - 0.5) * 0.1,
          a1 = ((i + 1) / SA) * TAU,
          r0 = RB[j],
          r1 = RB[j + 1],
          P = [
            [Math.cos(a0) * r0, Math.sin(a0) * r0],
            [Math.cos(a0) * r1, Math.sin(a0) * r1],
            [Math.cos(a1) * r1, Math.sin(a1) * r1],
            [Math.cos(a1) * r0, Math.sin(a1) * r0],
          ];
        var cxp = (P[0][0] + P[2][0]) / 2,
          cyp = (P[0][1] + P[2][1]) / 2,
          dx = C + cxp - X,
          dy = H / 2 + cyp - Y,
          dl = Math.hypot(dx, dy) || 1;
        sh.push({
          P: P.map(function (q) {
            return [q[0] - cxp, q[1] - cyp];
          }),
          x: C + cxp,
          y: H / 2 + cyp,
          vx: (dx / dl) * (120 + Math.random() * 220) * (MOT ? 1 : 0.3),
          vy: (dy / dl) * (120 + Math.random() * 220) * (MOT ? 1 : 0.3) - 80,
          r: 0,
          w: (Math.random() - 0.5) * 6 * (MOT ? 1 : 0.3),
        });
      }
    GLS.sh = sh;
    GLS.shT = now;
    GLS.cr = [];
    win();
    var a = A();
    if (a && SND && !OV && VOL > 0) {
      try {
        var t = a.currentTime,
          s = a.createBufferSource(),
          hp = a.createBiquadFilter(),
          g = a.createGain();
        s.buffer = noiseBuf(a);
        s.loop = true;
        hp.type = "highpass";
        hp.frequency.value = 1800;
        g.gain.setValueAtTime(0.9 * VOL * sk(), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        s.connect(hp);
        hp.connect(g);
        g.connect(a.destination);
        s.start(t);
        s.stop(t + 1);
      } catch (e) {}
      for (var k = 0; k < 14; k++)
        (function (k) {
          setTimeout(
            function () {
              tone(
                2600 + Math.random() * 3400,
                0.15 + Math.random() * 0.2,
                0.05 + Math.random() * 0.06,
                "sine",
              );
            },
            60 + k * 45 + Math.random() * 60,
          );
        })(k);
    }
    buzz(2);
  }
  function drawGlass(dt) {
    var intact = !GLS.sh;
    if (intact) {
      var fa = cl((now - GLS.reT) / 0.8, 0, 1);
      x.globalAlpha = fa;
      x.fillStyle = "rgba(255,255,255,.035)";
      rr(36, 150, 528, H - 300, 40);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.35)";
      x.lineWidth = 2;
      rr(36, 150, 528, H - 300, 40);
      x.stroke();
      x.save();
      rr(36, 150, 528, H - 300, 40);
      x.clip();
      x.strokeStyle = "rgba(255,255,255,.04)";
      x.lineWidth = 18;
      for (var i = 0; i < 2; i++) {
        x.beginPath();
        x.moveTo(140 + i * 60, 90);
        x.lineTo(60 + i * 60, 300);
        x.stroke();
      }
      GLS.cr.forEach(function (c) {
        if (c.chip) {
          x.fillStyle = "rgba(255,255,255,.9)";
          circ(c.chip[0], c.chip[1], 3);
          x.fill();
          x.strokeStyle = "rgba(255,255,255,.5)";
          x.lineWidth = 1;
          circ(c.chip[0], c.chip[1], 7);
          x.stroke();
          return;
        }
        var g = cl((now - c.t) / 0.12, 0, 1),
          n = Math.max(2, Math.ceil(c.p.length * g));
        x.strokeStyle = "#fff";
        x.globalAlpha = fa * (c.ring ? 0.55 : 0.85);
        x.lineWidth = c.w;
        x.beginPath();
        for (var k = 0; k < n; k++) {
          k ? x.lineTo(c.p[k][0], c.p[k][1]) : x.moveTo(c.p[k][0], c.p[k][1]);
        }
        x.stroke();
        x.globalAlpha = fa * 0.15;
        x.lineWidth = c.w + 3;
        x.stroke();
      });
      x.restore();
      x.globalAlpha = 1;
      T(
        GLS.n
          ? [
              "",
              "HAIRLINE",
              "CHIPPED",
              "CRACKED",
              "CRACKED",
              "SPIDERWEB",
              "SPIDERWEB",
              "BREAKING",
              "BREAKING",
              "ALMOST...",
              "ALMOST...",
            ][Math.min(10, GLS.n)]
          : "GLASS",
        C,
        90,
        30,
      );
      T(
        GLS.n ? 10 - GLS.n + " MORE TAPS" : "TAP TO CRACK IT",
        C,
        120,
        14,
        "rgba(255,255,255,.45)",
      );
    } else {
      var k = now - GLS.shT;
      GLS.sh.forEach(function (s) {
        s.vy += 900 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += s.w * dt;
        x.save();
        x.translate(s.x, s.y);
        x.rotate(s.r);
        x.beginPath();
        s.P.forEach(function (q, i) {
          i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
        });
        x.closePath();
        x.fillStyle = "rgba(255,255,255,.06)";
        x.fill();
        x.strokeStyle = "rgba(255,255,255,.8)";
        x.lineWidth = 1.3;
        x.stroke();
        x.restore();
      });
      x.globalAlpha = cl((k - 0.8) / 0.5, 0, 1);
      T("SHATTERED!", C, H / 2, 52, ACC);
      x.globalAlpha = 1;
      if (k > 2.2) glassReset();
    }
  }
  var PNO = { oct: 1, lit: {}, last: null, x0: 104, w: 28 },
    PWS = [0, 2, 4, 5, 7, 9, 11],
    PBL = [
      [0, 1],
      [1, 3],
      [3, 6],
      [4, 8],
      [5, 10],
    ];
  function pkMidi(k) {
    return 48 + PNO.oct * 12 + k;
  }
  function pkKeys() {
    var ks = [],
      i,
      o;
    for (i = 0; i < 14; i++)
      ks.push({
        id: "w" + i,
        semi: Math.floor(i / 7) * 12 + PWS[i % 7],
        x: PNO.x0 + i * PNO.w,
        w: PNO.w,
        blk: 0,
      });
    for (o = 0; o < 2; o++)
      PBL.forEach(function (b) {
        var wi = o * 7 + b[0];
        ks.push({
          id: "b" + o + "_" + b[1],
          semi: o * 12 + b[1],
          x: PNO.x0 + (wi + 1) * PNO.w - PNO.w * 0.31,
          w: PNO.w * 0.62,
          blk: 1,
        });
      });
    return ks;
  }
  var PNK = pkKeys();
  function pkHit(p) {
    if (p[1] < PKY || p[1] > PKY + PKH) return null;
    var i;
    if (p[1] < PKY + PKBH)
      for (i = 14; i < PNK.length; i++) {
        var k = PNK[i];
        if (p[0] >= k.x && p[0] <= k.x + k.w) return k;
      }
    var wi = Math.floor((p[0] - PNO.x0) / PNO.w);
    return wi >= 0 && wi < 14 ? PNK[wi] : null;
  }
  function pianoNote(m, v) {
    if (!SND || OV) return;
    var a = A();
    if (!a || VOL <= 0) return;
    try {
      var f = 440 * Math.pow(2, (m - 69) / 12),
        t = a.currentTime,
        lp = a.createBiquadFilter(),
        out = a.createGain(),
        dec = cl(3.2 - (m - 48) * 0.045, 0.9, 3.2);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1200 + v * 5200 + f * 2, t);
      lp.frequency.exponentialRampToValueAtTime(500 + f * 1.2, t + dec * 0.6);
      out.gain.value = (0.16 + 0.34 * v) * VOL * sk();
      lp.connect(out);
      out.connect(a.destination);
      for (var n = 1; n <= 7; n++) {
        var fn = f * n * Math.sqrt(1 + 0.0004 * n * n);
        if (fn > 9000) break;
        [0, 1].forEach(function (d) {
          var o = a.createOscillator(),
            g = a.createGain(),
            amp = Math.pow(n, -1.25) * (d ? 0.45 : 0.55);
          o.type = "sine";
          o.frequency.value = fn * (d ? 1.0012 : 1);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.004);
          g.gain.exponentialRampToValueAtTime(amp * 0.35, t + 0.08 + 0.02 * n);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dec / Math.sqrt(n));
          o.connect(g);
          g.connect(lp);
          o.start(t);
          o.stop(t + dec + 0.05);
        });
      }
      var s2 = a.createBufferSource(),
        bp = a.createBiquadFilter(),
        hg = a.createGain();
      s2.buffer = noiseBuf(a);
      bp.type = "bandpass";
      bp.frequency.value = Math.min(6000, f * 4);
      bp.Q.value = 0.8;
      hg.gain.setValueAtTime(0.12 * v, t);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      s2.connect(bp);
      bp.connect(hg);
      hg.connect(out);
      s2.start(t, Math.random() * 0.5);
      s2.stop(t + 0.05);
    } catch (e) {}
  }
  function pkPress(k, v) {
    pipNote();
    PNO.lit[k.id] = now;
    haptic(10);
    pianoNote(pkMidi(k.semi), cl(v, 0.1, 1));
  }
  function drawPiano() {
    T("PIANO", C, 120, 30);
    T("TAP OR SWIPE ACROSS THE KEYS", C, 150, 13, "rgba(255,255,255,.45)");
    var hold = drag && drag.kind == "keys" ? PNO.last : null;
    PNK.forEach(function (k) {
      var age = now - (PNO.lit[k.id] || -9),
        lit = cl(1 - age / 0.9, 0, 1),
        dn = (hold && hold.id == k.id) || age < 0.12,
        h = k.blk ? PKBH : PKH,
        y = PKY + (dn ? 3 : 0);
      if (!k.blk) {
        var g = x.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "#f4f4f4");
        g.addColorStop(0.85, dn ? "#cfcfcf" : "#e6e6e6");
        g.addColorStop(1, dn ? "#9a9a9a" : "#bdbdbd");
        x.fillStyle = g;
        rr(k.x + 1, y, k.w - 2, h - (dn ? 3 : 0), 5);
        x.fill();
        if (lit > 0) {
          x.globalAlpha = lit * 0.55;
          x.fillStyle = ACC;
          rr(k.x + 1, y, k.w - 2, h - (dn ? 3 : 0), 5);
          x.fill();
          x.globalAlpha = 1;
        }
      } else {
        var g2 = x.createLinearGradient(k.x, 0, k.x + k.w, 0);
        g2.addColorStop(0, "#2a2a2a");
        g2.addColorStop(0.5, dn ? "#111" : "#3a3a3a");
        g2.addColorStop(1, "#0c0c0c");
        x.fillStyle = "rgba(0,0,0,.5)";
        rr(k.x + 2, y + 4, k.w, h, 4);
        x.fill();
        x.fillStyle = g2;
        rr(k.x, y, k.w, h - (dn ? 4 : 0), 4);
        x.fill();
        x.fillStyle = "rgba(255,255,255,.18)";
        x.fillRect(k.x + 3, y + h - (dn ? 16 : 12), k.w - 6, dn ? 3 : 5);
        if (lit > 0) {
          x.globalAlpha = lit * 0.8;
          x.fillStyle = ACC;
          rr(k.x, y, k.w, h - (dn ? 4 : 0), 4);
          x.fill();
          x.globalAlpha = 1;
        }
      }
    });
    x.fillStyle = "#111";
    x.fillRect(PNO.x0 - 4, PKY - 6, 14 * PNO.w + 8, 7);
    x.strokeStyle = ACC;
    x.globalAlpha = 0.6;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(PNO.x0 - 4, PKY - 6);
    x.lineTo(PNO.x0 + 14 * PNO.w + 4, PKY - 6);
    x.stroke();
    x.globalAlpha = 1;
    ["LOW", "MIDDLE", "HIGH"].forEach(function (l, i) {
      pill(214 + i * 86, PKY + PKH + 64, 78, 30, l, PNO.oct == i);
    });
  }

  var RAWG = 0,
    RAWB = 0,
    LVL = null,
    mb,
    MR = 22,
    RING = 240,
    MN = 180,
    MH = [],
    MV = [],
    MW = [],
    MNOTE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  for (var q0 = 0; q0 < MN; q0++) {
    MH.push(0);
    MV.push(0);
  }
  function resetMarble() {
    LVL = gyro ? [RAWG, RAWB] : null;
    for (var q = 0; q < MN; q++) {
      MH[q] = 0;
      MV[q] = 0;
    }
    MW = [];
    mb = { x: C, y: H / 2, vx: 140, vy: -70, tr: [] };
  }
  resetMarble();
  function marbleHit(u, dot, hx2, hy2) {
    var idx = Math.round(u * MN),
      amp = Math.min(1, dot / 900) * (MOT ? 1 : 0.3);
    for (var j = -5; j <= 5; j++) {
      var q = (((idx + j) % MN) + MN) % MN;
      MV[q] += amp * 520 * Math.exp((-j * j) / 5);
    }
    if (MOT) MW.push({ x: hx2, y: hy2, t: now, s: amp });
    if (MW.length > 8) MW.shift();
    var ni = Math.floor(u * MNOTE.length) % MNOTE.length,
      f = MNOTE[ni],
      v = Math.min(0.28, dot / 2200);
    tone(f, 0.7, v, "sine");
    tone(f * 2, 0.25, v * 0.35, "triangle");
    if (dot > 500) tone(f / 2, 0.35, v * 0.5, "sine");
  }
  function marbleWaves(dt) {
    var ss = 4,
      h = dt / ss;
    for (var s2 = 0; s2 < ss; s2++) {
      for (var q = 0; q < MN; q++) {
        var L = MH[(q + MN - 1) % MN],
          Rr = MH[(q + 1) % MN],
          acc = (2600 * (L + Rr - 2 * MH[q])) / 1 - 90 * MH[q];
        MV[q] += acc * h;
        MV[q] *= Math.pow(0.18, h);
      }
      for (q = 0; q < MN; q++) MH[q] = cl(MH[q] + MV[q] * h, -26, 26);
    }
  }
  function mRingPath(r0, k) {
    var a = ARN(),
      ins = RING - r0;
    a = {
      x0: a.x0 + ins,
      y0: a.y0 + ins,
      x1: a.x1 - ins,
      y1: a.y1 - ins,
      r: Math.max(6, a.r - ins),
    };
    x.beginPath();
    for (var q = 0; q <= MN; q++) {
      var u = q / MN,
        P = rPt(a, u),
        P1 = rPt(a, u + 0.002),
        P0 = rPt(a, u - 0.002),
        tx = P1[0] - P0[0],
        ty = P1[1] - P0[1],
        tl = Math.hypot(tx, ty) || 1,
        m = MH[q % MN] * k;
      var X = P[0] + (ty / tl) * m,
        Y = P[1] - (tx / tl) * m;
      q ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.closePath();
  }
  function drawMarble() {
    T("MARBLE", C, 96, 40);
    var en = 0;
    for (var q = 0; q < MN; q++) en += Math.abs(MH[q]);
    en = cl(en / MN / 6, 0, 1);
    x.strokeStyle = "#fff";
    x.globalAlpha = 0.5 + 0.5 * en;
    x.lineWidth = 2 + 2 * en;
    mRingPath(RING, 1);
    x.stroke();
    x.strokeStyle = ACC;
    x.globalAlpha = 0.3 + 0.5 * en;
    x.lineWidth = 2;
    mRingPath(RING - 8, 0.6);
    x.stroke();
    x.globalAlpha = 0.15 * en;
    mRingPath(RING - 18, 0.3);
    x.stroke();
    x.globalAlpha = 1;
    x.save();
    arenaRR(ARN(), 2);
    x.clip();
    for (var w = MW.length - 1; w >= 0; w--) {
      var W2 = MW[w],
        k = (now - W2.t) / 1.1;
      if (k > 1) {
        MW.splice(w, 1);
        continue;
      }
      for (var rI = 0; rI < 3; rI++) {
        var kk = k - rI * 0.12;
        if (kk <= 0) continue;
        x.strokeStyle = rI ? "#fff" : ACC;
        x.globalAlpha = (1 - kk) * W2.s * (rI ? 0.35 : 0.8);
        x.lineWidth = 2.5 - rI * 0.6;
        circ(W2.x, W2.y, 10 + kk * 170);
        x.stroke();
      }
    }
    x.restore();
    x.globalAlpha = 1;
    mb.tr.forEach(function (t, i) {
      x.globalAlpha = (i / mb.tr.length) * 0.3;
      x.fillStyle = ACC;
      circ(t[0], t[1], (MR * i) / mb.tr.length);
      x.fill();
    });
    x.globalAlpha = 1;
    var g = x.createRadialGradient(mb.x - 7, mb.y - 8, 2, mb.x, mb.y, MR);
    g.addColorStop(0, "#fff");
    g.addColorStop(1, "#9a9a9a");
    x.fillStyle = g;
    circ(mb.x, mb.y, MR);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    x.stroke();
    x.save();
    circ(mb.x, mb.y, MR - 1);
    x.clip();
    x.translate(mb.x, mb.y);
    x.rotate(mb.dir || 0);
    var ro = (((mb.rot || 0) % TAU) / TAU) * MR * 4 - MR * 2;
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.globalAlpha = 0.8;
    [-MR * 2, 0, MR * 2].forEach(function (o) {
      var xx = ro + o;
      if (Math.abs(xx) < MR) {
        x.beginPath();
        x.ellipse(
          xx,
          0,
          Math.max(1, MR * 0.35 * Math.cos(((xx / MR) * Math.PI) / 2)),
          MR,
          0,
          0,
          TAU,
        );
        x.stroke();
      }
    });
    x.restore();
    x.globalAlpha = 1;
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.beginPath();
    x.arc(mb.x, mb.y, MR * 0.55, now * 3, now * 3 + 2.4);
    x.stroke();
    T(
      gyro ? "TILT TO ROLL · TAP TO NUDGE" : "TILT TO ROLL · TAP OR FLICK",
      C,
      124,
      15,
      "rgba(255,255,255,.6)",
    );
  }

  var zp = 0,
    zt = null,
    lastTooth = 0,
    ZT = 172,
    ZB = 452;
  function resetZip() {
    zp = 0;
    zt = null;
    lastTooth = 0;
  }
  function drawZip() {
    var py = ZT + zp * (ZB - ZT);
    T(zp < 0.04 ? "ZIPPED" : zp > 0.96 ? "UNZIPPED" : "HALFWAY", C, 92, 44);
    T("DRAG OR TAP THE PULL", C, 130, 15, "rgba(255,255,255,.55)");
    function sp(y) {
      return y < py ? Math.min(85, (py - y) * 0.38) : 0;
    }
    x.beginPath();
    x.moveTo(300, py);
    for (var y = py; y >= ZT; y -= 5) x.lineTo(300 - 10 - sp(y), y);
    for (y = ZT; y <= py; y += 5) x.lineTo(300 + 10 + sp(y), y);
    x.closePath();
    x.globalAlpha = 0.25;
    x.fillStyle = ACC;
    x.fill();
    x.globalAlpha = 1;
    x.strokeStyle = "#fff";
    x.lineWidth = 8;
    x.lineCap = "round";
    [-1, 1].forEach(function (s) {
      x.beginPath();
      for (var y = ZT; y <= ZB + 40; y += 5) {
        var X = 300 + s * (20 + sp(y));
        y == ZT ? x.moveTo(X, y) : x.lineTo(X, y);
      }
      x.stroke();
    });
    x.fillStyle = "#fff";
    for (var k = 0, y2 = ZT; y2 <= ZB; k++, y2 += 15) {
      var s2 = sp(y2);
      if (k % 2 == 0) x.fillRect(286 - s2, y2 - 4, s2 > 0 ? 14 : 22, 8);
      else x.fillRect(s2 > 0 ? 300 + s2 : 292, y2 - 4, s2 > 0 ? 14 : 22, 8);
    }
    var sw = Math.sin(now * 3) * 0.06 + tlx * 0.35;
    x.fillStyle = "#fff";
    rr(281, py - 16, 38, 28, 7);
    x.fill();
    x.save();
    x.translate(300, py + 8);
    x.rotate(sw);
    rr(-13, 0, 26, 62, 11);
    x.fill();
    x.fillStyle = "#000";
    rr(-6, 36, 12, 18, 6);
    x.fill();
    x.restore();
  }

  var BR = 14,
    TR = 206,
    PK = [],
    pkR = 27,
    balls,
    clearT = -1;
  function BTB() {
    return { x0: 52, y0: 150, x1: W - 52, y1: H - 120, r: 40 };
  }
  function billPockets() {
    var a = BTB(),
      my = (a.y0 + a.y1) / 2;
    PK = [
      [a.x0 + 16, a.y0 + 16],
      [a.x1 - 16, a.y0 + 16],
      [a.x0 + 2, my],
      [a.x1 - 2, my],
      [a.x0 + 16, a.y1 - 16],
      [a.x1 - 16, a.y1 - 16],
    ];
  }
  function cueSpot() {
    var a = BTB();
    return [C, a.y0 + (a.y1 - a.y0) * 0.74];
  }
  function rack() {
    billPockets();
    var a = BTB(),
      ry = a.y0 + (a.y1 - a.y0) * 0.27,
      cs = cueSpot();
    balls = [{ x: cs[0], y: cs[1], vx: 0, vy: 0, cue: 1, inn: 0 }];
    [
      [0, 0],
      [-14, 24],
      [14, 24],
      [-28, 48],
      [0, 48],
      [28, 48],
    ].forEach(function (q) {
      balls.push({ x: C + q[0], y: ry + q[1], vx: 0, vy: 0, cue: 0, inn: 0 });
    });
    clearT = -1;
  }
  function drawBill() {
    var a = BTB();
    x.fillStyle = "#0a1d17";
    arenaRR(a);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 3;
    arenaRR(a);
    x.stroke();
    x.strokeStyle = ACC;
    x.globalAlpha = 0.2;
    x.lineWidth = 2;
    arenaRR(a, 30);
    x.stroke();
    x.globalAlpha = 0.15;
    x.beginPath();
    x.moveTo(a.x0 + 30, cueSpot()[1]);
    x.lineTo(a.x1 - 30, cueSpot()[1]);
    x.stroke();
    x.globalAlpha = 1;
    PK.forEach(function (p) {
      x.fillStyle = "#000";
      circ(p[0], p[1], pkR);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.75)";
      x.lineWidth = 2;
      x.stroke();
    });
    var cb = cueB();
    if (drag && drag.kind == "aim" && !cb.inn) {
      var dx = cb.x - drag.x,
        dy = cb.y - drag.y,
        L = Math.hypot(dx, dy) || 1,
        len = Math.min(320, L * 1.4);
      x.setLineDash([8, 8]);
      x.strokeStyle = "#fff";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cb.x, cb.y);
      x.lineTo(cb.x + (dx / L) * len, cb.y + (dy / L) * len);
      x.stroke();
      x.setLineDash([]);
    }
    balls.forEach(function (b) {
      if (b.inn) return;
      drawBall(b);
    });
    var left = balls.filter(function (b) {
      return !b.cue && !b.inn;
    }).length;
    T(left ? "BALLS LEFT " + left : "CLEARED!", C, 96, 30);
    T(
      "DRAG FROM THE WHITE BALL",
      C,
      126,
      15,
      moving() ? "rgba(255,255,255,.2)" : "rgba(255,255,255,.6)",
    );
  }
  function updBill(dt) {
    var h = dt / 4,
      cb = cueB(),
      A0 = BTB();
    for (var s = 0; s < 4; s++) {
      balls.forEach(function (b) {
        if (b.inn) return;
        b.x += b.vx * h;
        b.y += b.vy * h;
        var f = Math.pow(0.4, h);
        b.vx *= f;
        b.vy *= f;
        for (var i = 0; i < 6; i++) {
          if (Math.hypot(b.x - PK[i][0], b.y - PK[i][1]) < pkR) {
            b.inn = 1;
            b.vx = b.vy = 0;
            b.rt = now + 0.8;
            tone(140, 0.2, 0.3, "sine", 70);
            return;
          }
        }
        var ah = arenaHit(b, BR, A0);
        if (ah && ah.dot > 0) {
          b.vx -= 1.85 * ah.dot * ah.nx;
          b.vy -= 1.85 * ah.dot * ah.ny;
          if (ah.dot > 80) tone(900, 0.03, 0.06, "triangle");
        }
      });
      for (var i = 0; i < balls.length; i++)
        for (var j = i + 1; j < balls.length; j++) {
          var a = balls[i],
            b = balls[j];
          if (a.inn || b.inn) continue;
          var dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy);
          if (d < 2 * BR && d > 0) {
            var nx = dx / d,
              ny = dy / d,
              rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (rv > 0) {
              a.vx -= rv * nx;
              a.vy -= rv * ny;
              b.vx += rv * nx;
              b.vy += rv * ny;
              if (rv > 60)
                tone(1500, 0.03, Math.min(0.25, rv / 2500), "triangle");
            }
            var o = (2 * BR - d) / 2;
            a.x -= nx * o;
            a.y -= ny * o;
            b.x += nx * o;
            b.y += ny * o;
          }
        }
    }
    if (cb.inn && now > cb.rt && !moving()) {
      var cs = cueSpot();
      cb.inn = 0;
      cb.x = cs[0];
      cb.y = cs[1];
      cb.vx = cb.vy = 0;
    }
    var left = balls.filter(function (b) {
      return !b.cue && !b.inn;
    }).length;
    if (!left && clearT < 0) {
      clearT = now;
      stats.clears++;
      win();
    }
    if (clearT > 0 && now - clearT > 2.5) rack();
  }
  function PGA() {
    return {
      x0: 52,
      x1: W - 52,
      ay: 200,
      py: H - 190,
      my: (200 + H - 190) / 2,
    };
  }
  function resetPong() {
    var a = PGA();
    pg.bx = C;
    pg.by = a.my;
    pg.vx = 0;
    pg.vy = 0;
    pg.p = C;
    pg.ai = C;
    pg.ps = 0;
    pg.as = 0;
    pg.wait = 1;
    pg.wt = 1e9;
    pg.dir = 1;
    pg.tr = [];
    pg.win = "";
  }
  function serve() {
    var a = PGA();
    if (pg.win) {
      pg.ps = 0;
      pg.as = 0;
      pg.win = "";
    }
    var an = (Math.random() - 0.5) * 0.8,
      s = 380;
    pg.bx = C;
    pg.by = a.my;
    pg.vx = Math.sin(an) * s;
    pg.vy = Math.cos(an) * s * pg.dir;
    pg.wait = 0;
  }
  function updPong(dt) {
    var a = PGA();
    pg.PY = a.py;
    pg.AY = a.ay;
    if (drag && drag.kind == "paddle")
      pg.p += (drag.x - pg.p) * Math.min(1, dt * 20);
    else pg.p += tlx * 520 * dt;
    pg.p = cl(pg.p, a.x0 + pg.PW / 2, a.x1 - pg.PW / 2);
    var tg = pg.wait ? C : pg.bx + pg.vx * 0.08,
      ms = 260;
    pg.ai += cl(tg - pg.ai, -ms * dt, ms * dt);
    pg.ai = cl(pg.ai, a.x0 + pg.PW / 2, a.x1 - pg.PW / 2);
    if (pg.wait) {
      if (now - pg.wt > 1.3) serve();
      return;
    }
    var h = dt / 3;
    for (var s = 0; s < 3; s++) {
      pg.bx += pg.vx * h;
      pg.by += pg.vy * h;
      var B = pg.BR,
        sp,
        off;
      if (
        pg.vy > 0 &&
        pg.by + B >= pg.PY - 5 &&
        pg.by - B < pg.PY + 5 &&
        Math.abs(pg.bx - pg.p) < pg.PW / 2 + B
      ) {
        pg.by = pg.PY - 5 - B;
        off = (pg.bx - pg.p) / (pg.PW / 2);
        sp = Math.min(820, Math.hypot(pg.vx, pg.vy) * 1.05);
        pg.vx = Math.sin(off) * sp;
        pg.vy = -Math.cos(off) * sp;
        tone(520, 0.05, 0.15, "square");
        rip.push({ x: pg.bx, y: pg.by, t: now });
      }
      if (
        pg.vy < 0 &&
        pg.by - B <= pg.AY + 5 &&
        pg.by + B > pg.AY - 5 &&
        Math.abs(pg.bx - pg.ai) < pg.PW / 2 + B
      ) {
        pg.by = pg.AY + 5 + B;
        off = (pg.bx - pg.ai) / (pg.PW / 2);
        sp = Math.min(820, Math.hypot(pg.vx, pg.vy) * 1.05);
        pg.vx = Math.sin(off) * sp;
        pg.vy = Math.cos(off) * sp;
        tone(420, 0.05, 0.15, "square");
      }
      if (pg.bx - B < a.x0 && pg.vx < 0) {
        pg.bx = a.x0 + B;
        pg.vx = -pg.vx;
        tone(700, 0.02, 0.06, "triangle");
      }
      if (pg.bx + B > a.x1 && pg.vx > 0) {
        pg.bx = a.x1 - B;
        pg.vx = -pg.vx;
        tone(700, 0.02, 0.06, "triangle");
      }
      if (pg.by > pg.PY + 60) {
        pg.as++;
        pg.wait = 1;
        pg.wt = now;
        pg.dir = 1;
        tone(160, 0.3, 0.3, "square", 80);
        if (pg.as >= 7) pg.win = "CPU WINS";
        break;
      }
      if (pg.by < pg.AY - 60) {
        pg.ps++;
        pg.wait = 1;
        pg.wt = now;
        pg.dir = -1;
        tone(900, 0.15, 0.2, "sine", 1400);
        if (pg.ps >= 7) {
          pg.win = "YOU WIN!";
          stats.pong++;
        }
        break;
      }
    }
    pg.tr.push([pg.bx, pg.by]);
    if (pg.tr.length > 10) pg.tr.shift();
  }
  function drawPong() {
    var a = PGA();
    x.strokeStyle = "rgba(255,255,255,.18)";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(a.x0, a.ay - 70);
    x.lineTo(a.x0, a.py + 70);
    x.moveTo(a.x1, a.ay - 70);
    x.lineTo(a.x1, a.py + 70);
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.35)";
    x.setLineDash([10, 10]);
    x.beginPath();
    x.moveTo(a.x0, a.my);
    x.lineTo(a.x1, a.my);
    x.stroke();
    x.setLineDash([]);
    T(String(pg.as), C, a.my - 70, 90, "rgba(255,255,255,.3)");
    T(String(pg.ps), C, a.my + 70, 90, "rgba(255,255,255,.3)");
    T("CPU", C, 104, 22, "rgba(255,255,255,.55)");
    [
      [pg.ai, a.ay, "#fff"],
      [pg.p, a.py, ACC],
    ].forEach(function (q) {
      x.fillStyle = q[2];
      rr(q[0] - pg.PW / 2, q[1] - 5, pg.PW, 10, 5);
      x.fill();
    });
    if (!pg.wait) {
      pg.tr.forEach(function (t, i) {
        x.globalAlpha = (i / pg.tr.length) * 0.35;
        x.fillStyle = ACC;
        circ(t[0], t[1], (pg.BR * i) / pg.tr.length);
        x.fill();
      });
      x.globalAlpha = 1;
      x.fillStyle = "#fff";
      circ(pg.bx, pg.by, pg.BR);
      x.fill();
    }
    if (pg.win) T(pg.win, C, a.my, 48);
    else if (pg.wait)
      T(
        pg.wt > 1e8 ? "TAP TO SERVE" : "GET READY",
        C,
        a.my,
        30,
        "rgba(255,255,255,.8)",
      );
    T("DRAG OR TILT TO MOVE", C, H - 118, 17, "rgba(255,255,255,.55)");
  }

  for (var i = 0; i < 6; i++) {
    var a0 = (i * Math.PI) / 3;
    PK.push([C + Math.cos(a0) * (TR - 6), C + Math.sin(a0) * (TR - 6)]);
  }
  function moving() {
    return balls.some(function (b) {
      return !b.inn && Math.hypot(b.vx, b.vy) > 4;
    });
  }
  function cueB() {
    return balls[0];
  }
  function shade(X, Y, r, c0, c1, c2) {
    var g = x.createRadialGradient(
      X - r * 0.35,
      Y - r * 0.45,
      r * 0.08,
      X,
      Y,
      r * 1.15,
    );
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, c2);
    return g;
  }
  function capsule(x1, y1, x2, y2, w, col) {
    x.strokeStyle = col;
    x.lineWidth = w;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(x1, y1);
    x.lineTo(x2, y2);
    x.stroke();
  }
  var dn = {
      y: H / 2,
      vy: 0,
      st: "ready",
      obs: [],
      sp: 170,
      sc: 0,
      spawn: 0,
      best: 0,
      t0: 0,
      ot: 0,
      tr: [],
      fl: -9,
      bx: 0,
    },
    HX = 210,
    HR = 16,
    gx = 0;
  function resetDino() {
    dn.y = H / 2;
    dn.vy = 0;
    dn.st = "ready";
    dn.obs = [];
    dn.sp = 170;
    dn.sc = 0;
    dn.spawn = 0;
    dn.tr = [];
    dn.bx = 0;
    dn.lvT = -9;
  }
  function jump() {
    if (dn.st == "over") {
      if (now - dn.ot > 0.6) resetDino();
      return;
    }
    if (dn.st == "ready") {
      dn.st = "run";
      dn.spawn = 0.9;
    }
    haptic(15);
    dn.vy = -470;
    dn.fl = now;
    tone(520, 0.09, 0.09, "sine", 820);
  }
  function hopCrash() {
    dn.st = "over";
    dn.ot = now;
    if (dn.sc > dn.best) pipQueue("best");
    dn.best = Math.max(dn.best, dn.sc);
    tone(160, 0.25, 0.25, "sine", 60);
    buzz(1);
  }
  function updDino(dt) {
    gx = (gx + (dn.st == "run" ? dn.sp : 40) * dt) % 600;
    if (dn.st == "ready") {
      dn.y = H / 2 + Math.sin(now * 3) * 10;
      return;
    }
    if (dn.st == "over") {
      if (dn.y < H + 40) {
        dn.vy += 1500 * dt;
        dn.y += dn.vy * dt;
      }
      return;
    }
    dn.vy = Math.min(dn.vy + 1500 * dt, 700);
    dn.y += dn.vy * dt;
    dn.sp += (hopTarget() - dn.sp) * Math.min(1, dt * 1.2);
    dn.tr.push([HX, dn.y]);
    if (dn.tr.length > 10) dn.tr.shift();
    dn.spawn -= dt;
    if (dn.spawn <= 0) {
      var gap = Math.max(116, 166 - (hopLv() - 1) * 7),
        gy = H * 0.28 + Math.random() * H * 0.44;
      dn.obs.push({ x: 640, w: 54, gy: gy, gap: gap, ok: 0 });
      dn.spawn = Math.max(0.7, 290 / dn.sp);
    }
    for (var i = dn.obs.length - 1; i >= 0; i--) {
      var o = dn.obs[i];
      o.x -= dn.sp * dt;
      if (o.x < -80) {
        dn.obs.splice(i, 1);
        continue;
      }
      if (!o.ok && o.x + o.w < HX - HR) {
        o.ok = 1;
        dn.sc++;
        if (dn.sc % 10 == 0) hopLevelUp();
        tone(880, 0.07, 0.1);
        setTimeout(function () {
          tone(1320, 0.1, 0.08);
        }, 70);
      }
      var top = o.gy - o.gap / 2,
        bot = o.gy + o.gap / 2,
        nx = cl(HX, o.x, o.x + o.w);
      if (
        Math.abs(HX - nx) < HR * 0.9 &&
        (dn.y - HR * 0.85 < top || dn.y + HR * 0.85 > bot)
      )
        hopCrash();
    }
    if (dn.y < 24 || dn.y > H - 24) hopCrash();
  }
  function pipe(X, y0, y1, w, cap) {
    var g = x.createLinearGradient(X, 0, X + w, 0);
    g.addColorStop(0, "rgba(0,0,0,.55)");
    g.addColorStop(0.3, "rgba(255,255,255,.28)");
    g.addColorStop(0.55, "rgba(255,255,255,.05)");
    g.addColorStop(1, "rgba(0,0,0,.6)");
    x.fillStyle = ACC;
    rr(X, y0, w, y1 - y0, w / 2.4);
    x.fill();
    x.fillStyle = g;
    rr(X, y0, w, y1 - y0, w / 2.4);
    x.fill();
    var cy = cap < 0 ? y1 - 16 : y0;
    x.fillStyle = ACC;
    rr(X - 6, cy, w + 12, 16, 8);
    x.fill();
    var g2 = x.createLinearGradient(X - 6, 0, X + w + 6, 0);
    g2.addColorStop(0, "rgba(0,0,0,.5)");
    g2.addColorStop(0.3, "rgba(255,255,255,.35)");
    g2.addColorStop(1, "rgba(0,0,0,.55)");
    x.fillStyle = g2;
    rr(X - 6, cy, w + 12, 16, 8);
    x.fill();
  }
  function drawDino() {
    x.save();
    for (var k = 0; k < 40; k++) {
      var sx =
          ((((k * 97 - gx * (0.15 + (k % 3) * 0.1)) % 640) + 640) % 640) - 20,
        sy = 70 + ((k * 53) % (H - 140));
      x.globalAlpha = 0.12 + (k % 3) * 0.08;
      x.fillStyle = "#fff";
      circ(sx, sy, 1 + (k % 3) * 0.6);
      x.fill();
    }
    x.globalAlpha = 1;
    dn.obs.forEach(function (o) {
      var top = o.gy - o.gap / 2,
        bot = o.gy + o.gap / 2;
      pipe(o.x, -20, top, o.w, -1);
      pipe(o.x, bot, H + 20, o.w, 1);
    });
    dn.tr.forEach(function (t, i) {
      x.globalAlpha = (i / dn.tr.length) * 0.25;
      x.fillStyle = ACC;
      circ(t[0] - (dn.tr.length - i) * 6, t[1], (HR * i) / dn.tr.length);
      x.fill();
    });
    x.globalAlpha = 1;
    var fk = cl(1 - (now - dn.fl) / 0.18, 0, 1),
      st = 1 + cl(dn.vy / 1400, -0.12, 0.12),
      sq = fk * 0.18,
      y = dn.y,
      rot = cl(dn.vy / 900, -0.5, 0.9);
    x.save();
    x.translate(HX, y);
    x.rotate(rot);
    x.scale((1 + sq) / st, (1 - sq) * st);
    var g = x.createRadialGradient(
      -HR * 0.4,
      -HR * 0.45,
      HR * 0.1,
      0,
      0,
      HR * 1.1,
    );
    g.addColorStop(0, "#fff");
    g.addColorStop(0.55, "#c9c9c9");
    g.addColorStop(1, "#444");
    x.fillStyle = g;
    circ(0, 0, HR);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.beginPath();
    x.arc(0, 0, HR * 0.62, -0.9, 0.9);
    x.stroke();
    if (dn.st == "over") {
      x.strokeStyle = "#000";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(2, -7);
      x.lineTo(8, -1);
      x.moveTo(8, -7);
      x.lineTo(2, -1);
      x.stroke();
    }
    x.restore();
    x.restore();
    x.shadowColor = "rgba(0,0,0,.95)";
    x.shadowBlur = 10;
    T(String(dn.sc), C, 108, 52);
    if (dn.best) T("BEST " + dn.best, C, 146, 18, "rgba(255,255,255,.6)");
    if (dn.st != "ready")
      T("LEVEL " + hopLv(), C, dn.best ? 174 : 146, 17, ACC);
    var lk = now - (dn.lvT || -9);
    if (lk < 1.8) {
      x.globalAlpha = cl(Math.min(lk * 6, (1.8 - lk) * 2), 0, 1);
      var sc2 = 1 + 0.25 * Math.exp(-lk * 6);
      x.save();
      x.translate(C, H * 0.38);
      x.scale(sc2, sc2);
      T("LEVEL " + hopLv(), 0, 0, 64, "#fff");
      T("FASTER", 0, 46, 22, ACC);
      x.restore();
      x.globalAlpha = 1;
    }
    if (dn.st == "ready") T("TAP TO HOP", C, H * 0.72, 28);
    if (dn.st == "over" && now - dn.ot > 0.6)
      T("NICE RUN · TAP TO GO AGAIN", C, H * 0.72, 26);
    x.shadowBlur = 0;
    x.shadowColor = "transparent";
  }

  var pg = { PY: 470, AY: 130, PW: 90, BR: 9 };
  var sv = {
    sx: 300,
    lives: 3,
    score: 0,
    wave: 1,
    al: [],
    dir: 1,
    bul: [],
    bombs: [],
    fireT: 0,
    st: "ready",
    boom: [],
    hitT: -9,
  };
  function SVY() {
    return H - 200;
  }
  function newWave() {
    sv.al = [];
    for (var r = 0; r < 5; r++)
      for (var c = 0; c < 8; c++)
        sv.al.push({
          x: 153 + c * 42,
          y: 190 + r * 38,
          r: Math.min(3, r),
          alive: 1,
        });
    sv.dir = 1;
    sv.bombs = [];
    sv.bul = [];
  }
  function resetSV() {
    stats.raid = Math.max(stats.raid, sv.score);
    sv.sx = 300;
    sv.lives = 3;
    sv.score = 0;
    sv.wave = 1;
    sv.st = "ready";
    sv.boom = [];
    sv.hitT = -9;
    sv.fireT = 0;
    newWave();
  }
  resetSV();
  function boomAt(X, Y, col) {
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * TAU;
      sv.boom.push({
        x: X,
        y: Y,
        vx: Math.cos(a) * 2.4,
        vy: Math.sin(a) * 2.4,
        l: 1,
        c: col,
      });
    }
  }
  function svTap() {
    if (sv.st == "ready") {
      sv.st = "run";
      return;
    }
    if (sv.st == "over") {
      resetSV();
      sv.st = "run";
      return;
    }
    if (sv.bul.length < 4) {
      sv.bul.push({ x: sv.sx, y: SVY() - 12 });
      tone(1400, 0.05, 0.06, "square", 700);
    }
  }
  function updSV(dt) {
    for (var i = sv.boom.length - 1; i >= 0; i--) {
      var b = sv.boom[i];
      b.x += b.vx;
      b.y += b.vy;
      b.l -= 0.035;
      if (b.l <= 0) sv.boom.splice(i, 1);
    }
    if (sv.st != "run") return;
    if (drag && drag.kind == "ship")
      sv.sx += (drag.x - sv.sx) * Math.min(1, dt * 18);
    else sv.sx += tlx * 460 * dt;
    sv.sx = cl(sv.sx, 60, 540);
    sv.fireT -= dt;
    if (sv.fireT < 0 && sv.bul.length < 3) {
      sv.bul.push({ x: sv.sx, y: SVY() - 12 });
      sv.fireT = 0.45;
      tone(1400, 0.04, 0.04, "square", 700);
    }
    for (i = sv.bul.length - 1; i >= 0; i--) {
      var u = sv.bul[i];
      u.y -= 540 * dt;
      if (u.y < 150) {
        sv.bul.splice(i, 1);
        continue;
      }
      for (var j = 0; j < sv.al.length; j++) {
        var a = sv.al[j];
        if (a.alive && Math.abs(u.x - a.x) < 17 && Math.abs(u.y - a.y) < 13) {
          a.alive = 0;
          sv.score += 10 * (4 - a.r);
          boomAt(a.x, a.y, ACC);
          sv.bul.splice(i, 1);
          tone(300 + a.r * 90, 0.09, 0.15, "triangle", 120);
          break;
        }
      }
    }
    var alive = sv.al.filter(function (a) {
      return a.alive;
    });
    if (!alive.length) {
      sv.wave++;
      newWave();
      return;
    }
    var spd = 26 + (40 - alive.length) * 3 + sv.wave * 6,
      flip = false;
    alive.forEach(function (a) {
      a.x += sv.dir * spd * dt;
      if ((sv.dir > 0 && a.x > 540) || (sv.dir < 0 && a.x < 60)) flip = true;
    });
    if (flip) {
      sv.dir *= -1;
      sv.al.forEach(function (a) {
        a.y += 14;
      });
    }
    if (Math.random() < (0.7 + sv.wave * 0.2) * dt) {
      var sh = alive[Math.floor(Math.random() * alive.length)];
      sv.bombs.push({ x: sh.x, y: sh.y + 12 });
    }
    for (i = sv.bombs.length - 1; i >= 0; i--) {
      var bm = sv.bombs[i];
      bm.y += 240 * dt;
      if (bm.y > SVY() + 40) {
        sv.bombs.splice(i, 1);
        continue;
      }
      if (
        Math.abs(bm.x - sv.sx) < 20 &&
        bm.y > SVY() - 20 &&
        bm.y < SVY() + 15
      ) {
        sv.bombs.splice(i, 1);
        sv.lives--;
        sv.hitT = now;
        boomAt(sv.sx, SVY(), "#fff");
        tone(110, 0.35, 0.35, "sawtooth", 50);
        if (sv.lives <= 0) sv.st = "over";
      }
    }
    if (
      alive.some(function (a) {
        return a.y > SVY() - 45;
      })
    )
      sv.st = "over";
  }
  function alien(a) {
    var fr = Math.floor(now * 2.5) % 2;
    x.save();
    x.translate(a.x, a.y);
    x.strokeStyle = a.r == 0 ? ACC : "#fff";
    x.lineWidth = 2.5;
    x.lineCap = "round";
    rr(-13, -9, 26, 16, 7);
    x.stroke();
    x.fillStyle = x.strokeStyle;
    circ(-5, -2, 2.2);
    x.fill();
    circ(5, -2, 2.2);
    x.fill();
    x.beginPath();
    x.moveTo(-6, -9);
    x.lineTo(-9, -15);
    x.moveTo(6, -9);
    x.lineTo(9, -15);
    x.stroke();
    x.beginPath();
    var lg = fr ? 3 : -3;
    x.moveTo(-9, 7);
    x.lineTo(-11 - lg, 13);
    x.moveTo(0, 7);
    x.lineTo(0, 13);
    x.moveTo(9, 7);
    x.lineTo(11 + lg, 13);
    x.stroke();
    x.restore();
  }
  function drawSV() {
    T("SCORE " + sv.score, C, 92, 32);
    for (var i = 0; i < sv.lives; i++) {
      x.save();
      x.translate(C - 24 + i * 24, 124);
      x.scale(0.5, 0.5);
      x.strokeStyle = "#fff";
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(0, -16);
      x.lineTo(14, 10);
      x.lineTo(0, 4);
      x.lineTo(-14, 10);
      x.closePath();
      x.stroke();
      x.restore();
    }
    sv.al.forEach(function (a) {
      if (a.alive) alien(a);
    });
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    sv.bul.forEach(function (u) {
      x.beginPath();
      x.moveTo(u.x, u.y);
      x.lineTo(u.x, u.y - 12);
      x.stroke();
    });
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    sv.bombs.forEach(function (b) {
      x.beginPath();
      x.moveTo(b.x, b.y - 8);
      x.lineTo(b.x + 3, b.y - 4);
      x.lineTo(b.x - 3, b.y);
      x.lineTo(b.x, b.y + 4);
      x.stroke();
    });
    sv.boom.forEach(function (b) {
      x.globalAlpha = b.l;
      x.strokeStyle = b.c;
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(b.x, b.y);
      x.lineTo(b.x - b.vx * 3, b.y - b.vy * 3);
      x.stroke();
    });
    x.globalAlpha = 1;
    var blink = now - sv.hitT < 1.2 && Math.floor(now * 10) % 2;
    if (!blink && sv.st != "over") {
      x.save();
      x.translate(sv.sx, SVY());
      x.strokeStyle = "#fff";
      x.lineWidth = 2.5;
      x.lineJoin = "round";
      x.beginPath();
      x.moveTo(0, -16);
      x.lineTo(14, 10);
      x.lineTo(0, 4);
      x.lineTo(-14, 10);
      x.closePath();
      x.globalAlpha = 0.3;
      x.fillStyle = ACC;
      x.fill();
      x.globalAlpha = 1;
      x.stroke();
      x.restore();
    }
    x.strokeStyle = "rgba(255,255,255,.3)";
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(52, SVY() + 22);
    x.lineTo(W - 52, SVY() + 22);
    x.stroke();
    if (sv.st == "ready") T("TAP TO START", C, H * 0.6, 32);
    if (sv.st == "over") T("NICE RUN · TAP TO PLAY AGAIN", C, H * 0.6, 28);
    if (sv.st == "run" && now - sv.hitT > 1.2 && sv.score == 0)
      T("DRAG OR TILT · TAP TO FIRE", C, H - 118, 17, "rgba(255,255,255,.6)");
  }

  function resetGame(i) {
    if (i == "bub") resetBub();
    else if (i == "mar") resetMarble();
    else if (i == "zip") resetZip();
    else if (i == "dial") {
      DL.w = 0;
      DL.v[3] = 0;
    } else if (i == "sw") sbReset();
    else if (i == "wrap") {
      stats.wrap = Math.max(stats.wrap, BW.cnt);
      BW.cnt = 0;
      bwInit();
    } else if (i == "spin") {
      stats.spin = Math.max(stats.spin, SP.best);
      SP.w = 0;
      SP.spins = 0;
    } else if (i == "bill") rack();
    else if (i == "glass") glassReset();
    else if (i == "str")
      ST2.forEach(function (S) {
        S.a = 0;
      });
    else if (i == "dino") resetDino();
    else if (i == "pong") resetPong();
    else if (i == "raid") resetSV();
  }
  bwInit();
  function setPos(k) {
    var V = VIS();
    k = cl(k, 0, V.length - 1);
    var n = V[k];
    if (n == page) return;
    resetGame(PG);
    page = n;
    PG = PAGES[n];
  }
  function goPage(id) {
    var n = PAGES.indexOf(id);
    if (n < 0 || !activityAllowed(id)) return;
    EN[id] = true;
    if (n != page) {
      resetGame(PG);
      page = n;
      PG = id;
    }
    px = posOf();
  }

  function sleeping() {
    return (
      mode == "home" &&
      !openA &&
      sleepIdx < 3 &&
      !AL.ring &&
      !PR &&
      !OV &&
      TM.st != "done" &&
      !drag &&
      now - lastIn > [10, 30, 60][sleepIdx]
    );
  }
  function update(dt) {
    wifi = navigator.onLine !== false;
    if (wifi && document.visibilityState == "visible") {
      if (
        SPF.tok &&
        Date.now() - SPF.t > (openA && openA.n == "Music" ? 3000 : 6000)
      )
        spPoll();
      if (
        WX.lat != null &&
        WX.st != "denied" &&
        WX.st != "locating" &&
        WX.st != "loading" &&
        Date.now() - WX.t > 900000 &&
        Date.now() - (WX.tt || 0) > 120000
      ) {
        WX.tt = Date.now();
        wxGet();
      }
    }
    var gx2 = tiltOn ? ttx : 0,
      gy2 = tiltOn ? tty : 0;
    tlx += (gx2 - tlx) * Math.min(1, dt * 6);
    tly += (gy2 - tly) * Math.min(1, dt * 6);
    if (drag && page <= 1 && !openA) {
      tE = Math.min(1, tE + dt * 6);
      tA = Math.atan2(drag.y - C, drag.x - C);
    } else tE *= Math.pow(0.15, dt);
    if (drag) {
      trail.push([drag.x, drag.y]);
      if (trail.length > 12) trail.shift();
    } else if (trail.length) trail.shift();
    var slow = sleeping() ? 0.4 : 1,
      base = 0.38 * slow * (od.w < 0 ? -1 : 1);
    od.w += (base - od.w) * Math.min(1, dt * 0.8);
    od.a += od.w * dt;
    od.dash *= Math.pow(0.1, dt);
    for (var q = rwv.length - 1; q >= 0; q--)
      if (now - rwv[q].t > 2.6) rwv.splice(q, 1);
    var tgt =
      GPS.t > 0 && now - GPS.t < 6
        ? GPS.h
        : hasCompass
          ? MAGH
          : 18 * Math.sin(now * 0.07) + 8 * Math.sin(now * 0.23);
    HD =
      (HD +
        ((nrm(((tgt - HD) * Math.PI) / 180) * 180) / Math.PI) *
          Math.min(1, dt * 6) +
        360) %
      360;
    foTick(dt);
    lvTick(dt);
    bdSync(dt);
    if (OVH && !OV && now - OVH.t > 1) {
      OV = { t: now };
      OVH = null;
      drag = null;
    }
    if (ZE && (openA || mode != "home")) zipEngine(0);
    muTick(dt);
    tmTick(dt);
    gaTick(dt);
    alCheck();
    if (!openA) {
      if (PG == "bub" && !bubHold())
        bub.forEach(function (b, i) {
          b.y -= b.v * dt;
          b.x += Math.sin(now * 1.3 + b.ph) * 12 * dt + tlx * 40 * dt;
          if (b.y < 60) bub[i] = newBub(H + b.r);
        });
      if (PG == "mar") {
        if (!(drag && drag.kind == "flick")) {
          var gx, gy;
          if (gyro && LVL) {
            gx = Math.sin((cl(RAWG - LVL[0], -60, 60) * Math.PI) / 180);
            gy = Math.sin((cl(RAWB - LVL[1], -60, 60) * Math.PI) / 180);
          } else {
            gx = ttx * 0.5;
            gy = tty * 0.5;
          }
          var f = Math.pow(0.8, dt);
          mb.vx = mb.vx * f + gx * 1500 * dt;
          mb.vy = mb.vy * f + gy * 1500 * dt;
          mb.x += mb.vx * dt;
          mb.y += mb.vy * dt;
        }
        mb.rot = (mb.rot || 0) + (Math.hypot(mb.vx, mb.vy) * dt) / MR;
        mb.dir = Math.atan2(mb.vy, mb.vx);
        var ah = arenaHit(mb, MR, ARN());
        if (ah && ah.dot > 0) {
          mb.vx -= 1.8 * ah.dot * ah.nx;
          mb.vy -= 1.8 * ah.dot * ah.ny;
          if (ah.dot > 40)
            marbleHit(
              nearU(ARN(), mb.x + ah.nx * MR, mb.y + ah.ny * MR),
              ah.dot,
              mb.x,
              mb.y,
            );
        }
        mb.tr.push([mb.x, mb.y]);
        if (mb.tr.length > 14) mb.tr.shift();
      }
      if (PG == "zip") {
        if (zt !== null) {
          zp += (zt - zp) * Math.min(1, dt * 4);
          if (Math.abs(zt - zp) < 0.003) {
            zp = zt;
            zt = null;
          }
        }
        var ti = Math.floor(zp * 64),
          rate = Math.abs(ti - lastTooth) / Math.max(dt, 0.001);
        ZE_r = (typeof ZE_r == "number" ? ZE_r : 0) * 0.6 + rate * 0.4;
        zipEngine(ZE_r);
        if (ti != lastTooth) {
          if (ZE_r < 40) zipClick(0.35);
          lastTooth = ti;
        }
      } else if (ZE) zipEngine(0);
      if (PG == "dial" && !(drag && drag.kind == "dial") && DL.w) {
        dlRotate(DL.w * dt);
        DL.w *= Math.pow(0.2, dt);
        if (Math.abs(DL.w) < 0.05) DL.w = 0;
      }
      if (PG == "wrap") bwTick();
      if (PG == "mar") marbleWaves(dt);
      if (PG == "spin") spTick(dt);
      if (PG == "bill") updBill(dt);
      if (PG == "dino") updDino(dt);
      if (PG == "pong") updPong(dt);
      if (PG == "raid") updSV(dt);
    }
    if (
      drag &&
      drag.kind == "ring" &&
      !drag.moved &&
      !drag.lp &&
      now - drag.t0 > 0.8
    ) {
      drag.lp = 1;
      ai = (ai + 1) % ACCS.length;
      ACC = ACCS[ai];
      lpR = { x: drag.x, y: drag.y, t: now };
      tone(660, 0.12, 0.12, "sine", 990);
      setTimeout(function () {
        tone(990, 0.12, 0.1, "sine", 1320);
      }, 110);
    }
  }
  function drawPage(i) {
    if (i == "apps0") drawApps(0);
    else if (i == "apps1") drawApps(1);
    else if (i == "apps2") drawApps(2);
    else if (i == "deck") drawDeck();
    else if (i == "bub") drawBub();
    else if (i == "mar") drawMarble();
    else if (i == "zip") drawZip();
    else if (i == "dial") drawDial();
    else if (i == "sw") drawSB();
    else if (i == "wrap") drawWrap();
    else if (i == "spin") drawSpin();
    else if (i == "str") drawStrings();
    else if (i == "piano") drawPiano();
    else if (i == "glass") drawGlass(1 / 60);
    else if (i == "bill") drawBill();
    else if (i == "dino") drawDino();
    else if (i == "pong") drawPong();
    else drawSV();
  }
  function drawTouch() {
    for (var i = rip.length - 1; i >= 0; i--) {
      var r = rip[i],
        k = (now - r.t) / 0.6;
      if (k > 1) {
        rip.splice(i, 1);
        continue;
      }
      x.strokeStyle = ACC;
      x.globalAlpha = (1 - k) * 0.8;
      x.lineWidth = 3 * (1 - k) + 1;
      circ(r.x, r.y, 8 + k * 70);
      x.stroke();
      x.strokeStyle = "#fff";
      x.globalAlpha = (1 - k) * 0.5;
      circ(r.x, r.y, 4 + k * 36);
      x.stroke();
    }
    if (!(drag && drag.draw) && SL > 0 && MOT) {
      trail.forEach(function (t, i) {
        x.globalAlpha = (i / trail.length) * 0.22;
        x.fillStyle = ACC;
        circ(t[0], t[1], 4 + i * 1.2);
        x.fill();
      });
      if (drag) {
        x.globalAlpha = 0.18;
        x.fillStyle = ACC;
        circ(drag.x, drag.y, 26);
        x.fill();
      }
    }
    x.globalAlpha = 1;
    if (lpR) {
      var k2 = now - lpR.t;
      if (k2 > 0.8) lpR = null;
      else {
        x.strokeStyle = ACC;
        x.lineWidth = 3;
        x.globalAlpha = 1 - k2 / 0.8;
        circ(C, C, 40 + k2 * 320);
        x.stroke();
        x.globalAlpha = 1;
      }
    }
  }
  function drawToast() {
    if (!toast) return;
    var k = now - toast.t;
    if (k > 2.2) {
      toast = null;
      return;
    }
    x.globalAlpha = cl(Math.min(k * 5, (2.2 - k) * 4), 0, 1);
    x.font = FS(18);
    var w = x.measureText(toast.s).width + 40;
    rr(C - w / 2, 528, w, 32, 16);
    x.fillStyle = "#151515";
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 1.5;
    x.stroke();
    T(toast.s, C, 545, 18);
    x.globalAlpha = 1;
  }

  // ================= full-screen phone layout
  var H = 600,
    OY = 0,
    SQ = false,
    RC = 58,
    PCACHE = {},
    HY = { clock: 200, status: 268, wx: 322, now: 935, mus: 1095 },
    PKY = 400,
    PKH = 520,
    PKBH = 330,
    FULL = {
      apps0: 1,
      bub: 1,
      wrap: 1,
      str: 1,
      piano: 1,
      glass: 1,
      dino: 1,
      mar: 1,
      bill: 1,
      pong: 1,
      raid: 1,
    },
    APPTOP = { Settings: 1, Games: 1, Comfort: 1 },
    SQO = 0;
  APPS[0] = [
    ["Settings", "gear"],
    ["Music", "note"],
    ["Weather", "sun"],
    ["Timer", "timer"],
    ["Alarm", "bell"],
    ["Calculator", "calc"],
    ["Focus", "focus"],
    ["Routines", "list"],
    ["Calm", "calm"],
    ["Phone", "phone"],
    ["Gallery", "image"],
    ["Games", "pad"],
  ];
  function layoutHome() {
    var top = Math.max(170, H * 0.15),
      g0 = Math.max(top + 215, H * 0.37),
      gs = Math.min(165, H * 0.12);
    HY = {
      clock: top,
      status: top + 68,
      wx: top + 118,
      now: g0 + gs * 2 + 135,
      mus: Math.max(g0 + gs * 2 + 265, H - 215),
    };
    IPS[0] = [];
    for (var r = 0; r < 3; r++)
      for (var c = 0; c < 4; c++) IPS[0].push([105 + c * 130, g0 + r * gs]);
    PKY = Math.max(212, H * 0.27);
    PKH = Math.min(H * 0.42, 560);
    PKBH = PKH * 0.62;
    PNO.x0 = 41;
    PNO.w = 37;
    PNK = pkKeys();
  }
  function safeIns() {
    var d = document.getElementById("sa");
    if (!d) {
      d = document.createElement("div");
      d.id = "sa";
      d.style.cssText =
        "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
      document.body.appendChild(d);
    }
    var cs = getComputedStyle(d);
    return {
      t: parseFloat(cs.paddingTop) || 0,
      r: parseFloat(cs.paddingRight) || 0,
      b: parseFloat(cs.paddingBottom) || 0,
      l: parseFloat(cs.paddingLeft) || 0,
    };
  }
  function fit() {
    var mobileView = matchMedia("(pointer: coarse)").matches || !demo;
    var dpr = Math.min(mobileView ? 2 : 3, window.devicePixelRatio || 1);
    var insets = safeIns();
    var viewport = window.visualViewport;
    var bounds = stage.getBoundingClientRect();
    var width = Math.min(
      bounds.width,
      viewport ? viewport.width : bounds.width,
    );
    var height = Math.min(
      bounds.height,
      viewport ? viewport.height : bounds.height,
    );
    var availableWidth = Math.max(1, width - insets.l - insets.r);
    var availableHeight = Math.max(1, height - insets.t - insets.b);
    var canvasWidth = Math.max(
      1,
      Math.floor(Math.min(availableWidth, availableHeight * 0.6)),
    );
    var left = insets.l + (availableWidth - canvasWidth) / 2;

    cv.width = Math.round(canvasWidth * dpr);
    cv.height = Math.ceil((availableHeight * cv.width) / canvasWidth);
    cv.style.width = canvasWidth + "px";
    cv.style.height = availableHeight + "px";
    cv.style.left = left + "px";
    cv.style.top = insets.t + "px";
    K = cv.width / W;
    H = Math.max(1000, (W * cv.height) / cv.width);
    stage.style.setProperty("--nav-center-x", left + canvasWidth / 2 + "px");
    stage.style.setProperty(
      "--nav-center-y",
      insets.t + ((H - NAV_BOTTOM) * K * availableHeight) / cv.height + "px",
    );
    OY = (H - W) / 2;
    PCACHE = {};
    yardGroundCache = null;
    layoutHome();
    stage.style.setProperty(
      "--weather-y",
      insets.t + (HY.wx * K * availableHeight) / cv.height + "px",
    );
    BWC[1] = H / 2 + 30;
    bwInit();
    if (typeof rack == "function" && balls) rack();
  }
  function isSQ() {
    return (
      mode != "home" ||
      !!openA ||
      !!OV ||
      !!PR ||
      AL.ring ||
      TM.st == "done" ||
      !FULL[PG]
    );
  }
  function AYP() {
    return H - NAV_BOTTOM - SQO;
  }
  function APPOY() {
    return openA &&
      APPTOP[openA.n] &&
      mode == "home" &&
      !OV &&
      !PR &&
      !AL.ring &&
      TM.st != "done"
      ? 60
      : OY;
  }
  function perim(ins) {
    ins = Math.round(ins * 4) / 4;
    var key = ins.toFixed(1) + "_" + H.toFixed(0);
    if (PCACHE[key]) return PCACHE[key];
    var r = Math.max(8, RC - ins),
      x0 = ins,
      y0 = ins,
      x1 = W - ins,
      y1 = H - ins,
      pts = [];
    function sg(ax, ay, bx, by) {
      var n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 10));
      for (var i = 0; i < n; i++)
        pts.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
    }
    function ac(cx, cy, a0) {
      var n = Math.max(4, Math.ceil((r * 1.57) / 10));
      for (var i = 0; i < n; i++) {
        var a = a0 + ((i / n) * Math.PI) / 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    }
    sg(C, y0, x1 - r, y0);
    ac(x1 - r, y0 + r, -Math.PI / 2);
    sg(x1, y0 + r, x1, y1 - r);
    ac(x1 - r, y1 - r, 0);
    sg(x1 - r, y1, x0 + r, y1);
    ac(x0 + r, y1 - r, Math.PI / 2);
    sg(x0, y1 - r, x0, y0 + r);
    ac(x0 + r, y0 + r, Math.PI);
    sg(x0 + r, y0, C, y0);
    pts.push([C, y0]);
    PCACHE[key] = pts;
    return pts;
  }
  function pPath(ins, fr) {
    var p = perim(ins),
      n = Math.max(2, Math.round(cl(fr, 0, 1) * (p.length - 1)) + 1);
    x.beginPath();
    x.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < n; i++) x.lineTo(p[i][0], p[i][1]);
  }
  function pPt(ins, u) {
    var p = perim(ins);
    u = ((u % 1) + 1) % 1;
    var f = u * (p.length - 1),
      i = Math.floor(f),
      t = f - i,
      a = p[i],
      b = p[Math.min(p.length - 1, i + 1)];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function frameRR(ins) {
    rr(ins, ins, W - 2 * ins, H - 2 * ins, Math.max(8, RC - ins));
  }
  function drawFrame() {
    if (
      !openA &&
      (PG == "mar" ||
        PG == "bill" ||
        PG == "pong" ||
        PG == "raid" ||
        PG == "brk" ||
        PG == "snake") &&
      Math.abs(px - posOf()) < 0.02
    )
      return;
    var b = breath(),
      gl = drag && mode == "home" && !openA ? 0.08 : 0;
    x.lineWidth = 1.8;
    for (var i = 0; i < 3; i++) {
      x.strokeStyle = ACC;
      x.globalAlpha = Math.max(
        0.05,
        0.16 + 0.14 * b - i * 0.04 + gl + rippleGlow(i),
      );
      rippleRR(18 + i * 14 - b * 4, i);
      x.stroke();
    }
    var hk = cl(1 - Math.abs(px), 0, 1);
    if (hk > 0) {
      var ins = 46 - b * 4,
        u = (od.a + Math.PI / 2) / TAU,
        sg = od.w < 0 ? -1 : 1,
        sp = Math.min(3.5, Math.abs(od.w) / 0.6);
      for (var j = 1; j <= 12; j++) {
        var q = pPt(ins, u - j * 0.004 * sg * sp);
        x.globalAlpha = 0.35 * (1 - j / 12) * hk;
        x.fillStyle = ACC;
        circ(q[0], q[1], Math.max(1, 6.5 - j * 0.45));
        x.fill();
      }
      var q0 = pPt(ins, u);
      x.globalAlpha = hk;
      x.fillStyle = ACC;
      circ(q0[0], q0[1], 7 + b * 1.5 + od.dash * 3);
      x.fill();
    }
    if (drag && drag.kind == "ring" && !drag.moved && !drag.lp) {
      var k = cl((now - drag.t0 - 0.15) / 0.65, 0, 1);
      if (k > 0) {
        x.strokeStyle = ACCS[(ai + 1) % ACCS.length];
        x.lineWidth = 6;
        x.lineCap = "round";
        pPath(8, k);
        x.stroke();
      }
    }
    if (mode == "home" && !openA) {
      var d = new Date(),
        fr = (d.getSeconds() + d.getMilliseconds() / 1000) / 60;
      if (SEC.m >= 0 && d.getMinutes() != SEC.m) SEC.t = now;
      SEC.m = d.getMinutes();
      x.lineCap = "round";
      x.strokeStyle = "#fff";
      x.globalAlpha = 0.07;
      x.lineWidth = 4;
      frameRR(7);
      x.stroke();
      x.strokeStyle = ACC;
      x.globalAlpha = 0.9;
      pPath(7, fr);
      x.stroke();
      var hd = pPt(7, fr);
      x.globalAlpha = 1;
      x.fillStyle = "#fff";
      circ(hd[0], hd[1], 3);
      x.fill();
      var kk = cl(1 - (now - SEC.t) / 0.7, 0, 1);
      if (kk > 0 && MOT) {
        x.strokeStyle = ACC;
        x.globalAlpha = kk * 0.8;
        x.lineWidth = 4 + 6 * kk;
        frameRR(7);
        x.stroke();
      }
    }
    x.globalAlpha = 1;
  }
  function drawTimeArcF() {
    var fr,
      col = ACC;
    if (FO.st == "run" || FO.st == "break") {
      fr = FO.rem / foTotal();
      if (FO.st == "break") col = "#fff";
    } else if (TM.st == "run") {
      fr = TM.rem / Math.max(1, TM.set);
    }
    if (
      fr != null &&
      !(openA && !openA.closing && (openA.n == "Focus" || openA.n == "Timer"))
    ) {
      var k = cl(1 - (now - HU.t) / 2.4, 0, 1),
        pu = k * (0.5 + 0.5 * Math.sin((now - HU.t) * TAU * 1.5));
      x.lineCap = "round";
      x.strokeStyle = col;
      x.globalAlpha = 0.85;
      x.lineWidth = 3 + 5 * pu;
      pPath(28, fr);
      x.stroke();
      x.globalAlpha = 1;
    }
    if (LV.ev) {
      x.setLineDash([2, 7]);
      x.strokeStyle = "#fff";
      x.globalAlpha = 0.75;
      x.lineWidth = 3;
      pPath(37, Math.max(0.01, cl(LV.ev.rem / 3600, 0, 1)));
      x.stroke();
      x.setLineDash([]);
      x.globalAlpha = 1;
    }
    if (BD.on && FO.st == "run") {
      var bb = breath();
      for (var j = 0; j < 8; j++) {
        var q = pPt(31, BD.a / TAU - j * 0.003);
        x.globalAlpha = 0.25 * (1 - j / 8);
        x.fillStyle = "#fff";
        circ(q[0], q[1], Math.max(1, 4 - j * 0.4));
        x.fill();
      }
      var q2 = pPt(31, BD.a / TAU);
      x.globalAlpha = 0.9;
      x.fillStyle = "#fff";
      circ(q2[0], q2[1], 4.5 + bb);
      x.fill();
      x.globalAlpha = 1;
    }
  }
  function compassTape() {
    var y = 88;
    x.lineCap = "round";
    for (var b = -180; b < 540; b += 10) {
      var dx = ((b - HD + 540) % 360) - 180;
      if (Math.abs(dx) > 70) continue;
      var X = C + dx * 3.6,
        big = b % 30 == 0,
        card = b % 90 == 0;
      x.strokeStyle = "#fff";
      x.globalAlpha =
        (card ? 0.9 : big ? 0.55 : 0.28) * (1 - Math.abs(dx) / 72);
      x.lineWidth = card ? 2.5 : 1.5;
      x.beginPath();
      x.moveTo(X, y - (card ? 10 : big ? 7 : 4));
      x.lineTo(X, y + (card ? 10 : big ? 7 : 4));
      x.stroke();
      if (card) {
        var L = ["N", "E", "S", "W"][(((b / 90) % 4) + 4) % 4];
        x.globalAlpha = 1 - Math.abs(dx) / 72;
        T(L, X, y + 26, 18, L == "N" ? ACC : "#fff");
      }
    }
    x.globalAlpha = 1;
    x.fillStyle = ACC;
    x.beginPath();
    x.moveTo(C - 6, y - 18);
    x.lineTo(C + 6, y - 18);
    x.lineTo(C, y - 10);
    x.closePath();
    x.fill();
  }
  function weatherRow() {
    var y = HY.wx;
    if (WX.temp == null) return;
    var tc = function (v) {
        return WE.f ? v + "°" : Math.round((v - 32) / 1.8) + "°";
      },
      s =
        tc(WX.temp) +
        "   " +
        wxDesc(WX.code) +
        (WX.city ? "   ·   " + WX.city.toUpperCase() : "");
    x.font = FS(22);
    var w = Math.min(470, x.measureText(s).width);
    wIcon(wxType(WX.code), C - w / 2 - 10, y, 0.9);
    fitT(s, C + 18, y + 1, 22, "rgba(255,255,255,.85)", 470);
  }
  function musicStrip() {
    var y = HY.mus,
      X0 = 30,
      Wd = 540,
      Hh = 118;
    rr(X0, y - Hh / 2, Wd, Hh, 28);
    x.fillStyle = "#0b0b0b";
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.16)";
    x.lineWidth = 1.5;
    x.stroke();
    if (SPF.tok && wifi) {
      spArt(X0 + 14, y - 45, 90);
      var tx = X0 + 124,
        tw = 228;
      if (SPF.track) {
        x.textAlign = "left";
        fitTL(SPF.track.toUpperCase(), tx, y - 22, 24, "#fff", tw);
        fitTL(
          SPF.artist.toUpperCase(),
          tx,
          y + 6,
          17,
          "rgba(255,255,255,.6)",
          tw,
        );
        var pr = cl(spPos() / SPF.dur, 0, 1);
        x.lineCap = "round";
        x.strokeStyle = "rgba(255,255,255,.15)";
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(tx, y + 32);
        x.lineTo(tx + tw, y + 32);
        x.stroke();
        x.strokeStyle = ACC;
        x.beginPath();
        x.moveTo(tx, y + 32);
        x.lineTo(tx + tw * pr, y + 32);
        x.stroke();
      } else {
        TL("NOTHING PLAYING", tx, y - 8, 22);
        TL(
          "START SPOTIFY ON THIS PHONE",
          tx,
          y + 18,
          14,
          "rgba(255,255,255,.5)",
        );
      }
      [
        [398, "prev"],
        [452, SPF.playing ? "pause" : "play"],
        [506, "next"],
      ].forEach(function (q) {
        var X = q[0],
          big = q[1] == "play" || q[1] == "pause";
        if (big) {
          x.fillStyle = ACC;
          circ(X, y, 25);
          x.fill();
          x.fillStyle = "#000";
          if (q[1] == "play") {
            x.beginPath();
            x.moveTo(X - 7, y - 10);
            x.lineTo(X + 10, y);
            x.lineTo(X - 7, y + 10);
            x.closePath();
            x.fill();
          } else {
            x.fillRect(X - 8, y - 10, 6, 20);
            x.fillRect(X + 2, y - 10, 6, 20);
          }
        } else if (q[1] == "prev") drawPrev(X, y);
        else drawNext(X, y);
      });
    } else {
      x.strokeStyle = ACC;
      x.lineWidth = 3.5;
      x.lineCap = "round";
      for (var k = 0; k < 3; k++) {
        x.globalAlpha = 0.9 - k * 0.2;
        x.beginPath();
        x.arc(
          X0 + 58,
          y + 14 + k * 8,
          22 - k * 6,
          Math.PI * 1.18,
          Math.PI * 1.82,
        );
        x.stroke();
      }
      x.globalAlpha = 1;
      TL(wifi ? "CONNECT SPOTIFY" : "OFFLINE", X0 + 100, y - 12, 26);
      TL(
        wifi
          ? "SEE WHAT'S PLAYING · CONTROL IT FROM HERE"
          : "MUSIC NEEDS INTERNET",
        X0 + 100,
        y + 16,
        14,
        "rgba(255,255,255,.5)",
      );
    }
  }
  function fitTL(s, X, Y, sz, col, maxW) {
    x.font = FS(sz);
    while (sz > 12 && x.measureText(s).width > maxW) {
      sz -= 2;
      x.font = FS(sz);
    }
    if (x.measureText(s).width > maxW) {
      while (s.length > 3 && x.measureText(s + "...").width > maxW)
        s = s.slice(0, -1);
      s += "...";
    }
    TL(s, X, Y, sz, col);
  }
  function appIdx(n) {
    for (var i = 0; i < APPS[0].length; i++) if (APPS[0][i][0] == n) return i;
    return -1;
  }
  function homeHit(p) {
    var y = HY.mus;
    if (Math.abs(p[1] - y) < 59 && p[0] > 30 && p[0] < 570) {
      if (SPF.tok && wifi) {
        if (hit(p, 398, y, 26)) {
          spCtl("prev");
          return true;
        }
        if (hit(p, 452, y, 30)) {
          spCtl(SPF.playing ? "pause" : "play");
          return true;
        }
        if (hit(p, 506, y, 26)) {
          spCtl("next");
          return true;
        }
        openApp(0, appIdx("Music"));
        return true;
      }
      if (wifi) spConnect();
      return true;
    }
    if (Math.abs(p[1] - HY.wx) < 24 && Math.abs(p[0] - C) < 250) {
      if (WX.temp == null && wifi) refreshWeather();
      else openApp(0, appIdx("Weather"));
      return true;
    }
    return false;
  }
  function drawHome() {
    var d = new Date(),
      h = d.getHours() % 12 || 12,
      tm = h + ":" + pad(d.getMinutes()),
      ap = d.getHours() < 12 ? "AM" : "PM";
    compassTape();
    x.font = FS(124);
    var w1 = x.measureText(tm).width;
    x.font = FS(46);
    var w2 = x.measureText(ap).width,
      sx = C - (w1 + 10 + w2) / 2;
    TL(tm, sx, HY.clock, 124);
    TL(ap, sx + w1 + 10, HY.clock + 26, 46, "rgba(255,255,255,.85)");
    x.save();
    x.translate(0, HY.status - 206);
    statusLine();
    x.restore();
    weatherRow();
    APPS[0].forEach(function (a, i) {
      var q = IPS[0][i],
        ix = q[0] + tlx * 8,
        iy = q[1] + tly * 8,
        bob = MOT ? Math.sin((now * TAU) / 5 + i * 0.7) * 1.5 * sk() : 0,
        pr = drag && drag.kind == "icon" && drag.ii == i && !drag.moved,
        near = drag && !pr && Math.hypot(drag.x - ix, drag.y - iy) < 95;
      x.save();
      x.translate(ix, iy + bob);
      if (pr) x.scale(0.9, 0.9);
      else if (near) x.scale(1.06, 1.06);
      x.strokeStyle = pr ? ACC : "#fff";
      x.globalAlpha = 0.9;
      x.lineWidth = 2;
      circ(0, 0, 40);
      x.stroke();
      x.globalAlpha = 1;
      glyph(a[1]);
      x.restore();
      T(a[0].toUpperCase(), ix, iy + 62, 19, "#fff");
    });
    x.save();
    x.translate(0, HY.now - 498);
    drawNowCard();
    x.restore();
    musicStrip();
  }
  function drawOpenF() {
    var o = openA,
      p = ease(cl((now - o.t0) / 0.45, 0, 1));
    if (o.closing) {
      var q = (now - o.tc) / (o.fast ? 0.2 : 0.35);
      if (q >= 1) {
        openA = null;
        return;
      }
      p = 1 - ease(q);
    }
    var l = (o.x - 40) * (1 - p),
      t = (o.y - 40) * (1 - p),
      r = o.x + 40 + (W - o.x - 40) * p,
      b = o.y + 40 + (H - o.y - 40) * p,
      rad = 40 + (RC - 40) * p;
    x.fillStyle = "#000";
    rr(l, t, r - l, b - t, rad);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 3;
    x.globalAlpha = 1 - p * 0.6;
    rr(l, t, r - l, b - t, rad);
    x.stroke();
    x.globalAlpha = 1;
    var ca = cl((p - 0.6) / 0.4, 0, 1);
    if (ca < 1) {
      x.globalAlpha = 1 - ca;
      x.save();
      x.translate((l + r) / 2, (t + b) / 2 - 30 * p);
      var gs = 1 + 2 * p;
      x.scale(gs, gs);
      glyph(o.g, (2.5 / gs) * 1.4);
      x.restore();
      x.globalAlpha = 1;
    }
    if (ca > 0) {
      x.save();
      rr(l, t, r - l, b - t, rad);
      x.clip();
      drawBG(ca);
      x.globalAlpha = ca;
      x.translate(0, APPOY());
      APP[o.n].d();
      x.globalAlpha = ca;
      drawBack();
      x.restore();
      x.globalAlpha = 1;
    }
  }

  // ================= arenas: the play area is the phone screen
  function ARN() {
    return { x0: 52, y0: 150, x1: W - 52, y1: H - 120, r: 46 };
  }
  function arenaHit(o, B, a) {
    var r = Math.max(B + 1, a.r),
      cx = cl(o.x, a.x0 + r, a.x1 - r),
      cy = cl(o.y, a.y0 + r, a.y1 - r),
      dx = o.x - cx,
      dy = o.y - cy,
      d = Math.hypot(dx, dy),
      lim = r - B;
    if (d <= lim || d == 0) return null;
    var nx = dx / d,
      ny = dy / d;
    o.x = cx + nx * lim;
    o.y = cy + ny * lim;
    return { nx: nx, ny: ny, dot: o.vx * nx + o.vy * ny };
  }
  function perimR(a) {
    var key = [a.x0, a.y0, a.x1, a.y1, a.r]
      .map(function (v) {
        return v.toFixed(1);
      })
      .join("_");
    if (PCACHE[key]) return PCACHE[key];
    var r = a.r,
      x0 = a.x0,
      y0 = a.y0,
      x1 = a.x1,
      y1 = a.y1,
      pts = [];
    function sg(ax, ay, bx, by) {
      var n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 10));
      for (var i = 0; i < n; i++)
        pts.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
    }
    function ac(cx, cy, a0) {
      var n = Math.max(4, Math.ceil((r * 1.57) / 10));
      for (var i = 0; i < n; i++) {
        var t = a0 + ((i / n) * Math.PI) / 2;
        pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
      }
    }
    var mx = (x0 + x1) / 2;
    sg(mx, y0, x1 - r, y0);
    ac(x1 - r, y0 + r, -Math.PI / 2);
    sg(x1, y0 + r, x1, y1 - r);
    ac(x1 - r, y1 - r, 0);
    sg(x1 - r, y1, x0 + r, y1);
    ac(x0 + r, y1 - r, Math.PI / 2);
    sg(x0, y1 - r, x0, y0 + r);
    ac(x0 + r, y0 + r, Math.PI);
    sg(x0 + r, y0, mx, y0);
    pts.push([mx, y0]);
    PCACHE[key] = pts;
    return pts;
  }
  function rPt(a, u) {
    var p = perimR(a);
    u = ((u % 1) + 1) % 1;
    var f = u * (p.length - 1),
      i = Math.floor(f),
      t = f - i,
      q = p[i],
      b = p[Math.min(p.length - 1, i + 1)];
    return [q[0] + (b[0] - q[0]) * t, q[1] + (b[1] - q[1]) * t];
  }
  function nearU(a, X, Y) {
    var p = perimR(a),
      bi = 0,
      bd = 1e9;
    for (var i = 0; i < p.length; i++) {
      var d = (p[i][0] - X) * (p[i][0] - X) + (p[i][1] - Y) * (p[i][1] - Y);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    }
    return bi / (p.length - 1);
  }
  function arenaRR(a, ins) {
    ins = ins || 0;
    rr(
      a.x0 + ins,
      a.y0 + ins,
      a.x1 - a.x0 - 2 * ins,
      a.y1 - a.y0 - 2 * ins,
      Math.max(4, a.r - ins),
    );
  }

  function frame(ts) {
    try {
      updateNavigation();
      now = ts / 1000;
      if (OV && OV.duration && now - OV.t >= OV.duration) {
        OV = null;
        say("RESET COMPLETE");
      }
      var dt = Math.min(0.05, now - (last || now));
      last = now;
      x.setTransform(K, 0, 0, K, 0, 0);
      x.clearRect(0, 0, W, H);
      var hzk = now - HZ.t;
      if (hzk < 0.16 * HZ.n + 0.04 * (HZ.n - 1)) {
        var hq = hzk % 0.2;
        if (hq < 0.16 && MOT)
          x.translate(Math.sin(now * 170) * (NS ? 0.8 : 2.4) * sk(), 0);
      }
      x.save();
      rr(0, 0, W, H, RC);
      x.fillStyle = "#000";
      x.fill();
      x.clip();
      if (mode == "off") {
        x.translate(0, OY);
        var b = breath();
        x.strokeStyle = "rgba(255,255,255,.35)";
        x.lineWidth = 2;
        circ(C, C, 60 + b * 6);
        x.stroke();
        T("TAP TO START", C, C + 110, 30, "rgba(255,255,255,.75)");
        drawTouch();
      } else if (mode == "boot") {
        x.translate(0, OY);
        drawBoot(now - bootT);
        drawTouch();
      } else {
        update(dt);
        if (!(drag && drag.kind == "swiping"))
          px += (posOf() - px) * Math.min(1, dt * 9);
        drawBG();
        drawFrame();
        var V = VIS();
        for (var i = 0; i < V.length; i++) {
          var ox = (i - px) * W;
          if (Math.abs(ox) < W) {
            var pid = PAGES[V[i]];
            x.save();
            x.translate(ox, FULL[pid] ? 0 : OY);
            if (pid == "apps0") drawHome();
            else drawPage(pid);
            x.restore();
          }
        }
        if (!openA && !OV && !AL.ring && !PR) pipDrawMusic();
        if (!openA) drawArrows();
        if (openA) drawOpenF();
        drawTimeArcF();
        x.save();
        x.translate(0, SQO);
        drawTouch();
        x.restore();
        drawBurst(dt);
        x.save();
        x.translate(0, OY);
        if (OV) drawOV();
        if (OVH && !OV) drawOVH();
        if (AL.ring) drawAlarmRing();
        else if (!OV && TM.st == "done" && !(openA && openA.n == "Timer"))
          drawTimerAlert();
        else if (!OV && PR) drawPrompt();
        x.restore();
        if (!OV) {
          x.save();
          x.translate(0, H - 140 - 545);
          drawToast();
          x.restore();
        }

        if (sleeping()) {
          x.fillStyle = "rgba(0,0,0,.6)";
          x.fillRect(0, 0, W, H);
        }
      }
      if (BRI < 1) {
        x.fillStyle = "rgba(0,0,0," + (1 - BRI).toFixed(2) + ")";
        x.fillRect(0, 0, W, H);
      }
      x.restore();
    } catch (e) {}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener("deviceorientationabsolute", function (e) {
    if (e.alpha != null) {
      hasCompass = true;
      MAGH = (360 - e.alpha) % 360;
    }
  });
  window.addEventListener("deviceorientation", function (e) {
    if (e.webkitCompassHeading != null) {
      hasCompass = true;
      MAGH = e.webkitCompassHeading;
    }
    if (e.gamma == null) return;
    gyro = true;
    RAWG = e.gamma;
    RAWB = e.beta;
    if (LVL == null) LVL = [RAWG, RAWB];
    ttx = cl(e.gamma / 30, -1, 1);
    tty = cl((e.beta - 40) / 30, -1, 1);
  });
  function askTilt() {
    if (askT) return;
    askT = 1;
    try {
      if (
        typeof DeviceOrientationEvent !== "undefined" &&
        DeviceOrientationEvent.requestPermission
      )
        DeviceOrientationEvent.requestPermission().catch(function () {});
      if (
        typeof DeviceMotionEvent !== "undefined" &&
        DeviceMotionEvent.requestPermission
      )
        DeviceMotionEvent.requestPermission().catch(function () {});
    } catch (e) {}
  }
  function pos(e) {
    var r = cv.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * W) / r.width,
      ((e.clientY - r.top) * W) / r.width,
    ];
  }
  function tnow() {
    return performance.now() / 1000;
  }
  cv.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (e.pointerType == "mouse") cv.focus({ preventScroll: true });
    A();
    askTilt();
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (er) {}
    var p = pos(e),
      t = tnow();
    SQ = isSQ();
    SQO = SQ ? APPOY() : 0;
    p[1] -= SQO;
    hx = p[0];
    hy = p[1];
    now = t;
    if (mode == "off") {
      rip.push({ x: p[0], y: p[1], t: t });
      mode = "boot";
      bootT = t;
      played = 0;
      return;
    }
    if (mode == "boot") return;

    PTRS[e.pointerId] = 1;
    if (Object.keys(PTRS).length >= 2 && !OV) {
      OVH = { t: t };
      drag = null;
      return;
    }
    var wasSleep = sleeping();
    lastIn = t;
    rip.push({ x: p[0], y: p[1], t: t });
    if (!openA && page <= 1) {
      if (MOT)
        rwv.push({
          a: Math.atan2(p[1] - C, p[0] - C),
          t: t,
          A: sk() * (9 + 5 * Math.min(1, Math.hypot(p[0] - C, p[1] - C) / 230)),
        });
      if (rwv.length > 6) rwv.shift();
    }
    if (wasSleep) {
      drag = null;
      return;
    }
    if (AL.ring) {
      drag = null;
      if (AL.sc < 2 && inBox(p, 240, 384, 118, 42)) {
        AL.ring = false;
        AL.sc++;
        AL.snz = Date.now() + 300000;
        tone(600, 0.08, 0.1);
        say("SNOOZED 5 MIN");
      } else if (
        inBox(p, AL.sc < 2 ? 360 : C, 384, AL.sc < 2 ? 118 : 136, 42)
      ) {
        AL.ring = false;
        AL.sc = 0;
        AL.snz = 0;
        tone(500, 0.08, 0.1);
      }
      return;
    }
    if (OV) {
      drag = null;
      if (now - OV.t > 1.5) {
        OV = null;
        tone(520, 0.4, 0.05, "sine", 660);
      }
      return;
    }
    if (PR) {
      drag = null;
      if (PR.kind == "guess" && hit(p, 190, 288, 30)) {
        PR.gi = Math.max(0, PR.gi - 1);
        tone(900, 0.03, 0.08);
        return;
      }
      if (PR.kind == "guess" && hit(p, 410, 288, 30)) {
        PR.gi = Math.min(GST.length - 1, PR.gi + 1);
        tone(1000, 0.03, 0.08);
        return;
      }
      if (!PR.b) {
        if (inBox(p, C, 358, 136, 42)) prAnswer(true);
        return;
      }
      if (inBox(p, 236, 358, 122, 42)) prAnswer(true);
      else if (inBox(p, 364, 358, 122, 42)) prAnswer(false);
      return;
    }
    if (TM.st == "done" && !(openA && openA.n == "Timer")) {
      drag = null;
      if (inBox(p, 240, 384, 118, 42)) {
        TM.st = "run";
        TM.rem = 60;
        tone(900, 0.08, 0.1);
        say("+1 MIN");
      } else if (inBox(p, 360, 384, 118, 42)) {
        TM.st = "set";
        TM.rem = TM.set;
        tone(500, 0.08, 0.1);
      }
      return;
    }
    var dc = Math.hypot(p[0] - C, p[1] - C);
    if (!SQ) {
      var ed = Math.min(p[0], W - p[0], p[1], H - p[1]);
      dc = ed < 34 ? 999 : 100;
    }
    var kind = "bg",
      d = {
        x0: p[0],
        y0: p[1],
        x: p[0],
        y: p[1],
        t0: t,
        lt: t,
        vx: 0,
        vy: 0,
        moved: false,
      };
    if (openA) {
      if (openA.closing || t - openA.t0 < 0.45) {
        drag = null;
        return;
      }
      kind = "app";
      d.kind = kind;
      drag = d;
      if (hit(p, C, 92 - APPOY(), 34)) d.back = 1;
      else {
        var ap = APP[openA.n];
        if (ap.dn) ap.dn(p, d);
      }
      return;
    }
    if (hit(p, 92, AYP(), 38) && posOf() > 0) {
      d.kind = "arrow";
      d.dir = -1;
      drag = d;
      return;
    }
    if (hit(p, 508, AYP(), 38) && posOf() < VIS().length - 1) {
      d.kind = "arrow";
      d.dir = 1;
      drag = d;
      return;
    }
    if (cmpHit(p[0], p[1] + SQO)) {
      d.kind = "comp";
      drag = d;
      cmpDown(p[0], p[1] + SQO);
      return;
    }
    cmpNotice(p[0], p[1] + SQO);
    frameTouch(p[0], p[1] + SQO);
    if (PG == "apps0") fleeF(p[0], p[1] + SQO);
    if (NG[PG] && !openA) {
      d.kind = "ng";
      drag = d;
      if (NG[PG].dn) NG[PG].dn(p, d);
      return;
    }
    if (!SQ && PG == "apps0" && homeHit(p)) {
      drag = null;
      return;
    }
    if (page <= 1 && nowHit(p)) {
      d.kind = "now";
      drag = d;
      return;
    }
    if (page <= 1) {
      if (dc > 205) kind = "ring";
      else {
        IPS[page].forEach(function (q, i) {
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 54) {
            kind = "icon";
            d.pi = page;
            d.ii = i;
          }
        });
      }
    } else if (PG == "mar") {
      if (dc > 235) kind = "swipe";
      else if (Math.hypot(p[0] - mb.x, p[1] - mb.y) < MR + 20) {
        kind = "flick";
        mb.vx = mb.vy = 0;
      }
    } else if (PG == "zip") {
      var py = ZT + zp * (ZB - ZT);
      if (dc > 235) kind = "swipe";
      else if (Math.abs(p[0] - 300) < 45 && p[1] > py - 25 && p[1] < py + 75) {
        kind = "pull";
        zt = null;
      }
    } else if (PG == "dial") {
      if (dc > 255) kind = "swipe";
      else if (dc > 140) {
        kind = "dial";
        DL.w = 0;
      }
    } else if (PG == "sw") {
      if (dc > 245) kind = "swipe";
      else sbDown(p, d);
      if (d.kind == "sb") kind = "sb";
    } else if (PG == "wrap") {
      if (dc > 235) kind = "swipe";
      else {
        kind = "wrap";
        bwPop(p);
      }
    } else if (PG == "spin") {
      if (dc > 245) kind = "swipe";
      else {
        kind = "spin";
        SP.w = 0;
      }
    } else if (PG == "str") {
      if (!demo && p[1] < 142 && p[1] > 108) {
        for (var k = 0; k < 2; k++)
          if (Math.abs(p[0] - (262 + k * 76)) < 36) {
            INI = k;
            STN = INS[k][1];
            tone(600 + k * 120, 0.05, 0.06);
            say(INS[k][0] + " · SWIPE ACROSS");
          }
        drag = null;
        return;
      }
      if (dc > 255) kind = "swipe";
      else {
        kind = "strum";
        STX.forEach(function (X, i) {
          if (Math.abs(p[0] - X) < 10) pluck(i, 0.35, p[1]);
        });
      }
    } else if (PG == "dino") {
      if (dc > 262) kind = "swipe";
      else {
        kind = "hop";
        jump();
      }
    } else if (PG == "piano") {
      if (Math.abs(p[1] - (PKY + PKH + 64)) < 20) {
        for (var k2 = 0; k2 < 3; k2++)
          if (Math.abs(p[0] - (214 + k2 * 86)) < 42) {
            PNO.oct = k2;
            tone(500 + k2 * 200, 0.05, 0.06);
          }
        drag = null;
        return;
      }
      if (dc > 262) kind = "swipe";
      else {
        var pk0 = pkHit(p);
        if (pk0) {
          kind = "keys";
          PNO.last = pk0;
          pkPress(pk0, 0.6);
        } else kind = "bg";
      }
    } else if (PG == "glass") {
      if (dc > 258) kind = "swipe";
      else if (dc < 252) {
        kind = "glass";
        crackAt(p[0], p[1]);
      }
    } else if (PG == "bill") {
      var cb = cueB();
      if (dc > TR + 12) kind = "swipe";
      else if (
        !cb.inn &&
        !moving() &&
        Math.hypot(p[0] - cb.x, p[1] - cb.y) < 45
      )
        kind = "aim";
    } else if (PG == "pong") {
      kind = dc > 235 ? "swipe" : "paddle";
    } else if (PG == "raid") {
      kind = dc > 235 ? "swipe" : "ship";
    }
    d.kind = kind;
    drag = d;
  });
  cv.addEventListener("pointermove", function (e) {
    var p = pos(e),
      t = tnow();
    p[1] -= SQO;
    hx = p[0];
    hy = p[1];
    if (e.pointerType == "mouse" && !gyro) {
      ttx = cl((p[0] - C) / R, -1, 1);
      tty = cl((p[1] - C) / R, -1, 1);
    }
    if (!drag) return;
    e.preventDefault();
    var d = drag,
      ddx = p[0] - d.x,
      ddy = p[1] - d.y,
      dtt = Math.max(0.001, t - d.lt);
    d.vx = d.vx * 0.5 + (ddx / dtt) * 0.5;
    d.vy = d.vy * 0.5 + (ddy / dtt) * 0.5;
    if (Math.hypot(p[0] - d.x0, p[1] - d.y0) > 10) d.moved = true;
    if (d.kind == "app") {
      if (!d.back && openA) {
        var ap = APP[openA.n];
        if (ap.mv) ap.mv(p, d, ddx, ddy);
      }
    } else {
      if (d.kind == "comp") {
        cmpMove(p[0], p[1] + SQO, d);
      } else if (d.kind == "ng") {
        if (NG[PG] && NG[PG].mv) NG[PG].mv(p, d, ddx, ddy);
      } else if (d.kind == "swiping")
        px = cl(posOf() - (p[0] - d.x0) / W, -0.3, VIS().length - 0.7);
      else if (d.kind == "ring" && d.moved) {
        var a1 = Math.atan2(p[1] - C, p[0] - C),
          a0 = Math.atan2(d.y - C, d.x - C);
        od.w = cl(od.w + nrm(a1 - a0) * 6, -14, 14);
      } else if (d.kind == "pull") {
        zp = cl((p[1] - ZT) / (ZB - ZT), 0, 1);
      } else if (d.kind == "dial") {
        var a1 = Math.atan2(p[1] - C, p[0] - C),
          a0 = Math.atan2(d.y - C, d.x - C),
          da = nrm(a1 - a0);
        dlRotate(da);
        DL.w = DL.w * 0.5 + (da / dtt) * 0.5;
      } else if (d.kind == "sb") {
        if (d.sl) sbSlide(p, d.sl - 1);
      } else if (d.kind == "wrap") {
        bwPop(p);
      } else if (d.kind == "spin") {
        var b1 = Math.atan2(p[1] - 318, p[0] - C),
          b0 = Math.atan2(d.y - 318, d.x - C),
          db = nrm(b1 - b0);
        SP.a += db;
        SP.w = SP.w * 0.4 + (db / dtt) * 0.6;
      } else if (d.kind == "keys") {
        var kk = pkHit(p);
        if (kk && (!PNO.last || kk.id != PNO.last.id)) {
          pkPress(kk, cl(Math.hypot(ddx, ddy) / dtt / 1500, 0.15, 1));
        }
        PNO.last = kk;
      } else if (d.kind == "strum") {
        strum(d.x, d.y, p[0], p[1], Math.hypot(ddx, ddy) / dtt);
      } else if (d.kind == "flick") {
        mb.x = p[0];
        mb.y = p[1];
        mb.vx = cl(d.vx, -1400, 1400);
        mb.vy = cl(d.vy, -1400, 1400);
      }
    }
    d.x = p[0];
    d.y = p[1];
    d.lt = t;
  });
  cv.addEventListener("pointerleave", function (e) {
    if (e.pointerType == "mouse" && !gyro) {
      ttx = 0;
      tty = 0;
    }
  });
  function flee(p) {
    var ta = Math.atan2(p[1] - C, p[0] - C),
      df = nrm(od.a - ta),
      near = Math.abs(df) < 0.9;
    od.w = (df >= 0 ? 1 : -1) * (near ? 7.5 : Math.max(Math.abs(od.w), 2.8));
    od.dash = near ? 1 : 0.5;
    tone(near ? 1500 : 1200, 0.06, 0.06, "sine", near ? 700 : 900);
  }
  function tap(p, d) {
    if (page <= 1) {
      if (d.kind == "icon") openApp(d.pi, d.ii);
      return;
    }
    if (PG == "bub") {
      for (var i = bub.length - 1; i >= 0; i--) {
        var b = bub[i];
        if (Math.hypot(p[0] - b.x, p[1] - b.y) < b.r + 8) {
          for (var j = 0; j < 10; j++) {
            var an = (j / 10) * TAU;
            parts.push({
              x: b.x + Math.cos(an) * b.r,
              y: b.y + Math.sin(an) * b.r,
              vx: Math.cos(an) * 3,
              vy: Math.sin(an) * 3,
              l: 1,
            });
          }
          bub[i] = newBub(H + b.r);
          popped++;
          tone(700 + Math.random() * 500, 0.07, 0.18, "triangle", 1800);
          break;
        }
      }
      return;
    }
    if (PG == "mar") {
      var dx = mb.x - p[0],
        dy = mb.y - p[1],
        L = Math.hypot(dx, dy) || 1;
      haptic(18);
      mb.vx += (dx / L) * 650;
      mb.vy += (dy / L) * 650;
      return;
    }
    if (PG == "zip") {
      zt = zp < 0.5 ? 1 : 0;
      return;
    }
    if (PG == "dial") {
      dlTap(p);
      return;
    }
    if (PG == "deck") {
      dkTap(p);
      return;
    }
    if (PG == "bill") {
      var cb = cueB();
      if (!cb.inn && !moving()) {
        var dx2 = p[0] - cb.x,
          dy2 = p[1] - cb.y,
          L2 = Math.hypot(dx2, dy2) || 1;
        cb.vx = (dx2 / L2) * 1000;
        cb.vy = (dy2 / L2) * 1000;
        tone(1200, 0.04, 0.15, "triangle");
      }
      return;
    }
    if (PG == "dino") {
      jump();
      return;
    }
    if (PG == "pong") {
      if (pg.wait) serve();
      return;
    }
    if (PG == "raid") svTap();
  }
  cv.addEventListener("pointerup", function (e) {
    var p = pos(e);
    now = tnow();
    p[1] -= SQO;
    delete PTRS[e.pointerId];
    if (Object.keys(PTRS).length < 2) OVH = null;
    if (!drag) return;
    var d = drag;
    drag = null;
    if (d.kind == "app") {
      if (d.back) {
        if (!d.moved) {
          if (openA && openA.n == "Timer" && TM.kp) {
            TM.kp = false;
            tone(600, 0.05, 0.08);
          } else if (openA && openA.parent) {
            openA.n = openA.parent;
            openA.parent = null;
            tone(600, 0.05, 0.08);
          } else closeApp();
        }
        return;
      }
      if (openA) {
        var ap = APP[openA.n];
        if (ap.up) ap.up(p, d);
      }
      return;
    }
    if (d.kind == "comp") {
      cmpUp(p, d);
      return;
    }
    if (d.kind == "ng") {
      if (NG[PG] && NG[PG].up) NG[PG].up(p, d);
      return;
    }
    if (d.kind == "now") {
      if (!d.moved) nowDone();
      return;
    }
    if (d.kind == "arrow") {
      if (Math.hypot(p[0] - d.x0, p[1] - d.y0) < 45) {
        setPos(posOf() + d.dir);
        tone(700, 0.04, 0.06);
      }
      return;
    }
    if (d.kind == "sb") {
      sbUp();
      return;
    }
    if (d.kind == "dial") {
      DL.w = cl(DL.w, -25, 25);
      if (!d.moved) DL.w = 0;
      return;
    }
    if (d.kind == "spin") {
      SP.w = cl(SP.w, -90, 90);
      return;
    }
    if (d.kind == "keys") {
      PNO.last = null;
      return;
    }
    if (d.kind == "flick" && d.moved) haptic(18);
    if (d.kind == "hop") return;
    if (d.kind == "wrap" || d.kind == "strum" || d.kind == "glass") return;
    if (d.kind == "swiping") {
      var dx = p[0] - d.x0;
      if (dx < -70) setPos(posOf() + 1);
      else if (dx > 70) setPos(posOf() - 1);
      return;
    }
    if (d.kind == "aim" && d.moved) {
      var cb = cueB(),
        dx2 = cb.x - p[0],
        dy2 = cb.y - p[1],
        L = Math.hypot(dx2, dy2) || 1,
        spd = Math.min(1500, L * 6);
      cb.vx = (dx2 / L) * spd;
      cb.vy = (dy2 / L) * spd;
      tone(1200, 0.04, 0.18, "triangle");
      return;
    }
    if (d.kind == "pull") {
      if (!d.moved) zt = zp < 0.5 ? 1 : 0;
      return;
    }
    if (!d.moved) tap(p, d);
  });
  cv.addEventListener("pointercancel", function (e) {
    drag = null;
    delete PTRS[e.pointerId];
    OVH = null;
  });
  cv.addEventListener(
    "touchmove",
    function (e) {
      e.preventDefault();
    },
    { passive: false },
  );
  cv.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });
  rack();
  resetPong();
  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", function () {
    setTimeout(fit, 250);
  });
  if (window.visualViewport)
    window.visualViewport.addEventListener("resize", fit);
  // ================= saved state (stays on this phone)
  function saveState() {
    try {
      localStorage.setItem(
        storageKey("breathe_state"),
        JSON.stringify({
          ai: ai,
          SL: SL,
          SND: SND,
          VIB: VIB,
          MOT: MOT,
          NS: NS,
          BT: BT,
          RF: RF,
          hbOn: hbOn,
          tiltOn: tiltOn,
          sleepIdx: sleepIdx,
          VOL: VOL,
          BRI: BRI,
          ringStyle: ringStyle,
          EN: EN,
          STK: STK,
          NOWQ: NOWQ.slice(NW.i),
          GH: GH,
          WEf: WE.f,
          AL: { h: AL.h, m: AL.m, on: AL.on, days: AL.days },
          INI: INI,
          oct: PNO.oct,
          BD: { on: BD.on, snd: BD.snd },
          FOlen: FO.len,
          stats: stats,
          best: dn.best,
        }),
      );
    } catch (e) {}
  }
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function rollDay() {
    var k = dayKey();
    if (STK.day !== k) {
      if (STK.day && STK.today) STK.streak++;
      STK.today = 0;
      STK.min = 0;
      STK.wins = 0;
      STK.day = k;
    }
  }
  (function loadState() {
    try {
      var o = JSON.parse(
        localStorage.getItem(storageKey("breathe_state")) || "null",
      );
      if (o) {
        ai = o.ai || 0;
        ACC = ACCS[ai];
        SL = o.SL;
        CALM = SL == 0;
        SND = o.SND;
        VIB = o.VIB;
        MOT = o.MOT;
        NS = o.NS;
        BT = o.BT;
        RF = o.RF;
        hbOn = o.hbOn;
        tiltOn = o.tiltOn;
        sleepIdx = o.sleepIdx;
        VOL = o.VOL;
        BRI = o.BRI;
        ringStyle = o.ringStyle || 0;
        if (o.EN) for (var k in o.EN) EN[k] = o.EN[k];
        if (o.STK) STK = o.STK;
        NOWQ = o.NOWQ || [];
        NW.i = 0;
        GH = o.GH || [];
        WE.f = o.WEf !== false;
        if (o.AL) {
          AL.h = o.AL.h;
          AL.m = o.AL.m;
          AL.on = o.AL.on;
          AL.days = o.AL.days;
        }
        if (o.INI != null && INS[o.INI]) {
          INI = o.INI;
          STN = INS[INI][1];
        }
        if (o.oct != null) PNO.oct = o.oct;
        if (o.BD) {
          BD.on = o.BD.on;
          BD.snd = o.BD.snd;
        }
        if (o.FOlen) FO.len = o.FOlen;
        if (o.stats) stats = o.stats;
        if (o.best) dn.best = o.best;
      }
    } catch (e) {}
    [SL, SND, VIB, MOT, NS, BT, RF].forEach(function () {});
    if (SL == null) SL = 2;
    if (SND == null) SND = true;
    if (VIB == null) VIB = true;
    if (MOT == null) MOT = true;
    rollDay();
    wxLoad();
    if (manualWeather) {
      WX.lat = manualWeather.lat;
      WX.lon = manualWeather.lon;
      WX.city = manualWeather.name;
    }
    spCallback();
  })();
  setInterval(function () {
    rollDay();
    saveState();
  }, 4000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState == "hidden") saveState();
    else {
      SPF.t = 0;
    }
  });
  // ================= v3: simpler home, backgrounds, settings hub
  EN.apps1 = false;
  AL.on = false;
  AL.ring = false;
  AL.snz = 0;
  TM.st = "set";
  DL.mode = 3;
  alCheck = function () {};
  [
    "Timer",
    "Alarm",
    "Calculator",
    "Routines",
    "Themes",
    "Home",
    "PC",
    "Gallery",
  ].forEach(function (n) {
    delete APP[n];
  });
  var BG = {
      on: [false, false, true, false, false],
      cur: -1,
      prev: -1,
      t: -9,
      last: 0,
      ev: 1,
    },
    BGEV = [
      ["1 MIN", 60],
      ["5 MIN", 300],
      ["15 MIN", 900],
      ["1 HOUR", 3600],
    ],
    BGN = ["SUNSET", "OCEAN", "NIGHT SKY", "CITY", "FOREST"],
    HOMEI = { Mindfulness: 1, Games: 1, Phone: 0, Music: 0, Weather: 0 },
    HOMEO = ["Mindfulness", "Games", "Phone", "Music", "Weather"],
    GLY = {
      Settings: "gear",
      Music: "note",
      Weather: "sun",
      Focus: "focus",
      Calm: "calm",
      Mindfulness: "calm",
      Phone: "phone",
      Games: "pad",
    };
  (function () {
    try {
      var o = JSON.parse(
        localStorage.getItem(storageKey("breathe_ui")) || "null",
      );
      if (o) {
        if (o.bg && o.bg.length == 5) BG.on = o.bg;
        if (o.ev != null) BG.ev = o.ev;
        if (o.hi) for (var k in o.hi) if (k in HOMEI) HOMEI[k] = o.hi[k];
      }
    } catch (e) {}
  })();
  function saveUI() {
    lsSet("breathe_ui", JSON.stringify({ bg: BG.on, ev: BG.ev, hi: HOMEI }));
  }
  APPTOP.Backgrounds = 1;
  APPTOP.Icons = 1;
  APP.Backgrounds = { d: bgpDraw, up: bgpUp };
  APP.Icons = { d: icDraw, up: icUp };
  function dockList() {
    var l = [];
    if (!HOMEO) return [["Settings", "gear"]];
    HOMEO.forEach(function (n) {
      if (HOMEI[n]) l.push([n, GLY[n]]);
    });
    l.push(["Settings", "gear"]);
    return l;
  }
  function layoutHome() {
    var top = Math.max(190, H * 0.19),
      mus = Math.max(top + 520, H - 215);
    HY = {
      clock: top,
      status: top + 68,
      wx: top + 118,
      now: Math.max(top + 250, H * 0.47),
      mus: mus,
      dock: mus - 198,
    };
    APPS[0] = dockList();
    var n = APPS[0].length,
      sp = Math.min(132, 520 / n);
    IPS[0] = [];
    for (var i = 0; i < n; i++)
      IPS[0].push([C + (i - (n - 1) / 2) * sp, HY.dock]);
    PKY = Math.max(212, H * 0.27);
    PKH = Math.min(H * 0.42, 560);
    PKBH = PKH * 0.62;
    PNO.x0 = 41;
    PNO.w = 37;
    PNK = pkKeys();
  }
  function openNamed(n, X, Y) {
    if (n == "Calm") {
      OV = { t: now };
      tone(440, 0.6, 0.05, "sine", 520);
      return;
    }
    openA = { x: X, y: Y, n: n, g: GLY[n] || "gear", t0: now };
    tone(300, 0.25, 0.08, "sine", 600);
  }
  function homeHit(p) {
    var y = HY.mus;
    if (Math.abs(p[1] - y) < 59 && p[0] > 30 && p[0] < 570) {
      if (SPF.tok && wifi) {
        if (hit(p, 398, y, 26)) {
          spCtl("prev");
          return true;
        }
        if (hit(p, 452, y, 30)) {
          spCtl(SPF.playing ? "pause" : "play");
          return true;
        }
        if (hit(p, 506, y, 26)) {
          spCtl("next");
          return true;
        }
        openNamed("Music", C, y);
        return true;
      }
      if (wifi) spConnect();
      return true;
    }
    if (Math.abs(p[1] - HY.wx) < 24 && Math.abs(p[0] - C) < 250) {
      if (WX.temp == null && wifi) refreshWeather();
      else openNamed("Weather", C, HY.wx);
      return true;
    }
    return false;
  }
  function drawHome() {
    var d = new Date(),
      h = d.getHours() % 12 || 12,
      tm = h + ":" + pad(d.getMinutes()),
      ap = d.getHours() < 12 ? "AM" : "PM";
    compassTape();
    x.font = FS(124);
    var w1 = x.measureText(tm).width;
    x.font = FS(46);
    var w2 = x.measureText(ap).width,
      sx = C - (w1 + 10 + w2) / 2;
    TL(tm, sx, HY.clock, 124);
    TL(ap, sx + w1 + 10, HY.clock + 26, 46, "rgba(255,255,255,.85)");
    x.save();
    x.translate(0, HY.status - 206);
    statusLine();
    x.restore();
    weatherRow();
    APPS[0].forEach(function (a, i) {
      var q = IPS[0][i],
        ix = q[0] + tlx * 5,
        iy = q[1] + tly * 5,
        pr = drag && drag.kind == "icon" && drag.ii == i && !drag.moved;
      var LL = icoLight(ix, iy, pr);
      x.save();
      x.translate(ix, iy);
      if (pr) x.scale(0.92, 0.92);
      x.fillStyle = "#161616";
      x.beginPath();
      x.ellipse(0, 0, 40, 33, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 0.25 + 0.75 * LL;
      x.strokeStyle = LL > 0.5 ? ACC : "#fff";
      x.lineWidth = 1.6;
      x.stroke();
      x.globalAlpha = 0.4 + 0.6 * LL;
      x.scale(0.8, 0.8);
      glyph(a[1], 2.2);
      x.restore();
      x.globalAlpha = 0.22 + 0.78 * LL;
      T(a[0].toUpperCase(), ix, iy + 52, 16, "#fff");
      x.globalAlpha = 1;
    });
    musicStrip2();
  }
  // ---- backgrounds (from the old gallery)
  function bgList() {
    var L = [];
    BG.on.forEach(function (v, i) {
      if (v) L.push(i);
    });
    return L;
  }
  function bgSet(i) {
    if (i == BG.cur) return;
    BG.prev = BG.cur;
    BG.cur = i;
    BG.t = now;
    BG.last = Date.now();
  }
  function bgTick() {
    var L = bgList();
    if (!L.length) {
      bgSet(-1);
      return;
    }
    if (L.indexOf(BG.cur) < 0) {
      bgSet(L[0]);
      return;
    }
    if (L.length > 1 && Date.now() - BG.last > BGEV[BG.ev][1] * 1000)
      bgSet(L[(L.indexOf(BG.cur) + 1) % L.length]);
  }
  function drawBG(m) {
    m = m == null ? 1 : m;
    bgTick();
    var k = MOT ? cl((now - BG.t) / 2.5, 0, 1) : 1;
    if (k < 1 && BG.prev >= 0) {
      x.globalAlpha = (1 - k) * 0.34 * m;
      bgScene(BG.prev);
    }
    if (BG.cur >= 0) {
      x.globalAlpha = k * 0.34 * m;
      bgScene(BG.cur);
    }
    x.globalAlpha = 1;
  }
  function bgScene(k) {
    var t = MOT ? now : 0,
      G = H * 0.8,
      i,
      BA = x.globalAlpha;
    function A(a) {
      x.globalAlpha = BA * a;
    }
    x.save();
    x.lineWidth = 2.5;
    x.lineCap = "round";
    x.lineJoin = "round";
    function poly(P) {
      x.beginPath();
      P.forEach(function (q, j) {
        j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
      });
      x.stroke();
    }
    if (k == 0) {
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, G, 130, Math.PI, 0);
      x.stroke();
      for (i = 0; i < 4; i++) {
        var yy = G - 30 - i * 24,
          hw = Math.sqrt(Math.max(0, 130 * 130 - (G - yy) * (G - yy))) - 10;
        x.beginPath();
        x.moveTo(C - hw, yy);
        x.lineTo(C + hw, yy);
        x.stroke();
      }
      x.strokeStyle = "#fff";
      poly([
        [0, G - 70],
        [90, G - 230],
        [170, G - 130],
        [255, G - 320],
        [360, G - 160],
        [450, G - 260],
        [600, G - 80],
      ]);
      poly([
        [0, G],
        [600, G],
      ]);
      x.setLineDash([12, 14]);
      for (i = 0; i < 4; i++) {
        var hw2 = 150 - i * 32;
        poly([
          [C - hw2, G + 34 + i * 28],
          [C + hw2, G + 34 + i * 28],
        ]);
      }
      x.setLineDash([]);
    } else if (k == 1) {
      x.strokeStyle = "#fff";
      circ(440, H * 0.15, 30);
      x.stroke();
      for (i = 0; i < 9; i++) {
        x.strokeStyle = i % 2 ? ACC : "#fff";
        A(0.5 + 0.5 * (i / 9));
        x.beginPath();
        for (var X = 0; X <= 600; X += 8) {
          var Y = G - 250 + i * 42 + Math.sin(X / 40 + t * 1.1 + i) * 9;
          X == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      }
      A(1);
    } else if (k == 2) {
      for (i = 0; i < 170; i++) {
        var sx = rnd(i) * 600,
          sy = rnd(i + 99) * H,
          tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i));
        A(tw);
        x.fillStyle = i % 11 ? "#fff" : ACC;
        circ(sx, sy, 1 + rnd(i + 7) * 1.7);
        x.fill();
      }
      A(0.6);
      x.strokeStyle = "#fff";
      x.lineWidth = 1.5;
      poly([
        [150, H * 0.3],
        [215, H * 0.34],
        [275, H * 0.32],
        [330, H * 0.37],
        [380, H * 0.34],
      ]);
      var st = (t * 0.12) % 1;
      A(st < 0.25 ? 1 - st * 4 : 0);
      x.strokeStyle = ACC;
      x.lineWidth = 2.5;
      poly([
        [120 + st * 1400, H * 0.1 + st * 500],
        [85 + st * 1400, H * 0.1 + st * 500 - 14],
      ]);
      A(1);
    } else if (k == 3) {
      x.strokeStyle = "#fff";
      circ(450, H * 0.14, 24);
      x.stroke();
      var bx = -10;
      for (i = 0; bx < 610; i++) {
        var bw = 46 + rnd(i + 3) * 50,
          bh = 150 + rnd(i + 11) * 330;
        x.strokeStyle = "#fff";
        x.strokeRect(bx, G - bh, bw, bh);
        for (var wy = G - bh + 18; wy < G - 10; wy += 24)
          for (var wx = bx + 9; wx < bx + bw - 8; wx += 15) {
            if (rnd(wx * 7 + wy) > 0.6) {
              x.fillStyle = ACC;
              x.fillRect(wx, wy, 6, 8);
            }
          }
        bx += bw + 8;
      }
      poly([
        [0, G],
        [600, G],
      ]);
    } else {
      x.strokeStyle = ACC;
      circ(430, H * 0.2, 40);
      x.stroke();
      for (i = 0; i < 12; i++) {
        var tx = 10 + i * 52 + rnd(i) * 14,
          th = 170 + rnd(i + 20) * 190,
          sw = Math.sin(t * 0.8 + i) * 4;
        x.strokeStyle = "#fff";
        poly([
          [tx - 30, G],
          [tx + sw, G - th],
          [tx + 30, G],
          [tx - 30, G],
        ]);
        poly([
          [tx, G],
          [tx, G + 22],
        ]);
      }
      poly([
        [0, G + 22],
        [600, G + 22],
      ]);
    }
    x.restore();
    x.globalAlpha = BA;
  }
  function cbox(X, Y, on) {
    rr(X - 13, Y - 13, 26, 26, 6);
    if (on) {
      x.fillStyle = ACC;
      x.fill();
      x.strokeStyle = "#000";
      x.lineWidth = 3;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(X - 6, Y);
      x.lineTo(X - 1, Y + 5);
      x.lineTo(X + 7, Y - 5);
      x.stroke();
    } else {
      x.strokeStyle = "rgba(255,255,255,.5)";
      x.lineWidth = 2;
      x.stroke();
    }
  }
  function bgY(i) {
    return 215 + i * 118;
  }
  function bgpDraw() {
    T("BACKGROUNDS", C, 104, 30);
    T(
      "CHECK THE ONES YOU WANT ON YOUR HOME SCREEN",
      C,
      140,
      14,
      "rgba(255,255,255,.5)",
    );
    BGN.forEach(function (nm, i) {
      var y = bgY(i),
        on = BG.on[i];
      x.save();
      x.translate(150, y);
      x.scale(0.2, 0.2);
      x.translate(-C, -C);
      scene(i, 0);
      x.restore();
      x.strokeStyle = on ? ACC : "rgba(255,255,255,.22)";
      x.lineWidth = 2;
      circ(150, y, 47);
      x.stroke();
      TL(nm, 222, y, 28, on ? "#fff" : "rgba(255,255,255,.45)");
      cbox(462, y, on);
    });
    var y5 = bgY(5) + 6,
      n = bgList().length;
    T("CHANGE EVERY", C, y5 - 16, 18, "rgba(255,255,255,.6)");
    T(
      "<   " + BGEV[BG.ev][0] + "   >",
      C,
      y5 + 18,
      26,
      n > 1 ? "#fff" : "rgba(255,255,255,.35)",
    );
    T(
      n == 0
        ? "NONE ON · PLAIN BLACK HOME"
        : n == 1
          ? "ONE ON · STAYS PUT"
          : n + " ON · THEY TAKE TURNS",
      C,
      y5 + 60,
      14,
      "rgba(255,255,255,.45)",
    );
  }
  function bgpUp(p, d) {
    if (d.moved) return;
    for (var i = 0; i < 5; i++)
      if (Math.abs(p[1] - bgY(i)) < 55 && p[0] > 90 && p[0] < 510) {
        BG.on[i] = !BG.on[i];
        if (BG.on[i]) bgSet(i);
        tone(BG.on[i] ? 900 : 500, 0.05, 0.1, "square");
        saveUI();
        return;
      }
    var y5 = bgY(5) + 24;
    if (Math.abs(p[1] - y5) < 32 && Math.abs(p[0] - C) < 170) {
      BG.ev = (BG.ev + (p[0] < C ? BGEV.length - 1 : 1)) % BGEV.length;
      BG.last = Date.now();
      tone(700, 0.05, 0.08);
      saveUI();
    }
  }
  // ---- choose home icons
  function icY(i) {
    return 215 + i * 96;
  }
  function icDraw() {
    T("HOME ICONS", C, 104, 30);
    T(
      "PICK UP TO 4 · SETTINGS IS ALWAYS THERE",
      C,
      140,
      14,
      "rgba(255,255,255,.5)",
    );
    HOMEO.forEach(function (n, i) {
      var y = icY(i),
        on = !!HOMEI[n];
      x.save();
      x.translate(150, y);
      x.strokeStyle = on ? ACC : "rgba(255,255,255,.3)";
      x.lineWidth = 1.6;
      circ(0, 0, 31);
      x.stroke();
      x.globalAlpha = on ? 1 : 0.45;
      x.scale(0.74, 0.74);
      glyph(GLY[n]);
      x.restore();
      x.globalAlpha = 1;
      TL(n.toUpperCase(), 222, y, 28, on ? "#fff" : "rgba(255,255,255,.45)");
      cbox(462, y, on);
    });
    T(n2txt(), C, icY(6) + 10, 14, "rgba(255,255,255,.45)");
  }
  function n2txt() {
    var c = APPS[0].length - 1;
    return c == 0
      ? "JUST SETTINGS · VERY CALM"
      : c + " + SETTINGS ON YOUR HOME SCREEN";
  }
  function icUp(p, d) {
    if (d.moved) return;
    for (var i = 0; i < HOMEO.length; i++)
      if (Math.abs(p[1] - icY(i)) < 44 && p[0] > 90 && p[0] < 510) {
        var n = HOMEO[i];
        if (!HOMEI[n] && APPS[0].length - 1 >= 4) {
          say("UP TO 4 · TURN ONE OFF FIRST");
          tone(400, 0.08, 0.08);
          return;
        }
        HOMEI[n] = HOMEI[n] ? 0 : 1;
        layoutHome();
        tone(HOMEI[n] ? 900 : 500, 0.05, 0.1, "square");
        saveUI();
        return;
      }
  }
  // ---- settings: one place for everything
  ST.rows = [
    ["BRIGHTNESS", "sl", "bri"],
    ["VOLUME", "sl", "vol"],
    ["ACCENT COLOR", "sw"],
    ["BACKGROUNDS", "go", "Backgrounds"],
    ["HOME ICONS", "go", "Icons"],
    ["GAMES & FIDGETS", "go", "Games"],
    ["COMFORT", "go", "Comfort"],
    ["PHONE & CONNECTIONS", "go", "Phone"],
    ["BOOT SOUND", "tg", "hb"],
    ["TILT EFFECTS", "tg", "tilt"],
    ["SLEEP AFTER", "cy"],
    ["ABOUT", "go", "About"],
  ];
  ST.sy = 0;
  function stMax() {
    return Math.max(0, ST.bottom - 124 - LISTH(420));
  }
  function goSub(n) {
    if (n == "Backgrounds") {
      var c = bgList().length;
      return c ? c + " ON" : "OFF";
    }
    if (n == "Icons") return APPS[0].length - 1 + " + SETTINGS";
    if (n == "Games") {
      var c3 = 0;
      GL.forEach(function (g) {
        if (EN[g[1]]) c3++;
      });
      return c3 + " OF " + GL.length + " ON";
    }
    if (n == "Pip Outfits") return PIP_OUTFITS[CMP.outfit].label;
    if (n == "Phone") return wifi ? "ONLINE" : "OFFLINE";
    return "OPEN";
  }
  function stDraw() {
    T("SETTINGS", C, 100, 34);
    var top = 124,
      bottom = top + LISTH(420);
    x.save();
    x.beginPath();
    x.rect(0, top, W, bottom - top);
    x.clip();
    ST.groups.forEach(function (group) {
      var y = group.y - ST.sy;
      if (y > top - 20 && y < bottom + 20) TL(group.title, 50, y, 19, ACC);
    });
    ST.rows.forEach(function (r, i) {
      var y = stY(i);
      if (y < top - 38 || y > bottom + 38) return;
      rr(38, y - 29, 524, 58, 13);
      x.fillStyle = "#121212";
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.16)";
      x.lineWidth = 1;
      x.stroke();
      if (r[1] == "sl" || r[1] == "sw") {
        TL(r[0], 56, y - 12, 19, "#eee");
        if (r[1] == "sw") {
          swatches(y + 16);
          return;
        }
        var value = r[2] == "bri" ? BRI : VOL;
        TL(Math.round(value * 100) + "%", 542, y - 12, 17, ACC, "right");
        x.lineCap = "round";
        x.strokeStyle = "rgba(255,255,255,.3)";
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(200, y + 16);
        x.lineTo(400, y + 16);
        x.stroke();
        x.strokeStyle = ACC;
        x.beginPath();
        x.moveTo(200, y + 16);
        x.lineTo(200 + 200 * value, y + 16);
        x.stroke();
        x.fillStyle = "#fff";
        circ(200 + 200 * value, y + 16, 7);
        x.fill();
        return;
      }
      TL(r[0], 56, y, 21, "#eee");
      if (r[1] == "tg") {
        var on = r[2] == "hb" ? hbOn : r[2] == "comp" ? CMP.on : tiltOn;
        TL(on ? "ON" : "OFF", 542, y, 20, on ? ACC : "#aaa", "right");
      } else if (r[1] == "go") {
        TL(goSub(r[2]) + "  ›", 542, y, 17, "#bbb", "right");
      } else if (r[1] == "nm") {
        TL(CNAME + "  ›", 542, y, 17, "#bbb", "right");
      } else if (r[1] == "cy") {
        TL("‹  " + SLEEPS[sleepIdx] + "  ›", 542, y, 18, "#bbb", "right");
      }
    });
    x.restore();
    scrollBar(ST.sy, stMax(), 420);
  }
  function stMove(p, d, dx, dy) {
    if (d.sl) stSlide(p, d.row);
    else if (d.moved) {
      ST.sy = cl(ST.sy - dy, 0, stMax());
      SCR.t = now;
    }
  }
  function stUp(p, d) {
    if (d.sl) {
      if (ST.rows[d.row][2] == "vol") tone(880, 0.1, 0.2);
      return;
    }
    if (d.moved || d.row < 0) return;
    var r = ST.rows[d.row];
    if (r[1] == "sw") swatchHit(p, stY(d.row) + 16);
    else if (r[1] == "tg") {
      if (r[2] == "hb") hbOn = !hbOn;
      else if (r[2] == "comp") {
        CMP.on = !CMP.on;
        cmpSave();
      } else tiltOn = !tiltOn;
      tone(700, 0.05, 0.08);
    } else if (r[1] == "go") {
      openA.parent = "Settings";
      openA.n = r[2];
      tone(800, 0.05, 0.08);
    } else if (r[1] == "nm") {
      var nn = prompt("Name your companion", CNAME);
      if (nn && nn.trim()) {
        CNAME = nn.trim().toUpperCase().slice(0, 14);
        cmpSave();
        say("HI, " + CNAME + "!");
        tone(880, 0.08, 0.1);
      }
    } else if (r[1] == "sp") spTap();
    else if (r[1] == "cy") {
      sleepIdx = (sleepIdx + (p[0] < C ? 3 : 1)) % 4;
      tone(700, 0.05, 0.08);
    }
  }
  function dlTap(p) {}
  layoutHome();
  // ================= v4: more backgrounds, auto boot, long zipper, edge ball everywhere, full rack
  BGN = [
    "SUNSET",
    "OCEAN",
    "NIGHT SKY",
    "CITY",
    "FOREST",
    "RAIN",
    "AURORA",
    "DESERT",
    "SNOW",
    "PLANET",
    "FIREFLIES",
    "RETRO GRID",
  ];
  var BGF = [0.72, 0.6, 0.3, 0.66, 0.7, 0.5, 0.3, 0.7, 0.6, 0.36, 0.74, 0.66],
    BGP = { sy: 0 };
  BGEV.push(["NEVER", 0]);
  (function () {
    var on = [];
    for (var i = 0; i < BGN.length; i++) on.push(!!BG.on[i]);
    BG.on = on;
    try {
      var o = JSON.parse(
        localStorage.getItem(storageKey("breathe_ui")) || "null",
      );
      if (o) {
        if (o.bg)
          for (var j = 0; j < o.bg.length && j < BGN.length; j++)
            BG.on[j] = !!o.bg[j];
        BG.ev = o.ev2 != null ? o.ev2 : 4;
        if (o.cur != null && BG.on[o.cur]) {
          BG.cur = o.cur;
          BG.t = -9;
        }
      } else BG.ev = 4;
    } catch (e) {
      BG.ev = 4;
    }
  })();
  function saveUI() {
    lsSet(
      "breathe_ui",
      JSON.stringify({
        bg: BG.on,
        ev: BG.ev,
        ev2: BG.ev,
        cur: BG.cur,
        hi: HOMEI,
      }),
    );
  }
  function bgTick() {
    var L = bgList();
    if (!L.length) {
      bgSet(-1);
      return;
    }
    if (L.indexOf(BG.cur) < 0) {
      bgSet(L[0]);
      return;
    }
    var sec = BGEV[BG.ev][1];
    if (L.length > 1 && sec > 0 && Date.now() - BG.last > sec * 1000)
      bgSet(L[(L.indexOf(BG.cur) + 1) % L.length]);
  }
  function bgScene(k, lw) {
    lw = lw || 1;
    var t = MOT ? now : 0,
      G = H * 0.8,
      i,
      j,
      X,
      Y,
      BA = x.globalAlpha;
    function A(a) {
      x.globalAlpha = BA * a;
    }
    x.save();
    x.lineWidth = 2.5 * lw;
    x.lineCap = "round";
    x.lineJoin = "round";
    function poly(P) {
      x.beginPath();
      P.forEach(function (q, n) {
        n ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
      });
      x.stroke();
    }
    function stars(n, top, bot) {
      for (var s = 0; s < n; s++) {
        A(0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + s)));
        x.fillStyle = s % 11 ? "#fff" : ACC;
        circ(
          rnd(s) * 600,
          top + rnd(s + 99) * (bot - top),
          (1 + rnd(s + 7) * 1.7) * Math.sqrt(lw),
        );
        x.fill();
      }
      A(1);
    }
    if (k == 0) {
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, G, 130, Math.PI, 0);
      x.stroke();
      for (i = 0; i < 4; i++) {
        var yy = G - 30 - i * 24,
          hw = Math.sqrt(Math.max(0, 130 * 130 - (G - yy) * (G - yy))) - 10;
        poly([
          [C - hw, yy],
          [C + hw, yy],
        ]);
      }
      x.strokeStyle = "#fff";
      poly([
        [0, G - 70],
        [90, G - 230],
        [170, G - 130],
        [255, G - 320],
        [360, G - 160],
        [450, G - 260],
        [600, G - 80],
      ]);
      poly([
        [0, G],
        [600, G],
      ]);
      x.setLineDash([12, 14]);
      for (i = 0; i < 4; i++) {
        var hw2 = 150 - i * 32;
        poly([
          [C - hw2, G + 34 + i * 28],
          [C + hw2, G + 34 + i * 28],
        ]);
      }
      x.setLineDash([]);
    } else if (k == 1) {
      x.strokeStyle = "#fff";
      circ(440, H * 0.15, 30);
      x.stroke();
      for (i = 0; i < 9; i++) {
        x.strokeStyle = i % 2 ? ACC : "#fff";
        A(0.5 + 0.5 * (i / 9));
        x.beginPath();
        for (X = 0; X <= 600; X += 8) {
          Y = G - 250 + i * 42 + Math.sin(X / 40 + t * 1.1 + i) * 9;
          X == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      }
      A(1);
    } else if (k == 2) {
      stars(170, 0, H);
      A(0.6);
      x.strokeStyle = "#fff";
      x.lineWidth = 1.5 * lw;
      poly([
        [150, H * 0.3],
        [215, H * 0.34],
        [275, H * 0.32],
        [330, H * 0.37],
        [380, H * 0.34],
      ]);
      var st = (t * 0.12) % 1;
      A(st < 0.25 ? 1 - st * 4 : 0);
      x.strokeStyle = ACC;
      x.lineWidth = 2.5 * lw;
      poly([
        [120 + st * 1400, H * 0.1 + st * 500],
        [85 + st * 1400, H * 0.1 + st * 500 - 14],
      ]);
      A(1);
    } else if (k == 3) {
      x.strokeStyle = "#fff";
      circ(450, H * 0.14, 24);
      x.stroke();
      var bx = -10;
      for (i = 0; bx < 610; i++) {
        var bw = 46 + rnd(i + 3) * 50,
          bh = 150 + rnd(i + 11) * 330;
        x.strokeStyle = "#fff";
        x.strokeRect(bx, G - bh, bw, bh);
        for (var wy = G - bh + 18; wy < G - 10; wy += 24)
          for (var wx = bx + 9; wx < bx + bw - 8; wx += 15) {
            if (rnd(wx * 7 + wy) > 0.6) {
              x.fillStyle = ACC;
              x.fillRect(wx, wy, 6, 8);
            }
          }
        bx += bw + 8;
      }
      poly([
        [0, G],
        [600, G],
      ]);
    } else if (k == 4) {
      x.strokeStyle = ACC;
      circ(430, H * 0.2, 40);
      x.stroke();
      for (i = 0; i < 12; i++) {
        var tx = 10 + i * 52 + rnd(i) * 14,
          th = 170 + rnd(i + 20) * 190,
          sw = Math.sin(t * 0.8 + i) * 4;
        x.strokeStyle = "#fff";
        poly([
          [tx - 30, G],
          [tx + sw, G - th],
          [tx + 30, G],
          [tx - 30, G],
        ]);
        poly([
          [tx, G],
          [tx, G + 22],
        ]);
      }
      poly([
        [0, G + 22],
        [600, G + 22],
      ]);
    } else if (k == 5) {
      for (i = 0; i < 90; i++) {
        var sp = 600 + rnd(i + 5) * 500,
          yy2 = ((rnd(i + 9) * (H + 80) + t * sp) % (H + 80)) - 40,
          L = 26 + rnd(i + 2) * 30,
          X0 = ((((rnd(i) * 700 - yy2 * 0.25) % 700) + 700) % 700) - 50;
        A(0.35 + 0.5 * rnd(i + 3));
        x.strokeStyle = i % 7 ? "#fff" : ACC;
        x.lineWidth = 1.6 * lw;
        poly([
          [X0, yy2],
          [X0 - L * 0.25, yy2 + L],
        ]);
      }
      x.lineWidth = 2 * lw;
      for (j = 0; j < 3; j++) {
        var r = ((t * 0.6 + j * 0.33) % 1) * 60;
        A(1 - r / 60);
        x.strokeStyle = ACC;
        x.beginPath();
        x.ellipse(
          110 + j * 190,
          G + 50,
          Math.max(1, r),
          Math.max(1, r * 0.3),
          0,
          0,
          TAU,
        );
        x.stroke();
      }
      A(1);
      x.strokeStyle = "#fff";
      poly([
        [0, G + 20],
        [600, G + 20],
      ]);
    } else if (k == 6) {
      stars(60, 0, H * 0.6);
      for (j = 0; j < 4; j++) {
        var base = H * (0.2 + j * 0.06);
        x.strokeStyle = j % 2 ? "#fff" : ACC;
        A(j % 2 ? 0.45 : 0.85);
        x.beginPath();
        var pts = [];
        for (X = 0; X <= 600; X += 10) {
          Y =
            base +
            Math.sin(X / 90 + t * 0.4 + j) * 30 +
            Math.sin(X / 37 + t * 0.7 + j * 2) * 10;
          pts.push([X, Y]);
          X == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
        x.lineWidth = 1.5 * lw;
        pts.forEach(function (q, n) {
          if (n % 2) return;
          A(0.18 + 0.12 * Math.sin(q[0] / 50 + t + j));
          poly([
            [q[0], q[1]],
            [
              q[0],
              q[1] + 40 + 30 * Math.abs(Math.sin(q[0] / 50 + t * 0.6 + j)),
            ],
          ]);
        });
        x.lineWidth = 2.5 * lw;
      }
      A(1);
      x.strokeStyle = "#fff";
      poly([
        [0, G - 40],
        [120, G - 180],
        [210, G - 90],
        [330, G - 240],
        [450, G - 110],
        [600, G - 170],
      ]);
      poly([
        [0, G],
        [600, G],
      ]);
    } else if (k == 7) {
      x.strokeStyle = ACC;
      circ(410, G - 230, 70);
      x.stroke();
      stars(40, 0, H * 0.4);
      x.strokeStyle = "#fff";
      for (j = 0; j < 3; j++) {
        x.beginPath();
        for (X = 0; X <= 600; X += 8) {
          Y =
            G -
            130 +
            j * 85 -
            55 * Math.sin((X / 600) * Math.PI * 1.3 + j * 1.7);
          X == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      }
      var cx0 = 140,
        cy0 = G - 120;
      poly([
        [cx0, cy0],
        [cx0, cy0 - 110],
      ]);
      poly([
        [cx0, cy0 - 50],
        [cx0 - 26, cy0 - 50],
        [cx0 - 26, cy0 - 80],
      ]);
      poly([
        [cx0, cy0 - 70],
        [cx0 + 24, cy0 - 70],
        [cx0 + 24, cy0 - 96],
      ]);
    } else if (k == 8) {
      for (i = 0; i < 130; i++) {
        var fx = rnd(i) * 600 + Math.sin(t * 0.6 + i) * 14,
          fy = (rnd(i + 3) * H + t * (30 + rnd(i + 8) * 40)) % H;
        A(0.4 + 0.6 * rnd(i + 4));
        x.fillStyle = i % 13 ? "#fff" : ACC;
        circ(fx, fy, (1.5 + rnd(i + 6) * 2.5) * Math.sqrt(lw));
        x.fill();
      }
      A(1);
      x.strokeStyle = "#fff";
      x.beginPath();
      for (X = 0; X <= 600; X += 8) {
        Y = G - 40 - 50 * Math.sin((X / 600) * Math.PI + 0.4);
        X == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
      }
      x.stroke();
      for (i = 0; i < 3; i++) {
        var px0 = 90 + i * 190,
          py0 = G - 20 - rnd(i + 40) * 60;
        poly([
          [px0 - 34, py0],
          [px0, py0 - 110],
          [px0 + 34, py0],
          [px0 - 34, py0],
        ]);
        poly([
          [px0, py0],
          [px0, py0 + 18],
        ]);
      }
    } else if (k == 9) {
      stars(110, 0, H);
      var PX = 300,
        PY = H * 0.36,
        PR = 110,
        ra = -0.3;
      x.strokeStyle = ACC;
      x.beginPath();
      x.ellipse(PX, PY, 200, 42, ra, Math.PI, TAU);
      x.stroke();
      x.fillStyle = "#000";
      circ(PX, PY, PR);
      x.fill();
      x.strokeStyle = "#fff";
      circ(PX, PY, PR);
      x.stroke();
      x.save();
      circ(PX, PY, PR);
      x.clip();
      x.strokeStyle = ACC;
      A(0.45);
      for (i = -3; i <= 3; i++)
        poly([
          [PX - PR, PY + i * 30 + Math.sin(t * 0.3 + i) * 4],
          [PX + PR, PY + i * 30 - 12],
        ]);
      x.restore();
      A(1);
      x.strokeStyle = ACC;
      x.beginPath();
      x.ellipse(PX, PY, 200, 42, ra, 0, Math.PI);
      x.stroke();
      x.strokeStyle = "#fff";
      circ(PX + Math.cos(t * 0.2) * 270, PY + Math.sin(t * 0.2) * 90 + 120, 12);
      x.stroke();
    } else if (k == 10) {
      x.strokeStyle = "#fff";
      x.beginPath();
      x.arc(450, H * 0.15, 34, Math.PI * 0.6, Math.PI * 1.9);
      x.stroke();
      x.lineWidth = 1.5 * lw;
      A(0.55);
      for (X = 0; X <= 600; X += 7) {
        var bh2 = 20 + rnd(X) * 55;
        poly([
          [X, G + 40],
          [X + Math.sin(X + t * 1.2) * 6, G + 40 - bh2],
        ]);
      }
      for (i = 0; i < 26; i++) {
        var ffx = 300 + Math.sin(t * 0.3 * (1 + rnd(i)) + i * 7) * 280,
          ffy = G - 60 - rnd(i + 2) * H * 0.45 + Math.sin(t * 0.5 + i) * 30,
          tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 3);
        A(0.25 * tw);
        x.fillStyle = ACC;
        circ(ffx, ffy, 10 * Math.sqrt(lw));
        x.fill();
        A(tw);
        x.fillStyle = "#fff";
        circ(ffx, ffy, 2.5 * Math.sqrt(lw));
        x.fill();
      }
      A(1);
    } else {
      var hz = H * 0.6;
      stars(60, 0, hz - 40);
      x.strokeStyle = ACC;
      x.beginPath();
      x.arc(C, hz, 120, Math.PI, 0);
      x.stroke();
      for (i = 0; i < 5; i++) {
        var y3 = hz - 12 - i * 20,
          hw3 = Math.sqrt(Math.max(0, 120 * 120 - (hz - y3) * (hz - y3)));
        poly([
          [C - hw3, y3],
          [C + hw3, y3],
        ]);
      }
      x.strokeStyle = "#fff";
      poly([
        [0, hz],
        [600, hz],
      ]);
      A(0.7);
      x.strokeStyle = ACC;
      for (j = -10; j <= 10; j++)
        poly([
          [C + j * 22, hz],
          [C + j * 150, H + 20],
        ]);
      var m = (t * 0.5) % 1;
      for (i = 0; i < 14; i++) {
        var f = (i + m) / 14;
        Y = hz + (H + 20 - hz) * f * f;
        poly([
          [0, Y],
          [600, Y],
        ]);
      }
      A(1);
    }
    x.restore();
    x.globalAlpha = BA;
  }
  function bgY(i) {
    return 215 + i * 100 - BGP.sy;
  }
  function bgMax() {
    return Math.max(0, 215 + BGN.length * 100 + 90 - 124 - LISTH(420));
  }
  function bgpDraw() {
    T("BACKGROUNDS", C, 104, 30);
    T(
      "CHECK THE ONES YOU WANT · TAP A NAME TO SHOW IT NOW",
      C,
      140,
      13,
      "rgba(255,255,255,.5)",
    );
    x.save();
    x.beginPath();
    x.rect(0, 160, W, LISTH(420) - 36);
    x.clip();
    BGN.forEach(function (nm, i) {
      var y = bgY(i),
        on = BG.on[i];
      if (y < 110 || y > H) return;
      x.save();
      circ(150, y, 44);
      x.clip();
      x.fillStyle = "#000";
      x.fillRect(100, y - 50, 100, 100);
      x.translate(150, y);
      x.scale(0.2, 0.2);
      x.translate(-C, -H * BGF[i]);
      bgScene(i, 3);
      x.restore();
      x.strokeStyle = on ? ACC : "rgba(255,255,255,.22)";
      x.lineWidth = 2;
      circ(150, y, 45);
      x.stroke();
      TL(
        nm,
        222,
        y - (BG.cur == i ? 9 : 0),
        27,
        on ? "#fff" : "rgba(255,255,255,.45)",
      );
      if (BG.cur == i) TL("SHOWING", 222, y + 18, 13, ACC);
      cbox(462, y, on);
    });
    var y5 = bgY(BGN.length) + 6,
      n = bgList().length,
      ev = BGEV[BG.ev];
    T("CHANGE", C, y5 - 16, 18, "rgba(255,255,255,.6)");
    T(
      "<   " + (ev[1] ? "EVERY " + ev[0] : "NEVER · STAY ON ONE") + "   >",
      C,
      y5 + 18,
      24,
      n > 1 ? "#fff" : "rgba(255,255,255,.35)",
    );
    T(
      n == 0
        ? "NONE ON · PLAIN BLACK"
        : n == 1 || !ev[1]
          ? "STAYS ON ONE UNTIL YOU CHANGE IT"
          : n + " ON · THEY TAKE TURNS",
      C,
      y5 + 58,
      14,
      "rgba(255,255,255,.45)",
    );
    x.restore();
    scrollBar(BGP.sy, bgMax(), 420);
  }
  function bgpMove(p, d, dx, dy) {
    if (d.moved) {
      BGP.sy = cl(BGP.sy - dy, 0, bgMax());
      SCR.t = now;
    }
  }
  function bgpUp(p, d) {
    if (d.moved || p[1] < 160) return;
    for (var i = 0; i < BGN.length; i++)
      if (Math.abs(p[1] - bgY(i)) < 48 && p[0] > 90 && p[0] < 510) {
        if (p[0] >= 405) {
          BG.on[i] = !BG.on[i];
          if (BG.on[i]) bgSet(i);
          tone(BG.on[i] ? 900 : 500, 0.05, 0.1, "square");
        } else {
          BG.on[i] = true;
          bgSet(i);
          BG.last = Date.now();
          tone(800, 0.06, 0.1);
          say(BGN[i] + " · ON");
        }
        saveUI();
        return;
      }
    var y5 = bgY(BGN.length) + 24;
    if (Math.abs(p[1] - y5) < 32 && Math.abs(p[0] - C) < 200) {
      BG.ev = (BG.ev + (p[0] < C ? BGEV.length - 1 : 1)) % BGEV.length;
      BG.last = Date.now();
      tone(700, 0.05, 0.08);
      saveUI();
    }
  }
  APP.Backgrounds = { d: bgpDraw, mv: bgpMove, up: bgpUp };
  var _bgset = bgSet;
  bgSet = function (i) {
    if (i == BG.cur) return;
    _bgset(i);
    try {
      saveUI();
    } catch (e) {}
  };
  // ---- edge ball reacts to touch on every page
  function fleeF(fx, fy) {
    var P = perim(46),
      bi = 0,
      bd = 1e9;
    for (var i = 0; i < P.length; i++) {
      var dd =
        (P[i][0] - fx) * (P[i][0] - fx) + (P[i][1] - fy) * (P[i][1] - fy);
      if (dd < bd) {
        bd = dd;
        bi = i;
      }
    }
    var ta = (bi / (P.length - 1)) * TAU - Math.PI / 2;
    flee([C + Math.cos(ta) * 100, C + Math.sin(ta) * 100]);
  }
  // ---- longer zipper (full height)
  FULL.zip = 1;
  var _lh = layoutHome;
  layoutHome = function () {
    _lh();
    ZT = 190;
    ZB = Math.max(452, H - 250);
  };
  // ---- full rack: 15 balls
  var BCOL = [
    "#f2c200",
    "#1f5fd6",
    "#e0262b",
    "#6a2bb8",
    "#f07a12",
    "#1f9a4a",
    "#8a1c1c",
    "#111",
  ];
  function rack() {
    billPockets();
    var a = BTB(),
      cs = cueSpot(),
      ay = a.y0 + (a.y1 - a.y0) * 0.36,
      sp = 2 * BR + 1.5,
      order = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12],
      n = 0;
    balls = [{ x: cs[0], y: cs[1], vx: 0, vy: 0, cue: 1, inn: 0 }];
    for (var r = 0; r < 5; r++)
      for (var c = 0; c <= r; c++) {
        balls.push({
          x: C + (c - r / 2) * sp,
          y: ay - r * sp * 0.87,
          vx: 0,
          vy: 0,
          cue: 0,
          inn: 0,
          num: order[n++],
        });
      }
    clearT = -1;
  }
  function drawBall(b) {
    var nm = b.num;
    if (b.cue) {
      var g = x.createRadialGradient(b.x - 4, b.y - 5, 1, b.x, b.y, BR);
      g.addColorStop(0, "#fff");
      g.addColorStop(1, "#c9c9c9");
      x.fillStyle = g;
      circ(b.x, b.y, BR);
      x.fill();
      return;
    }
    var col = BCOL[(nm - 1) % 8];
    if (nm > 8) {
      x.fillStyle = "#eee";
      circ(b.x, b.y, BR);
      x.fill();
      x.save();
      circ(b.x, b.y, BR);
      x.clip();
      x.fillStyle = col;
      x.fillRect(b.x - BR, b.y - BR * 0.55, BR * 2, BR * 1.1);
      x.restore();
    } else {
      x.fillStyle = col;
      circ(b.x, b.y, BR);
      x.fill();
    }
    if (nm == 8) {
      x.strokeStyle = "rgba(255,255,255,.55)";
      x.lineWidth = 1.2;
      circ(b.x, b.y, BR);
      x.stroke();
    }
    x.fillStyle = "#fff";
    circ(b.x, b.y, 6.2);
    x.fill();
    x.font = FS(10);
    x.fillStyle = "#000";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(String(nm), b.x, b.y + 0.5);
    x.fillStyle = "rgba(255,255,255,.35)";
    circ(b.x - 5, b.y - 6, 2.6);
    x.fill();
  }
  // ---- automatic boot
  layoutHome();
  mode = "boot";
  bootT = performance.now() / 1000 + 0.25;
  played = 0;
  // ---- frame lines ripple and bend where you touch
  var FRP = [];
  function frameTouch(fx, fy) {
    if (!MOT) return;
    var P = perim(46),
      bi = 0,
      bd = 1e9;
    for (var i = 0; i < P.length; i++) {
      var dd =
        (P[i][0] - fx) * (P[i][0] - fx) + (P[i][1] - fy) * (P[i][1] - fy);
      if (dd < bd) {
        bd = dd;
        bi = i;
      }
    }
    var ed = Math.min(fx, W - fx, fy, H - fy);
    FRP.push({
      u: bi / (P.length - 1),
      t: now,
      A: (10 + 22 * Math.exp(-ed / 140)) * sk(),
    });
    if (FRP.length > 6) FRP.shift();
  }
  function frpDisp(u, Lp, lag) {
    var d = 0;
    for (var r = 0; r < FRP.length; r++) {
      var R = FRP[r],
        a = now - R.t - lag;
      if (a < 0) continue;
      var du = Math.abs(u - R.u);
      du = Math.min(du, 1 - du);
      var s = du * Lp,
        amp = R.A * Math.exp(-a * 1.5),
        front = a * 380;
      d += amp * Math.exp(-a * 5) * Math.exp(-(s * s) / (70 * 70));
      d +=
        amp *
        0.8 *
        Math.exp(-((s - front) * (s - front)) / (110 * 110)) *
        Math.sin((s - front) / 26);
    }
    return d;
  }
  function rippleGlow(i) {
    var g = VZ.k > 0.02 && spOn() ? 0.1 * VZ.k * bpmBeat() : 0;
    FRP.forEach(function (R) {
      g += 0.25 * Math.exp(-(now - R.t) * 3);
    });
    return g * (1 - i * 0.25);
  }
  function rippleRR(ins, ring) {
    for (var k = FRP.length - 1; k >= 0; k--)
      if (now - FRP[k].t > 3.5) FRP.splice(k, 1);
    if (!FRP.length) {
      frameRR(ins);
      return;
    }
    var P = perim(ins),
      n = P.length,
      Lp = 2 * (W - 2 * ins) + 2 * (H - 2 * ins),
      lag = ring * 0.06,
      sc = 1 - ring * 0.18;
    x.beginPath();
    for (var i = 0; i < n; i++) {
      var a = P[(i - 1 + n) % n],
        b = P[(i + 1) % n],
        tx = b[0] - a[0],
        ty = b[1] - a[1],
        tl = Math.hypot(tx, ty) || 1,
        nx = -ty / tl,
        ny = tx / tl,
        d = frpDisp(i / (n - 1), Lp, lag) * sc,
        X = P[i][0] + nx * d,
        Y = P[i][1] + ny * d;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.closePath();
  }
  // ================= v6: slower edge ball, shake bubbles, automatic Spotify, music wave, boot heartbeat
  // ---- shake to pop every bubble
  var SHK = { last: -9, n: 0, popped: false };
  window.addEventListener("devicemotion", function (e) {
    var a = e.acceleration,
      m;
    if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z);
    else {
      var g = e.accelerationIncludingGravity;
      if (!g || g.x == null) return;
      m = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.8);
    }
    var t = performance.now() / 1000;
    if (m > 12) {
      if (t - SHK.last > 0.9) SHK.n = 0;
      SHK.n++;
      SHK.last = t;
      if (
        SHK.n >= 3 &&
        !SHK.popped &&
        mode == "home" &&
        PG == "bub" &&
        !openA &&
        Math.abs(px - posOf()) < 0.05
      )
        popAll();
    }
  });
  function popAll() {
    SHK.popped = true;
    var c = 0;
    bub.forEach(function (b, i) {
      for (var j = 0; j < 10; j++) {
        var an = (j / 10) * TAU;
        parts.push({
          x: b.x + Math.cos(an) * b.r,
          y: b.y + Math.sin(an) * b.r,
          vx: Math.cos(an) * 4,
          vy: Math.sin(an) * 4,
          l: 1,
        });
      }
      popped++;
      if (c < 10) {
        (function (k) {
          setTimeout(function () {
            tone(650 + Math.random() * 600, 0.07, 0.16, "triangle", 1800);
          }, k * 40);
        })(c);
      }
      c++;
      bub[i] = newBub(H + b.r + Math.random() * 260);
    });
    haptic(80);
    say("POP! · STOP SHAKING AND THEY COME BACK");
  }
  function bubHold() {
    if (SHK.popped && now - SHK.last >= 0.8) SHK.popped = false;
    return SHK.popped;
  }
  // ---- Spotify: home shows it only while Spotify is open
  var VZ = { k: 0 };
  function bpmBeat() {
    var s = SPF.track || "",
      h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
    var per = 60 / (84 + (h % 44)),
      ph = (spPos() % per) / per;
    return Math.exp(-ph * 5);
  }
  function spOn() {
    return !!(SPF.tok && wifi && SPF.track);
  }
  function musicStrip2() {
    var tgt = spOn() && SPF.playing && MOT ? 1 : 0;
    VZ.k += (tgt - VZ.k) * 0.06;
    if (!spOn()) return;
    if (VZ.k > 0.02) {
      var y = HY.mus - 86,
        bt = bpmBeat();
      x.lineCap = "round";
      for (var L = 0; L < 3; L++) {
        x.strokeStyle = L == 1 ? "#fff" : ACC;
        x.globalAlpha = (L == 1 ? 0.35 : 0.7) * VZ.k;
        x.lineWidth = L == 1 ? 1.5 : 2.2;
        x.beginPath();
        for (var X = 40; X <= 560; X += 6) {
          var e = Math.sin(((X - 40) / 520) * Math.PI),
            A =
              (0.45 +
                0.55 *
                  Math.abs(
                    Math.sin(X * 0.021 + now * (2 + L * 0.7)) *
                      Math.sin(X * 0.007 - now * 1.3 + L),
                  )) *
              (0.55 + 0.45 * bt) *
              14 *
              e *
              VZ.k,
            Y = y + Math.sin(X * 0.05 + now * (4.5 + L * 1.3) + L * 2) * A;
          X == 40 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    musicStrip();
  }
  function homeHit(p) {
    var y = HY.mus;
    if (spOn() && Math.abs(p[1] - y) < 59 && p[0] > 30 && p[0] < 570) {
      if (hit(p, 398, y, 26)) {
        spCtl("prev");
        return true;
      }
      if (hit(p, 452, y, 30)) {
        spCtl(SPF.playing ? "pause" : "play");
        return true;
      }
      if (hit(p, 506, y, 26)) {
        spCtl("next");
        return true;
      }
      openNamed("Music", C, y);
      return true;
    }
    if (Math.abs(p[1] - HY.wx) < 24 && Math.abs(p[0] - C) < 250) {
      if (WX.temp == null && wifi) refreshWeather();
      else openNamed("Weather", C, HY.wx);
      return true;
    }
    return false;
  }
  var SPX = { t: -9 };
  function spSub() {
    if (!SPF.tok) return "TAP TO CONNECT · ONE TIME";
    if (now - SPX.t < 3) return "TAP AGAIN TO DISCONNECT";
    return SPF.track
      ? SPF.playing
        ? "CONNECTED · PLAYING"
        : "CONNECTED · PAUSED"
      : "CONNECTED · SHOWS WHEN SPOTIFY IS OPEN";
  }
  function spTap() {
    if (!SPF.tok) {
      spConnect();
      return;
    }
    if (now - SPX.t < 3) {
      spOff();
      SPX.t = -9;
      say("SPOTIFY DISCONNECTED");
      tone(500, 0.08, 0.1);
    } else {
      SPX.t = now;
      tone(700, 0.05, 0.08);
    }
  }

  // ---- boot: on its own when sound is allowed, otherwise one tap so the heartbeat plays
  mode = "off";
  (function () {
    var a = A();
    setTimeout(function () {
      if (mode != "off") return;
      if (a && a.state == "running") {
        mode = "boot";
        bootT = performance.now() / 1000 + 0.1;
        played = 0;
      }
    }, 150);
  })();
  // ---- Hop speeds up every 10 points
  function hopLv() {
    return Math.floor(dn.sc / 10) + 1;
  }
  function hopTarget() {
    return Math.min(420, 170 + (hopLv() - 1) * 32);
  }
  function hopLevelUp() {
    dn.lvT = now;
    [880, 1100, 1320, 1760].forEach(function (f, i) {
      setTimeout(function () {
        tone(f, 0.12, 0.12, "triangle");
      }, i * 70);
    });
    haptic([40, 40, 40]);
    if (typeof frameTouch == "function") frameTouch(C, 0);
  }
  // ================= v8: seven new games
  var GB = {};
  try {
    GB =
      JSON.parse(localStorage.getItem(storageKey("breathe_games")) || "{}") ||
      {};
  } catch (e) {
    GB = {};
  }
  function gbSave() {
    lsSet("breathe_games", JSON.stringify(GB));
  }
  function gBest(k, v, low) {
    var o = GB[k];
    if (o == null || (low ? v < o : v > o)) {
      GB[k] = v;
      gbSave();
      if (v > 0) pipQueue("best");
      return true;
    }
    return false;
  }
  var GCOL = [
      "#E3141B",
      "#1f8fff",
      "#22c55e",
      "#f5c518",
      "#a855f7",
      "#f97316",
      "#14b8a6",
    ],
    PENT = [
      261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5,
    ];
  function gTitle(t, sub) {
    T(t, C, 96, 40);
    if (sub) T(sub, C, 132, 20, "rgba(255,255,255,.7)");
  }
  function gBanner(t0, a, b) {
    var k = now - (t0 || -9);
    if (k < 0 || k > 1.8) return;
    x.globalAlpha = cl(Math.min(k * 6, (1.8 - k) * 2), 0, 1);
    var s = 1 + 0.25 * Math.exp(-k * 6);
    x.save();
    x.translate(C, H * 0.38);
    x.scale(s, s);
    T(a, 0, 0, 60, "#fff");
    if (b) T(b, 0, 44, 22, ACC);
    x.restore();
    x.globalAlpha = 1;
  }
  function gHint(s, y, sz, col) {
    T(s, C, y, sz || 24, col || "rgba(255,255,255,.85)");
  }
  function lvChime() {
    [880, 1100, 1320, 1760].forEach(function (f, i) {
      setTimeout(function () {
        tone(f, 0.12, 0.12, "triangle");
      }, i * 70);
    });
    haptic([40, 40, 40]);
  }
  function gBuzz() {
    tone(150, 0.25, 0.16, "sawtooth", 90);
    haptic(120);
  }
  function ease2(k) {
    return 1 - Math.pow(1 - k, 3);
  }

  // ---------- STACK
  var SK = {},
    SKH = 36;
  function skBase() {
    return H - 190;
  }
  function skReset() {
    SK = {
      bl: [{ x: 150, w: 300 }],
      cur: null,
      st: "ready",
      sc: 0,
      fall: [],
      cam: 0,
      combo: 0,
      ot: 0,
      dir: -1,
      lvT: -9,
    };
    skNext();
  }
  function skNext() {
    var t = SK.bl[SK.bl.length - 1];
    SK.dir = -SK.dir;
    SK.cur = {
      x: SK.dir > 0 ? 10 : 590 - t.w,
      w: t.w,
      sp: Math.min(560, 220 + SK.sc * 9),
    };
  }
  function skY(i) {
    return skBase() - i * SKH + SK.cam;
  }
  function skCol(i) {
    return (
      "hsl(" + ((350 + i * 13) % 360) + ",72%," + (50 + (i % 2) * 5) + "%)"
    );
  }
  function skU(dt) {
    var n = SK.bl.length,
      tg = Math.max(0, H * 0.42 - (skBase() - n * SKH));
    SK.cam += (tg - SK.cam) * Math.min(1, dt * 4);
    if (SK.st == "run" && SK.cur) {
      var c = SK.cur;
      c.x += c.sp * SK.dir * dt;
      if (c.x + c.w > 590) {
        c.x = 590 - c.w;
        SK.dir = -1;
      }
      if (c.x < 10) {
        c.x = 10;
        SK.dir = 1;
      }
    }
    for (var i = SK.fall.length - 1; i >= 0; i--) {
      var f = SK.fall[i];
      f.vy += 1500 * dt;
      f.y += f.vy * dt;
      f.r += f.wr * dt;
      if (f.y > H + 200) SK.fall.splice(i, 1);
    }
  }
  function skDrop() {
    var c = SK.cur,
      t = SK.bl[SK.bl.length - 1],
      n = SK.bl.length,
      y = skY(n);
    if (Math.abs(c.x - t.x) < 7) {
      c.x = t.x;
      SK.combo++;
    } else SK.combo = 0;
    var l = Math.max(c.x, t.x),
      r = Math.min(c.x + c.w, t.x + t.w);
    if (r - l <= 1) {
      SK.fall.push({
        x: c.x,
        w: c.w,
        y: y,
        vy: 0,
        r: 0,
        wr: (Math.random() - 0.5) * 3,
        i: n,
      });
      SK.cur = null;
      SK.st = "over";
      SK.ot = now;
      gBuzz();
      if (gBest("stack", SK.sc) && SK.sc > 0) say("NEW BEST · " + SK.sc);
      return;
    }
    if (c.x < l)
      SK.fall.push({
        x: c.x,
        w: l - c.x,
        y: y,
        vy: 0,
        r: 0,
        wr: -1.5 - Math.random(),
        i: n,
      });
    if (c.x + c.w > r)
      SK.fall.push({
        x: r,
        w: c.x + c.w - r,
        y: y,
        vy: 0,
        r: 0,
        wr: 1.5 + Math.random(),
        i: n,
      });
    SK.bl.push({ x: l, w: r - l });
    SK.sc++;
    if (SK.combo) {
      tone(PENT[Math.min(10, SK.combo + 3)], 0.2, 0.14, "triangle");
      if (SK.combo >= 2) say("PERFECT x" + SK.combo);
    } else tone(PENT[SK.sc % 8], 0.12, 0.12, "sine");
    if (SK.sc % 10 == 0) {
      SK.lvT = now;
      lvChime();
    }
    skNext();
  }
  function skTap() {
    if (SK.st == "ready") {
      SK.st = "run";
      tone(600, 0.05, 0.08);
      return;
    }
    if (SK.st == "over") {
      if (now - SK.ot > 0.6) {
        skReset();
        SK.st = "run";
      }
      return;
    }
    skDrop();
  }
  function skD() {
    gTitle("STACK", String(SK.sc));
    SK.bl.forEach(function (b, i) {
      var y = skY(i);
      if (y > H + SKH || y < -SKH) return;
      rr(b.x, y, b.w, SKH - 3, 7);
      x.fillStyle = skCol(i);
      x.fill();
      x.fillStyle = "rgba(255,255,255,.22)";
      rr(b.x + 4, y + 3, b.w - 8, 5, 3);
      x.fill();
    });
    if (SK.cur) {
      var n = SK.bl.length,
        y = skY(n),
        c = SK.cur;
      rr(c.x, y, c.w, SKH - 3, 7);
      x.fillStyle = skCol(n);
      x.fill();
      x.fillStyle = "rgba(255,255,255,.3)";
      rr(c.x + 4, y + 3, c.w - 8, 5, 3);
      x.fill();
    }
    SK.fall.forEach(function (f) {
      x.save();
      x.translate(f.x + f.w / 2, f.y + SKH / 2);
      x.rotate(f.r);
      rr(-f.w / 2, -SKH / 2, f.w, SKH - 3, 7);
      x.fillStyle = skCol(f.i);
      x.globalAlpha = 0.85;
      x.fill();
      x.restore();
      x.globalAlpha = 1;
    });
    x.shadowColor = "rgba(0,0,0,.9)";
    x.shadowBlur = 10;
    if (SK.st == "ready") gHint("TAP TO DROP · STACK IT HIGH", H * 0.3);
    if (SK.st == "over" && now - SK.ot > 0.6) {
      gHint("TAP TO STACK AGAIN", H * 0.3);
      gHint(
        "BEST " + (GB.stack || 0),
        H * 0.3 + 40,
        18,
        "rgba(255,255,255,.6)",
      );
    }
    x.shadowBlur = 0;
    x.shadowColor = "transparent";
    gBanner(SK.lvT, SK.sc + " HIGH", "KEEP GOING");
  }

  // ---------- SNAKE
  var SN = {};
  function snReset() {
    var a = ARN(),
      cy = a.y1 - 220;
    SN = {
      pts: [[C, cy]],
      hx: C,
      hy: cy,
      ang: -Math.PI / 2,
      len: 150,
      st: "ready",
      sc: 0,
      food: null,
      tg: null,
      ot: 0,
      lvT: -9,
    };
    snFood();
  }
  function snLv() {
    return Math.floor(SN.sc / 10) + 1;
  }
  function snSpd() {
    return Math.min(340, 125 + (snLv() - 1) * 24);
  }
  function inArena(px0, py0, m) {
    var a = ARN(),
      r = a.r,
      cx = cl(px0, a.x0 + r, a.x1 - r),
      cy = cl(py0, a.y0 + r, a.y1 - r);
    return Math.hypot(px0 - cx, py0 - cy) <= r - m;
  }
  function snFood() {
    var a = ARN();
    for (var k = 0; k < 60; k++) {
      var fx = a.x0 + 55 + Math.random() * (a.x1 - a.x0 - 110),
        fy = a.y0 + 55 + Math.random() * (a.y1 - a.y0 - 110),
        ok = true;
      for (var i = 0; i < SN.pts.length; i += 3)
        if (Math.hypot(SN.pts[i][0] - fx, SN.pts[i][1] - fy) < 45) {
          ok = false;
          break;
        }
      if (ok) {
        SN.food = [fx, fy, now];
        return;
      }
    }
    SN.food = [C, (a.y0 + a.y1) / 2, now];
  }
  function snOver() {
    SN.st = "over";
    SN.ot = now;
    gBuzz();
    if (gBest("snake", SN.sc) && SN.sc > 0) say("NEW BEST · " + SN.sc);
  }
  function snU(dt) {
    if (SN.st != "run") return;
    if (SN.tg) {
      var dx = SN.tg[0] - SN.hx,
        dy = SN.tg[1] - SN.hy;
      if (Math.hypot(dx, dy) > 16) {
        var df = nrm(Math.atan2(dy, dx) - SN.ang),
          mx = 4.4 * dt;
        SN.ang += cl(df, -mx, mx);
      }
    }
    var s = snSpd() * dt;
    SN.hx += Math.cos(SN.ang) * s;
    SN.hy += Math.sin(SN.ang) * s;
    SN.pts.unshift([SN.hx, SN.hy]);
    var L = 0,
      i;
    for (i = 1; i < SN.pts.length; i++) {
      L += Math.hypot(
        SN.pts[i][0] - SN.pts[i - 1][0],
        SN.pts[i][1] - SN.pts[i - 1][1],
      );
      if (L > SN.len) {
        SN.pts.length = i + 1;
        break;
      }
    }
    if (!inArena(SN.hx, SN.hy, 12)) {
      snOver();
      return;
    }
    L = 0;
    for (i = 1; i < SN.pts.length; i++) {
      L += Math.hypot(
        SN.pts[i][0] - SN.pts[i - 1][0],
        SN.pts[i][1] - SN.pts[i - 1][1],
      );
      if (
        L > 80 &&
        Math.hypot(SN.pts[i][0] - SN.hx, SN.pts[i][1] - SN.hy) < 14
      ) {
        snOver();
        return;
      }
    }
    if (SN.food && Math.hypot(SN.food[0] - SN.hx, SN.food[1] - SN.hy) < 27) {
      SN.sc++;
      SN.len += 30;
      tone(PENT[SN.sc % 8], 0.1, 0.12, "triangle");
      if (SN.sc % 10 == 0) {
        SN.lvT = now;
        lvChime();
      }
      snFood();
    }
  }
  function snDn(p) {
    if (SN.st == "ready") {
      SN.st = "run";
      tone(600, 0.05, 0.08);
    } else if (SN.st == "over") {
      if (now - SN.ot > 0.6) {
        snReset();
        SN.st = "run";
      } else return;
    }
    SN.tg = p.slice();
  }
  function snD() {
    var a = ARN();
    x.strokeStyle = "rgba(255,255,255,.55)";
    x.lineWidth = 2.5;
    arenaRR(a);
    x.stroke();
    gTitle("SNAKE", SN.sc + "   ·   LEVEL " + snLv());
    if (SN.food) {
      var pu = 1 + 0.12 * Math.sin((now - SN.food[2]) * 5);
      x.fillStyle = ACC;
      x.globalAlpha = 0.25;
      circ(SN.food[0], SN.food[1], 18 * pu);
      x.fill();
      x.globalAlpha = 1;
      x.fillStyle = "#fff";
      circ(SN.food[0], SN.food[1], 9 * pu);
      x.fill();
    }
    if (SN.pts.length > 1) {
      x.lineCap = "round";
      x.lineJoin = "round";
      x.beginPath();
      SN.pts.forEach(function (q, i) {
        i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]);
      });
      x.strokeStyle = ACC;
      x.lineWidth = 24;
      x.stroke();
      x.strokeStyle = "rgba(255,255,255,.18)";
      x.lineWidth = 8;
      x.stroke();
    }
    x.fillStyle = SN.st == "over" ? "#888" : "#fff";
    circ(SN.hx, SN.hy, 14);
    x.fill();
    var ex = Math.cos(SN.ang),
      ey = Math.sin(SN.ang);
    x.fillStyle = "#000";
    [-1, 1].forEach(function (sd) {
      circ(SN.hx + ex * 5 - ey * 6 * sd, SN.hy + ey * 5 + ex * 6 * sd, 2.6);
      x.fill();
    });
    if (SN.tg && SN.st == "run") {
      x.strokeStyle = "rgba(255,255,255,.25)";
      x.lineWidth = 2;
      circ(SN.tg[0], SN.tg[1], 22);
      x.stroke();
    }
    if (SN.st == "ready") gHint("DRAG TO STEER · TAP TO START", H * 0.45);
    if (SN.st == "over" && now - SN.ot > 0.6) {
      gHint("TAP TO PLAY AGAIN", H * 0.45);
      gHint(
        "BEST " + (GB.snake || 0),
        H * 0.45 + 40,
        18,
        "rgba(255,255,255,.6)",
      );
    }
    gBanner(SN.lvT, "LEVEL " + snLv(), "FASTER");
  }

  // ---------- BREAKOUT
  var BK = {},
    BKPW = 112;
  function bkReset() {
    BK = {
      lv: 1,
      sc: 0,
      lives: 3,
      st: "ready",
      ot: 0,
      lvT: -9,
      px: C,
      held: true,
    };
    bkBricks();
    bkBall();
  }
  function bkBricks() {
    var a = ARN(),
      cols = 7,
      rows = Math.min(9, 5 + Math.floor((BK.lv - 1) / 2)),
      bw = (a.x1 - a.x0 - 40) / cols;
    BK.br = [];
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        BK.br.push({
          x: a.x0 + 20 + c * bw + 3,
          y: a.y0 + 70 + r * 30,
          w: bw - 6,
          h: 22,
          r: r,
        });
  }
  function bkPY() {
    return ARN().y1 - 60;
  }
  function bkBall() {
    BK.held = true;
    BK.b = { x: BK.px, y: bkPY() - 20, vx: 0, vy: 0 };
  }
  function bkSpd() {
    return Math.min(820, 430 + (BK.lv - 1) * 55);
  }
  function bkLaunch() {
    if (!BK.held) return;
    BK.held = false;
    var an = (Math.random() - 0.5) * 0.7,
      s = bkSpd();
    BK.b.vx = Math.sin(an) * s;
    BK.b.vy = -Math.cos(an) * s;
    tone(700, 0.05, 0.08);
  }
  function bkU(dt) {
    var a = ARN();
    BK.px = cl(BK.px, a.x0 + BKPW / 2 + 8, a.x1 - BKPW / 2 - 8);
    var b = BK.b;
    if (BK.st != "run" || BK.held) {
      b.x = BK.px;
      b.y = bkPY() - 20;
      return;
    }
    var h = dt / 4;
    for (var s = 0; s < 4; s++) {
      b.x += b.vx * h;
      b.y += b.vy * h;
      if (b.y > a.y1 - 16) {
        BK.lives--;
        gBuzz();
        if (BK.lives <= 0) {
          BK.st = "over";
          BK.ot = now;
          if (gBest("brk", BK.sc) && BK.sc > 0) say("NEW BEST · " + BK.sc);
        } else {
          say(BK.lives == 1 ? "1 BALL LEFT" : BK.lives + " BALLS LEFT");
          bkBall();
        }
        return;
      }
      var ah = arenaHit(b, 9, a);
      if (ah && ah.dot > 0) {
        b.vx -= 2 * ah.dot * ah.nx;
        b.vy -= 2 * ah.dot * ah.ny;
        tone(900, 0.02, 0.05, "triangle");
      }
      var py = bkPY();
      if (
        b.vy > 0 &&
        b.y + 9 >= py - 7 &&
        b.y - 9 <= py + 7 &&
        Math.abs(b.x - BK.px) < BKPW / 2 + 9
      ) {
        var off = cl((b.x - BK.px) / (BKPW / 2), -1, 1),
          an = off * 1.05,
          sp = Math.hypot(b.vx, b.vy);
        b.vx = Math.sin(an) * sp;
        b.vy = -Math.abs(Math.cos(an) * sp);
        b.y = py - 16;
        tone(520, 0.05, 0.1, "triangle");
      }
      for (var i = BK.br.length - 1; i >= 0; i--) {
        var q = BK.br[i],
          cx = cl(b.x, q.x, q.x + q.w),
          cy = cl(b.y, q.y, q.y + q.h);
        if (Math.hypot(b.x - cx, b.y - cy) < 9) {
          var ox = Math.min(Math.abs(b.x - q.x), Math.abs(b.x - q.x - q.w)),
            oy = Math.min(Math.abs(b.y - q.y), Math.abs(b.y - q.y - q.h));
          if (ox < oy) b.vx = -b.vx;
          else b.vy = -b.vy;
          BK.br.splice(i, 1);
          BK.sc += 10;
          tone(PENT[(8 - q.r + 11) % 11], 0.08, 0.12, "triangle");
          break;
        }
      }
      var sp2 = Math.hypot(b.vx, b.vy);
      if (Math.abs(b.vy) < sp2 * 0.25) {
        b.vy = (b.vy < 0 ? -1 : 1) * sp2 * 0.25;
        b.vx = (b.vx < 0 ? -1 : 1) * Math.sqrt(sp2 * sp2 - b.vy * b.vy);
      }
      if (!BK.br.length) {
        BK.lv++;
        BK.lvT = now;
        lvChime();
        bkBricks();
        bkBall();
        return;
      }
    }
  }
  function bkDn(p, d) {
    BK.px = p[0];
    if (BK.st == "ready") {
      BK.st = "run";
      d.nolaunch = 1;
      tone(600, 0.05, 0.08);
    } else if (BK.st == "over") {
      if (now - BK.ot > 0.6) {
        bkReset();
        BK.st = "run";
      }
      d.nolaunch = 1;
    }
  }
  function bkUp(p, d) {
    if (!d.moved && !d.nolaunch && BK.held && BK.st == "run") bkLaunch();
  }
  function bkD() {
    var a = ARN();
    x.strokeStyle = "rgba(255,255,255,.55)";
    x.lineWidth = 2.5;
    arenaRR(a);
    x.stroke();
    gTitle("BREAKOUT", BK.sc + "   ·   LEVEL " + BK.lv);
    for (var i = 0; i < 3; i++) {
      x.fillStyle = i < BK.lives ? ACC : "rgba(255,255,255,.18)";
      circ(a.x1 - 40 - i * 22, a.y0 + 30, 6);
      x.fill();
    }
    BK.br.forEach(function (q) {
      rr(q.x, q.y, q.w, q.h, 6);
      x.fillStyle = GCOL[q.r % GCOL.length];
      x.fill();
      x.fillStyle = "rgba(255,255,255,.22)";
      rr(q.x + 3, q.y + 3, q.w - 6, 4, 2);
      x.fill();
    });
    var py = bkPY();
    rr(BK.px - BKPW / 2, py - 7, BKPW, 14, 7);
    x.fillStyle = "#fff";
    x.fill();
    x.fillStyle = "#fff";
    circ(BK.b.x, BK.b.y, 9);
    x.fill();
    x.strokeStyle = ACC;
    x.lineWidth = 2;
    circ(BK.b.x, BK.b.y, 9);
    x.stroke();
    if (BK.st == "ready") gHint("DRAG TO MOVE · TAP TO LAUNCH", H * 0.58);
    else if (BK.st == "run" && BK.held)
      gHint("TAP TO LAUNCH", H * 0.58, 20, "rgba(255,255,255,.6)");
    if (BK.st == "over" && now - BK.ot > 0.6) {
      gHint("TAP TO PLAY AGAIN", H * 0.58);
      gHint("BEST " + (GB.brk || 0), H * 0.58 + 40, 18, "rgba(255,255,255,.6)");
    }
    gBanner(BK.lvT, "LEVEL " + BK.lv, "FASTER BALL");
  }

  // ---------- SIMON
  var SM = {},
    SMC = ["#22c55e", "#E3141B", "#f5c518", "#1f8fff"],
    SMF = [329.6, 261.6, 392, 196];
  function smReset() {
    SM = { seq: [], st: "ready", i: 0, lit: -1, litT: 0, t: 0, sc: 0, ot: 0 };
  }
  function smCY() {
    return H * 0.5;
  }
  function smPad(p) {
    var dx = p[0] - C,
      dy = p[1] - smCY(),
      d = Math.hypot(dx, dy);
    if (d < 85 || d > 255) return -1;
    return (dy < 0 ? 0 : 2) + (dx < 0 ? 0 : 1);
  }
  function smLight(k, dur) {
    SM.lit = k;
    SM.litT = now + dur;
    tone(SMF[k], dur + 0.05, 0.16, "triangle");
  }
  function smAdd() {
    SM.seq.push(Math.floor(Math.random() * 4));
    SM.st = "show";
    SM.i = 0;
    SM.t = now + 0.7;
  }
  function smU() {
    if (SM.lit >= 0 && now > SM.litT) SM.lit = -1;
    if (SM.st == "show" && now >= SM.t) {
      if (SM.i < SM.seq.length) {
        var dur = Math.max(0.2, 0.42 - SM.seq.length * 0.012);
        smLight(SM.seq[SM.i], dur);
        SM.i++;
        SM.t = now + dur + 0.16;
      } else {
        SM.st = "input";
        SM.i = 0;
      }
    }
    if (SM.st == "next" && now >= SM.t) smAdd();
  }
  function smTap(p) {
    if (SM.st == "ready" || SM.st == "over") {
      if (SM.st == "over" && now - SM.ot < 0.6) return;
      smReset();
      smAdd();
      tone(600, 0.05, 0.08);
      return;
    }
    if (SM.st != "input") return;
    var k = smPad(p);
    if (k < 0) return;
    if (k == SM.seq[SM.i]) {
      smLight(k, 0.25);
      SM.i++;
      if (SM.i >= SM.seq.length) {
        SM.sc = SM.seq.length;
        SM.st = "next";
        SM.t = now + 0.8;
        if (SM.sc % 5 == 0) {
          say("NICE · " + SM.sc + " IN A ROW");
          lvChime();
        }
      }
    } else {
      SM.lit = k;
      SM.litT = now + 0.4;
      gBuzz();
      SM.st = "over";
      SM.ot = now;
      SM.sc = SM.seq.length - 1;
      if (gBest("simon", SM.sc) && SM.sc > 0) say("NEW BEST · " + SM.sc);
    }
  }
  function smD() {
    var cy = smCY(),
      R0 = 88,
      R1 = 250,
      g = 0.05,
      A0 = [Math.PI, Math.PI * 1.5, Math.PI * 0.5, 0];
    gTitle(
      "SIMON",
      SM.seq.length ? "ROUND " + SM.seq.length : "WATCH · THEN REPEAT",
    );
    for (var k = 0; k < 4; k++) {
      var a0 = A0[k] + g,
        a1 = A0[k] + Math.PI / 2 - g,
        on = SM.lit == k;
      x.beginPath();
      x.arc(C, cy, R1, a0, a1);
      x.arc(C, cy, R0, a1, a0, true);
      x.closePath();
      x.fillStyle = SMC[k];
      x.globalAlpha = on ? 1 : 0.26;
      if (on) {
        x.shadowColor = SMC[k];
        x.shadowBlur = 40;
      }
      x.fill();
      x.shadowBlur = 0;
      x.shadowColor = "transparent";
      x.globalAlpha = 1;
      x.strokeStyle = on ? "#fff" : "rgba(255,255,255,.25)";
      x.lineWidth = 2;
      x.stroke();
    }
    x.fillStyle = "#000";
    circ(C, cy, R0 - 8);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.4)";
    x.lineWidth = 2;
    circ(C, cy, R0 - 8);
    x.stroke();
    var lab =
      SM.st == "ready"
        ? "START"
        : SM.st == "show"
          ? "WATCH"
          : SM.st == "input"
            ? "YOU"
            : SM.st == "next"
              ? "NICE"
              : "AGAIN?";
    T(
      lab,
      C,
      cy + 2,
      lab.length > 4 ? 30 : 36,
      SM.st == "input" ? ACC : "#fff",
    );
    if (SM.st == "over" && now - SM.ot > 0.6) {
      gHint("YOU GOT " + SM.sc + " · TAP TO TRY AGAIN", cy + R1 + 60, 22);
    } else if (SM.st == "ready") gHint("TAP TO START", cy + R1 + 60, 22);
    gHint(
      "BEST " + (GB.simon || 0),
      cy + R1 + 100,
      18,
      "rgba(255,255,255,.55)",
    );
  }

  // ---------- 2048
  var G4 = { t: [], sc: 0, over: false, won: false },
    G4C = [
      "#2b2b2b",
      "#3d2b2b",
      "#5c2a2a",
      "#7d2626",
      "#9e2121",
      "#bd1c1c",
      "#d6181b",
      "#E3141B",
      "#f04e1a",
      "#f58a1f",
      "#f5b324",
      "#f5d02a",
      "#ffffff",
    ];
  function g4Save() {
    GB.g4 = {
      t: G4.t
        .filter(function (q) {
          return !q.dead;
        })
        .map(function (q) {
          return [q.v, q.r, q.c];
        }),
      sc: G4.sc,
      won: G4.won,
    };
    gbSave();
  }
  function g4New() {
    G4 = { t: [], sc: 0, over: false, won: false };
    g4Spawn(0);
    g4Spawn(0);
    g4Save();
  }
  function g4Load() {
    if (GB.g4 && GB.g4.t && GB.g4.t.length) {
      G4 = { t: [], sc: GB.g4.sc || 0, over: false, won: !!GB.g4.won };
      GB.g4.t.forEach(function (a) {
        G4.t.push({
          v: a[0],
          dv: a[0],
          r: a[1],
          c: a[2],
          pr: a[1],
          pc: a[2],
          t0: -9,
          born: -9,
          pop: -9,
        });
      });
      G4.over = !g4CanMove();
    } else g4New();
  }
  function g4At(r, c) {
    for (var i = 0; i < G4.t.length; i++) {
      var q = G4.t[i];
      if (!q.dead && q.r == r && q.c == c) return q;
    }
    return null;
  }
  function g4Spawn(dl) {
    var e = [];
    for (var r = 0; r < 4; r++)
      for (var c = 0; c < 4; c++) if (!g4At(r, c)) e.push([r, c]);
    if (!e.length) return;
    var s = e[Math.floor(Math.random() * e.length)],
      v = Math.random() < 0.9 ? 2 : 4;
    G4.t.push({
      v: v,
      dv: v,
      r: s[0],
      c: s[1],
      pr: s[0],
      pc: s[1],
      t0: -9,
      born: now + (dl || 0),
      pop: -9,
    });
  }
  function g4CanMove() {
    for (var r = 0; r < 4; r++)
      for (var c = 0; c < 4; c++) {
        var q = g4At(r, c);
        if (!q) return true;
        var a = g4At(r, c + 1),
          b = g4At(r + 1, c);
        if ((a && a.v == q.v) || (b && b.v == q.v)) return true;
      }
    return false;
  }
  function g4Move(dir) {
    G4.t = G4.t.filter(function (q) {
      return !q.dead;
    });
    var moved = false,
      gain = 0;
    G4.t.forEach(function (q) {
      q.pr = q.r;
      q.pc = q.c;
      q.t0 = now;
      q.mg = false;
      q.dv = q.v;
    });
    for (var L = 0; L < 4; L++) {
      var line = [];
      for (var k = 0; k < 4; k++) {
        var r, c;
        if (dir < 2) {
          r = L;
          c = dir == 0 ? k : 3 - k;
        } else {
          c = L;
          r = dir == 2 ? k : 3 - k;
        }
        var q = g4At(r, c);
        if (q) line.push(q);
      }
      var pos = 0,
        prev = null;
      line.forEach(function (q) {
        if (prev && prev.v == q.v && !prev.mg) {
          q.r = prev.r;
          q.c = prev.c;
          q.dead = true;
          prev.v *= 2;
          prev.mg = true;
          prev.pop = now + 0.12;
          gain += prev.v;
          moved = true;
        } else {
          var r2, c2;
          if (dir < 2) {
            r2 = L;
            c2 = dir == 0 ? pos : 3 - pos;
          } else {
            c2 = L;
            r2 = dir == 2 ? pos : 3 - pos;
          }
          if (q.r != r2 || q.c != c2) moved = true;
          q.r = r2;
          q.c = c2;
          pos++;
          prev = q;
        }
      });
    }
    if (!moved) {
      tone(300, 0.04, 0.05);
      return;
    }
    haptic(gain ? 24 : 10);
    G4.sc += gain;
    g4Spawn(0.13);
    if (gain)
      tone(
        PENT[Math.min(10, Math.round(Math.log2(gain)))],
        0.12,
        0.12,
        "triangle",
      );
    else tone(520, 0.04, 0.06);
    if (
      !G4.won &&
      G4.t.some(function (q) {
        return !q.dead && q.v >= 2048;
      })
    ) {
      G4.won = true;
      say("2048! YOU DID IT");
      lvChime();
    }
    gBest("g2048", G4.sc);
    G4.over = !g4CanMove();
    if (G4.over) {
      setTimeout(function () {
        tone(220, 0.4, 0.1, "sine", 160);
      }, 300);
    }
    g4Save();
  }
  function g4Geo() {
    var S = 520,
      x0 = 40,
      y0 = H * 0.5 - S / 2 - 20,
      cs = (S - 5 * 12) / 4;
    return { S: S, x0: x0, y0: y0, cs: cs };
  }
  function g4U() {
    for (var i = G4.t.length - 1; i >= 0; i--) {
      var q = G4.t[i];
      if (q.dead && now - q.t0 > 0.13) G4.t.splice(i, 1);
    }
  }
  function g4D() {
    var g = g4Geo();
    gTitle("2048", "SCORE " + G4.sc + "   ·   BEST " + (GB.g2048 || 0));
    rr(g.x0, g.y0, g.S, g.S, 24);
    x.fillStyle = "#111";
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.15)";
    x.lineWidth = 2;
    x.stroke();
    function cp(r, c) {
      return [g.x0 + 12 + c * (g.cs + 12), g.y0 + 12 + r * (g.cs + 12)];
    }
    for (var r = 0; r < 4; r++)
      for (var c = 0; c < 4; c++) {
        var q0 = cp(r, c);
        rr(q0[0], q0[1], g.cs, g.cs, 16);
        x.fillStyle = "#1c1c1c";
        x.fill();
      }
    var L = G4.t.slice().sort(function (a, b) {
      return (a.dead ? 0 : 1) - (b.dead ? 0 : 1);
    });
    L.forEach(function (q) {
      if (now < q.born) return;
      var k = ease2(cl((now - q.t0) / 0.12, 0, 1)),
        a = cp(q.pr, q.pc),
        b = cp(q.r, q.c),
        X = a[0] + (b[0] - a[0]) * k,
        Y = a[1] + (b[1] - a[1]) * k,
        s = 1;
      var bk = now - q.born;
      if (bk < 0.14) s = 0.3 + 0.7 * ease2(bk / 0.14);
      var pk = now - q.pop;
      if (pk >= 0 && pk < 0.16) s = 1 + 0.14 * Math.sin((pk / 0.16) * Math.PI);
      var v = q.pop > now ? q.dv : q.v;
      var idx = Math.min(G4C.length - 1, Math.round(Math.log2(v)) - 1);
      x.save();
      x.translate(X + g.cs / 2, Y + g.cs / 2);
      x.scale(s, s);
      rr(-g.cs / 2, -g.cs / 2, g.cs, g.cs, 16);
      x.fillStyle = G4C[idx];
      x.fill();
      var str = String(v),
        sz =
          str.length <= 2
            ? 56
            : str.length == 3
              ? 46
              : str.length == 4
                ? 38
                : 30;
      T(str, 0, 3, sz, idx >= G4C.length - 1 ? "#000" : "#fff");
      x.restore();
    });
    var hy = g.y0 + g.S + 56;
    if (G4.over) gHint("NO MORE MOVES · TAP NEW GAME", hy, 22);
    else
      gHint("SWIPE TO SLIDE · MATCHES MERGE", hy, 20, "rgba(255,255,255,.6)");
    pill(C, hy + 52, 170, 40, "NEW GAME", G4.over);
  }
  function g4Up(p, d) {
    var dx = p[0] - d.x0,
      dy = p[1] - d.y0,
      g = g4Geo();
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 35) {
      if (G4.over) return;
      if (Math.abs(dx) > Math.abs(dy)) g4Move(dx < 0 ? 0 : 1);
      else g4Move(dy < 0 ? 2 : 3);
      return;
    }
    if (inBox(p, C, g.y0 + g.S + 108, 180, 48)) {
      g4New();
      tone(700, 0.06, 0.08);
    }
  }

  // ---------- COLOR SORT
  var CS = { tb: [] };
  function csLv() {
    return GB.csl || 1;
  }
  function csSolved() {
    return CS.tb.every(function (t) {
      return (
        !t.length ||
        (t.length == CS.cap &&
          t.every(function (v) {
            return v == t[0];
          }))
      );
    });
  }
  function csNew() {
    var n = Math.min(7, 2 + csLv()),
      cap = 4,
      tubes = n + 2,
      Lr = [],
      i;
    CS.cap = cap;
    for (i = 0; i < n; i++) for (var k = 0; k < cap; k++) Lr.push(i);
    do {
      for (i = Lr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)),
          t = Lr[i];
        Lr[i] = Lr[j];
        Lr[j] = t;
      }
      CS.tb = [];
      for (i = 0; i < tubes; i++)
        CS.tb.push(i < n ? Lr.slice(i * cap, i * cap + cap) : []);
    } while (csSolved());
    CS.sel = -1;
    CS.won = 0;
    CS.hist = [];
    CS.start = CS.tb.map(function (t) {
      return t.slice();
    });
  }
  function csGeo(i) {
    var n = CS.tb.length,
      rows = n > 6 ? 2 : 1,
      per = Math.ceil(n / rows),
      row = Math.floor(i / per),
      k = i % per,
      inRow = row == rows - 1 ? n - per * (rows - 1) : per,
      sp = Math.min(96, 520 / inRow),
      cx = C + (k - (inRow - 1) / 2) * sp,
      th = CS.cap * 46 + 24,
      cy = rows == 1 ? H * 0.48 : row == 0 ? H * 0.36 : H * 0.62;
    return { cx: cx, top: cy - th / 2, h: th };
  }
  function csTap(p) {
    if (CS.won) return;
    if (inBox(p, C - 95, H - 200, 150, 44)) {
      if (CS.hist.length) {
        CS.tb = CS.hist.pop();
        CS.sel = -1;
        tone(500, 0.05, 0.08);
      }
      return;
    }
    if (inBox(p, C + 95, H - 200, 150, 44)) {
      CS.tb = CS.start.map(function (t) {
        return t.slice();
      });
      CS.hist = [];
      CS.sel = -1;
      tone(500, 0.05, 0.08);
      return;
    }
    for (var i = 0; i < CS.tb.length; i++) {
      var g = csGeo(i);
      if (
        Math.abs(p[0] - g.cx) < 42 &&
        p[1] > g.top - 40 &&
        p[1] < g.top + g.h + 20
      ) {
        if (CS.sel < 0) {
          if (CS.tb[i].length) {
            CS.sel = i;
            tone(660, 0.05, 0.08);
          }
        } else if (CS.sel == i) {
          CS.sel = -1;
          tone(500, 0.04, 0.06);
        } else csPour(CS.sel, i);
        return;
      }
    }
    CS.sel = -1;
  }
  function csPour(a, b) {
    var A = CS.tb[a],
      B = CS.tb[b],
      col = A[A.length - 1];
    CS.sel = -1;
    if (B.length >= CS.cap || (B.length && B[B.length - 1] != col)) {
      tone(200, 0.08, 0.08);
      return;
    }
    CS.hist.push(
      CS.tb.map(function (t) {
        return t.slice();
      }),
    );
    var n = 0;
    while (A.length && A[A.length - 1] == col && B.length < CS.cap) {
      B.push(A.pop());
      n++;
    }
    for (var k = 0; k < n; k++)
      (function (k) {
        setTimeout(function () {
          tone(PENT[(B.length - n + k + 2) % 11], 0.09, 0.1, "sine");
        }, k * 60);
      })(k);
    if (csSolved()) {
      CS.won = now;
      GB.csl = csLv() + 1;
      gbSave();
      setTimeout(lvChime, 250);
    }
  }
  function csU() {
    if (CS.won && now - CS.won > 1.8) csNew();
  }
  function csD() {
    gTitle("COLOR SORT", "LEVEL " + csLv());
    CS.tb.forEach(function (t, i) {
      var g = csGeo(i),
        lift = CS.sel == i ? -26 : 0,
        top = g.top + lift;
      for (var j = 0; j < t.length; j++) {
        var y = top + g.h - 10 - (j + 1) * 46;
        rr(g.cx - 22, y + 3, 44, 42, j == 0 ? 16 : 6);
        x.fillStyle = GCOL[t[j]];
        x.fill();
        x.fillStyle = "rgba(255,255,255,.18)";
        rr(g.cx - 17, y + 7, 8, 30, 4);
        x.fill();
      }
      rr(g.cx - 29, top, 58, g.h, 28);
      x.strokeStyle = CS.sel == i ? ACC : "rgba(255,255,255,.6)";
      x.lineWidth = CS.sel == i ? 3 : 2;
      x.stroke();
    });
    if (CS.won) {
      gBanner(CS.won, "SORTED!", "NEXT LEVEL");
    } else
      gHint(
        "TAP A TUBE, THEN WHERE TO POUR",
        H - 270,
        20,
        "rgba(255,255,255,.6)",
      );
    pill(C - 95, H - 200, 140, 40, "UNDO", false);
    pill(C + 95, H - 200, 140, 40, "RESTART", false);
  }

  // ---------- REACTION
  var RX = { st: "ready", t: 0, ms: 0, last: [], t2: -9 };
  function rxTap() {
    if (RX.st == "ready" || RX.st == "done" || RX.st == "early") {
      if (now - RX.t2 < 0.4) return;
      RX.st = "wait";
      RX.t = now + 1.4 + Math.random() * 2.8;
      tone(500, 0.05, 0.06);
      return;
    }
    if (RX.st == "wait") {
      RX.st = "early";
      RX.t2 = now;
      gBuzz();
      return;
    }
    if (RX.st == "go") {
      RX.ms = Math.max(1, Math.round((now - RX.t) * 1000));
      RX.st = "done";
      RX.t2 = now;
      RX.last.unshift(RX.ms);
      if (RX.last.length > 5) RX.last.length = 5;
      var nb = gBest("react", RX.ms, true);
      tone(nb ? 1320 : 990, 0.12, 0.12, "triangle");
      if (nb) say("NEW BEST · " + RX.ms + " MS");
    }
  }
  function rxU() {
    if (RX.st == "wait" && now >= RX.t) {
      RX.st = "go";
      RX.t = now;
      tone(880, 0.06, 0.08);
      haptic(30);
    }
  }
  function rxD() {
    gTitle("REACTION", "TAP THE MOMENT IT LIGHTS UP");
    var cy = H * 0.47,
      R = 170,
      st = RX.st;
    if (st == "go") {
      x.shadowColor = ACC;
      x.shadowBlur = 60;
      x.fillStyle = ACC;
      circ(C, cy, R);
      x.fill();
      x.shadowBlur = 0;
      x.shadowColor = "transparent";
      T("TAP!", C, cy + 4, 80, "#000");
    } else {
      x.fillStyle = st == "wait" ? "#161616" : "#0b0b0b";
      circ(C, cy, R);
      x.fill();
      x.strokeStyle = st == "done" ? ACC : "rgba(255,255,255,.5)";
      x.lineWidth = 3;
      circ(C, cy, R);
      x.stroke();
      if (st == "ready") T("TAP TO START", C, cy + 2, 34);
      else if (st == "wait") {
        var dots = "...".slice(0, 1 + (Math.floor(now * 2.5) % 3));
        T("WAIT FOR IT" + dots, C, cy + 2, 30, "rgba(255,255,255,.75)");
      } else if (st == "early") {
        T("TOO SOON", C, cy - 14, 40);
        T("TAP TO TRY AGAIN", C, cy + 30, 18, "rgba(255,255,255,.6)");
      } else {
        T(RX.ms + " MS", C, cy - 10, 64, "#fff");
        T("TAP TO GO AGAIN", C, cy + 40, 18, "rgba(255,255,255,.6)");
      }
    }
    gHint("BEST " + (GB.react ? GB.react + " MS" : "—"), cy + R + 60, 22);
    if (RX.last.length) {
      var av = Math.round(
        RX.last.reduce(function (a, b) {
          return a + b;
        }, 0) / RX.last.length,
      );
      gHint(
        "LAST " + RX.last.length + " AVERAGE " + av + " MS",
        cy + R + 98,
        16,
        "rgba(255,255,255,.5)",
      );
    }
  }

  // ---------- drums
  var drumPads = [
    {
      label: "KICK",
      color: "#ffae5e",
      hz: 145,
      tail: 48,
      length: 0.23,
      pulse: 28,
    },
    {
      label: "SNARE",
      color: "#ff738b",
      hz: 185,
      filter: 1900,
      length: 0.17,
      pulse: 20,
    },
    {
      label: "HI-HAT",
      color: "#ffdb73",
      filter: 6500,
      length: 0.055,
      pulse: 10,
    },
    { label: "CLAP", color: "#bca5ff", filter: 2400, length: 0.12, pulse: 16 },
    {
      label: "TOM",
      color: "#88ddff",
      hz: 245,
      tail: 92,
      length: 0.21,
      pulse: 23,
    },
    { label: "CRASH", color: "#89e3b1", filter: 4100, length: 0.48, pulse: 22 },
  ];
  function drumCenter(i) {
    return [i % 2 ? 422 : 178, H / 2 + (Math.floor(i / 2) - 1) * 168];
  }
  function drumDown(p) {
    var i = drumPads.findIndex(function (_, index) {
      var center = drumCenter(index);
      return inBox(p, center[0], center[1], 200, 136);
    });
    if (i < 0) return;
    var drum = drumPads[i];
    pipNote();
    drum.hitAt = now;
    haptic(drum.pulse);
    if (drum.hz) tone(drum.hz, drum.length, 0.27, "sine", drum.tail);
    if (!drum.filter || !SND || VOL <= 0) return;
    var audio = A();
    if (!audio) return;
    try {
      var t = audio.currentTime;
      var noise = audio.createBufferSource();
      var filter = audio.createBiquadFilter();
      var gain = audio.createGain();
      noise.buffer = noiseBuf(audio);
      filter.type =
        drum.label == "HI-HAT" || drum.label == "CRASH"
          ? "highpass"
          : "bandpass";
      filter.frequency.value = drum.filter;
      gain.gain.setValueAtTime(Math.max(0.0002, 0.32 * VOL * sk()), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + drum.length);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      noise.start(t);
      noise.stop(t + drum.length);
    } catch (e) {}
  }
  function drumDraw() {
    gTitle("DRUMS", "TAP A PAD");
    drumPads.forEach(function (drum, i) {
      var center = drumCenter(i);
      var flash = now - (drum.hitAt == null ? -9 : drum.hitAt) < 0.14;
      rr(center[0] - 100, center[1] - 68, 200, 136, 22);
      x.fillStyle = flash ? drum.color : "#161616";
      x.fill();
      x.strokeStyle = drum.color;
      x.lineWidth = 2;
      x.stroke();
      T(drum.label, center[0], center[1], 30, flash ? "#111" : drum.color);
    });
  }
  // ---------- register the new pages
  var NG = {
    drums: { n: "DRUMS", d: drumDraw, dn: drumDown },
    stack: {
      n: "STACK",
      d: skD,
      u: skU,
      dn: function (p) {
        skTap();
      },
      r: skReset,
    },
    snake: {
      n: "SNAKE",
      d: snD,
      u: snU,
      dn: snDn,
      mv: function (p) {
        if (SN.tg) SN.tg = p.slice();
      },
      up: function () {
        SN.tg = null;
      },
      r: snReset,
    },
    brk: {
      n: "BREAKOUT",
      d: bkD,
      u: bkU,
      dn: bkDn,
      mv: function (p) {
        BK.px = p[0];
      },
      up: bkUp,
      r: bkReset,
    },
    simon: {
      n: "SIMON",
      d: smD,
      u: smU,
      dn: function (p) {
        smTap(p);
      },
      r: smReset,
    },
    g2048: { n: "2048", d: g4D, u: g4U, up: g4Up },
    sort: {
      n: "COLOR SORT",
      d: csD,
      u: csU,
      dn: function (p) {
        csTap(p);
      },
    },
    react: {
      n: "REACTION",
      d: rxD,
      u: rxU,
      dn: function (p) {
        rxTap(p);
      },
      r: function () {
        RX.st = "ready";
      },
    },
  };
  Object.keys(NG).forEach(function (id) {
    if (id == "drums") {
      PAGES.splice(PAGES.indexOf("piano") + 1, 0, id);
      GL.splice(
        GL.findIndex(function (entry) {
          return entry[1] == "piano";
        }) + 1,
        0,
        [NG[id].n, id],
      );
    } else {
      PAGES.push(id);
      GL.push([NG[id].n, id]);
    }
    if (EN[id] == null) EN[id] = true;
    FULL[id] = 1;
  });
  if (demo) {
    GL = demoActivities.map(function (id) {
      return id == "str"
        ? ["GUITAR", id]
        : GL.find(function (game) {
            return game[1] == id;
          });
    });
  }
  skReset();
  snReset();
  bkReset();
  smReset();
  g4Load();
  csNew();
  var _dp = drawPage;
  drawPage = function (i) {
    if (NG[i]) NG[i].d();
    else _dp(i);
  };
  var _upd = update;
  update = function (dt) {
    _upd(dt);
    if (mode == "home" && NG[PG] && NG[PG].u && !openA) NG[PG].u(dt);
  };
  var _rg = resetGame;
  resetGame = function (i) {
    if (NG[i]) {
      if (NG[i].r) NG[i].r();
    } else _rg(i);
  };
  nowHit = function () {
    return false;
  };
  layoutHome();
  // ================= v10: the companion (the app is its house)
  var PIP_OUTFITS = {
    auto: { label: "AUTO", art: null },
    classic: { label: "CLASSIC", art: -1 },
    bee: { label: "BUMBLEBEE", art: 13 },
    wizard: { label: "WIZARD", art: 14 },
    astronaut: { label: "ASTRONAUT", art: 15 },
    chef: { label: "CHEF", art: 16 },
    explorer: { label: "EXPLORER", art: 17 },
    rain: { label: "RAIN GEAR", art: 5 },
  };
  var PIP_OUTFIT_IDS = Object.keys(PIP_OUTFITS);
  var CMP = {
    on: true,
    pg: "apps0",
    x: C,
    y: 700,
    vx: 0,
    vy: 0,
    r: 36,
    st: "idle",
    tx: C,
    ty: 700,
    next: 0,
    visit: 0,
    a2: 0,
    v2: 0,
    a3: 0,
    v3: 0,
    blink: 0,
    nb: 2,
    mood: "",
    moodT: -9,
    fx: [],
    grab: null,
    lx: C,
    ly: 700,
    lookT: -9,
    gx: 0,
    gy: 0,
    glT: 0,
    follow: null,
    lastPG: "apps0",
    dizzyT: -9,
    flyB: 0,
    petT: 0,
    zT: 0,
    sit: -1,
    pokes: [],
    sqT: -9,
    outfit: "auto",
    playAt: 8,
    trickAt: -9,
    trick: "",
    reaction: "",
    plantVisit: false,
    noteAt: -9,
    notePage: "",
  };
  (function () {
    try {
      var o = JSON.parse(
        localStorage.getItem(storageKey("breathe_comp")) || "null",
      );
      if (o) {
        CMP.on = o.on !== false;
        if (Object.prototype.hasOwnProperty.call(PIP_OUTFITS, o.outfit))
          CMP.outfit = o.outfit;
        if (o.pg && activityAllowed(o.pg) && PAGES.includes(o.pg))
          CMP.pg = o.pg;
      }
    } catch (e) {}
  })();
  function cmpSave() {
    lsSet("breathe_comp", JSON.stringify({ on: CMP.on, pg: CMP.pg }));
  }
  function cmpHome() {
    return CMP.pg == "apps0";
  }
  function cmpRoom() {
    return { x0: 90, x1: 510, y0: HY.wx + 110, y1: HY.dock - 100 };
  }
  function cmpPerch(side) {
    return [side ? 510 : 90, 112];
  }
  function cmpVisible() {
    return (
      CMP.on &&
      mode == "home" &&
      !openA &&
      CMP.pg == PG &&
      Math.abs(px - posOf()) < 0.5
    );
  }
  function cmpBounds() {
    return { x0: 30, x1: 570, y0: cmpHome() ? 150 : 60, y1: H - 100 };
  }
  function cmpPickSpot() {
    if (cmpHome()) {
      var rm = cmpRoom();
      if (Math.random() < 0.3 && IPS[0] && IPS[0].length) {
        var k = Math.floor(Math.random() * IPS[0].length);
        CMP.sit = k;
        return [IPS[0][k][0], IPS[0][k][1] - 80];
      }
      CMP.sit = -1;
      return [
        rm.x0 + Math.random() * (rm.x1 - rm.x0),
        rm.y0 + Math.random() * Math.max(10, rm.y1 - rm.y0),
      ];
    }
    CMP.sit = -1;
    return cmpPerch(Math.random() < 0.5 ? 0 : 1);
  }
  function cmpMood(m, d) {
    CMP.mood = m;
    CMP.moodT = now + (d || 1.5);
  }
  function cmpWob(a, b) {
    CMP.v2 += a;
    CMP.v3 += b || 0;
  }
  function cmpFx(t, X, Y) {
    CMP.fx.push({ t: t, x: X, y: Y, t0: now, dx: (Math.random() - 0.5) * 40 });
    if (CMP.fx.length > 30) CMP.fx.shift();
  }
  function cmpOthers() {
    return VIS()
      .map(function (i) {
        return PAGES[i];
      })
      .filter(function (id) {
        return id != CMP.pg;
      });
  }
  function cmpDirTo(t) {
    var V = VIS(),
      a = V.indexOf(PAGES.indexOf(CMP.pg)),
      b = V.indexOf(PAGES.indexOf(t));
    return b > a ? 1 : -1;
  }
  function cmpArrive(pg, dir) {
    CMP.pg = pg;
    var s = cmpPickSpot();
    if (pg == PG) {
      CMP.x = dir > 0 ? -60 : 660;
      CMP.y = s[1];
      CMP.st = "move";
      CMP.tx = s[0];
      CMP.ty = s[1];
    } else {
      CMP.x = s[0];
      CMP.y = s[1];
      CMP.st = "idle";
    }
    CMP.next = now + 3;
    CMP.visit = now + 35 + Math.random() * 60;
    cmpSave();
  }
  function cmpDecide(vis) {
    var t = null,
      o = cmpOthers();
    if (!o.length) {
      CMP.visit = now + 60;
      return;
    }
    if (cmpHome()) {
      if (Math.random() < 0.45) t = o[Math.floor(Math.random() * o.length)];
    } else {
      var r = Math.random();
      if (r < 0.5) t = "apps0";
      else if (r >= 0.72) t = o[Math.floor(Math.random() * o.length)];
    }
    if (!t) {
      CMP.visit = now + 20 + Math.random() * 40;
      return;
    }
    if (vis) {
      var dir = cmpDirTo(t);
      CMP.st = "leave";
      CMP.ltg = t;
      CMP.ldir = dir;
      CMP.tx = dir > 0 ? 690 : -90;
      CMP.ty = CMP.y;
      cmpWob(1.5);
    } else if (t == PG) cmpArrive(t, cmpDirTo(t));
    else {
      CMP.pg = t;
      var s = cmpPickSpot();
      CMP.x = s[0];
      CMP.y = s[1];
      CMP.st = "idle";
      CMP.visit = now + 35 + Math.random() * 60;
      cmpSave();
    }
  }
  function cmpBump(nx) {
    cmpWob(2.6 * (nx || 1), 1.6);
    tone(200, 0.07, 0.07, "sine", 130);
    CMP.flyB++;
    frameTouch(CMP.x, CMP.y);
  }
  function cmpU(dt) {
    if (!CMP.on) return;
    CMP.v2 += (-55 * CMP.a2 - 4.5 * CMP.v2) * dt;
    CMP.a2 += CMP.v2 * dt;
    CMP.v3 += (-85 * CMP.a3 - 5.5 * CMP.v3) * dt;
    CMP.a3 += CMP.v3 * dt;
    CMP.a2 = cl(CMP.a2, -0.42, 0.42);
    CMP.a3 = cl(CMP.a3, -0.28, 0.28);
    for (var i = CMP.fx.length - 1; i >= 0; i--)
      if (now - CMP.fx[i].t0 > 2) CMP.fx.splice(i, 1);
    if (now > CMP.nb) {
      CMP.blink = now;
      CMP.nb = now + 2.5 + Math.random() * 4;
    }
    CMP.r += ((cmpHome() ? 36 : 27) - CMP.r) * Math.min(1, dt * 3);
    if (PG != CMP.lastPG) {
      var prev = CMP.lastPG;
      CMP.lastPG = PG;
      if (PG != "apps0") CMP.plantVisit = false;
      if (
        CMP.pg == prev &&
        CMP.st != "fly" &&
        !CMP.grab &&
        Math.random() < 0.35
      )
        CMP.follow = {
          pg: PG,
          t: now + 1.5 + Math.random() * 2,
          dir: cmpDirTo(PG),
        };
    }
    if (CMP.follow && now >= CMP.follow.t) {
      var f = CMP.follow;
      CMP.follow = null;
      if (PG == f.pg && CMP.pg != PG && mode == "home" && !openA)
        cmpArrive(PG, f.dir);
    }
    pipYardReaction();
    if (!cmpVisible()) {
      if (now > CMP.visit && !CMP.grab) cmpDecide(false);
      return;
    }
    if (cmpBG() == 8 && MOT && Math.random() < dt * 0.25) cmpWob(0.9, 0.6);
    if (now - CMP.glT > 2 + Math.random() * 2) {
      CMP.glT = now;
      CMP.gx = (Math.random() - 0.5) * 2;
      CMP.gy = (Math.random() - 0.5) * 1.2;
    }
    var B = cmpBounds();
    if (CMP.grab) {
      if (
        !CMP.grab.moved &&
        now - CMP.grab.t0 > 0.55 &&
        now - CMP.petT > 0.35
      ) {
        CMP.petT = now;
        cmpFx("heart", CMP.x + (Math.random() - 0.5) * CMP.r, CMP.y - CMP.r);
        tone(140 + Math.random() * 25, 0.22, 0.05, "sine", 115);
        cmpMood("love", 1.4);
        cmpWob(0.35);
      }
      return;
    }
    if (CMP.st == "fly") {
      CMP.x += CMP.vx * dt;
      CMP.y += CMP.vy * dt;
      var dm = Math.pow(0.4, dt);
      CMP.vx *= dm;
      CMP.vy *= dm;
      var R = CMP.r;
      if (CMP.x < B.x0 + R) {
        CMP.x = B.x0 + R;
        CMP.vx = Math.abs(CMP.vx) * 0.75;
        cmpBump(1);
      }
      if (CMP.x > B.x1 - R) {
        CMP.x = B.x1 - R;
        CMP.vx = -Math.abs(CMP.vx) * 0.75;
        cmpBump(-1);
      }
      if (CMP.y < B.y0 + R) {
        CMP.y = B.y0 + R;
        CMP.vy = Math.abs(CMP.vy) * 0.75;
        cmpBump(1);
      }
      if (CMP.y > B.y1 - R) {
        CMP.y = B.y1 - R;
        CMP.vy = -Math.abs(CMP.vy) * 0.75;
        cmpBump(-1);
      }
      if (Math.hypot(CMP.vx, CMP.vy) < 45) {
        CMP.st = "idle";
        CMP.vx = CMP.vy = 0;
        CMP.next = now + 1.2;
        if (CMP.flyB >= 3) {
          CMP.dizzyT = now + 2.4;
          tone(500, 0.5, 0.05, "sine", 300);
        }
        CMP.flyB = 0;
      }
      return;
    }
    if (CMP.st == "leave") {
      var ldx = CMP.tx - CMP.x;
      CMP.x += Math.sign(ldx) * 190 * dt;
      if (CMP.x < -70 || CMP.x > 670) {
        var t = CMP.ltg;
        CMP.pg = t;
        var s = cmpPickSpot();
        CMP.x = s[0];
        CMP.y = s[1];
        CMP.st = "idle";
        CMP.visit = now + 35 + Math.random() * 60;
        cmpSave();
      }
      return;
    }
    if (CMP.st == "sleep") {
      if (now - CMP.zT > 1.4) {
        CMP.zT = now;
        cmpFx(
          "z",
          CMP.inHouse ? HOUSE.x - 14 : CMP.x + CMP.r * 0.6,
          CMP.inHouse ? gndY(HOUSE.x) - 48 : CMP.y - CMP.r * 0.7,
        );
      }
      return;
    }
    var hr = new Date().getHours(),
      night = hr >= 22 || hr < 6;
    if (
      cmpHome() &&
      now - lastIn > (night || cmpBG() == 2 ? 25 : 60) &&
      CMP.st == "idle"
    ) {
      if (yardDark()) {
        CMP.st = "gohome";
        CMP.tx = HOUSE.x + 11;
        CMP.ty = gndY(HOUSE.x) - 38;
      } else {
        CMP.st = "sleep";
        CMP.zT = now;
      }
      return;
    }
    if (CMP.st == "gohome") {
      var hdx = CMP.tx - CMP.x,
        hdy = CMP.ty - CMP.y,
        hd = Math.hypot(hdx, hdy);
      if (hd < 5) {
        CMP.inHouse = true;
        CMP.st = "sleep";
        CMP.zT = now;
        tone(300, 0.2, 0.05, "sine", 200);
      } else {
        var hs = Math.min(hd * 2, 110);
        CMP.x += (hdx / hd) * hs * dt;
        CMP.y += (hdy / hd) * hs * dt;
      }
      return;
    }
    if (CMP.st == "move") {
      var dx = CMP.tx - CMP.x,
        dy = CMP.ty - CMP.y,
        dd = Math.hypot(dx, dy);
      if (dd < 4) {
        CMP.st = "idle";
        CMP.next = now + 3 + Math.random() * 6;
        if (CMP.plantVisit) {
          CMP.plantVisit = false;
          pipCelebrate("focus");
        } else cmpWob(0.8);
      } else {
        var sp = Math.min(dd * 2.2, 140);
        CMP.x += (dx / dd) * sp * dt;
        CMP.y += (dy / dd) * sp * dt;
      }
    } else if (now > CMP.next) {
      if (cmpHome() && MOT && now > CMP.playAt) {
        pipPlay();
        return;
      }
      if (now > CMP.visit) cmpDecide(true);
      else {
        var s2 = cmpPickSpot();
        CMP.tx = s2[0];
        CMP.ty = s2[1];
        CMP.st = "move";
        cmpWob(1);
      }
    }
    if (cmpHome() && tiltOn && gyro && CMP.st != "move") {
      CMP.x = cl(CMP.x + tlx * 40 * dt, B.x0 + CMP.r, B.x1 - CMP.r);
    }
  }
  function pipNote() {
    if (!CMP.on) return;
    CMP.notePage = PG;
    CMP.noteAt = now;
  }
  function pipDrawMusic() {
    var age = now - CMP.noteAt;
    if (!CMP.on || CMP.notePage != PG || age > 1.3) return;
    var cx = W - 72;
    var cy = 105 - (MOT ? Math.sin(Math.min(age * 12, Math.PI)) * 9 : 0);
    var radius = 21;
    x.save();
    x.globalAlpha = Math.min(1, (1.3 - age) * 3);
    cmpAccBack(cx, cy, radius);
    x.fillStyle = "#dc2136";
    circ(cx, cy, radius);
    x.fill();
    x.fillStyle = "#fff";
    var eyes = [
      [cx - 7, cy - 4],
      [cx + 7, cy - 4],
    ];
    eyes.forEach(function (eye) {
      circ(eye[0], eye[1], 2.5);
      x.fill();
    });
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx, cy + 1, 5, 0.15, Math.PI - 0.15);
    x.stroke();
    cmpAccFront(cx, cy, radius, eyes);
    x.restore();
  }
  function pipQueue(kind) {
    if (CMP.on && (kind == "focus" || !CMP.reaction)) CMP.reaction = kind;
  }
  function pipYardReaction() {
    if (
      !CMP.reaction ||
      CMP.grab ||
      PG != "apps0" ||
      Math.abs(px) > 0.04 ||
      openA ||
      PR ||
      OV ||
      OVH ||
      AL.ring ||
      TM.st == "done"
    )
      return;
    var reaction = CMP.reaction;
    CMP.reaction = "";
    if (CMP.pg != "apps0" || CMP.inHouse) {
      CMP.pg = "apps0";
      CMP.x = HOUSE.x + 11;
      CMP.y = gndY(HOUSE.x) - 38;
    }
    CMP.inHouse = false;
    CMP.follow = null;
    CMP.plantVisit = false;
    CMP.st = "idle";
    CMP.vx = CMP.vy = 0;
    CMP.visit = Math.max(CMP.visit, now + 20);
    if (reaction == "focus" && MOT) {
      CMP.tx = PLANT.x - 47;
      CMP.ty = gndY(CMP.tx) - 38;
      CMP.st = "move";
      CMP.plantVisit = true;
      return;
    }
    pipCelebrate(reaction);
  }
  function pipCelebrate(reaction) {
    CMP.next = now + 4;
    CMP.playAt = now + 10;
    cmpMood("happy", 2);
    if (reaction == "focus") {
      CMP.lx = PLANT.x;
      CMP.ly = gndY(PLANT.x) - 35;
      CMP.lookT = now;
      if (MOT) PLANT.w = now;
    }
    if (MOT) {
      CMP.trick = "hop";
      CMP.trickAt = now;
      cmpFx("spark", CMP.x + 20, CMP.y - CMP.r);
    }
    say(
      reaction == "focus"
        ? CNAME + " IS PROUD OF YOUR FOCUS"
        : CNAME + " CELEBRATES YOUR NEW BEST",
    );
  }
  function pipPlay() {
    CMP.playAt = now + 11 + Math.random() * 10;
    CMP.next = now + 1.6;
    CMP.trickAt = now;
    var choice = Math.floor(Math.random() * 3);
    CMP.trick = ["hop", "wiggle", "inspect"][choice];
    cmpMood(choice == 2 ? "surprised" : "happy", 1.45);
    if (choice == 2) {
      CMP.lx = PLANT.x;
      CMP.ly = gndY(PLANT.x) - 42;
      CMP.lookT = now;
      return;
    }
    cmpWob(choice == 0 ? 1.8 : 0.9, choice == 1 ? 1.4 : 0);
    if (choice == 0) cmpFx("spark", CMP.x + 20, CMP.y - CMP.r);
  }
  function cmpHit(fx, fy) {
    return cmpVisible() && Math.hypot(fx - CMP.x, fy - CMP.y) < CMP.r + 16;
  }
  function cmpNotice(fx, fy) {
    if (!cmpVisible()) return;
    CMP.lx = fx;
    CMP.ly = fy;
    CMP.lookT = now;
    if (CMP.st == "sleep") {
      CMP.st = "idle";
      CMP.next = now + 2;
      cmpMood("surprised", 0.9);
      cmpWob(2);
      tone(700, 0.08, 0.06, "sine", 1000);
    }
  }
  function cmpDown(fx, fy) {
    if (CMP.st == "sleep") cmpMood("surprised", 0.8);
    CMP.plantVisit = false;
    if (CMP.st != "fly") CMP.st = "idle";
    CMP.vx = CMP.vy = 0;
    CMP.grab = {
      x: fx,
      y: fy,
      ox: fx - CMP.x,
      oy: fy - CMP.y,
      t0: now,
      moved: false,
    };
    CMP.lx = fx;
    CMP.ly = fy;
    CMP.lookT = now;
    cmpWob(0.6);
    tone(620, 0.04, 0.05, "sine", 700);
  }
  function cmpMove(fx, fy, d) {
    var g = CMP.grab;
    if (!g) return;
    g.x = fx;
    g.y = fy;
    if (d.moved) g.moved = true;
    var L = Math.hypot(fx - (CMP.x + g.ox), fy - (CMP.y + g.oy));
    if (g.moved && now - CMP.sqT > 0.09) {
      CMP.sqT = now;
      tone(260 + Math.min(150, L) * 3, 0.05, 0.025, "sine");
    }
  }
  function cmpUp(p, d) {
    var g = CMP.grab;
    CMP.grab = null;
    if (!g) return;
    var Gx = g.x - (CMP.x + g.ox),
      Gy = g.y - (CMP.y + g.oy),
      L = Math.hypot(Gx, Gy),
      fresh = tnow() - d.lt < 0.09,
      sp = fresh ? Math.hypot(d.vx, d.vy) : 0;
    CMP.next = now + 2;
    if (!g.moved || (L < 8 && sp < 300)) {
      if (now - g.t0 > 0.55) {
        cmpMood("love", 1.5);
        return;
      }
      cmpWob(3.2 * (Math.random() < 0.5 ? 1 : -1), 2);
      cmpMood("happy", 1.6);
      cmpFx(
        "star",
        CMP.x + (Math.random() - 0.5) * CMP.r * 1.4,
        CMP.y - CMP.r * 0.9,
      );
      tone(523, 0.07, 0.07, "sine", 784);
      setTimeout(function () {
        tone(784, 0.07, 0.05, "sine", 1046);
      }, 70);
      CMP.pokes = CMP.pokes.filter(function (t) {
        return now - t < 2;
      });
      CMP.pokes.push(now);
      if (CMP.pokes.length >= 4) {
        CMP.pokes = [];
        cmpMood("happy", 2.5);
        for (var k = 0; k < 5; k++)
          cmpFx("heart", CMP.x + (Math.random() - 0.5) * 60, CMP.y - CMP.r);
        [659, 784, 988].forEach(function (f, i) {
          setTimeout(function () {
            tone(f, 0.09, 0.06, "triangle");
          }, i * 90);
        });
      }
      return;
    }
    if (sp > 900) {
      CMP.st = "fly";
      CMP.vx = cl(d.vx, -2600, 2600) * 0.85;
      CMP.vy = cl(d.vy, -2600, 2600) * 0.85;
      cmpMood("surprised", 1.2);
      tone(380, 0.18, 0.06, "sine", 950);
    } else if (L > 45) {
      var k2 = Math.min(150, L) / L;
      CMP.st = "fly";
      CMP.vx = -Gx * k2 * 11;
      CMP.vy = -Gy * k2 * 11;
      cmpMood("happy", 1.5);
      tone(900, 0.16, 0.06, "sine", 300);
    } else {
      cmpWob(L / 22, 1);
      tone(330, 0.08, 0.05, "sine", 260);
    }
  }
  window.addEventListener("devicemotion", function (e) {
    if (!cmpVisible()) return;
    var a = e.acceleration,
      m;
    if (a && a.x != null) m = Math.hypot(a.x, a.y, a.z);
    else {
      var g = e.accelerationIncludingGravity;
      if (!g || g.x == null) return;
      m = Math.abs(Math.hypot(g.x, g.y, g.z) - 9.8);
    }
    if (m > 12) {
      if (CMP.st == "sleep") CMP.st = "idle";
      CMP.dizzyT = now + 2.2;
      cmpWob((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3);
    }
  });
  function cmpPath(P) {
    var N = P.length;
    x.beginPath();
    var m0 = [(P[N - 1][0] + P[0][0]) / 2, (P[N - 1][1] + P[0][1]) / 2];
    x.moveTo(m0[0], m0[1]);
    for (var i = 0; i < N; i++) {
      var a = P[i],
        b = P[(i + 1) % N];
      x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    x.closePath();
  }
  function cmpDraw() {
    if (CMP.inHouse) {
      cmpFxDraw();
      return;
    }
    var R = CMP.r,
      cx = CMP.x,
      cy = CMP.y + (CMP.st == "idle" && !CMP.grab ? cmpBob() : 0),
      mv = CMP.st == "move" || CMP.st == "leave";
    cy +=
      (mv ? -Math.abs(Math.sin(now * 7)) * 9 : 0) +
      (CMP.st == "idle" && !CMP.grab ? Math.sin(now * 2) * 3 : 0);
    var trickAge = now - CMP.trickAt;
    if (
      MOT &&
      !CMP.grab &&
      CMP.st == "idle" &&
      trickAge >= 0 &&
      trickAge < 1.3
    ) {
      var progress = trickAge / 1.3;
      if (CMP.trick == "hop")
        cy -= Math.abs(Math.sin(progress * TAU)) * (1 - progress) * 22;
      if (CMP.trick == "wiggle")
        cx += Math.sin(progress * TAU * 3) * (1 - progress) * 6;
    }
    var br = 1 + 0.035 * Math.sin(now * (CMP.st == "sleep" ? 1.1 : 1.8)),
      G = null;
    if (CMP.grab) {
      var gx = CMP.grab.x - (CMP.x + CMP.grab.ox),
        gy = CMP.grab.y - (CMP.y + CMP.grab.oy),
        L = Math.min(150, Math.hypot(gx, gy));
      if (L > 2) G = { a: Math.atan2(gy, gx), L: L };
    }
    var sp = Math.hypot(CMP.vx, CMP.vy),
      va = Math.atan2(CMP.vy, CMP.vx),
      vs = CMP.st == "fly" ? Math.min(0.3, sp / 2600) : 0,
      N = 44,
      P = [];
    for (var i = 0; i < N; i++) {
      var t = (i / N) * TAU,
        r =
          R *
          br *
          (1 +
            CMP.a2 * Math.cos(2 * t) +
            CMP.a3 * Math.cos(3 * t + 1) +
            vs * Math.cos(2 * (t - va)));
      if (G) {
        var c = Math.cos(t - G.a);
        r += c > 0 ? Math.pow(c, 3) * G.L * 0.9 : -G.L * 0.05;
      }
      P.push([
        cx + Math.cos(t) * r,
        cy + Math.sin(t) * r * (CMP.st == "sleep" ? 0.9 : 1),
      ]);
    }
    if (cmpHome() && HY.gnd) {
      var gy0 = gndY(CMP.x),
        hgt = cl((gy0 - (CMP.y + R)) / 220, 0, 1);
      x.save();
      x.globalAlpha = 0.35 * (1 - hgt * 0.7);
      x.fillStyle = ACC;
      x.beginPath();
      x.ellipse(CMP.x, gy0 + 1, R * 0.95 * (1 - hgt * 0.5), 6, 0, 0, TAU);
      x.fill();
      x.restore();
    }
    cmpAccBack(cx, cy, R);
    cmpPath(P);
    x.save();
    x.shadowColor = ACC;
    x.shadowBlur = 22;
    x.fillStyle = ACC;
    x.fill();
    x.restore();
    var g2 = x.createRadialGradient(
      cx - R * 0.3,
      cy - R * 0.4,
      R * 0.1,
      cx,
      cy,
      R * 1.3,
    );
    g2.addColorStop(0, "rgba(255,255,255,.28)");
    g2.addColorStop(0.6, "rgba(255,255,255,0)");
    g2.addColorStop(1, "rgba(0,0,0,.25)");
    cmpPath(P);
    x.fillStyle = g2;
    x.fill();
    x.fillStyle = "rgba(255,255,255,.35)";
    x.beginPath();
    x.ellipse(cx - R * 0.38, cy - R * 0.48, R * 0.22, R * 0.12, -0.5, 0, TAU);
    x.fill();
    var lxx, lyy;
    if (CMP.grab) {
      lxx = CMP.grab.x;
      lyy = CMP.grab.y;
    } else if (now - CMP.lookT < 2.5) {
      lxx = CMP.lx;
      lyy = CMP.ly;
    } else if (mv) {
      lxx = CMP.tx;
      lyy = CMP.ty;
    } else if (cmpLookUp() && CMP.gx > -0.2) {
      lxx = cx + CMP.gx * 120;
      lyy = cy - 200;
    } else {
      lxx = cx + CMP.gx * 200;
      lyy = cy + CMP.gy * 200;
    }
    var fdx = cl((lxx - cx) / 220, -1, 1),
      fdy = cl((lyy - cy) / 220, -1, 1),
      ox = fdx * R * 0.13,
      oy = fdy * R * 0.1;
    if (G) {
      ox += Math.cos(G.a) * Math.min(12, G.L * 0.1);
      oy += Math.sin(G.a) * Math.min(10, G.L * 0.08);
    }
    var mood =
      now < CMP.dizzyT
        ? "dizzy"
        : CMP.st == "sleep"
          ? "sleep"
          : (CMP.grab && CMP.grab.moved) || CMP.st == "fly"
            ? "surprised"
            : now < CMP.moodT
              ? CMP.mood
              : "";
    var E = [
        [cx - R * 0.32 + ox, cy - R * 0.12 + oy],
        [cx + R * 0.32 + ox, cy - R * 0.12 + oy],
      ],
      mx = cx + ox * 0.8,
      my = cy + R * 0.24 + oy;
    x.lineCap = "round";
    x.lineJoin = "round";
    if (mood == "happy" || mood == "love") {
      x.strokeStyle = "#fff";
      x.lineWidth = R * 0.09;
      E.forEach(function (e) {
        x.beginPath();
        x.arc(e[0], e[1] + R * 0.07, R * 0.14, Math.PI * 1.15, Math.PI * 1.85);
        x.stroke();
      });
      x.fillStyle = "rgba(40,0,0,.85)";
      x.beginPath();
      x.arc(mx, my - R * 0.04, R * 0.2, 0, Math.PI);
      x.closePath();
      x.fill();
      x.fillStyle = "rgba(255,170,190,.55)";
      E.forEach(function (e, k) {
        circ(e[0] + (k ? R * 0.1 : -R * 0.1), e[1] + R * 0.26, R * 0.1);
        x.fill();
      });
    } else if (mood == "sleep") {
      x.strokeStyle = "rgba(255,255,255,.9)";
      x.lineWidth = R * 0.07;
      E.forEach(function (e) {
        x.beginPath();
        x.arc(e[0], e[1], R * 0.13, Math.PI * 0.15, Math.PI * 0.85);
        x.stroke();
      });
      x.fillStyle = "rgba(40,0,0,.8)";
      circ(mx, my + R * 0.02, R * 0.05);
      x.fill();
    } else if (mood == "dizzy") {
      x.strokeStyle = "#fff";
      x.lineWidth = R * 0.05;
      E.forEach(function (e, k) {
        x.beginPath();
        for (var a = 0; a < 4 * Math.PI; a += 0.3) {
          var rr2 = (a / (4 * Math.PI)) * R * 0.17,
            aa = a + (k ? -1 : 1) * now * 8;
          var X = e[0] + Math.cos(aa) * rr2,
            Y = e[1] + Math.sin(aa) * rr2;
          a == 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      });
      x.strokeStyle = "rgba(40,0,0,.85)";
      x.lineWidth = R * 0.06;
      x.beginPath();
      for (var q = -1; q <= 1; q += 0.1) {
        var X2 = mx + q * R * 0.2,
          Y2 = my + Math.sin(q * 9 + now * 10) * R * 0.04;
        q == -1 ? x.moveTo(X2, Y2) : x.lineTo(X2, Y2);
      }
      x.stroke();
    } else {
      var sur = mood == "surprised",
        bl = now - CMP.blink < 0.13 && !sur,
        sr = sur ? R * 0.23 : R * 0.19;
      E.forEach(function (e) {
        if (bl) {
          x.strokeStyle = "#fff";
          x.lineWidth = R * 0.07;
          x.beginPath();
          x.moveTo(e[0] - sr * 0.8, e[1]);
          x.lineTo(e[0] + sr * 0.8, e[1]);
          x.stroke();
          return;
        }
        x.fillStyle = "#fff";
        circ(e[0], e[1], sr);
        x.fill();
        x.fillStyle = "#0a0a0a";
        circ(
          e[0] + fdx * R * 0.07,
          e[1] + fdy * R * 0.06,
          sur ? R * 0.07 : R * 0.105,
        );
        x.fill();
        x.fillStyle = "#fff";
        circ(
          e[0] + fdx * R * 0.07 - R * 0.035,
          e[1] + fdy * R * 0.06 - R * 0.04,
          R * 0.035,
        );
        x.fill();
      });
      if (sur) {
        x.strokeStyle = "rgba(40,0,0,.85)";
        x.lineWidth = R * 0.06;
        circ(mx, my + R * 0.06, R * 0.09);
        x.stroke();
      } else {
        x.strokeStyle = "rgba(40,0,0,.8)";
        x.lineWidth = R * 0.07;
        x.beginPath();
        x.arc(mx, my - R * 0.1, R * 0.14, Math.PI * 0.2, Math.PI * 0.8);
        x.stroke();
      }
    }
    cmpAccFront(cx, cy, R, E);
    CMP.fx.forEach(function (f) {
      var k = (now - f.t0) / 2,
        X = f.x + f.dx * k + Math.sin(k * 9) * 4,
        Y = f.y - k * 70;
      x.globalAlpha = cl(1 - k, 0, 1);
      if (f.t == "heart") {
        var s = 7 + k * 4;
        x.fillStyle = "#ff6b8a";
        x.beginPath();
        x.moveTo(X, Y + s * 0.9);
        x.bezierCurveTo(
          X - s * 1.6,
          Y - s * 0.2,
          X - s * 0.6,
          Y - s * 1.3,
          X,
          Y - s * 0.4,
        );
        x.bezierCurveTo(
          X + s * 0.6,
          Y - s * 1.3,
          X + s * 1.6,
          Y - s * 0.2,
          X,
          Y + s * 0.9,
        );
        x.fill();
      } else if (f.t == "z") T("Z", X, Y, 16 + k * 10, "rgba(255,255,255,.8)");
      else {
        x.fillStyle = k < 0.5 ? "#fff" : ACC;
        x.beginPath();
        for (var j = 0; j < 8; j++) {
          var aa2 = (j / 8) * TAU,
            rr3 = j % 2 ? 3 : 9;
          x.lineTo(X + Math.cos(aa2) * rr3, Y + Math.sin(aa2) * rr3);
        }
        x.closePath();
        x.fill();
      }
      x.globalAlpha = 1;
    });
  }
  function cmpDrawIf(pid) {
    if (!CMP.on || CMP.pg != pid || mode != "home") return;
    x.save();
    if (!FULL[pid]) x.translate(0, -OY);
    cmpDraw();
    x.restore();
  }
  function icoLight(ix, iy, pr) {
    var l = pr ? 1 : 0;
    if (CMP.on && CMP.pg == "apps0") {
      var d = Math.hypot(CMP.x - ix, CMP.y - iy);
      l = Math.max(l, cl(1 - (d - 60) / 90, 0, 1));
    }
    var ag = now - lastIn;
    if (ag < 3) {
      var d2 = Math.hypot(hx - ix, hy - iy);
      l = Math.max(l, cl(1 - (d2 - 60) / 140, 0, 1) * cl(3 - ag, 0, 1));
    }
    return l;
  }
  var _dh = drawHome;
  drawHome = function () {
    _dh();
    cmpDrawIf("apps0");
  };
  var _dp2 = drawPage;
  drawPage = function (i) {
    _dp2(i);
    cmpDrawIf(i);
  };
  var _upd2 = update;
  update = function (dt) {
    _upd2(dt);
    if (mode == "home") cmpU(dt);
  };
  ST.rows.push(
    ["COMPANION", "tg", "comp"],
    ["NAME", "nm"],
    ["OUTFIT", "go", "Pip Outfits"],
  );
  var settingGroups = [
    [
      "DISPLAY & SOUND",
      ["BRIGHTNESS", "VOLUME", "ACCENT COLOR", "BACKGROUNDS", "HOME ICONS"],
    ],
    ["COMPANION", ["COMPANION", "NAME", "OUTFIT"]],
    [
      "PLAY & COMFORT",
      [
        "GAMES & FIDGETS",
        "COMFORT",
        "TILT EFFECTS",
        "SLEEP AFTER",
        "BOOT SOUND",
      ],
    ],
    ["APP", ["PHONE & CONNECTIONS", "ABOUT"]],
  ];
  var settingsByName = {};
  ST.rows.forEach(function (row) {
    settingsByName[row[0]] = row;
  });
  ST.rows = [];
  ST.offsets = [];
  ST.groups = [];
  var settingY = 147;
  settingGroups.forEach(function (group) {
    ST.groups.push({ title: group[0], y: settingY });
    settingY += 40;
    group[1].forEach(function (name) {
      ST.rows.push(settingsByName[name]);
      ST.offsets.push(settingY);
      settingY += 64;
    });
    settingY += 12;
  });
  ST.bottom = settingY - 24;
  APPTOP["Pip Outfits"] = 1;
  APP["Pip Outfits"] = { d: pipWardrobeDraw, up: pipWardrobeUp };
  (function () {
    var s = cmpPickSpot();
    CMP.x = s[0];
    CMP.y = s[1];
    CMP.visit = now + 40;
  })();
  // ================= v11: companion dresses for the background + a name
  var CNAME = (function () {
    try {
      return (
        (
          JSON.parse(
            localStorage.getItem(storageKey("breathe_comp")) || "{}",
          ) || {}
        ).name || "PIP"
      );
    } catch (e) {
      return "PIP";
    }
  })();
  function cmpSave() {
    lsSet(
      "breathe_comp",
      JSON.stringify({
        on: CMP.on,
        pg: CMP.pg,
        name: CNAME,
        outfit: CMP.outfit,
      }),
    );
  }
  function cmpBG() {
    return CMP.on ? BG.cur : -1;
  }
  function pipOutfit() {
    var art = PIP_OUTFITS[CMP.outfit].art;
    if (art != null) return art;
    if (BG.cur == 12 && liveType() == "cloud") return 17;
    return cmpBG();
  }
  function pipWardrobeDraw() {
    T("COMPANION OUTFIT", C, 100, 30);
    var cy = 193,
      R = 42;
    cmpAccBack(C, cy, R);
    x.fillStyle = "#d41224";
    circ(C, cy, R);
    x.fill();
    x.fillStyle = "#fff";
    circ(C - 13, cy - 5, 4);
    x.fill();
    circ(C + 13, cy - 5, 4);
    x.fill();
    x.strokeStyle = "#fff";
    x.lineWidth = 2;
    x.beginPath();
    x.arc(C, cy + 6, 8, 0.25, Math.PI - 0.25);
    x.stroke();
    cmpAccFront(C, cy, R, [
      [C - 13, cy - 5],
      [C + 13, cy - 5],
    ]);
    for (var i = 0; i < PIP_OUTFIT_IDS.length; i++) {
      var id = PIP_OUTFIT_IDS[i];
      pill(
        i % 2 ? 410 : 190,
        295 + Math.floor(i / 2) * 58,
        196,
        44,
        PIP_OUTFITS[id].label,
        CMP.outfit == id,
      );
    }
    T("AUTO MATCHES THE BACKGROUND", C, 535, 16, "rgba(255,255,255,.55)");
  }
  function pipWardrobeUp(p, d) {
    if (d.moved) return;
    var index = PIP_OUTFIT_IDS.findIndex(function (_, i) {
      return inBox(p, i % 2 ? 410 : 190, 295 + Math.floor(i / 2) * 58, 196, 44);
    });
    if (index < 0) return;
    CMP.outfit = PIP_OUTFIT_IDS[index];
    cmpSave();
    tone(820, 0.06, 0.08, "triangle", 1050);
  }
  function cmpAccBack(cx, cy, R) {
    var b = pipOutfit();
    if (b == 13) {
      x.fillStyle = "rgba(188,232,255,.68)";
      for (var side = -1; side <= 1; side += 2) {
        x.beginPath();
        x.ellipse(
          cx + side * R * 0.88,
          cy - R * 0.19,
          R * 0.38,
          R * 0.61,
          side * 0.52,
          0,
          TAU,
        );
        x.fill();
      }
    }
    if (b == 1) {
      x.lineCap = "butt";
      x.lineWidth = R * 0.32;
      x.strokeStyle = "#f4f4f4";
      x.beginPath();
      x.ellipse(cx, cy + R * 0.4, R * 1.15, R * 0.38, 0, Math.PI, TAU);
      x.stroke();
      x.setLineDash([R * 0.32, R * 0.32]);
      x.strokeStyle = "#E3141B";
      x.stroke();
      x.setLineDash([]);
    }
    if (b == 5) {
      var tl = Math.sin(now * 1.2) * 0.08;
      x.save();
      x.translate(cx + R * 0.2, cy - R * 0.2);
      x.rotate(tl);
      x.strokeStyle = "#ddd";
      x.lineWidth = R * 0.07;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(0, -R * 1.4);
      x.lineTo(0, R * 0.55);
      x.arc(R * 0.14, R * 0.55, R * 0.14, Math.PI, 0, true);
      x.stroke();
      x.restore();
    }
  }
  function cmpAccFront(cx, cy, R, E) {
    var b = pipOutfit();
    if (b >= 13) {
      pipNewOutfit(b, cx, cy, R);
      return;
    }
    if (b < 0) return;
    x.lineCap = "round";
    x.lineJoin = "round";
    function shades(dy, sc, wide) {
      x.fillStyle = "#0d0d0d";
      if (wide) {
        rr(cx - R * 0.62, E[0][1] - R * 0.15 + dy, R * 1.24, R * 0.3, R * 0.12);
        x.fill();
        x.strokeStyle = "#ff4fd8";
        x.lineWidth = R * 0.05;
        x.beginPath();
        x.moveTo(cx - R * 0.5, E[0][1] + dy);
        x.lineTo(cx + R * 0.5, E[0][1] + dy);
        x.stroke();
        return;
      }
      E.forEach(function (e) {
        rr(
          e[0] - R * 0.24 * sc,
          e[1] - R * 0.15 * sc + dy,
          R * 0.48 * sc,
          R * 0.32 * sc,
          R * 0.12 * sc,
        );
        x.fill();
      });
      x.strokeStyle = "#0d0d0d";
      x.lineWidth = R * 0.06;
      x.beginPath();
      x.moveTo(E[0][0] + R * 0.2 * sc, E[0][1] + dy - R * 0.05);
      x.lineTo(E[1][0] - R * 0.2 * sc, E[1][1] + dy - R * 0.05);
      x.stroke();
      x.strokeStyle = "rgba(255,255,255,.45)";
      x.lineWidth = R * 0.04;
      E.forEach(function (e) {
        x.beginPath();
        x.moveTo(e[0] - R * 0.14 * sc, e[1] - R * 0.06 * sc + dy);
        x.lineTo(e[0] - R * 0.02 * sc, e[1] - R * 0.1 * sc + dy);
        x.stroke();
      });
    }
    if (b == 0) shades(-R * 0.5, 0.8);
    else if (b == 1) {
      x.lineCap = "butt";
      x.lineWidth = R * 0.32;
      x.strokeStyle = "#f4f4f4";
      x.beginPath();
      x.ellipse(cx, cy + R * 0.4, R * 1.15, R * 0.38, 0, 0, Math.PI);
      x.stroke();
      x.setLineDash([R * 0.32, R * 0.32]);
      x.strokeStyle = "#E3141B";
      x.stroke();
      x.setLineDash([]);
    } else if (b == 2) {
      var sw = Math.sin(now * 1.5) * R * 0.08;
      x.fillStyle = "#2d3f9e";
      x.beginPath();
      x.moveTo(cx - R * 0.72, cy - R * 0.62);
      x.quadraticCurveTo(
        cx - R * 0.2,
        cy - R * 1.45,
        cx + R * 0.5,
        cy - R * 1.1,
      );
      x.quadraticCurveTo(
        cx + R * 1.05,
        cy - R * 0.85 + sw,
        cx + R * 1.05,
        cy - R * 0.35 + sw,
      );
      x.quadraticCurveTo(
        cx + R * 0.6,
        cy - R * 0.85,
        cx + R * 0.7,
        cy - R * 0.62,
      );
      x.closePath();
      x.fill();
      x.fillStyle = "#f4f4f4";
      rr(cx - R * 0.78, cy - R * 0.72, R * 1.52, R * 0.2, R * 0.1);
      x.fill();
      circ(cx + R * 1.05, cy - R * 0.3 + sw, R * 0.14);
      x.fill();
    } else if (b == 3) {
      x.strokeStyle = "#1d1d1d";
      x.lineWidth = R * 0.13;
      x.beginPath();
      x.arc(cx, cy - R * 0.05, R * 1.02, Math.PI * 1.08, Math.PI * 1.92);
      x.stroke();
      [-1, 1].forEach(function (s) {
        rr(
          cx + s * R * 1.0 - R * 0.15,
          cy - R * 0.32,
          R * 0.3,
          R * 0.52,
          R * 0.13,
        );
        x.fillStyle = "#1d1d1d";
        x.fill();
        x.strokeStyle = ACC;
        x.lineWidth = R * 0.05;
        x.stroke();
      });
      if (now % 2 < 1) {
        x.fillStyle = "rgba(255,255,255,.8)";
        T(
          "♪",
          cx + R * 1.35,
          cy - R * 0.9 - (now % 1) * R * 0.6,
          R * 0.5,
          "rgba(255,255,255," + (1 - (now % 1)).toFixed(2) + ")",
        );
      }
    } else if (b == 4) {
      var s2 = Math.sin(now * 2) * 0.18;
      x.save();
      x.translate(cx + R * 0.05, cy - R * 0.95);
      x.rotate(s2);
      x.strokeStyle = "#2f9e44";
      x.lineWidth = R * 0.07;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(R * 0.05, -R * 0.25, R * 0.02, -R * 0.38);
      x.stroke();
      x.fillStyle = "#3ccf5a";
      x.beginPath();
      x.ellipse(R * 0.2, -R * 0.42, R * 0.22, R * 0.1, -0.5, 0, TAU);
      x.fill();
      x.beginPath();
      x.ellipse(-R * 0.14, -R * 0.34, R * 0.15, R * 0.07, 0.6, 0, TAU);
      x.fill();
      x.restore();
    } else if (b == 5) {
      var tl = Math.sin(now * 1.2) * 0.08;
      x.save();
      x.translate(cx + R * 0.2, cy - R * 0.2);
      x.rotate(tl);
      var ty = -R * 1.4,
        UR = R * 1.3;
      x.fillStyle = "#1f8fff";
      x.beginPath();
      x.arc(0, ty, UR, Math.PI, 0);
      for (var k = 4; k >= 0; k--) {
        var x0 = -UR + k * UR * 0.5;
        x.quadraticCurveTo(x0 + UR * 0.25, ty - UR * 0.12, x0, ty);
      }
      x.closePath();
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.35)";
      x.lineWidth = R * 0.04;
      for (k = 1; k < 4; k++) {
        x.beginPath();
        x.moveTo(0, ty - UR);
        x.quadraticCurveTo(
          -UR + k * UR * 0.5,
          ty - UR * 0.5,
          -UR + k * UR * 0.5,
          ty,
        );
        x.stroke();
      }
      x.fillStyle = "#ddd";
      circ(0, ty - UR - R * 0.06, R * 0.07);
      x.fill();
      if (MOT) {
        for (k = 0; k < 2; k++) {
          var dk = (now * 1.3 + k * 0.5) % 1,
            dx = (k ? 1 : -1) * UR * 0.98;
          x.globalAlpha = 1 - dk;
          x.fillStyle = "#9fd0ff";
          circ(dx, ty + dk * R * 0.8, R * 0.05);
          x.fill();
        }
        x.globalAlpha = 1;
      }
      x.restore();
    } else if (b == 6) {
      [0, 1, 2].forEach(function (k) {
        var ph = now * 1.4 + k * 1.3;
        x.strokeStyle = k % 2 ? "#3ee6a0" : ACC;
        x.globalAlpha = 0.55;
        x.lineWidth = R * 0.08;
        x.beginPath();
        for (var a = -1; a <= 1; a += 0.1) {
          var X = cx + a * R * 1.1,
            Y = cy - R * 1.35 - k * R * 0.16 + Math.sin(a * 3 + ph) * R * 0.1;
          a == -1 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.stroke();
      });
      x.globalAlpha = 1;
    } else if (b == 7) {
      shades(0, 1);
      var dk2 = (now * 0.6) % 1;
      x.globalAlpha = 1 - dk2 * 0.6;
      x.fillStyle = "#9fd0ff";
      var sx = cx + R * 0.8,
        sy = cy - R * 0.55 + dk2 * R * 0.5;
      x.beginPath();
      x.moveTo(sx, sy - R * 0.16);
      x.quadraticCurveTo(sx + R * 0.12, sy, sx, sy + R * 0.08);
      x.quadraticCurveTo(sx - R * 0.12, sy, sx, sy - R * 0.16);
      x.fill();
      x.globalAlpha = 1;
    } else if (b == 8) {
      x.fillStyle = "#f4f4f4";
      x.beginPath();
      x.arc(cx, cy - R * 0.5, R * 0.82, Math.PI * 1.02, Math.PI * 1.98);
      x.closePath();
      x.fill();
      x.fillStyle = "#1f8fff";
      rr(cx - R * 0.86, cy - R * 0.62, R * 1.72, R * 0.24, R * 0.12);
      x.fill();
      x.fillStyle = "#f4f4f4";
      circ(cx, cy - R * 1.38, R * 0.17);
      x.fill();
      x.strokeStyle = "#1f8fff";
      x.lineWidth = R * 0.24;
      x.beginPath();
      x.arc(cx, cy - R * 0.05, R * 0.82, Math.PI * 0.2, Math.PI * 0.8);
      x.stroke();
      x.fillStyle = "#1f8fff";
      rr(cx + R * 0.35, cy + R * 0.6, R * 0.24, R * 0.55, R * 0.08);
      x.fill();
      if (MOT) {
        var pk = (now % 3.2) / 3.2;
        if (pk < 0.4) {
          x.globalAlpha = (0.4 - pk) * 1.8;
          x.fillStyle = "#fff";
          circ(
            cx - R * 0.2 - pk * R * 1.2,
            cy + R * 0.3 - pk * R * 0.4,
            R * (0.08 + pk * 0.3),
          );
          x.fill();
          x.globalAlpha = 1;
        }
      }
    } else if (b == 9) {
      x.fillStyle = "rgba(255,255,255,.07)";
      circ(cx, cy, R * 1.32);
      x.fill();
      x.strokeStyle = "rgba(255,255,255,.75)";
      x.lineWidth = 2;
      circ(cx, cy, R * 1.32);
      x.stroke();
      x.strokeStyle = "rgba(255,255,255,.5)";
      x.lineWidth = R * 0.08;
      x.beginPath();
      x.arc(cx, cy, R * 1.12, Math.PI * 1.15, Math.PI * 1.4);
      x.stroke();
      x.strokeStyle = "#ddd";
      x.lineWidth = R * 0.06;
      x.beginPath();
      x.moveTo(cx + R * 0.5, cy - R * 1.22);
      x.lineTo(cx + R * 0.7, cy - R * 1.6);
      x.stroke();
      x.fillStyle = ACC;
      circ(
        cx + R * 0.7,
        cy - R * 1.6,
        R * 0.09 + (Math.sin(now * 4) > 0 ? R * 0.03 : 0),
      );
      x.fill();
    } else if (b == 10) {
      for (var f = 0; f < 3; f++) {
        var a2 = now * (1 + f * 0.3) + f * 2.1,
          X2 = cx + Math.cos(a2) * R * 1.6,
          Y2 = cy - R * 0.2 + Math.sin(a2 * 1.3) * R * 0.9,
          tw = 0.5 + 0.5 * Math.sin(now * 3 + f * 2);
        x.globalAlpha = 0.3 * tw;
        x.fillStyle = "#ffe066";
        circ(X2, Y2, R * 0.22);
        x.fill();
        x.globalAlpha = tw;
        circ(X2, Y2, R * 0.06);
        x.fill();
      }
      x.globalAlpha = 1;
    } else if (b == 11) shades(0, 1, true);
  }
  function pipNewOutfit(b, cx, cy, R) {
    x.save();
    x.translate(cx, cy);
    x.scale(R, R);
    x.lineCap = "round";
    if (b == 13) {
      x.strokeStyle = "#2c2020";
      x.lineWidth = 0.09;
      x.beginPath();
      x.moveTo(-0.32, -0.81);
      x.lineTo(-0.54, -1.21);
      x.moveTo(0.32, -0.81);
      x.lineTo(0.54, -1.21);
      x.stroke();
      x.fillStyle = "#ffd657";
      for (var side = -1; side <= 1; side += 2) {
        circ(side * 0.54, -1.21, 0.12);
        x.fill();
      }
      x.beginPath();
      x.ellipse(0, 0.63, 0.75, 0.17, 0, 0, TAU);
      x.fill();
    } else if (b == 14) {
      x.fillStyle = "#704ac9";
      x.beginPath();
      x.moveTo(-0.58, -0.83);
      x.lineTo(-0.13, -1.58);
      x.lineTo(0.23, -1.75);
      x.lineTo(0.56, -0.83);
      x.closePath();
      x.fill();
      rr(-0.8, -0.94, 1.61, 0.19, 0.09);
      x.fill();
      x.fillStyle = "#ffda80";
      x.beginPath();
      x.moveTo(0, -1.29);
      x.lineTo(0.1, -1.13);
      x.lineTo(0, -0.98);
      x.lineTo(-0.1, -1.13);
      x.closePath();
      x.fill();
    } else if (b == 15) {
      x.strokeStyle = "#d8edf8";
      x.lineWidth = 0.11;
      circ(0, -0.04, 1.03);
      x.stroke();
      x.fillStyle = "#25384f";
      rr(-0.63, 0.69, 1.26, 0.23, 0.1);
      x.fill();
      x.strokeStyle = "rgba(173,228,255,.82)";
      x.lineWidth = 0.1;
      x.beginPath();
      x.arc(0, -0.04, 0.86, Math.PI * 1.2, Math.PI * 1.62);
      x.stroke();
    } else if (b == 16) {
      x.fillStyle = "#fff0dc";
      for (var i = -1; i <= 1; i++) {
        circ(i * 0.33, -1.13 - (i == 0 ? 0.13 : 0), 0.3);
        x.fill();
      }
      rr(-0.56, -1.16, 1.12, 0.41, 0.06);
      x.fill();
      x.fillStyle = "#b68a6c";
      x.fillRect(-0.55, -0.86, 1.1, 0.07);
    } else if (b == 17) {
      x.fillStyle = "#648568";
      rr(-0.54, -1.22, 1.08, 0.47, 0.14);
      x.fill();
      x.fillStyle = "#eac388";
      rr(-0.78, -0.88, 1.56, 0.17, 0.08);
      x.fill();
      x.fillStyle = "#3e624a";
      x.fillRect(-0.51, -0.94, 1.02, 0.08);
    }
    x.restore();
  }
  function cmpBob() {
    if (!MOT) return 0;
    var b = pipOutfit();
    if (b == 13) return -Math.abs(Math.sin(now * 3)) * 5;
    if (b == 1) return Math.sin(now * 1.6) * 5;
    if (b == 3 || b == 11)
      return Math.abs(Math.sin(now * Math.PI * 2 * 1.1)) * -4;
    return 0;
  }
  function cmpLookUp() {
    var b = pipOutfit();
    return b == 2 || b == 6 || b == 9;
  }
  // ================= v12: Pip's yard (live sky, ground, house, plant, little life)
  (function () {
    try {
      var s = JSON.parse(lsGet("breathe_wx", "{}"));
      if (s.sr != null) {
        WX.sr = s.sr;
        WX.ss = s.ss;
      }
    } catch (e) {}
  })();
  var HOUSE = { x: 88 },
    PLANT = { x: 514, w: -9 },
    YD = { birds: [], nb: 0, shoot: null, ns: 0, saveT: 0, clouds: null };
  BGN.push("MATCH MY WEATHER");
  BGF.push(0.45);
  while (BG.on.length < BGN.length) BG.on.push(false);
  (function () {
    try {
      var o = JSON.parse(
        localStorage.getItem(storageKey("breathe_ui")) || "null",
      );
      if (o && o.bg && o.bg.length > 12) {
        BG.on[12] = !!o.bg[12];
        if (o.cur == 12 && BG.on[12]) {
          BG.cur = 12;
          BG.t = -9;
        }
      }
    } catch (e) {}
    if (!GB.yard1) {
      GB.yard1 = 1;
      gbSave();
      BG.on[12] = true;
      BG.cur = 12;
      BG.t = -9;
      BG.last = Date.now();
      try {
        saveUI();
      } catch (e) {}
    }
  })();
  function hrNow() {
    var d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }
  function sunT() {
    return {
      sr: WX.sr != null ? WX.sr : 6.75,
      ss: WX.ss != null ? WX.ss : 17.5,
    };
  }
  function isDayY() {
    var s = sunT(),
      h = hrNow();
    return h >= s.sr && h < s.ss;
  }
  function yardDark() {
    var h = hrNow();
    return !isDayY() || h >= 22 || h < 6;
  }
  function liveType() {
    var c = WX.code || 0;
    if (WX.temp == null) return "clear";
    if (c >= 95) return "storm";
    if ((c >= 71 && c <= 77) || c == 85 || c == 86) return "snow";
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return "rain";
    if (c == 45 || c == 48) return "fog";
    if (c >= 2) return "cloud";
    return "clear";
  }
  cmpBG = function () {
    if (!CMP.on) return -1;
    if (BG.cur != 12) return BG.cur;
    var t = liveType();
    if (t == "rain" || t == "storm") return 5;
    if (t == "snow") return 8;
    if (t == "clear") return isDayY() ? 0 : 2;
    return -1;
  };
  function cloudShape(cx, cy, s) {
    x.beginPath();
    x.arc(cx - s * 0.9, cy + s * 0.15, s * 0.6, 0, TAU);
    x.arc(cx - s * 0.25, cy - s * 0.25, s * 0.8, 0, TAU);
    x.arc(cx + s * 0.55, cy - s * 0.05, s * 0.7, 0, TAU);
    x.arc(cx + s * 1.15, cy + s * 0.2, s * 0.5, 0, TAU);
    x.fill();
  }
  function liveScene(lw) {
    var t = MOT ? now : 0,
      ty = liveType(),
      day = isDayY(),
      BA = x.globalAlpha,
      i;
    if (ty == "rain" || ty == "storm") {
      _bgs0(5, lw);
      if (ty == "storm" && t % 7 < 0.12) {
        x.globalAlpha = BA * 0.5;
        x.fillStyle = "#fff";
        x.fillRect(0, 0, W, H);
        x.globalAlpha = BA;
      }
      return;
    }
    if (ty == "snow") {
      _bgs0(8, lw);
      return;
    }
    if (!day && (ty == "clear" || ty == "cloud")) _bgs0(2, lw);
    if (ty == "fog") {
      for (i = 0; i < 7; i++) {
        x.globalAlpha = BA * 0.5;
        x.fillStyle = "rgba(255,255,255,.18)";
        var fy = H * 0.25 + i * H * 0.075,
          off = Math.sin(t * 0.15 + i) * 80;
        rr(-100 + off, fy, 800, 26 + i * 3, 14);
        x.fill();
      }
      x.globalAlpha = BA;
      return;
    }
    if (!day && ty == "clear") return;
    var n = ty == "cloud" ? 7 : 2;
    x.fillStyle = "rgba(255,255,255," + (ty == "cloud" ? 0.5 : 0.35) + ")";
    for (i = 0; i < n; i++) {
      var sp = 8 + rnd(i + 31) * 10,
        cx = ((rnd(i + 3) * 900 + t * sp) % 900) - 150,
        cy = H * (0.1 + rnd(i + 17) * 0.5),
        s = 26 + rnd(i + 5) * 26;
      cloudShape(cx, cy, s * Math.sqrt(lw));
    }
  }
  var _bgs0 = bgScene;
  bgScene = function (k, lw) {
    if (k == 12) {
      liveScene(lw || 1);
      return;
    }
    _bgs0(k, lw);
  };
  var _dbg = drawBG;
  drawBG = function (m) {
    var hk =
      mode == "home" && m == null && HY.gnd ? cl(1 - Math.abs(px), 0, 1) : 0;
    if (hk <= 0) {
      _dbg(m);
      return;
    }
    var off = (HY.gnd - H * 0.8) * hk;
    x.save();
    x.beginPath();
    x.rect(0, 0, W, HY.gnd + (H - HY.gnd) * (1 - hk) + 4);
    x.clip();
    x.translate(0, off);
    _dbg(m);
    x.restore();
  };
  var _lh2 = layoutHome;
  layoutHome = function () {
    _lh2();
    HY.gnd = typeof spOn == "function" && spOn() ? HY.mus - 235 : H - 290;
    HY.dock = HY.gnd + 66;
    var n = APPS[0].length,
      sp = Math.min(128, 500 / n);
    IPS[0] = [];
    for (var i = 0; i < n; i++)
      IPS[0].push([C + (i - (n - 1) / 2) * sp, HY.dock]);
  };
  function gndY(xx) {
    return HY.gnd - 10 * Math.sin((cl(xx, 0, 600) / 600) * Math.PI);
  }
  function skyArc() {
    return { rx: 250, ry: Math.max(120, HY.gnd - (HY.wx + 70)) };
  }
  function arcPt(f) {
    var a = skyArc();
    return [
      C - a.rx * Math.cos(f * Math.PI),
      HY.gnd - a.ry * Math.sin(f * Math.PI),
    ];
  }
  function sunState() {
    var s = sunT(),
      h = hrNow();
    if (h >= s.sr && h < s.ss)
      return { day: true, f: (h - s.sr) / (s.ss - s.sr) };
    var nl = 24 - s.ss + s.sr,
      e = h >= s.ss ? h - s.ss : h + 24 - s.ss;
    return { day: false, f: e / nl };
  }
  function fmtH(h) {
    var hh = Math.floor(h),
      mm = Math.round((h - hh) * 60);
    if (mm == 60) {
      hh++;
      mm = 0;
    }
    var ap = hh >= 12 && hh < 24 ? "PM" : "AM",
      h12 = hh % 12 || 12;
    return h12 + ":" + pad(mm) + " " + ap;
  }
  function yardSky() {
    var ss = sunState(),
      s = sunT(),
      h = hrNow();
    var dd = Math.min(Math.abs(h - s.sr), Math.abs(h - s.ss));
    if (dd < 1.2) {
      var a = ((1.2 - dd) / 1.2) * 0.22,
        g = x.createLinearGradient(0, HY.gnd, 0, HY.gnd - 260);
      g.addColorStop(0, "rgba(255,120,60," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,120,60,0)");
      x.fillStyle = g;
      x.fillRect(0, HY.gnd - 260, W, 262);
    }
    x.lineCap = "round";
    x.setLineDash([3, 9]);
    x.strokeStyle = "rgba(255,255,255,.16)";
    x.lineWidth = 2;
    x.beginPath();
    for (var f = 0; f <= 1.0001; f += 0.02) {
      var q = arcPt(f);
      f == 0 ? x.moveTo(q[0], q[1]) : x.lineTo(q[0], q[1]);
    }
    x.stroke();
    x.setLineDash([]);
    x.strokeStyle = ss.day ? "rgba(255,200,120,.35)" : "rgba(180,200,255,.25)";
    x.lineWidth = 2.5;
    x.beginPath();
    for (f = 0; f <= ss.f; f += 0.01) {
      q = arcPt(f);
      f == 0 ? x.moveTo(q[0], q[1]) : x.lineTo(q[0], q[1]);
    }
    x.stroke();
    var p = arcPt(ss.f);
    if (ss.day) {
      var gl = x.createRadialGradient(p[0], p[1], 4, p[0], p[1], 70);
      gl.addColorStop(0, "rgba(255,210,120,.55)");
      gl.addColorStop(1, "rgba(255,210,120,0)");
      x.fillStyle = gl;
      circ(p[0], p[1], 70);
      x.fill();
      x.fillStyle = "#ffd27a";
      circ(p[0], p[1], 20);
      x.fill();
      x.fillStyle = "rgba(255,255,255,.6)";
      circ(p[0] - 6, p[1] - 6, 6);
      x.fill();
    } else {
      var gm = x.createRadialGradient(p[0], p[1], 4, p[0], p[1], 55);
      gm.addColorStop(0, "rgba(200,215,255,.3)");
      gm.addColorStop(1, "rgba(200,215,255,0)");
      x.fillStyle = gm;
      circ(p[0], p[1], 55);
      x.fill();
      x.save();
      circ(p[0], p[1], 17);
      x.clip();
      x.fillStyle = "#eef2ff";
      circ(p[0], p[1], 17);
      x.fill();
      x.fillStyle = "#05060c";
      circ(p[0] + 8, p[1] - 5, 15);
      x.fill();
      x.restore();
    }
    YD.birds.forEach(function (b) {
      var fl = Math.sin(now * 9 + b.ph) * 5;
      x.strokeStyle = "rgba(255,255,255,.75)";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(b.x - 9, b.y - fl);
      x.quadraticCurveTo(b.x - 4, b.y - 2, b.x, b.y);
      x.quadraticCurveTo(b.x + 4, b.y - 2, b.x + 9, b.y - fl);
      x.stroke();
    });
    if (YD.shoot) {
      var k = (now - YD.shoot.t0) / 1.1;
      if (k > 1) YD.shoot = null;
      else {
        var sx = YD.shoot.x + k * 260,
          sy = YD.shoot.y + k * 120;
        var g2 = x.createLinearGradient(sx, sy, sx - 70, sy - 32);
        g2.addColorStop(0, "rgba(255,255,255," + (1 - k).toFixed(2) + ")");
        g2.addColorStop(1, "rgba(255,255,255,0)");
        x.strokeStyle = g2;
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx - 70, sy - 32);
        x.stroke();
      }
    }
  }
  var yardGroundCache;
  function yardSeasonDetail() {
    var date = new Date();
    var month = date.getMonth() + 1;
    var day = date.getDate();
    var cx = HOUSE.x - 52,
      cy = gndY(cx) - 7;
    x.save();
    if (month == 10 && day >= 24) {
      x.fillStyle = "#ef8b42";
      x.beginPath();
      x.ellipse(cx, cy, 10, 7, 0, 0, TAU);
      x.fill();
      x.fillStyle = "#85a76e";
      x.fillRect(cx - 1, cy - 10, 2, 4);
    } else if (month == 12 && day >= 20 && day <= 27) {
      x.fillStyle = "#ffe6a1";
      for (var i = 0; i < 5; i++) {
        circ(HOUSE.x - 30 + i * 15, gndY(HOUSE.x) - 45, 2.5);
        x.fill();
      }
    } else {
      x.fillStyle =
        month >= 3 && month <= 5
          ? "#e69cbf"
          : month >= 6 && month <= 8
            ? "#e6c75e"
            : month >= 9 && month <= 11
              ? "#c68b55"
              : "#d5e9f2";
      circ(cx, cy, 4.5);
      circ(cx + 6, cy + 2, 2.3);
      x.fill();
    }
    x.restore();
  }
  function yardGround() {
    var i;
    if (
      !yardGroundCache ||
      yardGroundCache.height != H ||
      yardGroundCache.level != HY.gnd
    ) {
      var ground = new Path2D();
      ground.moveTo(0, gndY(0));
      for (i = 10; i <= W; i += 10) ground.lineTo(i, gndY(i));
      ground.lineTo(W, H);
      ground.lineTo(0, H);
      ground.closePath();

      var specks = new Path2D();
      for (i = 0; i < 60; i++) {
        var sx = rnd(i + 300) * W;
        var sy = HY.gnd + 12 + rnd(i + 400) * (H - HY.gnd);
        var radius = 1 + rnd(i + 500) * 1.6;
        specks.moveTo(sx + radius, sy);
        specks.arc(sx, sy, radius, 0, TAU);
      }

      var ridge = new Path2D();
      ridge.moveTo(40, gndY(40));
      for (i = 48; i <= 560; i += 8) ridge.lineTo(i, gndY(i));
      var gradient = x.createLinearGradient(0, HY.gnd - 10, 0, H);
      gradient.addColorStop(0, "rgba(16,16,16,.97)");
      gradient.addColorStop(1, "rgba(5,5,5,.98)");
      yardGroundCache = {
        height: H,
        level: HY.gnd,
        ground,
        specks,
        ridge,
        gradient,
      };
    }
    x.save();
    frameRR(47);
    x.clip();
    x.fillStyle = yardGroundCache.gradient;
    x.fill(yardGroundCache.ground);
    x.fillStyle = "rgba(255,255,255,.07)";
    x.fill(yardGroundCache.specks);
    x.restore();
    x.strokeStyle = "rgba(255,255,255,.45)";
    x.lineWidth = 2;
    x.stroke(yardGroundCache.ridge);
    x.strokeStyle = "rgba(120,200,120,.55)";
    x.lineWidth = 1.6;
    x.lineCap = "round";
    x.beginPath();
    for (i = 48; i <= 552; i += 17) {
      if (Math.abs(i - HOUSE.x) < 50 || Math.abs(i - PLANT.x) < 26) continue;
      var b = gndY(i);
      var sw = MOT ? Math.sin(now * 1.5 + i * 0.1) * 2 : 0;
      var hh = 5 + rnd(i) * 8;
      x.moveTo(i, b);
      x.lineTo(i - 2 + sw, b - hh);
      x.moveTo(i + 3, b);
      x.lineTo(i + 4 + sw, b - hh * 0.7);
    }
    x.stroke();
  }
  function yardHouse() {
    var hx0 = HOUSE.x,
      gy = gndY(hx0),
      lit = CMP.inHouse || yardDark();
    x.fillStyle = "#141414";
    x.strokeStyle = "rgba(255,255,255,.55)";
    x.lineWidth = 2;
    rr(hx0 - 34, gy - 48, 68, 48, 4);
    x.fill();
    x.stroke();
    x.fillStyle = "#1b1b1b";
    x.strokeStyle = ACC;
    x.beginPath();
    x.moveTo(hx0 - 44, gy - 46);
    x.lineTo(hx0, gy - 84);
    x.lineTo(hx0 + 44, gy - 46);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = "#1b1b1b";
    x.strokeStyle = "rgba(255,255,255,.55)";
    rr(hx0 + 16, gy - 82, 10, 18, 2);
    x.fill();
    x.stroke();
    x.fillStyle = "#070707";
    rr(hx0 + 2, gy - 30, 18, 30, 8);
    x.fill();
    x.stroke();
    x.fillStyle = "rgba(255,255,255,.6)";
    circ(hx0 + 16, gy - 15, 1.6);
    x.fill();
    x.fillStyle = lit ? "#ffcc66" : "rgba(255,204,102,.12)";
    rr(hx0 - 26, gy - 38, 18, 16, 3);
    x.fill();
    x.strokeStyle = "rgba(255,255,255,.5)";
    x.lineWidth = 1.5;
    x.stroke();
    x.beginPath();
    x.moveTo(hx0 - 17, gy - 38);
    x.lineTo(hx0 - 17, gy - 22);
    x.moveTo(hx0 - 26, gy - 30);
    x.lineTo(hx0 - 8, gy - 30);
    x.stroke();
    if (lit) {
      var gl = x.createRadialGradient(
        hx0 - 17,
        gy - 30,
        2,
        hx0 - 17,
        gy - 30,
        40,
      );
      gl.addColorStop(0, "rgba(255,204,102,.25)");
      gl.addColorStop(1, "rgba(255,204,102,0)");
      x.fillStyle = gl;
      circ(hx0 - 17, gy - 30, 40);
      x.fill();
    }
    T(CNAME, hx0, gy - 58, 11, "rgba(255,255,255,.75)");
    if (CMP.inHouse && MOT) {
      for (var k = 0; k < 3; k++) {
        var a = (now * 0.35 + k / 3) % 1;
        x.globalAlpha = (1 - a) * 0.45;
        x.fillStyle = "#bbb";
        circ(hx0 + 21 + Math.sin(a * 6 + k) * 6, gy - 86 - a * 60, 4 + a * 9);
        x.fill();
      }
      x.globalAlpha = 1;
    }
  }
  function plantMin() {
    return GB.pm || 0;
  }
  function yardPlant() {
    var px0 = PLANT.x,
      gy = gndY(px0),
      m = plantMin(),
      h = 16 + 120 * (1 - Math.exp(-m / 120)),
      wk = now - PLANT.w,
      sw =
        (MOT ? Math.sin(now * 1.3) * 0.05 : 0) +
        (wk < 1.2 ? Math.sin(wk * 18) * 0.18 * (1 - wk / 1.2) : 0);
    x.fillStyle = "#a5482a";
    x.beginPath();
    x.moveTo(px0 - 18, gy - 26);
    x.lineTo(px0 + 18, gy - 26);
    x.lineTo(px0 + 13, gy);
    x.lineTo(px0 - 13, gy);
    x.closePath();
    x.fill();
    x.fillStyle = "#c25a36";
    rr(px0 - 21, gy - 30, 42, 8, 3);
    x.fill();
    x.save();
    x.translate(px0, gy - 28);
    x.rotate(sw);
    x.strokeStyle = "#3c9a4c";
    x.lineWidth = 3;
    x.lineCap = "round";
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(5, -h * 0.5, 0, -h);
    x.stroke();
    var nl = 2 + Math.floor(Math.min(m, 300) / 40);
    x.fillStyle = "#46c25d";
    for (var i = 0; i < nl; i++) {
      var ly = -h * (0.25 + (0.7 * i) / Math.max(1, nl)),
        sd = i % 2 ? 1 : -1,
        ls = 7 + Math.min(6, m / 40);
      x.beginPath();
      x.ellipse(sd * ls, ly, ls, ls * 0.45, sd * -0.5, 0, TAU);
      x.fill();
    }
    if (m >= 45) {
      x.fillStyle = ACC;
      for (var p = 0; p < 6; p++) {
        var a = (p / 6) * TAU + now * 0.2;
        circ(Math.cos(a) * 7, -h + Math.sin(a) * 7, 5);
        x.fill();
      }
      x.fillStyle = "#ffd27a";
      circ(0, -h, 4.5);
      x.fill();
    }
    if (m >= 150) {
      x.fillStyle = ACC;
      circ(-10, -h * 0.62, 4);
      x.fill();
    }
    if (m < 10) {
      x.fillStyle = "#46c25d";
      x.beginPath();
      x.ellipse(-5, -h, 6, 3, 0.6, 0, TAU);
      x.ellipse(5, -h, 6, 3, -0.6, 0, TAU);
      x.fill();
    }
    x.restore();
  }
  function yardU(dt) {
    var gt = spOn() ? HY.mus - 235 : H - 290;
    if (HY.gnd && Math.abs(HY.gnd - gt) > 0.5) {
      var dg = (gt - HY.gnd) * Math.min(1, dt * 3);
      HY.gnd += dg;
      HY.dock = HY.gnd + 66;
      IPS[0].forEach(function (q) {
        q[1] = HY.dock;
      });
      if (CMP.pg == "apps0" && CMP.st != "fly") CMP.y += dg;
    }
    if (FO.st == "run") {
      GB.pm = (GB.pm || 0) + dt / 60;
      if (now - YD.saveT > 20) {
        YD.saveT = now;
        gbSave();
      }
    }
    var day = isDayY(),
      lt = BG.cur == 12 ? liveType() : "clear";
    if (now > YD.nb) {
      YD.nb = now + 25 + Math.random() * 30;
      if (
        day &&
        lt != "rain" &&
        lt != "storm" &&
        lt != "snow" &&
        YD.birds.length < 3
      ) {
        var dir = Math.random() < 0.5 ? 1 : -1,
          by = HY.wx + 90 + Math.random() * Math.max(60, HY.gnd - HY.wx - 260);
        for (var k = 0; k < 1 + Math.floor(Math.random() * 3); k++)
          YD.birds.push({
            x: dir > 0 ? -30 - k * 26 : 630 + k * 26,
            y: by + k * 12,
            vx: dir * (55 + Math.random() * 25),
            ph: Math.random() * 6,
          });
      }
    }
    for (var i = YD.birds.length - 1; i >= 0; i--) {
      var b = YD.birds[i];
      b.x += b.vx * dt;
      b.y += Math.sin(now * 1.5 + b.ph) * 6 * dt;
      if (b.x < -80 || b.x > 680) YD.birds.splice(i, 1);
    }
    if (!day && now > YD.ns) {
      YD.ns = now + 18 + Math.random() * 25;
      YD.shoot = {
        x: 60 + Math.random() * 300,
        y: HY.wx + 70 + Math.random() * 120,
        t0: now,
      };
    }
    if (
      CMP.on &&
      CMP.pg == "apps0" &&
      !CMP.grab &&
      CMP.st != "sleep" &&
      !CMP.inHouse
    ) {
      var tg =
        YD.birds[0] ||
        (YD.shoot && now - YD.shoot.t0 < 1.1
          ? { x: YD.shoot.x + ((now - YD.shoot.t0) / 1.1) * 260, y: YD.shoot.y }
          : null);
      if (tg) {
        CMP.lx = tg.x;
        CMP.ly = tg.y;
        CMP.lookT = now;
      }
    }
  }
  function yardTap(p) {
    var gy = gndY(PLANT.x);
    if (Math.abs(p[0] - PLANT.x) < 32 && p[1] < gy + 4 && p[1] > gy - 170) {
      PLANT.w = now;
      tone(660, 0.06, 0.08, "sine", 880);
      var m = Math.round(plantMin());
      say(
        m < 1 ? "IT GROWS WHILE YOU FOCUS" : m + " FOCUS MIN · STILL GROWING",
      );
      return true;
    }
    var hg = gndY(HOUSE.x);
    if (Math.abs(p[0] - HOUSE.x) < 46 && p[1] < hg + 4 && p[1] > hg - 90) {
      tone(500, 0.05, 0.08);
      setTimeout(function () {
        tone(500, 0.05, 0.08);
      }, 140);
      if (CMP.inHouse) {
        CMP.inHouse = false;
        CMP.st = "idle";
        CMP.x = HOUSE.x + 11;
        CMP.y = hg - 38;
        CMP.next = now + 2;
        cmpMood("surprised", 0.9);
        cmpWob(2);
      } else say(CNAME + "'S HOUSE");
      return true;
    }
    var ss = sunState(),
      q = arcPt(ss.f);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 40) {
      var s = sunT(),
        h = hrNow();
      if (ss.day) {
        var left = s.ss - h;
        say(
          "SUNSET " +
            fmtH(s.ss) +
            " · " +
            Math.floor(left) +
            "H " +
            Math.round((left % 1) * 60) +
            "M OF LIGHT LEFT",
        );
      } else say("SUNRISE " + fmtH(s.sr));
      tone(880, 0.06, 0.08);
      return true;
    }
    return false;
  }
  var _dh3 = drawHome;
  drawHome = function () {
    yardSky();
    yardGround();
    yardHouse();
    yardSeasonDetail();
    yardPlant();
    _dh3();
  };
  var _hh = homeHit;
  homeHit = function (p) {
    if (yardTap(p)) return true;
    return _hh(p);
  };
  var _upd3 = update;
  update = function (dt) {
    _upd3(dt);
    if (mode == "home") yardU(dt);
  };
  cmpRoom = function () {
    return { x0: 160, x1: 440, y0: HY.gnd - 170, y1: HY.gnd - 40 };
  };
  cmpPickSpot = function () {
    if (cmpHome()) {
      if (Math.random() < 0.3 && IPS[0] && IPS[0].length) {
        var k = Math.floor(Math.random() * IPS[0].length);
        CMP.sit = k;
        var ix = IPS[0][k][0];
        return [ix, gndY(ix) - 38];
      }
      CMP.sit = -1;
      var rx = 150 + Math.random() * 300,
        gy = gndY(rx) - 38;
      if (Math.random() < 0.2) gy -= 40 + Math.random() * 100;
      return [rx, gy];
    }
    CMP.sit = -1;
    return cmpPerch(Math.random() < 0.5 ? 0 : 1);
  };
  cmpBounds = function () {
    return {
      x0: 30,
      x1: 570,
      y0: cmpHome() ? 150 : 60,
      y1: cmpHome() ? HY.gnd + 2 : H - 100,
    };
  };
  var _ch = cmpHit;
  cmpHit = function (a, b) {
    return !CMP.inHouse && _ch(a, b);
  };
  var _cdec = cmpDecide;
  cmpDecide = function (v) {
    if (CMP.st == "sleep" || CMP.inHouse) {
      CMP.visit = now + 60;
      return;
    }
    _cdec(v);
  };
  var _carr = cmpArrive;
  cmpArrive = function (pg, dir) {
    CMP.inHouse = false;
    _carr(pg, dir);
  };
  var _cnot = cmpNotice;
  cmpNotice = function (fx, fy) {
    if (CMP.inHouse && cmpVisible()) {
      var gy = gndY(HOUSE.x);
      if (Math.hypot(fx - HOUSE.x, fy - gy) < 160) {
        CMP.inHouse = false;
        CMP.st = "idle";
        CMP.x = HOUSE.x + 11;
        CMP.y = gy - 38;
        CMP.next = now + 2;
        cmpMood("surprised", 0.9);
        cmpWob(2);
      }
      return;
    }
    _cnot(fx, fy);
  };
  layoutHome();
  (function () {
    var s = cmpPickSpot();
    if (cmpHome()) {
      CMP.x = s[0];
      CMP.y = s[1];
    }
  })();
  function cmpFxDraw() {
    CMP.fx.forEach(function (f) {
      var k = (now - f.t0) / 2,
        X = f.x + f.dx * k + Math.sin(k * 9) * 4,
        Y = f.y - k * 70;
      x.globalAlpha = cl(1 - k, 0, 1);
      if (f.t == "heart") {
        var s = 7 + k * 4;
        x.fillStyle = "#ff6b8a";
        x.beginPath();
        x.moveTo(X, Y + s * 0.9);
        x.bezierCurveTo(
          X - s * 1.6,
          Y - s * 0.2,
          X - s * 0.6,
          Y - s * 1.3,
          X,
          Y - s * 0.4,
        );
        x.bezierCurveTo(
          X + s * 0.6,
          Y - s * 1.3,
          X + s * 1.6,
          Y - s * 0.2,
          X,
          Y + s * 0.9,
        );
        x.fill();
      } else if (f.t == "z") T("Z", X, Y, 16 + k * 10, "rgba(255,255,255,.8)");
      else {
        x.fillStyle = k < 0.5 ? "#fff" : ACC;
        x.beginPath();
        for (var j = 0; j < 8; j++) {
          var aa2 = (j / 8) * TAU,
            rr3 = j % 2 ? 3 : 9;
          x.lineTo(X + Math.cos(aa2) * rr3, Y + Math.sin(aa2) * rr3);
        }
        x.closePath();
        x.fill();
      }
      x.globalAlpha = 1;
    });
  }
  // ================= v13: Neuro-Box boot
  function nbBrain(cx, cy, s) {
    x.lineWidth = 5;
    x.strokeStyle = "#fff";
    x.lineCap = "round";
    x.lineJoin = "round";
    [-1, 1].forEach(function (sd) {
      x.beginPath();
      x.moveTo(cx + sd * 6, cy - s * 0.78);
      x.bezierCurveTo(
        cx + sd * s * 0.55,
        cy - s * 1.0,
        cx + sd * s * 1.05,
        cy - s * 0.7,
        cx + sd * s * 1.0,
        cy - s * 0.2,
      );
      x.bezierCurveTo(
        cx + sd * s * 1.12,
        cy + s * 0.25,
        cx + sd * s * 0.85,
        cy + s * 0.72,
        cx + sd * s * 0.45,
        cy + s * 0.7,
      );
      x.bezierCurveTo(
        cx + sd * s * 0.25,
        cy + s * 0.85,
        cx + sd * 10,
        cy + s * 0.75,
        cx + sd * 6,
        cy + s * 0.55,
      );
      x.lineTo(cx + sd * 6, cy - s * 0.78);
      x.stroke();
      x.beginPath();
      x.moveTo(cx + sd * s * 0.2, cy - s * 0.55);
      x.bezierCurveTo(
        cx + sd * s * 0.55,
        cy - s * 0.6,
        cx + sd * s * 0.45,
        cy - s * 0.25,
        cx + sd * s * 0.75,
        cy - s * 0.3,
      );
      x.stroke();
      x.beginPath();
      x.moveTo(cx + sd * s * 0.18, cy - s * 0.05);
      x.bezierCurveTo(
        cx + sd * s * 0.5,
        cy + s * 0.05,
        cx + sd * s * 0.35,
        cy + s * 0.35,
        cx + sd * s * 0.72,
        cy + s * 0.3,
      );
      x.stroke();
      x.beginPath();
      x.moveTo(cx + sd * s * 0.25, cy + s * 0.42);
      x.quadraticCurveTo(
        cx + sd * s * 0.4,
        cy + s * 0.55,
        cx + sd * s * 0.55,
        cy + s * 0.5,
      );
      x.stroke();
    });
  }
  drawBoot = function (el) {
    x.save();
    x.translate(0, -OY);
    while (played < beats.length && el >= beats[played]) {
      if (hbOn) heart(played % 2 == 0);
      played++;
    }
    var pulse = 0;
    beats.forEach(function (b) {
      if (el > b) pulse += Math.exp(-(el - b) * 7);
    });
    var cy = H * 0.4;
    var rk = cl((el - 0.2) / 1.2, 0, 1);
    [0, 1, 2].forEach(function (i) {
      x.strokeStyle = ACC;
      x.globalAlpha = (0.5 - i * 0.15) * rk * (1 + 0.6 * pulse);
      x.lineWidth = 2.5;
      circ(C, cy, 250 + i * 46 + pulse * 6);
      x.stroke();
    });
    x.globalAlpha = 1;
    beats.forEach(function (b, i) {
      if (el > b && i % 2 == 0) {
        var k = el - b;
        if (k < 1.8) {
          x.strokeStyle = ACC;
          x.globalAlpha = (1 - k / 1.8) * 0.6;
          x.lineWidth = 2.5;
          circ(C, cy, 200 + k * 260);
          x.stroke();
        }
      }
    });
    x.globalAlpha = 1;
    x.save();
    x.translate(C, cy);
    var s = 1 + 0.03 * pulse;
    x.scale(s, s);
    x.translate(-C, -cy);
    function dr(p, fn) {
      if (p <= 0) return;
      x.setLineDash([2400, 2400]);
      x.lineDashOffset = 2400 * (1 - p);
      fn();
      x.setLineDash([]);
      x.lineDashOffset = 0;
    }
    dr(ease(cl((el - 0.3) / 1.4, 0, 1)), function () {
      x.strokeStyle = "#fff";
      x.lineWidth = 6;
      rr(C - 185, cy - 185, 370, 370, 48);
      x.stroke();
    });
    dr(ease(cl((el - 0.9) / 1.2, 0, 1)), function () {
      x.strokeStyle = ACC;
      x.lineWidth = 3;
      rr(C - 160, cy - 160, 320, 320, 36);
      x.stroke();
    });
    var bp = cl((el - 1.4) / 2.2, 0, 1);
    if (bp > 0) {
      x.setLineDash([700, 700]);
      x.lineDashOffset = 700 * (1 - ease(bp));
      nbBrain(C, cy + 10, 128);
      x.setLineDash([]);
      x.lineDashOffset = 0;
    }
    if (el > 3.6) {
      var k2 = cl((el - 3.6) / 0.5, 0, 1),
        pop = 1 + 0.6 * Math.exp(-(el - 3.6) * 6);
      x.strokeStyle = ACC;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(C + 70, cy - 45);
      x.lineTo(C + 70 + 90 * ease(k2), cy - 45 - 95 * ease(k2));
      x.stroke();
      x.fillStyle = ACC;
      circ(C + 70, cy - 45, 11 * pop * k2 + 0.01);
      x.fill();
      x.save();
      x.shadowColor = ACC;
      x.shadowBlur = 24 * Math.exp(-(el - 3.6) * 2);
      circ(C + 70, cy - 45, 11 * k2);
      x.fill();
      x.restore();
    }
    x.restore();
    var ta = cl((el - 3.7) / 0.8, 0, 1);
    if (ta > 0) {
      x.globalAlpha = ta;
      x.font = FS(112);
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      x.fillText("NEURO-BOX", C, cy + 340 + 14 * (1 - ease(ta)));
      x.globalAlpha = 1;
    }
    var tg = cl((el - 4.4) / 0.8, 0, 1);
    if (tg > 0) {
      x.globalAlpha = tg * 0.6;
      x.font = FS(24);
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.fillText("A CALM PLACE FOR BUSY MINDS", C, cy + 384);
      x.globalAlpha = 1;
    }
    if (el > 6.6) {
      x.fillStyle = "#000";
      x.globalAlpha = cl((el - 6.6) / 0.8, 0, 1);
      x.fillRect(0, 0, W, H);
      x.globalAlpha = 1;
    }
    x.restore();
    if (el > 7.4) {
      mode = "home";
      lastIn = now;
    }
  };
  // ================= v13b: brain-signal boot (replaces the heartbeat)
  var NBX = { bt: -1, i: 0, hum: null, fl: [], sp: [] };
  var NBT = (function () {
    var t = [
      0.55, 0.95, 1.25, 1.6, 1.8, 2.05, 2.25, 2.45, 2.62, 2.78, 2.92, 3.05,
      3.16, 3.26, 3.35, 3.43, 3.5, 3.56,
    ];
    for (var k = 0; k < 7; k++) t.push(3.6 + k * 0.045);
    return t;
  })();
  function nbFolds(cx, cy, s) {
    var P = [];
    [-1, 1].forEach(function (sd) {
      P.push(function () {
        x.moveTo(cx + sd * 6, cy - s * 0.78);
        x.bezierCurveTo(
          cx + sd * s * 0.55,
          cy - s * 1.0,
          cx + sd * s * 1.05,
          cy - s * 0.7,
          cx + sd * s * 1.0,
          cy - s * 0.2,
        );
        x.bezierCurveTo(
          cx + sd * s * 1.12,
          cy + s * 0.25,
          cx + sd * s * 0.85,
          cy + s * 0.72,
          cx + sd * s * 0.45,
          cy + s * 0.7,
        );
        x.bezierCurveTo(
          cx + sd * s * 0.25,
          cy + s * 0.85,
          cx + sd * 10,
          cy + s * 0.75,
          cx + sd * 6,
          cy + s * 0.55,
        );
        x.lineTo(cx + sd * 6, cy - s * 0.78);
      });
      P.push(function () {
        x.moveTo(cx + sd * s * 0.2, cy - s * 0.55);
        x.bezierCurveTo(
          cx + sd * s * 0.55,
          cy - s * 0.6,
          cx + sd * s * 0.45,
          cy - s * 0.25,
          cx + sd * s * 0.75,
          cy - s * 0.3,
        );
      });
      P.push(function () {
        x.moveTo(cx + sd * s * 0.18, cy - s * 0.05);
        x.bezierCurveTo(
          cx + sd * s * 0.5,
          cy + s * 0.05,
          cx + sd * s * 0.35,
          cy + s * 0.35,
          cx + sd * s * 0.72,
          cy + s * 0.3,
        );
      });
      P.push(function () {
        x.moveTo(cx + sd * s * 0.25, cy + s * 0.42);
        x.quadraticCurveTo(
          cx + sd * s * 0.4,
          cy + s * 0.55,
          cx + sd * s * 0.55,
          cy + s * 0.5,
        );
      });
    });
    return P;
  }
  var NBPTS = [
    [-0.75, -0.3],
    [0.75, -0.3],
    [-0.72, 0.3],
    [0.72, 0.3],
    [-0.55, 0.5],
    [0.55, 0.5],
    [-0.2, -0.55],
    [0.2, -0.55],
    [-0.9, -0.1],
    [0.9, -0.1],
    [-0.4, 0.68],
    [0.4, 0.68],
  ];
  function nbSpike(v) {
    var a = A();
    if (!a || !SND || VOL <= 0) return;
    try {
      var t = a.currentTime,
        V = Math.max(VOL, 0.75) * v;
      var s = a.createBufferSource(),
        bp = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = noiseBuf(a);
      bp.type = "bandpass";
      bp.frequency.value = 2200 + Math.random() * 2800;
      bp.Q.value = 2.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(1.1 * V, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      s.connect(bp);
      bp.connect(g);
      g.connect(a.destination);
      s.start(t, Math.random() * 0.5);
      s.stop(t + 0.05);
      var o = a.createOscillator(),
        g2 = a.createGain(),
        f = 650 + Math.random() * 1000;
      o.type = "sine";
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.08);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.linearRampToValueAtTime(0.32 * V, t + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g2);
      g2.connect(a.destination);
      o.start(t);
      o.stop(t + 0.12);
    } catch (e) {}
  }
  function nbSurge() {
    var a = A();
    if (!a || !SND || VOL <= 0) return;
    try {
      var t = a.currentTime,
        V = Math.max(VOL, 0.75);
      var o = a.createOscillator(),
        lp = a.createBiquadFilter(),
        g = a.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.35);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2600, t);
      lp.frequency.exponentialRampToValueAtTime(300, t + 0.4);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.45 * V, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(lp);
      lp.connect(g);
      g.connect(a.destination);
      o.start(t);
      o.stop(t + 0.5);
      [220, 330, 440, 660, 1320].forEach(function (fr, i) {
        var o2 = a.createOscillator(),
          g3 = a.createGain();
        o2.type = "sine";
        o2.frequency.value = fr;
        g3.gain.setValueAtTime(0.0001, t + 0.1);
        g3.gain.linearRampToValueAtTime((i == 4 ? 0.05 : 0.14) * V, t + 0.4);
        g3.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
        o2.connect(g3);
        g3.connect(a.destination);
        o2.start(t + 0.1);
        o2.stop(t + 3.3);
      });
    } catch (e) {}
  }
  function nbHumStart() {
    var a = A();
    if (!a || !SND || VOL <= 0) return null;
    try {
      var t = a.currentTime,
        V = Math.max(VOL, 0.75),
        lp = a.createBiquadFilter(),
        g = a.createGain(),
        os = [];
      lp.type = "lowpass";
      lp.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 * V, t + 3);
      lp.connect(g);
      g.connect(a.destination);
      [110, 165.5, 220.6].forEach(function (fr) {
        var o = a.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = fr;
        o.connect(lp);
        o.start(t);
        os.push(o);
      });
      var lfo = a.createOscillator(),
        lg = a.createGain();
      lfo.frequency.value = 5.5;
      lg.gain.value = 0.03 * V;
      lfo.connect(lg);
      lg.connect(g.gain);
      lfo.start(t);
      os.push(lfo);
      return { g: g, os: os };
    } catch (e) {
      return null;
    }
  }
  function nbHumStop() {
    var h = NBX.hum;
    NBX.hum = null;
    if (!h) return;
    try {
      var a = A(),
        t = a.currentTime;
      h.g.gain.cancelScheduledValues(t);
      h.g.gain.setValueAtTime(h.g.gain.value, t);
      h.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      h.os.forEach(function (o) {
        o.stop(t + 0.8);
      });
    } catch (e) {}
  }
  drawBoot = function (el) {
    x.save();
    x.translate(0, -OY);
    if (NBX.bt !== bootT) {
      NBX.bt = bootT;
      NBX.i = 0;
      NBX.fl = [];
      NBX.sp = [];
      nbHumStop();
      if (hbOn) NBX.hum = nbHumStart();
    }
    var cy = H * 0.4,
      bs = 128,
      bcx = C,
      bcy = cy + 10;
    while (NBX.i < NBT.length && el >= NBT[NBX.i]) {
      var tt = NBT[NBX.i],
        casc = tt >= 3.6;
      if (hbOn) {
        if (tt == 3.6) nbSurge();
        else nbSpike(casc ? 0.6 : 0.5 + (NBX.i / NBT.length) * 0.5);
      }
      var fi = Math.floor(rnd(NBX.i * 7 + 3) * 8);
      NBX.fl.push({ i: fi, t: tt });
      var q = NBPTS[Math.floor(rnd(NBX.i * 5 + 1) * NBPTS.length)];
      NBX.sp.push({
        x: bcx + q[0] * bs,
        y: bcy + q[1] * bs,
        t: tt,
        a: rnd(NBX.i + 9) * TAU,
      });
      NBX.i++;
    }
    var cas = el > 3.6 ? Math.exp(-(el - 3.6) * 2.2) : 0;
    var rk = cl((el - 0.2) / 1.2, 0, 1);
    [0, 1, 2].forEach(function (i) {
      x.strokeStyle = ACC;
      x.globalAlpha = (0.45 - i * 0.13) * rk * (1 + cas);
      x.lineWidth = 2.5;
      circ(C, cy, 250 + i * 46);
      x.stroke();
    });
    x.globalAlpha = 1;
    if (el > 3.6) {
      var k = el - 3.6;
      if (k < 2) {
        x.strokeStyle = ACC;
        x.globalAlpha = (1 - k / 2) * 0.75;
        x.lineWidth = 3;
        circ(C, cy, 200 + k * 300);
        x.stroke();
        x.globalAlpha = (1 - k / 2) * 0.35;
        circ(C, cy, 180 + k * 220);
        x.stroke();
        x.globalAlpha = 1;
      }
    }
    x.save();
    x.translate(C, cy);
    var s = 1 + 0.025 * cas;
    x.scale(s, s);
    x.translate(-C, -cy);
    function dr(p, fn) {
      if (p <= 0) return;
      x.setLineDash([2400, 2400]);
      x.lineDashOffset = 2400 * (1 - p);
      fn();
      x.setLineDash([]);
      x.lineDashOffset = 0;
    }
    dr(ease(cl((el - 0.3) / 1.4, 0, 1)), function () {
      x.strokeStyle = "#fff";
      x.lineWidth = 6;
      rr(C - 185, cy - 185, 370, 370, 48);
      x.stroke();
    });
    dr(ease(cl((el - 0.9) / 1.2, 0, 1)), function () {
      x.strokeStyle = ACC;
      x.lineWidth = 3;
      rr(C - 160, cy - 160, 320, 320, 36);
      x.stroke();
    });
    var bp = cl((el - 1.2) / 2.4, 0, 1),
      F = nbFolds(bcx, bcy, bs);
    if (bp > 0) {
      x.setLineDash([700, 700]);
      x.lineDashOffset = 700 * (1 - ease(bp));
      x.lineWidth = 5;
      x.strokeStyle = "#fff";
      x.lineCap = "round";
      x.lineJoin = "round";
      F.forEach(function (f) {
        x.beginPath();
        f();
        x.stroke();
      });
      x.setLineDash([]);
      x.lineDashOffset = 0;
    }
    x.lineCap = "round";
    x.lineJoin = "round";
    x.strokeStyle = ACC;
    NBX.fl.forEach(function (f) {
      var a = Math.exp(-(el - f.t) * 5);
      if (a < 0.02) return;
      x.beginPath();
      F[f.i]();
      x.globalAlpha = a * 0.22;
      x.lineWidth = 18;
      x.stroke();
      x.globalAlpha = a;
      x.lineWidth = 6;
      x.stroke();
    });
    x.globalAlpha = 1;
    if (cas > 0.02) {
      x.beginPath();
      F.forEach(function (f) {
        f();
      });
      x.strokeStyle = ACC;
      x.globalAlpha = cas * 0.2;
      x.lineWidth = 20;
      x.stroke();
      x.globalAlpha = cas * 0.85;
      x.lineWidth = 6;
      x.stroke();
      x.globalAlpha = 1;
    }
    NBX.sp.forEach(function (p) {
      var a = (el - p.t) / 0.25;
      if (a > 1) return;
      x.strokeStyle = a < 0.4 ? "#fff" : ACC;
      x.globalAlpha = 1 - a;
      x.lineWidth = 2;
      x.beginPath();
      var px1 = p.x,
        py1 = p.y;
      x.moveTo(px1, py1);
      for (var j = 1; j <= 4; j++) {
        var L = j * 9 * (0.5 + a);
        px1 = p.x + Math.cos(p.a) * L + (rnd(j + p.t * 10) - 0.5) * 12;
        py1 = p.y + Math.sin(p.a) * L + (rnd(j * 3 + p.t * 10) - 0.5) * 12;
        x.lineTo(px1, py1);
      }
      x.stroke();
      x.globalAlpha = 1;
    });
    if (el > 3.6) {
      var k2 = cl((el - 3.6) / 0.5, 0, 1),
        pop = 1 + 0.6 * Math.exp(-(el - 3.6) * 6);
      x.strokeStyle = ACC;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(C + 70, cy - 45);
      x.lineTo(C + 70 + 90 * ease(k2), cy - 45 - 95 * ease(k2));
      x.stroke();
      x.fillStyle = ACC;
      x.globalAlpha = 0.25;
      circ(C + 70, cy - 45, 24 * pop * k2 + 0.01);
      x.fill();
      x.globalAlpha = 1;
      circ(C + 70, cy - 45, 11 * pop * k2 + 0.01);
      x.fill();
    }
    x.restore();
    var ta = cl((el - 3.7) / 0.8, 0, 1);
    if (ta > 0) {
      x.globalAlpha = ta;
      x.font = FS(112);
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      x.fillText("NEURO-BOX", C, cy + 340 + 14 * (1 - ease(ta)));
      x.globalAlpha = 1;
    }
    var tg = cl((el - 4.4) / 0.8, 0, 1);
    if (tg > 0) {
      x.globalAlpha = tg * 0.6;
      x.font = FS(24);
      x.fillStyle = "#fff";
      x.textAlign = "center";
      x.fillText("A CALM PLACE FOR BUSY MINDS", C, cy + 384);
      x.globalAlpha = 1;
    }
    if (el > 6.4 && NBX.hum) nbHumStop();
    if (el > 6.6) {
      x.fillStyle = "#000";
      x.globalAlpha = cl((el - 6.6) / 0.8, 0, 1);
      x.fillRect(0, 0, W, H);
      x.globalAlpha = 1;
    }
    x.restore();
    if (el > 7.4) {
      mode = "home";
      lastIn = now;
      nbHumStop();
    }
  };
  fit();
  // ================= v15: no music; Pip starts at home and can be called back
  try {
    spOff();
  } catch (e) {}
  SPF.tok = "";
  spOn = function () {
    return false;
  };
  spPoll = function () {};
  spConnect = function () {};
  HOMEO = HOMEO.filter(function (n) {
    return n != "Music";
  });
  delete HOMEI.Music;
  delete APP.Music;
  CMP.pg = "apps0";
  CMP.inHouse = false;
  CMP.follow = null;
  CMP.st = "idle";
  CMP.visit = now + 60;
  layoutHome();
  (function () {
    var s = cmpPickSpot();
    CMP.x = s[0];
    CMP.y = s[1];
  })();
  cmpSave();
  function cmpCallHome() {
    if (!CMP.on) return;
    if (CMP.pg == "apps0") {
      if (CMP.inHouse) return;
      CMP.st = "idle";
      cmpMood("happy", 1.5);
      cmpWob(2);
      return;
    }
    CMP.follow = null;
    CMP.inHouse = false;
    CMP.grab = null;
    CMP.vx = CMP.vy = 0;
    CMP.pg = "apps0";
    var s = cmpPickSpot();
    if (PG == "apps0") {
      CMP.x = 660;
      CMP.y = s[1];
      CMP.st = "move";
      CMP.tx = s[0];
      CMP.ty = s[1];
    } else {
      CMP.x = s[0];
      CMP.y = s[1];
      CMP.st = "idle";
    }
    CMP.next = now + 3;
    CMP.visit = now + 120;
    cmpMood("happy", 3);
    cmpSave();
    [988, 1319, 1568].forEach(function (f, i) {
      setTimeout(function () {
        tone(f, 0.12, 0.08, "sine", f * 1.05);
      }, i * 120);
    });
    say(CNAME + " IS COMING HOME");
  }
  var _yt = yardTap;
  yardTap = function (p) {
    var hg = gndY(HOUSE.x);
    if (
      Math.abs(p[0] - HOUSE.x) < 46 &&
      p[1] < hg + 4 &&
      p[1] > hg - 90 &&
      CMP.on &&
      CMP.pg != "apps0"
    ) {
      cmpCallHome();
      return true;
    }
    return _yt(p);
  };
  // hook for the area around the circle (index.html)
  window.BR = {
    acc: function () {
      return ACC;
    },
    breath: breath,
    mode: function () {
      return mode;
    },
    ov: function () {
      return !!OV;
    },
    still: function () {
      return !MOT;
    },
    sk: sk,
    wx: WX,
    sp: SPF,
    spPos: spPos,
    spCtl: spCtl,
    spConnect: spConnect,
    online: function () {
      return wifi;
    },
    unitF: function () {
      return WE.f;
    },
    wxType: wxType,
    wxDesc: wxDesc,
    open: function (n) {
      if (mode != "home") {
        return;
      }
      if (openA && !openA.closing) closeApp(true);
      for (var pi = 0; pi < APPS.length; pi++)
        for (var ii = 0; ii < APPS[pi].length; ii++)
          if (APPS[pi][ii][0] == n) {
            setTimeout(
              (function (a, b) {
                return function () {
                  openApp(a, b);
                };
              })(pi, ii),
              openA ? 220 : 0,
            );
            return;
          }
    },
    tone: tone,
  };
})();

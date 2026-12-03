/* ============================================================================
   NEURO-BOX S3 · ANIMATED CONCEPT  (assets/s3-preview.js)
   ----------------------------------------------------------------------------
   Draws the round Neuro-Box S3 device into <canvas id="s3">:
   the case, the round screen, the red frame rings and seconds ring,
   the clock, the sky arc with the sun, the ground, Pip's house, his plant
   and Pip himself bobbing and blinking.

   It's a concept preview, not a recording of the real device.

   Sections:
     1. Settings you can tweak
     2. Setup
     3. Drawing helpers
     4. The device and screen
     5. What's on the screen
     6. Pip
     7. Animation loop
   ========================================================================== */

(function () {
  // --------------------------------------------------------------------------
  // 1. SETTINGS YOU CAN TWEAK
  // --------------------------------------------------------------------------
  const SETTINGS = {
    red: "#E3141B",
    screenRadius: 230, // the round screen (canvas is 600 × 600)
    caseRadius: 282, // the outer case
    sunSpeed: 0.035, // how fast the sun crosses the sky (laps per second)
    pipSize: 34,
  };

  const SIZE = 600;
  const CENTER = SIZE / 2;
  const FULL_CIRCLE = Math.PI * 2;

  // --------------------------------------------------------------------------
  // 2. SETUP
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("s3");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
  const reduceMotion =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * pixelRatio);
    canvas.height = Math.round(rect.width * pixelRatio);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  let time = 0;
  let lastFrame = performance.now();
  let nextBlink = 2;
  let lastBlink = -1;

  // --------------------------------------------------------------------------
  // 3. DRAWING HELPERS
  // --------------------------------------------------------------------------
  function circle(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, FULL_CIRCLE);
  }

  function text(str, x, y, size, color) {
    ctx.font = `${size}px "Bebas Neue", Impact, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }

  // --------------------------------------------------------------------------
  // 4. THE DEVICE AND SCREEN
  // --------------------------------------------------------------------------
  function drawCase() {
    // Soft red glow behind the device
    const glow = ctx.createRadialGradient(
      CENTER,
      CENTER,
      SETTINGS.caseRadius * 0.7,
      CENTER,
      CENTER,
      SETTINGS.caseRadius * 1.08,
    );
    glow.addColorStop(0, "rgba(227,20,27,.25)");
    glow.addColorStop(1, "rgba(227,20,27,0)");
    ctx.fillStyle = glow;
    circle(CENTER, CENTER, SETTINGS.caseRadius * 1.08);
    ctx.fill();

    // The case, lit from the top-left
    const body = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    body.addColorStop(0, "#3a3a3a");
    body.addColorStop(0.5, "#1a1a1a");
    body.addColorStop(1, "#0c0c0c");
    ctx.fillStyle = body;
    circle(CENTER, CENTER, SETTINGS.caseRadius);
    ctx.fill();

    // Thin highlight around the rim
    ctx.strokeStyle = "rgba(255,255,255,.18)";
    ctx.lineWidth = 2;
    circle(CENTER, CENTER, SETTINGS.caseRadius - 1);
    ctx.stroke();

    // Black bezel around the screen
    ctx.fillStyle = "#000";
    circle(CENTER, CENTER, SETTINGS.screenRadius + 14);
    ctx.fill();
  }

  function drawGlassShine() {
    ctx.save();
    circle(CENTER, CENTER, SETTINGS.screenRadius);
    ctx.clip();
    const shine = ctx.createLinearGradient(
      CENTER - 200,
      CENTER - 230,
      CENTER + 60,
      CENTER + 40,
    );
    shine.addColorStop(0, "rgba(255,255,255,.10)");
    shine.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. WHAT'S ON THE SCREEN
  // --------------------------------------------------------------------------
  const GROUND_Y = CENTER + 95; // where the yard's ground line sits

  function groundY(x) {
    return GROUND_Y - 8 * Math.sin(((x - 70) / 460) * Math.PI);
  }

  function drawScreen() {
    ctx.save();
    circle(CENTER, CENTER, SETTINGS.screenRadius);
    ctx.clip();
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, SIZE, SIZE);

    drawFrameRings();
    drawSecondsRing();
    drawClock();
    drawSky();
    drawGround();
    drawHouse(CENTER - 120);
    drawPlant(CENTER + 125);
    drawPip();

    ctx.restore();
  }

  /** Three faint red rings just inside the edge, like the app's frame lines. */
  function drawFrameRings() {
    [10, 22, 34].forEach((inset, i) => {
      ctx.strokeStyle = SETTINGS.red;
      ctx.globalAlpha = 0.32 - i * 0.08;
      ctx.lineWidth = 1.5;
      circle(CENTER, CENTER, SETTINGS.screenRadius - inset);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  /** The outer ring fills up once a minute, like the seconds hand. */
  function drawSecondsRing() {
    const seconds =
      (new Date().getSeconds() + new Date().getMilliseconds() / 1000) / 60;
    const r = SETTINGS.screenRadius - 4;
    const end = -Math.PI / 2 + seconds * FULL_CIRCLE;

    ctx.strokeStyle = SETTINGS.red;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, r, -Math.PI / 2, end);
    ctx.stroke();

    ctx.fillStyle = "#fff";
    circle(CENTER + Math.cos(end) * r, CENTER + Math.sin(end) * r, 4);
    ctx.fill();
  }

  function drawClock() {
    const now = new Date();
    const hours = now.getHours() % 12 || 12;
    const minutes = String(now.getMinutes()).padStart(2, "0");
    text(`${hours}:${minutes}`, CENTER, CENTER - 132, 92, "#fff");
    text(
      now.getHours() < 12 ? "AM" : "PM",
      CENTER + 98,
      CENTER - 120,
      30,
      "rgba(255,255,255,.8)",
    );
    text("NEURO-BOX S3", CENTER, CENTER - 76, 17, "rgba(255,255,255,.5)");
  }

  /** A dotted arc across the sky, with the sun travelling along it. */
  function drawSky() {
    const rx = 150;
    const ry = 120;
    const arcPoint = (f) => [
      CENTER - rx * Math.cos(f * Math.PI),
      GROUND_Y - ry * Math.sin(f * Math.PI),
    ];
    const progress = reduceMotion ? 0.35 : (time * SETTINGS.sunSpeed) % 1;

    // Dotted path
    ctx.setLineDash([3, 8]);
    ctx.strokeStyle = "rgba(255,255,255,.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let f = 0; f <= 1.001; f += 0.02) {
      const [x, y] = arcPoint(f);
      f === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // The part of the day that has passed
    ctx.strokeStyle = "rgba(255,200,120,.4)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let f = 0; f <= progress; f += 0.01) {
      const [x, y] = arcPoint(f);
      f === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // The sun
    const [sx, sy] = arcPoint(progress);
    const glow = ctx.createRadialGradient(sx, sy, 3, sx, sy, 46);
    glow.addColorStop(0, "rgba(255,210,120,.55)");
    glow.addColorStop(1, "rgba(255,210,120,0)");
    ctx.fillStyle = glow;
    circle(sx, sy, 46);
    ctx.fill();
    ctx.fillStyle = "#ffd27a";
    circle(sx, sy, 14);
    ctx.fill();
  }

  function drawGround() {
    // Soil
    ctx.beginPath();
    ctx.moveTo(60, groundY(60));
    for (let x = 60; x <= 540; x += 10) ctx.lineTo(x, groundY(x));
    ctx.lineTo(540, SIZE);
    ctx.lineTo(60, SIZE);
    ctx.closePath();
    ctx.fillStyle = "#0f0f0f";
    ctx.fill();

    // Horizon line
    ctx.strokeStyle = "rgba(255,255,255,.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 70; x <= 530; x += 8)
      x === 70 ? ctx.moveTo(x, groundY(x)) : ctx.lineTo(x, groundY(x));
    ctx.stroke();

    // Grass tufts, swaying
    ctx.strokeStyle = "rgba(120,200,120,.55)";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    for (let x = 80; x <= 520; x += 16) {
      if (
        Math.abs(x - (CENTER - 120)) < 40 ||
        Math.abs(x - (CENTER + 125)) < 22
      )
        continue;
      const base = groundY(x);
      const sway = reduceMotion ? 0 : Math.sin(time * 1.5 + x * 0.1) * 2;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.lineTo(x - 2 + sway, base - 9);
      ctx.moveTo(x + 3, base);
      ctx.lineTo(x + 4 + sway, base - 6);
      ctx.stroke();
    }

    // Four little stones in the soil, like the app's home icons
    [-96, -32, 32, 96].forEach((dx) => {
      ctx.fillStyle = "#171717";
      ctx.strokeStyle = "rgba(255,255,255,.3)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(CENTER + dx, GROUND_Y + 48, 22, 18, 0, 0, FULL_CIRCLE);
      ctx.fill();
      ctx.stroke();
    });
  }

  function drawHouse(x) {
    const y = groundY(x);
    ctx.lineWidth = 2;

    ctx.fillStyle = "#141414";
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(x - 26, y - 36, 52, 36);
    ctx.strokeRect(x - 26, y - 36, 52, 36);

    ctx.fillStyle = "#1b1b1b";
    ctx.strokeStyle = SETTINGS.red;
    ctx.beginPath();
    ctx.moveTo(x - 33, y - 35);
    ctx.lineTo(x, y - 63);
    ctx.lineTo(x + 33, y - 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffcc66"; // warm window
    ctx.fillRect(x - 19, y - 28, 12, 11);
    ctx.fillStyle = "#070707"; // door
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(x + 3, y - 22, 13, 22);
    ctx.strokeRect(x + 3, y - 22, 13, 22);
  }

  function drawPlant(x) {
    const y = groundY(x);
    const sway = reduceMotion ? 0 : Math.sin(time * 1.3) * 0.06;

    ctx.fillStyle = "#a5482a"; // pot
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 20);
    ctx.lineTo(x + 13, y - 20);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x - 9, y);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(x, y - 20);
    ctx.rotate(sway);
    ctx.strokeStyle = "#3c9a4c"; // stem
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -22, 0, -44);
    ctx.stroke();

    ctx.fillStyle = "#46c25d"; // leaves
    [
      [-8, -14, 0.5],
      [8, -26, -0.5],
      [-7, -34, 0.5],
    ].forEach(([lx, ly, rot]) => {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 8, 3.6, rot, 0, FULL_CIRCLE);
      ctx.fill();
    });

    ctx.fillStyle = SETTINGS.red; // flower
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * FULL_CIRCLE;
      circle(Math.cos(a) * 5.5, -44 + Math.sin(a) * 5.5, 4);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd27a";
    circle(0, -44, 3.5);
    ctx.fill();
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. PIP
  // --------------------------------------------------------------------------
  function drawPip() {
    const R = SETTINGS.pipSize;
    const wander = reduceMotion ? 0 : Math.sin(time * 0.35) * 55; // strolls left and right
    const hop = reduceMotion ? 0 : Math.max(0, Math.sin(time * 3)) * 6; // little hops
    const x = CENTER + wander;
    const y = groundY(x) - R - 2 - hop;
    const squash = 1 + (reduceMotion ? 0 : 0.04 * Math.sin(time * 6));

    // Glow on the ground under him
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = SETTINGS.red;
    ctx.beginPath();
    ctx.ellipse(x, groundY(x) + 1, R * 0.9, 5, 0, 0, FULL_CIRCLE);
    ctx.fill();
    ctx.restore();

    // Body
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(squash, 2 - squash);
    ctx.shadowColor = SETTINGS.red;
    ctx.shadowBlur = 22;
    ctx.fillStyle = SETTINGS.red;
    circle(0, 0, R);
    ctx.fill();
    ctx.restore();

    // Shading and shine
    const shade = ctx.createRadialGradient(
      x - R * 0.3,
      y - R * 0.4,
      R * 0.1,
      x,
      y,
      R * 1.3,
    );
    shade.addColorStop(0, "rgba(255,255,255,.28)");
    shade.addColorStop(0.6, "rgba(255,255,255,0)");
    shade.addColorStop(1, "rgba(0,0,0,.25)");
    ctx.fillStyle = shade;
    circle(x, y, R);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.ellipse(
      x - R * 0.38,
      y - R * 0.48,
      R * 0.22,
      R * 0.12,
      -0.5,
      0,
      FULL_CIRCLE,
    );
    ctx.fill();

    // Eyes (blinking every few seconds) and a smile
    if (time > nextBlink) {
      lastBlink = time;
      nextBlink = time + 2.5 + Math.random() * 3;
    }
    const blinking = time - lastBlink < 0.13;
    const look = Math.cos(time * 0.35) * R * 0.08; // looks the way he's walking

    [-1, 1].forEach((side) => {
      const ex = x + side * R * 0.32 + look;
      const ey = y - R * 0.12;
      if (blinking) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = R * 0.08;
        ctx.beginPath();
        ctx.moveTo(ex - R * 0.15, ey);
        ctx.lineTo(ex + R * 0.15, ey);
        ctx.stroke();
        return;
      }
      ctx.fillStyle = "#fff";
      circle(ex, ey, R * 0.19);
      ctx.fill();
      ctx.fillStyle = "#0a0a0a";
      circle(ex + look * 0.6, ey, R * 0.1);
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(40,0,0,.8)";
    ctx.lineWidth = R * 0.07;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x + look, y + R * 0.14, R * 0.14, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // 7. ANIMATION LOOP
  // --------------------------------------------------------------------------
  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    time += dt;

    ctx.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    drawCase();
    drawScreen();
    drawGlassShine();

    requestAnimationFrame(frame);
  }

  // Wait for the font so the clock draws in Bebas Neue from the first frame.
  (document.fonts
    ? document.fonts.load('40px "Bebas Neue"')
    : Promise.resolve()
  ).finally(() => requestAnimationFrame(frame));
})();

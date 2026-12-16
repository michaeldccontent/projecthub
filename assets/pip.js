/* ============================================================================
   PIP ON THE WEBSITE  (assets/pip.js)
   ----------------------------------------------------------------------------
   Pip, the Neuro-Box companion, drawn into <canvas id="pip"> on the home page.

   What you can do with him:
     • Tap        → he squishes, smiles and sparkles (4 quick taps = hearts)
     • Drag       → he stretches toward your finger, then wobbles back
     • Hold       → he blushes and floats hearts
   His eyes follow your mouse or finger anywhere on the page.

   Sections:
     1. Settings you can tweak
     2. Setup (canvas, sound)
     3. Pip's state
     4. Touch and mouse
     5. Every frame: update
     6. Every frame: draw (body, shine, face, hearts and sparkles)
   ========================================================================== */

(function () {
  // --------------------------------------------------------------------------
  // 1. SETTINGS YOU CAN TWEAK
  // --------------------------------------------------------------------------
  const SETTINGS = {
    color: "#E3141B", // Pip's body color
    size: 92, // body radius (the canvas is 400 × 400)
    centerX: 200, // where he sits in the canvas
    centerY: 215,
    grabDistance: 110, // how close a tap must be to count as touching him
    holdTime: 0.55, // seconds of holding before he starts blushing
    tapsForHearts: 4, // quick taps in a row for a burst of hearts
    bobAmount: 5, // how much he floats up and down
    wobbleStiffness: 55, // higher = faster wobble after a poke
    wobbleDamping: 4.5, // higher = wobble settles sooner
  };

  const CANVAS_SIZE = 400; // drawing units; scaled to fit the page
  const FULL_CIRCLE = Math.PI * 2;

  // --------------------------------------------------------------------------
  // 2. SETUP
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("pip");
  if (!canvas) return; // no Pip on this page
  const ctx = canvas.getContext("2d");

  const pixelRatio = Math.min(3, window.devicePixelRatio || 1);
  const reduceMotion =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frameHandle = null;
  let isOnScreen = !("IntersectionObserver" in window);

  // Match the canvas resolution to its size on screen so he stays sharp.
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.round(rect.width * pixelRatio);
    canvas.height = Math.round(rect.width * pixelRatio);
    scheduleFrame();
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Tiny sound helper (a short sine "boop" that can slide in pitch).
  let audio = null;
  function playTone(startFreq, duration, volume, endFreq) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      if (endFreq)
        osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(volume, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t);
      osc.stop(t + duration + 0.05);
    } catch (e) {
      /* sound is optional */
    }
  }

  // --------------------------------------------------------------------------
  // 3. PIP'S STATE
  // --------------------------------------------------------------------------
  let time = 0; // seconds since Pip appeared
  let lastFrame = performance.now();

  const pip = {
    x: SETTINGS.centerX,
    y: SETTINGS.centerY,

    // Wobble: two springy shape distortions (an oval squish and a 3-lobed jiggle)
    squish: 0,
    squishSpeed: 0,
    jiggle: 0,
    jiggleSpeed: 0,

    mood: "", // '', 'happy', 'love' or 'surprised'
    moodUntil: 0,

    lastBlink: 0,
    nextBlink: 2,

    lookAt: [200, 180], // where his eyes point
    lastLookTime: -9,

    grab: null, // set while you're touching him
    recentTaps: [],
    effects: [], // floating hearts and sparkles
  };

  function setMood(mood, seconds) {
    pip.mood = mood;
    pip.moodUntil = time + seconds;
  }

  function addEffect(type) {
    pip.effects.push({
      type, // 'heart' or 'star'
      x: pip.x + (Math.random() - 0.5) * 60,
      y: pip.y - 70,
      drift: (Math.random() - 0.5) * 50,
      born: time,
    });
  }

  // --------------------------------------------------------------------------
  // 4. TOUCH AND MOUSE
  // --------------------------------------------------------------------------

  // Converts a screen position into canvas drawing units.
  function toCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    return [
      ((e.clientX - rect.left) * CANVAS_SIZE) / rect.width,
      ((e.clientY - rect.top) * CANVAS_SIZE) / rect.height,
    ];
  }

  // His eyes follow the pointer anywhere on the page.
  window.addEventListener(
    "pointermove",
    (e) => {
      pip.lookAt = toCanvas(e);
      pip.lastLookTime = time;

      if (pip.grab) {
        [pip.grab.x, pip.grab.y] = pip.lookAt;
        const distance = Math.hypot(
          pip.grab.x - pip.grab.startX,
          pip.grab.y - pip.grab.startY,
        );
        if (distance > 8) pip.grab.moved = true;
      }
      scheduleFrame();
    },
    { passive: true },
  );

  // Touching him
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = toCanvas(e);
    if (Math.hypot(x - pip.x, y - pip.y) > SETTINGS.grabDistance) return;

    e.preventDefault();
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);

    pip.grab = {
      x,
      y,
      startX: x,
      startY: y,
      startTime: time,
      moved: false,
      lastHeart: 0,
    };
    pip.squishSpeed += 0.6;
    playTone(620, 0.05, 0.04, 700);
    scheduleFrame();
  });

  // Letting go
  function release() {
    const grab = pip.grab;
    pip.grab = null;
    scheduleFrame();
    if (!grab) return;

    const wasHeld = time - grab.startTime > SETTINGS.holdTime;
    const wasTap = !grab.moved;

    if (wasTap && wasHeld) {
      // a long hold: stay blushing a little longer
      setMood("love", 1.5);
      return;
    }

    if (wasTap) {
      // a poke
      pokePip();
      return;
    }

    // A stretch: the further you pulled, the bigger the wobble when he snaps back.
    const pulled = Math.hypot(grab.x - grab.startX, grab.y - grab.startY);
    pip.squishSpeed += Math.min(5, pulled / 25);
    pip.jiggleSpeed += 1.5;
    setMood("happy", 1.2);
    playTone(900, 0.15, 0.05, 300);
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  function pokePip() {
    pip.squishSpeed += 3.4 * (Math.random() < 0.5 ? 1 : -1);
    pip.jiggleSpeed += 2;
    setMood("happy", 1.6);
    addEffect("star");
    playTone(523, 0.08, 0.06, 784);
    setTimeout(() => playTone(784, 0.08, 0.05, 1046), 70);

    // Several quick taps in a row → hearts
    pip.recentTaps = pip.recentTaps.filter((t) => time - t < 2);
    pip.recentTaps.push(time);
    if (pip.recentTaps.length >= SETTINGS.tapsForHearts) {
      pip.recentTaps = [];
      setMood("happy", 2.5);
      for (let i = 0; i < 5; i++) addEffect("heart");
    }
    scheduleFrame();
  }

  // --------------------------------------------------------------------------
  // 5. EVERY FRAME: UPDATE
  // --------------------------------------------------------------------------
  function update(dt) {
    // Springy wobble that settles back to round
    pip.squishSpeed +=
      (-SETTINGS.wobbleStiffness * pip.squish -
        SETTINGS.wobbleDamping * pip.squishSpeed) *
      dt;
    pip.squish += pip.squishSpeed * dt;
    pip.jiggleSpeed += (-85 * pip.jiggle - 5.5 * pip.jiggleSpeed) * dt;
    pip.jiggle += pip.jiggleSpeed * dt;
    pip.squish = clamp(pip.squish, -0.42, 0.42);
    pip.jiggle = clamp(pip.jiggle, -0.28, 0.28);

    // Blink every few seconds
    if (time > pip.nextBlink) {
      pip.lastBlink = time;
      pip.nextBlink = time + 2.5 + Math.random() * 4;
    }

    // Holding him without moving → hearts every 0.35 s
    const grab = pip.grab;
    if (
      grab &&
      !grab.moved &&
      time - grab.startTime > SETTINGS.holdTime &&
      time - grab.lastHeart > 0.35
    ) {
      grab.lastHeart = time;
      addEffect("heart");
      setMood("love", 1.4);
      playTone(150, 0.2, 0.04, 120);
    }

    // Hearts and sparkles fade away after 2 seconds
    pip.effects = pip.effects.filter((fx) => time - fx.born < 2);
  }

  // --------------------------------------------------------------------------
  // 6. EVERY FRAME: DRAW
  // --------------------------------------------------------------------------
  function draw() {
    ctx.setTransform(
      canvas.width / CANVAS_SIZE,
      0,
      0,
      canvas.height / CANVAS_SIZE,
      0,
      0,
    );
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const R = SETTINGS.size;
    const cx = pip.x;
    const cy =
      pip.y + (reduceMotion ? 0 : Math.sin(time * 2) * SETTINGS.bobAmount);
    const breathe = 1 + (reduceMotion ? 0 : 0.03 * Math.sin(time * 1.8));

    drawFloorGlow(cx);

    const stretch = currentStretch();
    const outline = bodyOutline(cx, cy, R * breathe, stretch);
    drawBody(outline, cx, cy, R);
    drawFace(cx, cy, R, stretch);
    drawEffects();
  }

  /** How far (and which way) he's being pulled, or null. */
  function currentStretch() {
    const grab = pip.grab;
    if (!grab || !grab.moved) return null;

    const dx = grab.x - grab.startX;
    const dy = grab.y - grab.startY;
    const length = Math.min(150, Math.hypot(dx, dy));
    return length > 2 ? { angle: Math.atan2(dy, dx), length } : null;
  }

  /** The soft red glow on the "floor" under him. */
  function drawFloorGlow(cx) {
    const glow = ctx.createRadialGradient(cx, 330, 4, cx, 330, 120);
    glow.addColorStop(0, "rgba(227,20,27,.35)");
    glow.addColorStop(1, "rgba(227,20,27,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, 330, 120, 18, 0, 0, FULL_CIRCLE);
    ctx.fill();
  }

  /** 48 points around his body, pushed in and out by the wobble and any stretch. */
  function bodyOutline(cx, cy, radius, stretch) {
    const points = [];
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * FULL_CIRCLE;
      let r =
        radius *
        (1 +
          pip.squish * Math.cos(2 * angle) +
          pip.jiggle * Math.cos(3 * angle + 1));

      if (stretch) {
        const towardFinger = Math.cos(angle - stretch.angle);
        r +=
          towardFinger > 0
            ? Math.pow(towardFinger, 3) * stretch.length * 0.9 // pulled side reaches out
            : -stretch.length * 0.05; // far side thins a little
      }
      points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
    }
    return points;
  }

  /** Traces a smooth closed curve through the outline points. */
  function traceOutline(points) {
    const n = points.length;
    ctx.beginPath();
    ctx.moveTo(
      (points[n - 1][0] + points[0][0]) / 2,
      (points[n - 1][1] + points[0][1]) / 2,
    );
    for (let i = 0; i < n; i++) {
      const a = points[i];
      const b = points[(i + 1) % n];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    ctx.closePath();
  }

  /** Red glowing body, a soft 3D shading and a shiny highlight. */
  function drawBody(outline, cx, cy, R) {
    // Body with glow
    traceOutline(outline);
    ctx.save();
    ctx.shadowColor = SETTINGS.color;
    ctx.shadowBlur = 40;
    ctx.fillStyle = SETTINGS.color;
    ctx.fill();
    ctx.restore();

    // Shading: lighter top-left, darker bottom-right
    const shade = ctx.createRadialGradient(
      cx - R * 0.3,
      cy - R * 0.4,
      R * 0.1,
      cx,
      cy,
      R * 1.3,
    );
    shade.addColorStop(0, "rgba(255,255,255,.28)");
    shade.addColorStop(0.6, "rgba(255,255,255,0)");
    shade.addColorStop(1, "rgba(0,0,0,.25)");
    traceOutline(outline);
    ctx.fillStyle = shade;
    ctx.fill();

    // Shine
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath();
    ctx.ellipse(
      cx - R * 0.38,
      cy - R * 0.48,
      R * 0.22,
      R * 0.12,
      -0.5,
      0,
      FULL_CIRCLE,
    );
    ctx.fill();
  }

  /** Eyes and mouth, depending on his mood. */
  function drawFace(cx, cy, R, stretch) {
    // Where to look: the finger holding him, the pointer, or slowly around the room
    let lookX = pip.lookAt[0];
    let lookY = pip.lookAt[1];
    if (time - pip.lastLookTime > 3) {
      lookX = cx + Math.sin(time * 0.5) * 120;
      lookY = cy - 30;
    }
    if (pip.grab) {
      lookX = pip.grab.x;
      lookY = pip.grab.y;
    }

    const lookDirX = clamp((lookX - cx) / 220, -1, 1);
    const lookDirY = clamp((lookY - cy) / 220, -1, 1);

    // The whole face shifts a little toward where he's looking (and where he's pulled)
    let faceX = lookDirX * R * 0.13;
    let faceY = lookDirY * R * 0.1;
    if (stretch) {
      faceX += Math.cos(stretch.angle) * Math.min(14, stretch.length * 0.1);
      faceY += Math.sin(stretch.angle) * Math.min(12, stretch.length * 0.08);
    }

    const eyes = [
      [cx - R * 0.32 + faceX, cy - R * 0.12 + faceY],
      [cx + R * 0.32 + faceX, cy - R * 0.12 + faceY],
    ];
    const mouthX = cx + faceX * 0.8;
    const mouthY = cy + R * 0.24 + faceY;

    const mood =
      pip.grab && pip.grab.moved
        ? "surprised"
        : time < pip.moodUntil
          ? pip.mood
          : "";

    ctx.lineCap = "round";

    if (mood === "happy" || mood === "love") {
      drawHappyFace(eyes, mouthX, mouthY, R);
    } else {
      drawNormalFace(
        eyes,
        mouthX,
        mouthY,
        R,
        lookDirX,
        lookDirY,
        mood === "surprised",
      );
    }
  }

  /** ^ ^ eyes, open smile and rosy cheeks. */
  function drawHappyFace(eyes, mouthX, mouthY, R) {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = R * 0.09;
    for (const [ex, ey] of eyes) {
      ctx.beginPath();
      ctx.arc(ex, ey + R * 0.07, R * 0.14, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(40,0,0,.85)";
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - R * 0.04, R * 0.2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255,170,190,.55)";
    eyes.forEach(([ex, ey], side) => {
      ctx.beginPath();
      ctx.arc(
        ex + (side ? R * 0.1 : -R * 0.1),
        ey + R * 0.26,
        R * 0.1,
        0,
        FULL_CIRCLE,
      );
      ctx.fill();
    });
  }

  /** Round eyes that follow you (wide when surprised), blinking now and then. */
  function drawNormalFace(
    eyes,
    mouthX,
    mouthY,
    R,
    lookDirX,
    lookDirY,
    surprised,
  ) {
    const blinking = time - pip.lastBlink < 0.13 && !surprised;
    const eyeRadius = surprised ? R * 0.23 : R * 0.19;

    for (const [ex, ey] of eyes) {
      if (blinking) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = R * 0.07;
        ctx.beginPath();
        ctx.moveTo(ex - eyeRadius * 0.8, ey);
        ctx.lineTo(ex + eyeRadius * 0.8, ey);
        ctx.stroke();
        continue;
      }

      const pupilX = ex + lookDirX * R * 0.07;
      const pupilY = ey + lookDirY * R * 0.06;

      circle(ex, ey, eyeRadius, "#fff"); // white
      circle(pupilX, pupilY, surprised ? R * 0.07 : R * 0.105, "#0a0a0a"); // pupil
      circle(pupilX - R * 0.035, pupilY - R * 0.04, R * 0.035, "#fff"); // sparkle
    }

    ctx.strokeStyle = "rgba(40,0,0,.8)";
    ctx.lineWidth = R * 0.07;
    ctx.beginPath();
    if (surprised)
      ctx.arc(mouthX, mouthY + R * 0.06, R * 0.09, 0, FULL_CIRCLE); // "o"
    else
      ctx.arc(mouthX, mouthY - R * 0.1, R * 0.14, Math.PI * 0.2, Math.PI * 0.8); // smile
    ctx.stroke();
  }

  /** Hearts and sparkles that float up and fade. */
  function drawEffects() {
    for (const fx of pip.effects) {
      const age = (time - fx.born) / 2; // 0 → 1 over two seconds
      const x = fx.x + fx.drift * age;
      const y = fx.y - age * 90;
      ctx.globalAlpha = Math.max(0, 1 - age);

      if (fx.type === "heart") drawHeart(x, y, 10 + age * 5);
      else drawSparkle(x, y, age < 0.5 ? "#fff" : SETTINGS.color);
    }
    ctx.globalAlpha = 1;
  }

  function drawHeart(x, y, s) {
    ctx.fillStyle = "#ff6b8a";
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(
      x - s * 1.6,
      y - s * 0.2,
      x - s * 0.6,
      y - s * 1.3,
      x,
      y - s * 0.4,
    );
    ctx.bezierCurveTo(
      x + s * 0.6,
      y - s * 1.3,
      x + s * 1.6,
      y - s * 0.2,
      x,
      y + s * 0.9,
    );
    ctx.fill();
  }

  function drawSparkle(x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * FULL_CIRCLE;
      const radius = i % 2 ? 4 : 12; // alternate short and long points
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
  }

  // --------------------------------------------------------------------------
  // Small helpers
  // --------------------------------------------------------------------------
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, FULL_CIRCLE);
    ctx.fill();
  }

  // --------------------------------------------------------------------------
  // Start the animation loop
  // --------------------------------------------------------------------------
  function isAnimating() {
    return (
      Boolean(pip.grab) ||
      pip.effects.length > 0 ||
      Math.abs(pip.squish) > 0.005 ||
      Math.abs(pip.squishSpeed) > 0.01 ||
      Math.abs(pip.jiggle) > 0.005 ||
      Math.abs(pip.jiggleSpeed) > 0.01 ||
      (Boolean(pip.mood) && time < pip.moodUntil)
    );
  }

  function scheduleFrame() {
    if (frameHandle === null && !document.hidden && isOnScreen) {
      frameHandle = requestAnimationFrame(frame);
    }
  }

  function pauseFrame() {
    if (frameHandle !== null) {
      cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
  }

  function frame(now) {
    frameHandle = null;
    const dt = Math.min(0.05, (now - lastFrame) / 1000); // cap big jumps (e.g. after switching tabs)
    lastFrame = now;
    time += dt;

    update(dt);
    draw();
    if (!reduceMotion || isAnimating()) scheduleFrame();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseFrame();
    } else {
      lastFrame = performance.now();
      scheduleFrame();
    }
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      if (isOnScreen) {
        lastFrame = performance.now();
        scheduleFrame();
      } else {
        pauseFrame();
      }
    });
    observer.observe(canvas);
  }

  scheduleFrame();
})();

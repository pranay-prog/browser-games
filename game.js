// Orbit Runner — an original arcade game.
// The ship orbits a planet on one of three rings. Asteroids drift along the
// rings toward the ship; switch rings to dodge them and collect orbs.

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("start");

const RING_COUNT = 3;
const HIT_ANGLE = 0.09; // radians of overlap that counts as a collision

let W, H, cx, cy, rings = [], stars = [];
let state = "menu"; // menu | playing | over
let ship, objects, particles, score, best, speed, spawnTimer, lastTime;

best = loadBest();
bestEl.textContent = best;

function loadBest() {
  try { return Number(localStorage.getItem("orbitRunnerBest")) || 0; }
  catch { return 0; }
}

function saveBest(v) {
  try { localStorage.setItem("orbitRunnerBest", String(v)); } catch {}
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx = W / 2;
  cy = H / 2;
  const maxR = Math.min(W, H) * 0.42;
  rings = [0.5, 0.75, 1].map(f => f * maxR);
  stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.4 + 0.2,
    a: Math.random() * 0.6 + 0.2,
  }));
}

function reset() {
  ship = { ring: 1, angle: -Math.PI / 2, drawR: rings[1] };
  objects = [];
  particles = [];
  score = 0;
  speed = 1.1; // radians per second
  spawnTimer = 0.8;
}

function start() {
  reset();
  state = "playing";
  overlay.classList.add("hidden");
}

function gameOver() {
  state = "over";
  burst(shipPos(), "#ff8a5c", 40);
  if (Math.floor(score) > best) {
    best = Math.floor(score);
    saveBest(best);
    bestEl.textContent = best;
  }
  setTimeout(() => {
    overlay.querySelector("h1").textContent = "Game Over";
    overlay.querySelector("p").textContent = `You scored ${Math.floor(score)}. Best: ${best}.`;
    startBtn.textContent = "Play again";
    overlay.classList.remove("hidden");
  }, 700);
}

function changeRing(dir) {
  if (state !== "playing") return;
  ship.ring = Math.max(0, Math.min(RING_COUNT - 1, ship.ring + dir));
}

function shipPos() {
  return {
    x: cx + Math.cos(ship.angle) * ship.drawR,
    y: cy + Math.sin(ship.angle) * ship.drawR,
  };
}

function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function spawn() {
  // Spawn ahead of the ship so it has time to react.
  const ahead = ship.angle + Math.PI * (0.5 + Math.random() * 0.35);
  const isOrb = Math.random() < 0.3;
  const ring = Math.floor(Math.random() * RING_COUNT);
  objects.push({
    type: isOrb ? "orb" : "rock",
    ring,
    angle: ahead,
    // Rocks drift against the ship's direction; orbs sit still.
    vel: isOrb ? 0 : -(0.2 + Math.random() * 0.4),
    spin: Math.random() * Math.PI,
    life: 0,
  });
  // Occasionally block two rings at once to force a precise move.
  if (!isOrb && score > 30 && Math.random() < 0.35) {
    const other = (ring + 1 + Math.floor(Math.random() * 2)) % RING_COUNT;
    objects.push({ type: "rock", ring: other, angle: ahead, vel: objects.at(-1).vel, spin: 0, life: 0 });
  }
}

function burst(p, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 40 + Math.random() * 160;
    particles.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6 + Math.random() * 0.4, color });
  }
}

function update(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  particles = particles.filter(p => p.life > 0);

  if (state !== "playing") return;

  speed += dt * 0.025;
  score += dt * 10;
  ship.angle += speed * dt;
  ship.drawR += (rings[ship.ring] - ship.drawR) * Math.min(1, dt * 14);

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawn();
    spawnTimer = Math.max(0.35, 1.1 - score / 400) * (0.7 + Math.random() * 0.6);
  }

  for (const o of objects) {
    o.angle += o.vel * dt;
    o.spin += dt * 2;
    o.life += dt;
    const near = Math.abs(angleDiff(o.angle, ship.angle)) < HIT_ANGLE;
    const sameRing = Math.abs(ship.drawR - rings[o.ring]) < 14;
    if (near && sameRing && o.life > 0.4) {
      if (o.type === "orb") {
        o.dead = true;
        score += 25;
        burst(shipPos(), "#ffd36e", 16);
      } else {
        gameOver();
        return;
      }
    }
    // Remove objects the ship has passed.
    if (angleDiff(o.angle, ship.angle) < -1.2) o.dead = true;
  }
  objects = objects.filter(o => !o.dead);
  scoreEl.textContent = Math.floor(score);
}

function draw() {
  ctx.fillStyle = "#070b1a";
  ctx.fillRect(0, 0, W, H);

  for (const s of stars) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Orbit rings
  ctx.lineWidth = 2;
  rings.forEach((r, i) => {
    ctx.strokeStyle = ship && ship.ring === i && state === "playing" ? "rgba(127,227,255,0.45)" : "rgba(127,227,255,0.15)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Planet
  const pr = rings[0] * 0.55;
  const g = ctx.createRadialGradient(cx - pr * 0.3, cy - pr * 0.3, pr * 0.1, cx, cy, pr);
  g.addColorStop(0, "#9b7bff");
  g.addColorStop(1, "#3a2a8a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, pr, 0, Math.PI * 2);
  ctx.fill();

  if (objects) {
    for (const o of objects) {
      const r = rings[o.ring];
      const x = cx + Math.cos(o.angle) * r;
      const y = cy + Math.sin(o.angle) * r;
      ctx.globalAlpha = Math.min(1, o.life / 0.4);
      if (o.type === "orb") {
        ctx.fillStyle = "#ffd36e";
        ctx.shadowColor = "#ffd36e";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        drawRock(x, y, o.spin);
      }
    }
    ctx.globalAlpha = 1;
  }

  if (ship && state === "playing") drawShip();

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}

function drawRock(x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.fillStyle = "#8a8fa8";
  ctx.strokeStyle = "#c9cde0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const pts = 7;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const rr = 11 + (i % 2 ? 3 : -1);
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShip() {
  const { x, y } = shipPos();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle); // nose points along the direction of travel
  ctx.fillStyle = "#7fe3ff";
  ctx.shadowColor = "#7fe3ff";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(-8, -9);
  ctx.lineTo(8, -9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function loop(t) {
  const dt = Math.min(0.05, (t - (lastTime ?? t)) / 1000);
  lastTime = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", e => {
  if (["ArrowUp", "KeyW"].includes(e.code)) changeRing(1);
  if (["ArrowDown", "KeyS"].includes(e.code)) changeRing(-1);
  if ((e.code === "Space" || e.code === "Enter") && state !== "playing") start();
});
canvas.addEventListener("pointerdown", e => {
  changeRing(e.clientY < H / 2 ? 1 : -1);
});
startBtn.addEventListener("click", start);

resize();
requestAnimationFrame(loop);

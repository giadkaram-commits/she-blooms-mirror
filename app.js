/* ============================================================
   SHE BLOOMS — Bloom Mirror engine
   Live camera → MediaPipe FaceLandmarker → facial geometry →
   nearest of 12 flowers. Runs fully in the browser.
   ============================================================ */

import { FaceLandmarker, FilesetResolver } from
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12";
import { FLOWERS, FLOWER_IDS, flowerSVG } from "./flowers.js";

const VISION_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12/wasm";
const MODEL_URL  = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

/* ---------- DOM ---------- */
const $ = (s) => document.querySelector(s);
const screens = {
  loading:  $("#screen-loading"),
  attract:  $("#screen-attract"),
  camera:   $("#screen-camera"),
  result:   $("#screen-result"),
  error:    $("#screen-error"),
};
const video   = $("#video");
const overlay = $("#overlay");
const octx    = overlay.getContext("2d");

/* ---------- State ---------- */
let landmarker = null;
let stream = null;
let rafId = null;
let detecting = false;
let stableFrames = 0;
let capturing = false;
let lastVideoTime = -1;
let kioskTimer = null;
const RESET_MS = 30000;          // kiosk auto-return to attract
const STABLE_NEEDED = 12;        // ~0.4s of a steady face before auto-arming
const CAPTURE_FRAMES = 16;       // frames averaged during analysis

function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

/* ============================================================
   1. INITIALISE
   ============================================================ */
async function init() {
  buildPetalRain();
  try {
    const fileset = await FilesetResolver.forVisionTasks(VISION_CDN);
    const opts = (delegate) => ({
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: false,
      runningMode: "VIDEO",
      numFaces: 1,
    });
    try {
      landmarker = await FaceLandmarker.createFromOptions(fileset, opts("GPU"));
    } catch (gpuErr) {
      console.warn("GPU delegate failed, falling back to CPU:", gpuErr);
      landmarker = await FaceLandmarker.createFromOptions(fileset, opts("CPU"));
    }
  } catch (err) {
    console.error("Model load failed:", err);
    return fail("We couldn’t load the bloom engine. Please check the internet connection and reload.");
  }
  show("attract");
}

function fail(msg) {
  $("#error-msg").textContent = msg;
  show("error");
}

/* ============================================================
   2. CAMERA
   ============================================================ */
async function startCamera() {
  show("camera");
  $("#cam-hint").textContent = "Look into the mirror…";
  $("#reveal-btn").disabled = true;
  $("#reveal-btn").classList.remove("ready");
  stableFrames = 0;

  if (!stream) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch (err) {
      console.error(err);
      return fail("Camera access was blocked. Allow the camera in your browser, then tap Begin again.");
    }
    video.srcObject = stream;
    await video.play().catch(() => {});
  }
  detecting = true;
  lastVideoTime = -1;
  loop();
}

function stopCameraLoop() {
  detecting = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
}

/* Fully release the webcam (turns the camera light off between guests). */
function releaseCamera() {
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  video.srcObject = null;
  octx.clearRect(0, 0, overlay.width, overlay.height);
}

/* ============================================================
   3. LIVE DETECTION LOOP
   ============================================================ */
function syncOverlaySize() {
  const r = video.getBoundingClientRect();
  if (overlay.width !== Math.round(r.width) || overlay.height !== Math.round(r.height)) {
    overlay.width = Math.round(r.width);
    overlay.height = Math.round(r.height);
  }
}

function loop() {
  if (!detecting) return;
  rafId = requestAnimationFrame(loop);
  if (!video.videoWidth) return;
  syncOverlaySize();

  let res = null;
  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    try { res = landmarker.detectForVideo(video, performance.now()); }
    catch (e) { return; }
  }
  if (!res) return;

  octx.clearRect(0, 0, overlay.width, overlay.height);

  if (res.faceLandmarks && res.faceLandmarks.length === 1) {
    drawMesh(res.faceLandmarks[0]);
    stableFrames = Math.min(stableFrames + 1, 999);
    if (stableFrames >= STABLE_NEEDED && !capturing && $("#reveal-btn").disabled) armReveal();
  } else {
    stableFrames = 0;
    if (!capturing) {
      $("#reveal-btn").disabled = true;
      $("#reveal-btn").classList.remove("ready");
      $("#cam-hint").textContent = (res.faceLandmarks && res.faceLandmarks.length > 1)
        ? "One bloom at a time — just one face please"
        : "Look into the mirror…";
    }
  }
}

function armReveal() {
  $("#reveal-btn").disabled = false;
  $("#reveal-btn").classList.add("ready");
  $("#cam-hint").textContent = "Perfect. Tap to reveal your flower";
}

/* Draw an on-brand scanning mesh: subtle dots + face frame */
const MESH_POINTS = [
  10,152,234,454,33,263,133,362,159,145,386,374,1,2,98,327,
  61,291,13,14,0,17,172,397,116,345,205,425,70,300,55,285,9,
];

function drawMesh(lm) {
  const W = overlay.width, H = overlay.height;
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return;
  // landmarks are normalised to the full frame; the <video> uses object-fit:cover,
  // so reproduce the cover scale + centre-crop, then mirror x to match scaleX(-1).
  const scale = Math.max(W / vw, H / vh);
  const dispW = vw * scale, dispH = vh * scale;
  const offX = (dispW - W) / 2, offY = (dispH - H) / 2;
  const X = (p) => W - (p.x * dispW - offX);
  const Y = (p) => p.y * dispH - offY;

  octx.save();
  // soft connective web
  octx.strokeStyle = "rgba(226,35,26,0.18)";
  octx.lineWidth = 1;
  const ring = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
  octx.beginPath();
  ring.forEach((idx, i) => {
    const x = X(lm[idx]), y = Y(lm[idx]);
    i ? octx.lineTo(x, y) : octx.moveTo(x, y);
  });
  octx.closePath();
  octx.stroke();

  // glowing landmark dots
  for (const idx of MESH_POINTS) {
    const p = lm[idx]; if (!p) continue;
    const x = X(p), y = Y(p);
    octx.beginPath();
    octx.arc(x, y, 1.8, 0, Math.PI * 2);
    octx.fillStyle = "rgba(226,35,26,0.85)";
    octx.fill();
  }
  octx.restore();
}

/* ============================================================
   4. CAPTURE + ANALYSE
   ============================================================ */
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const norm = (x, a, b) => clamp01((x - a) / (b - a));

function getBlend(res) {
  const m = {};
  const cats = res.faceBlendshapes?.[0]?.categories || [];
  for (const c of cats) m[c.categoryName] = c.score;
  return m;
}

/* Compute the 5 personality axes from one frame of landmarks. */
function axesFromFrame(lm, vw, vh, bs) {
  const P = (i) => ({ x: lm[i].x * vw, y: lm[i].y * vh });
  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // de-rotate around eye midpoint so head-tilt doesn't distort widths/heights
  const e1 = P(33), e2 = P(263);
  const cx = (e1.x + e2.x) / 2, cy = (e1.y + e2.y) / 2;
  const ang = Math.atan2(e2.y - e1.y, e2.x - e1.x);
  const s = Math.sin(-ang), co = Math.cos(-ang);
  const Q = (i) => { const p = P(i); const dx = p.x - cx, dy = p.y - cy;
    return { x: cx + dx * co - dy * s, y: cy + dx * s + dy * co }; };

  const W = d(Q(234), Q(454));            // face width
  const Hgt = d(Q(10), Q(152));           // face height
  if (W < 1 || Hgt < 1) return null;

  const ratio   = Hgt / W;
  const jawR    = d(Q(172), Q(397)) / W;
  const cheekR  = d(Q(116), Q(345)) / W;
  const eyeHR   = (d(Q(159), Q(145)) + d(Q(386), Q(374))) / 2 / W;
  const noseR   = d(Q(98), Q(327)) / W;
  const lipWR   = d(Q(61), Q(291)) / W;
  const lipFR   = d(Q(13), Q(14)) / Hgt;

  // chin sharpness (angle at the chin point)
  const c0 = Q(152), a1 = Q(172), a2 = Q(397);
  const v1 = { x: a1.x - c0.x, y: a1.y - c0.y }, v2 = { x: a2.x - c0.x, y: a2.y - c0.y };
  const cosChin = (v1.x * v2.x + v1.y * v2.y) / (Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y) || 1);
  const chinDeg = Math.acos(Math.max(-1, Math.min(1, cosChin))) * 180 / Math.PI;

  const smile   = ((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2;
  const eyeOpen = 1 - ((bs.eyeBlinkLeft || 0) + (bs.eyeBlinkRight || 0)) / 2;

  const elong  = norm(ratio, 1.18, 1.78);
  const square = norm(jawR / cheekR, 0.74, 0.97);
  const chinR  = norm(chinDeg, 96, 142);
  const soft   = clamp01(0.55 * (1 - square) + 0.45 * chinR);
  const full   = clamp01(0.62 * norm(cheekR, 0.82, 1.05) + 0.38 * norm(lipFR, 0.045, 0.13));
  const petite = clamp01(1 - (0.40 * norm(eyeHR, 0.07, 0.125)
                            + 0.30 * norm(noseR, 0.20, 0.30)
                            + 0.30 * norm(lipWR, 0.36, 0.50)));
  const radiance = clamp01(0.6 * (smile / 0.7) + 0.4 * eyeOpen);

  return { e: elong, s: soft, f: full, p: petite, r: radiance };
}

/* Average several frames for stability. */
async function captureAverage() {
  const acc = { e: 0, s: 0, f: 0, p: 0, r: 0 };
  let count = 0, last = -1, tries = 0;
  while (count < CAPTURE_FRAMES && tries < CAPTURE_FRAMES * 2) {
    tries++;
    let res = null;
    try {
      if (video.currentTime !== last) {            // only feed fresh frames
        last = video.currentTime;
        res = landmarker.detectForVideo(video, performance.now());
      }
    } catch (e) { res = null; }                      // transient GPU hiccup → skip frame
    if (res && res.faceLandmarks && res.faceLandmarks.length === 1) {
      const ax = axesFromFrame(res.faceLandmarks[0], video.videoWidth, video.videoHeight, getBlend(res));
      if (ax) { for (const k in acc) acc[k] += ax[k]; count++; }
    }
    await new Promise((r) => setTimeout(r, 40));
  }
  if (!count) return null;
  for (const k in acc) acc[k] /= count;
  return acc;
}

/* Score all flowers; return sorted matches. */
const WEIGHTS = { e: 1.0, s: 0.9, f: 1.0, p: 0.8, r: 1.1 };
const MAXD = Math.sqrt(Object.values(WEIGHTS).reduce((a, b) => a + b, 0));

function matchFlowers(face) {
  const scored = FLOWER_IDS.map((id) => {
    const t = FLOWERS[id].axes;
    let sum = 0;
    for (const k in WEIGHTS) sum += WEIGHTS[k] * (face[k] - t[k]) ** 2;
    const dist = Math.sqrt(sum);
    return { id, dist, match: Math.round(98 - (dist / MAXD) * 46) };
  });
  scored.sort((a, b) => a.dist - b.dist);
  scored.forEach((x) => (x.match = Math.max(61, Math.min(98, x.match))));
  return scored;
}

async function reveal() {
  if (capturing) return;
  capturing = true;
  // pause the live detection loop so capture is the sole detector (monotonic timestamps)
  detecting = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;

  $("#reveal-btn").disabled = true;
  $("#reveal-btn").classList.remove("ready");
  $("#scan-fx").classList.add("on");
  $("#cam-hint").textContent = "Reading your features…";

  let face = null;
  try { face = await captureAverage(); } catch (e) { console.warn("capture failed", e); face = null; }
  $("#scan-fx").classList.remove("on");

  if (!face) {
    capturing = false;
    $("#cam-hint").textContent = "Hmm, lost you for a second — let’s try again";
    stableFrames = 0;
    detecting = true; lastVideoTime = -1; loop();   // resume live detection
    return;
  }
  octx.clearRect(0, 0, overlay.width, overlay.height);
  const ranked = matchFlowers(face);
  renderResult(ranked, face);
  capturing = false;
}

/* ============================================================
   5. RESULT
   ============================================================ */
const AXIS_LABELS = { e: "Elegance", s: "Softness", f: "Fullness", p: "Delicacy", r: "Radiance" };

function renderResult(ranked, face) {
  const top = ranked[0];
  const f = FLOWERS[top.id];

  $("#result-flower").innerHTML = flowerSVG(top.id, 260);
  $("#result-name").textContent = f.name;
  $("#result-arch").textContent = f.archetype;
  $("#result-vibe").textContent = `“${f.vibe}”`;
  $("#result-why").textContent = f.why;
  $("#result-match").textContent = `${top.match}% match`;
  document.documentElement.style.setProperty("--accent", f.chip);

  $("#result-traits").innerHTML = f.traits
    .map((t) => `<span class="trait">${t}</span>`).join("");

  $("#result-axes").innerHTML = Object.keys(AXIS_LABELS).map((k) => `
    <div class="axis">
      <span class="axis-name">${AXIS_LABELS[k]}</span>
      <span class="axis-bar"><i style="width:${Math.round(face[k] * 100)}%"></i></span>
    </div>`).join("");

  $("#result-others").innerHTML = ranked.slice(1, 4).map((r) => `
    <button class="other" data-id="${r.id}" title="See ${FLOWERS[r.id].name}">
      <span class="other-svg">${flowerSVG(r.id, 64)}</span>
      <span class="other-name">${FLOWERS[r.id].name}</span>
      <span class="other-match">${r.match}%</span>
    </button>`).join("");

  $("#result-others").querySelectorAll(".other").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const rank = ranked.find((x) => x.id === id);
      renderSwap(id, rank);
    });
  });

  show("result");
  burstPetals();
  resetKioskTimer();
}

/* swap the hero flower when tapping an alternate match (keeps face axes) */
function renderSwap(id, rank) {
  const f = FLOWERS[id];
  $("#result-flower").innerHTML = flowerSVG(id, 260);
  $("#result-name").textContent = f.name;
  $("#result-arch").textContent = f.archetype;
  $("#result-vibe").textContent = `“${f.vibe}”`;
  $("#result-why").textContent = f.why;
  $("#result-match").textContent = `${rank.match}% match`;
  $("#result-traits").innerHTML = f.traits.map((t) => `<span class="trait">${t}</span>`).join("");
  document.documentElement.style.setProperty("--accent", f.chip);
  burstPetals();
}

/* ============================================================
   6. KIOSK / NAV
   ============================================================ */
function resetKioskTimer() {
  clearTimeout(kioskTimer);
  kioskTimer = setTimeout(toAttract, RESET_MS);
}
function toAttract() {
  clearTimeout(kioskTimer);
  capturing = false;
  stopCameraLoop();
  releaseCamera();
  show("attract");
}
function again() {
  clearTimeout(kioskTimer);
  capturing = false;
  startCamera();
}

/* ============================================================
   7. PETAL AMBIENCE
   ============================================================ */
function buildPetalRain() {
  const layer = $("#petals");
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = Math.random() * 100 + "vw";
    p.style.animationDuration = 9 + Math.random() * 10 + "s";
    p.style.animationDelay = -Math.random() * 16 + "s";
    p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
    p.style.opacity = 0.25 + Math.random() * 0.4;
    layer.appendChild(p);
  }
}
function burstPetals() {
  const host = $("#burst");
  host.innerHTML = "";
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("span");
    p.className = "burst-petal";
    p.style.left = "50%";
    p.style.setProperty("--dx", (Math.random() * 2 - 1) * 60 + "vw");
    p.style.setProperty("--dy", (40 + Math.random() * 60) + "vh");
    p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
    p.style.animationDelay = Math.random() * 0.3 + "s";
    host.appendChild(p);
  }
  setTimeout(() => (host.innerHTML = ""), 2600);
}

/* ============================================================
   8. WIRE UP
   ============================================================ */
$("#begin-btn").addEventListener("click", startCamera);
$("#reveal-btn").addEventListener("click", reveal);
$("#again-btn").addEventListener("click", again);
$("#home-btn").addEventListener("click", toAttract);
$("#home-btn-2").addEventListener("click", toAttract);
$("#retry-btn").addEventListener("click", () => location.reload());
window.addEventListener("resize", syncOverlaySize);

init();

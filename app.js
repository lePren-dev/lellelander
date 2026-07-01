import { initPhysics, updatePhysics } from './physics.js';
import { initTerrain } from './terrain.js';
import { initLander, updateLander } from './lander.js';
import { updateParticles } from './particles.js';

/**
 * GLOBAL GAME STATE
 */
const state = {
    mode: "menu", // menu | running | paused | gameover
    score: 0,
    level: 1,
    fuel: 100,
    lastTime: 0,
    deltaTime: 0,
    debug: false
};

/**
 * CANVAS
 */
let canvas, ctx;

/**
 * INPUT STATE
 */
const input = {
    left: false,
    right: false,
    thrust: false
};

/**
 * INIT GAME
 */
export async function initGame() {
    canvas = document.getElementById("gameCanvas");
    ctx = canvas.getContext("2d");

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    initInput();
    initUI();

    initPhysics();
    initTerrain();
    initLander();

    requestAnimationFrame(loop);
}

/**
 * RESIZE CANVAS
 */
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

/**
 * GAME LOOP
 */
function loop(timestamp) {
    state.deltaTime = (timestamp - state.lastTime) / 1000;
    state.lastTime = timestamp;

    if (state.mode === "running") {
        update(state.deltaTime);
        render();
    }

    requestAnimationFrame(loop);
}

/**
 * UPDATE
 */
function update(dt) {
    updatePhysics(dt, input);
    updateLander(dt, input);
    updateParticles(dt);
}

/**
 * RENDER (placeholder just clears screen for now)
 */
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // temp debug background
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * INPUT
 */
function initInput() {
    window.addEventListener("keydown", (e) => {
        if (e.key === "a") input.left = true;
        if (e.key === "d") input.right = true;
        if (e.key === "s") input.thrust = true;

        if (e.key === "Escape") togglePause();
        if (e.key === "F3") state.debug = !state.debug;
    });

    window.addEventListener("keyup", (e) => {
        if (e.key === "a") input.left = false;
        if (e.key === "d") input.right = false;
        if (e.key === "s") input.thrust = false;
    });

    // TOUCH (basic hooks for later)
    const left = document.getElementById("touch-left");
    const thrust = document.getElementById("touch-thrust");
    const right = document.getElementById("touch-right");

    const bindHold = (el, key) => {
        el.addEventListener("touchstart", () => input[key] = true);
        el.addEventListener("touchend", () => input[key] = false);
        el.addEventListener("mousedown", () => input[key] = true);
        el.addEventListener("mouseup", () => input[key] = false);
    };

    bindHold(left, "left");
    bindHold(thrust, "thrust");
    bindHold(right, "right");
}

/**
 * UI HOOKS (menu buttons etc.)
 */
function initUI() {
    document.getElementById("btnStart").onclick = startGame;
    document.getElementById("btnRestart").onclick = startGame;
    document.getElementById("btnResume").onclick = resumeGame;
    document.getElementById("btnRestartFromPause").onclick = startGame;
    document.getElementById("btnQuit").onclick = () => setMode("menu");
}

function setMode(mode) {
    state.mode = mode;

    document.getElementById("menu").classList.toggle("visible", mode === "menu");
    document.getElementById("gameover").classList.toggle("visible", mode === "gameover");
    document.getElementById("pause").classList.toggle("visible", mode === "paused");
}

/**
 * GAME CONTROL
 */
function startGame() {
    state.score = 0;
    state.level = 1;
    state.fuel = 100;

    setMode("running");
}

function resumeGame() {
    setMode("running");
}

function togglePause() {
    if (state.mode === "running") setMode("paused");
    else if (state.mode === "paused") setMode("running");
}
/**
 * CAMERA (simple smoothing follow)
 */
const camera = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    smooth: 0.08
};

/**
 * HUD ELEMENTS CACHE
 */
const ui = {
    score: document.getElementById("score"),
    fuelFill: document.getElementById("fuel-fill"),
    velX: document.getElementById("velX"),
    velY: document.getElementById("velY"),
    height: document.getElementById("height")
};

/**
 * UPDATE EXTENSION (called from main loop)
 */
export function update(dt) {
    updatePhysics(dt, input);
    updateLander(dt, input);
    updateParticles(dt);

    updateCamera();
    updateFuel(dt);
    updateHUD();
    checkGameState();
}

/**
 * CAMERA FOLLOW (placeholder hook for lander position)
 */
function updateCamera() {
    const lander = window.__lander; // set by lander.js

    if (!lander) return;

    camera.targetX = lander.x - window.innerWidth / 2;
    camera.targetY = lander.y - window.innerHeight / 2;

    camera.x += (camera.targetX - camera.x) * camera.smooth;
    camera.y += (camera.targetY - camera.y) * camera.smooth;

    window.__camera = camera;
}

/**
 * FUEL SYSTEM
 */
function updateFuel(dt) {
    const burnRate = 8;

    if (input.thrust) {
        state.fuel -= burnRate * dt;
    }

    if (input.left || input.right) {
        state.fuel -= (burnRate * 0.4) * dt;
    }

    state.fuel = Math.max(0, state.fuel);

    if (state.fuel <= 0) {
        input.thrust = false;
        input.left = false;
        input.right = false;
    }
}

/**
 * HUD UPDATE
 */
function updateHUD() {
    const lander = window.__lander;
    if (!lander) return;

    ui.score.textContent = Math.floor(state.score);
    ui.fuelFill.style.width = `${state.fuel}%`;

    ui.velX.textContent = lander.vx.toFixed(2);
    ui.velY.textContent = lander.vy.toFixed(2);

    ui.height.textContent = Math.max(0, Math.floor(800 - lander.y));
}

/**
 * GAME STATE CHECKS
 */
function checkGameState() {
    const lander = window.__lander;
    if (!lander) return;

    // crash check
    if (lander.crashed) {
        gameOver();
    }

    // successful landing
    if (lander.landed) {
        handleLanding();
    }

    // fuel fail
    if (state.fuel <= 0 && Math.abs(lander.vy) > 1.5) {
        gameOver();
    }
}

/**
 * LANDING LOGIC
 */
function handleLanding() {
    const lander = window.__lander;

    const safeVx = Math.abs(lander.vx) < 1.0;
    const safeVy = Math.abs(lander.vy) < 1.5;
    const upright = Math.abs(lander.angle) < 0.2;

    if (safeVx && safeVy && upright) {
        const bonus = calculateLandingScore(lander);
        state.score += bonus;

        nextLevel();
    } else {
        gameOver();
    }
}

/**
 * SCORING
 */
function calculateLandingScore(lander) {
    const base = 100;

    const speedPenalty = (Math.abs(lander.vx) + Math.abs(lander.vy)) * 20;
    const anglePenalty = Math.abs(lander.angle) * 50;

    return Math.max(10, base - speedPenalty - anglePenalty);
}

/**
 * LEVEL PROGRESSION
 */
function nextLevel() {
    state.level += 1;
    state.fuel = 100;

    window.dispatchEvent(new CustomEvent("nextLevel"));
}

/**
 * GAME OVER
 */
function gameOver() {
    state.mode = "gameover";

    document.getElementById("finalScore").textContent = Math.floor(state.score);

    document.getElementById("gameover").classList.add("visible");

    window.__lander = null;
}
/**
 * RENDER UPDATE (replaces placeholder render)
 */
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawTerrain();
    drawLander();
    drawParticles();
    drawDebug();
}

/**
 * BACKGROUND (simple parallax stars placeholder)
 */
function drawBackground() {
    const cam = window.__camera || { x: 0, y: 0 };

    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // simple starfield (procedural placeholder)
    ctx.fillStyle = "rgba(255,255,255,0.6)";

    for (let i = 0; i < 80; i++) {
        const x = (i * 137.5 - cam.x * 0.02) % canvas.width;
        const y = (i * 73.3 - cam.y * 0.02) % canvas.height;

        ctx.fillRect(x, y, 2, 2);
    }
}

/**
 * TERRAIN DRAW HOOK
 */
function drawTerrain() {
    const terrain = window.__terrain;
    const cam = window.__camera || { x: 0, y: 0 };

    if (!terrain) return;

    ctx.strokeStyle = "#66ccff";
    ctx.lineWidth = 2;

    ctx.beginPath();

    for (let i = 0; i < terrain.length; i++) {
        const p = terrain[i];

        const x = p.x - cam.x;
        const y = p.y - cam.y;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }

    ctx.stroke();

    // landing pads
    ctx.fillStyle = "#00ff99";

    for (const pad of terrain.pads || []) {
        ctx.fillRect(
            pad.x - cam.x,
            pad.y - cam.y,
            pad.width,
            6
        );
    }
}

/**
 * LANDER DRAW HOOK
 */
function drawLander() {
    const lander = window.__lander;
    const cam = window.__camera || { x: 0, y: 0 };

    if (!lander) return;

    const x = lander.x - cam.x;
    const y = lander.y - cam.y;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lander.angle);

    // body
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-10, -15, 20, 30);

    // legs
    ctx.strokeStyle = "#aaa";
    ctx.beginPath();
    ctx.moveTo(-10, 15);
    ctx.lineTo(-18, 25);
    ctx.moveTo(10, 15);
    ctx.lineTo(18, 25);
    ctx.stroke();

    // flame (simple)
    if (lander.thrusting) {
        ctx.fillStyle = "#ff8800";
        ctx.fillRect(-5, 18, 10, 12);
    }

    ctx.restore();
}

/**
 * PARTICLES DRAW HOOK
 */
function drawParticles() {
    if (!window.__particles) return;

    const cam = window.__camera || { x: 0, y: 0 };

    for (const p of window.__particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - cam.x, p.y - cam.y, 2, 2);
    }
}

/**
 * DEBUG RENDER
 */
function drawDebug() {
    if (!state.debug) return;

    document.getElementById("debug").classList.remove("hidden");

    const lander = window.__lander;
    if (!lander) return;

    document.getElementById("dbgX").textContent = lander.x.toFixed(1);
    document.getElementById("dbgY").textContent = lander.y.toFixed(1);
    document.getElementById("dbgVx").textContent = lander.vx.toFixed(2);
    document.getElementById("dbgVy").textContent = lander.vy.toFixed(2);
    document.getElementById("dbgAngle").textContent = lander.angle.toFixed(2);
    document.getElementById("dbgFuel").textContent = state.fuel.toFixed(0);
    document.getElementById("dbgState").textContent = state.mode;
}
/**
 * IMPORT HOOKS EXPECTED FROM OTHER MODULES
 * (will exist in later files)
 */
import { resetPhysics } from './physics.js';
import { generateTerrain } from './terrain.js';
import { createLander } from './lander.js';

/**
 * START NEW GAME FLOW
 */
function startGame() {
    state.score = 0;
    state.level = 1;
    state.fuel = 100;

    setMode("running");

    loadLevel();
}

/**
 * LOAD LEVEL
 */
function loadLevel() {
    resetPhysics();

    window.__terrain = generateTerrain(state.level);
    window.__lander = createLander(window.__terrain);

    window.__particles = [];
}

/**
 * NEXT LEVEL EVENT
 */
window.addEventListener("nextLevel", () => {
    loadLevel();
});

/**
 * FIX UPDATE EXPORT (ensure loop uses correct function)
 * We override the earlier internal update reference cleanly
 */
export { update };

/**
 * FINAL GAME FLOW FIXES
 */
function handleGameStateTransitions() {
    const lander = window.__lander;

    if (!lander) return;

    // crash detection fallback
    if (lander.crashed && state.mode !== "gameover") {
        gameOver();
    }

    // landing fallback
    if (lander.landed && state.mode === "running") {
        handleLanding();
    }
}

/**
 * PATCH UPDATE (ensures transitions always checked)
 */
const _originalUpdate = update;

function patchedUpdate(dt) {
    _originalUpdate(dt);
    handleGameStateTransitions();
}

/**
 * OVERRIDE UPDATE LOOP BINDING
 */
export { patchedUpdate as update };

/**
 * OPTIONAL: GLOBAL DEBUG ACCESS
 */
window.__debugGame = {
    state,
    camera,
    input,
    loadLevel,
    startGame
};
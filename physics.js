/**
 * PHYSICS CONFIG
 */
const PHYS = {
    gravity: 1.6,
    mainThrust: 3.2,
    sideThrust: 1.8,
    rotationSpeed: 2.6,
    damping: 0.995,
    maxFallSpeed: 6
};

/**
 * INTERNAL STATE (optional debug hooks)
 */
let physicsState = {
    initialized: false
};

/**
 * INIT
 */
export function initPhysics() {
    physicsState.initialized = true;
}

/**
 * RESET PHYSICS (called each level)
 */
export function resetPhysics() {
    physicsState.initialized = true;
}

/**
 * MAIN UPDATE FUNCTION
 */
export function updatePhysics(dt, input) {
    const lander = window.__lander;
    if (!lander) return;

    // gravity always pulls down
    lander.vy += PHYS.gravity * dt;

    // rotation control
    if (input.left) {
        lander.angle -= PHYS.rotationSpeed * dt;
    }
    if (input.right) {
        lander.angle += PHYS.rotationSpeed * dt;
    }

    // thrust system
    let thrusting = false;

    if (input.thrust && lander.fuel > 0) {
        const forceX = Math.sin(lander.angle) * PHYS.mainThrust;
        const forceY = -Math.cos(lander.angle) * PHYS.mainThrust;

        lander.vx += forceX * dt;
        lander.vy += forceY * dt;

        lander.fuel -= 10 * dt;
        thrusting = true;
    }

    // side thrusters (A/D mapped earlier)
    if (input.left && lander.fuel > 0) {
        lander.vx -= PHYS.sideThrust * dt;
        lander.fuel -= 2 * dt;
    }

    if (input.right && lander.fuel > 0) {
        lander.vx += PHYS.sideThrust * dt;
        lander.fuel -= 2 * dt;
    }

    // apply velocity
    lander.x += lander.vx * dt * 60;
    lander.y += lander.vy * dt * 60;

    // damping (space drag minimal)
    lander.vx *= PHYS.damping;
    lander.vy *= PHYS.damping;

    // clamp fuel
    lander.fuel = Math.max(0, lander.fuel);

    // thrust state (for rendering)
    lander.thrusting = thrusting;

    // terminal velocity cap
    if (lander.vy > PHYS.maxFallSpeed) {
        lander.vy = PHYS.maxFallSpeed;
    }

    // expose for debug
    window.__lander = lander;
}

/**
 * COLLISION + LANDING SYSTEM
 */
export function checkCollisions() {
    const lander = window.__lander;
    const terrain = window.__terrain;

    if (!lander || !terrain) return;

    // reset flags each frame
    lander.landed = false;
    lander.crashed = false;

    const x = lander.x;
    const y = lander.y;

    // find closest terrain segment
    for (let i = 0; i < terrain.length - 1; i++) {
        const p1 = terrain[i];
        const p2 = terrain[i + 1];

        if (x >= p1.x && x <= p2.x) {
            const groundY = p1.y;

            // collision
            if (y >= groundY) {

                const pad = findLandingPad(terrain.pads, x);

                const safeLanding =
                    Math.abs(lander.vy) < 1.5 &&
                    Math.abs(lander.vx) < 1.0 &&
                    Math.abs(lander.angle) < 0.25;

                if (pad && safeLanding) {
                    lander.landed = true;

                    // snap to surface
                    lander.y = groundY;
                    lander.vx *= 0.2;
                    lander.vy = 0;

                } else {
                    lander.crashed = true;
                }

                return;
            }
        }
    }
}

/**
 * LANDING PAD DETECTION
 */
function findLandingPad(pads, x) {
    if (!pads) return null;

    for (const pad of pads) {
        if (
            x >= pad.x &&
            x <= pad.x + pad.width
        ) {
            return pad;
        }
    }

    return null;
}

/**
 * INTEGRATE COLLISION INTO UPDATE
 * (this function is called from app.js indirectly)
 */
export function updatePhysics(dt, input) {
    const lander = window.__lander;
    if (!lander) return;

    // gravity
    lander.vy += 1.6 * dt;

    // rotation
    if (input.left) lander.angle -= 2.6 * dt;
    if (input.right) lander.angle += 2.6 * dt;

    // thrust (main engine)
    let thrusting = false;

    if (input.thrust && lander.fuel > 0) {
        lander.vx += Math.sin(lander.angle) * 3.2 * dt;
        lander.vy -= Math.cos(lander.angle) * 3.2 * dt;

        lander.fuel -= 10 * dt;
        thrusting = true;
    }

    // side thrusters (correct physics direction)
    if (input.left && lander.fuel > 0) {
        lander.vx -= 1.8 * dt;
        lander.fuel -= 2 * dt;
    }

    if (input.right && lander.fuel > 0) {
        lander.vx += 1.8 * dt;
        lander.fuel -= 2 * dt;
    }

    // integrate motion
    lander.x += lander.vx * dt * 60;
    lander.y += lander.vy * dt * 60;

    // damping
    lander.vx *= 0.995;
    lander.vy *= 0.995;

    // fuel clamp
    lander.fuel = Math.max(0, lander.fuel);

    // thrust flag for rendering
    lander.thrusting = thrusting;

    // terminal velocity cap
    if (lander.vy > 6) lander.vy = 6;

    window.__lander = lander;

    // IMPORTANT: collision check AFTER movement
    checkCollisions();
}
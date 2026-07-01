
/**
 * LANDER DEFAULT STATE
 */
function createDefaultLander(x, y) {
    return {
        x,
        y,
        vx: 0,
        vy: 0,
        angle: 0,
        fuel: 100,

        thrusting: false,
        landed: false,
        crashed: false,

        width: 20,
        height: 30
    };
}

/**
 * CREATE LANDER FROM TERRAIN
 */
export function createLander(terrain) {
    let spawnX = 200;
    let spawnY = 200;

    if (terrain && terrain.points) {
        // try to find safe spawn point from terrain module logic
        let minY = Infinity;
        let best = terrain.points[0];

        for (const p of terrain.points) {
            if (p.y < minY) {
                minY = p.y;
                best = p;
            }
        }

        spawnX = best.x;
        spawnY = best.y - 200;
    }

    const lander = createDefaultLander(spawnX, spawnY);

    // expose globally for engine
    window.__lander = lander;

    return lander;
}

/**
 * RESET LANDER (for level restart)
 */
export function resetLander(terrain) {
    const newLander = createLander(terrain);

    window.__lander = newLander;

    return newLander;
}

/**
 * SOFT RESET (used for animations later)
 */
export function softResetLander(x, y) {
    const lander = createDefaultLander(x, y);

    lander.vx = 0;
    lander.vy = 0;
    lander.angle = 0;
    lander.fuel = 100;

    window.__lander = lander;

    return lander;
}
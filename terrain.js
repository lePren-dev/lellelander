
/**
 * TERRAIN CONFIG
 */
const TERRAIN = {
    widthStep: 80,
    amplitude: 140,
    baseHeight: 500
};

/**
 * INIT
 */
export function initTerrain() {
    // placeholder hook (not used yet)
}

/**
 * GENERATE TERRAIN
 */
export function generateTerrain(level = 1) {
    const points = [];
    const pads = [];

    const width = 6000; // long scrolling map

    let x = 0;
    let y = TERRAIN.baseHeight;

    let lastPadIndex = 0;

    while (x < width) {

        // smooth random walk (terrain noise)
        y += (Math.random() - 0.5) * TERRAIN.amplitude;

        // clamp terrain height
        y = Math.max(200, Math.min(900, y));

        points.push({ x, y });

        x += TERRAIN.widthStep;
    }

    // create landing pads
    const padCount = 3 + Math.floor(level / 2);

    for (let i = 0; i < padCount; i++) {
        const index = Math.floor(Math.random() * (points.length - 5)) + 2;

        const base = points[index];

        const width = Math.max(60, 140 - level * 10);

        pads.push({
            x: base.x,
            y: base.y,
            width
        });
    }

    return {
        points,
        pads
    };
}

/**
 * IMPROVED TERRAIN GENERATION (smoothed + difficulty scaling)
 */
export function generateTerrain(level = 1) {
    const points = [];
    const pads = [];

    const width = 6000;

    const step = 70;
    const amplitude = 120 + level * 8; // harder each level
    const baseHeight = 500;

    let x = 0;
    let y = baseHeight;

    // generate raw terrain
    const raw = [];

    while (x <= width) {
        y += (Math.random() - 0.5) * amplitude;

        // clamp to keep playable range
        y = Math.max(180, Math.min(950, y));

        raw.push({ x, y });

        x += step;
    }

    // smoothing pass (important for gameplay feel)
    for (let i = 0; i < raw.length; i++) {
        const prev = raw[i - 1] || raw[i];
        const curr = raw[i];
        const next = raw[i + 1] || raw[i];

        const smoothY = (prev.y + curr.y + next.y) / 3;

        points.push({
            x: curr.x,
            y: smoothY
        });
    }

    /**
     * CREATE LANDING PADS ON FLAT AREAS
     */
    const padCount = 3 + Math.floor(level / 2);
    const padWidthBase = Math.max(50, 140 - level * 12);

    let attempts = 0;

    while (pads.length < padCount && attempts < 1000) {
        attempts++;

        const index = Math.floor(Math.random() * (points.length - 10)) + 5;

        const p1 = points[index];
        const p2 = points[index + 1];

        // only place pads on relatively flat areas
        if (Math.abs(p1.y - p2.y) < 5) {

            const width = padWidthBase + Math.random() * 40;

            pads.push({
                x: p1.x,
                y: p1.y,
                width
            });
        }
    }

    return normalizeTerrain(points, pads);
}

/**
 * NORMALIZE OUTPUT FORMAT FOR ENGINE
 */
function normalizeTerrain(points, pads) {
    return {
        points,
        pads
    };
}

/**
 * OPTIONAL DEBUG / SAFE SPAWN POINT
 */
export function getSafeSpawnPoint(terrain) {
    if (!terrain || !terrain.points) {
        return { x: 200, y: 200 };
    }

    // find highest safe flat area
    let best = terrain.points[0];

    for (let i = 1; i < terrain.points.length - 1; i++) {
        const a = terrain.points[i];
        const b = terrain.points[i + 1];

        const flat = Math.abs(a.y - b.y) < 2;

        if (flat && a.y < best.y) {
            best = a;
        }
    }

    return {
        x: best.x,
        y: best.y - 200
    };
}

/**
 * EXPORT FOR COMPATIBILITY
 */
export function initTerrain() {
    // placeholder for future biome system
}
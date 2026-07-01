
/**
 * GLOBAL PARTICLE STORAGE
 */
const particles = [];

/**
 * INIT
 */
export function initParticles() {
    window.__particles = particles;
}

/**
 * CREATE PARTICLE
 */
function createParticle(x, y, vx, vy, life, color) {
    return {
        x,
        y,
        vx,
        vy,
        life,
        maxLife: life,
        color
    };
}

/**
 * UPDATE PARTICLES
 */
export function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;

        p.vx *= 0.98;
        p.vy *= 0.98;

        p.life -= dt;

        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

/**
 * THRUST PARTICLES (ENGINE FLAME)
 */
export function spawnThrustParticles(x, y, angle) {
    for (let i = 0; i < 3; i++) {
        const spread = (Math.random() - 0.5) * 0.6;

        const speed = 2 + Math.random() * 2;

        particles.push(
            createParticle(
                x,
                y,
                Math.sin(angle + spread) * -speed,
                Math.cos(angle + spread) * speed,
                0.4 + Math.random() * 0.3,
                "rgba(255,150,0,1)"
            )
        );
    }
}

/**
 * EXPLOSION PARTICLES
 */
export function spawnExplosion(x, y) {
    for (let i = 0; i < 25; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4;

        particles.push(
            createParticle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                1 + Math.random(),
                "rgba(255,80,0,1)"
            )
        );
    }
}

/**
 * SIMPLE STAR DUST (optional ambient effect)
 */
export function spawnStarDust(x, y) {
    particles.push(
        createParticle(
            x,
            y,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            2,
            "rgba(255,255,255,0.6)"
        )
    );
}
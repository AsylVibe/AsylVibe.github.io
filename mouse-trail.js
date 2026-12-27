(function () {
    "use strict";

    const canvas = document.querySelector(".mouse-trail");
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!canvas || !canvas.getContext) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    // Reuse one soft glow image instead of drawing a gradient for every particle.
    const glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const glowContext = glow.getContext("2d");
    if (!glowContext) return;
    const gradient = glowContext.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(221, 251, 255, 0.95)");
    gradient.addColorStop(0.18, "rgba(137, 224, 247, 0.65)");
    gradient.addColorStop(0.5, "rgba(92, 180, 232, 0.22)");
    gradient.addColorStop(1, "rgba(92, 180, 232, 0)");
    glowContext.fillStyle = gradient;
    glowContext.fillRect(0, 0, 64, 64);

    const particles = [];
    const maxParticles = 90;
    let enabled = false;
    let frame = 0;
    let lastTime = 0;
    let lastPoint = null;
    let pendingPoint = null;
    let width = 0;
    let height = 0;

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        const scale = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
    }

    function clear() {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        lastPoint = pendingPoint = null;
        particles.length = 0;
        context.clearRect(0, 0, width, height);
    }

    function addParticle(x, y) {
        if (particles.length >= maxParticles) particles.shift();
        particles.push({
            x: x + (Math.random() - 0.5) * 5,
            y: y + (Math.random() - 0.5) * 5,
            driftX: (Math.random() - 0.5) * 16,
            driftY: (Math.random() - 0.5) * 16,
            size: 10 + Math.random() * 17,
            opacity: 0.35 + Math.random() * 0.35,
            age: 0,
            life: 0.35 + Math.random() * 0.3
        });
    }

    function animate(time) {
        const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
        lastTime = time;

        // Fill gaps between mouse events so fast movements still form a trail.
        if (pendingPoint) {
            const from = lastPoint || pendingPoint;
            const dx = pendingPoint.x - from.x;
            const dy = pendingPoint.y - from.y;
            const distance = Math.hypot(dx, dy);
            const steps = Math.min(12, Math.max(1, Math.ceil(distance / 9)));
            for (let i = 1; i <= steps; i++) {
                const part = i / steps;
                addParticle(from.x + dx * part, from.y + dy * part);
            }
            lastPoint = pendingPoint;
            pendingPoint = null;
        }

        context.clearRect(0, 0, width, height);
        for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];
            particle.age += delta;
            if (particle.age >= particle.life) {
                particles.splice(i, 1);
                continue;
            }
            const progress = particle.age / particle.life;
            particle.x += particle.driftX * delta;
            particle.y += particle.driftY * delta;
            const size = particle.size * (1 - progress * 0.55);
            context.globalAlpha = particle.opacity * (1 - progress) ** 2;
            context.drawImage(glow, particle.x - size / 2, particle.y - size / 2, size, size);
        }
        context.globalAlpha = 1;

        if (particles.length || pendingPoint) {
            frame = requestAnimationFrame(animate);
        } else {
            frame = 0;
            lastTime = 0;
            lastPoint = null;
        }
    }

    function updateAvailability() {
        enabled = desktop.matches && navigator.maxTouchPoints === 0 && !document.hidden;
        canvas.classList.toggle("is-enabled", enabled);
        clear();
        if (enabled) resize();
    }

    window.addEventListener("pointermove", function (event) {
        if (!enabled || event.pointerType !== "mouse") return;
        pendingPoint = { x: event.clientX, y: event.clientY };
        if (!frame) frame = requestAnimationFrame(animate);
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
        lastPoint = null;
        pendingPoint = null;
    });
    window.addEventListener("blur", clear);
    window.addEventListener("resize", function () {
        if (enabled) { clear(); resize(); }
    });
    document.addEventListener("visibilitychange", updateAvailability);
    desktop.addEventListener("change", updateAvailability);
    updateAvailability();
})();

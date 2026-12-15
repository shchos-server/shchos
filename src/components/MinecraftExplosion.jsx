import { useEffect, useRef } from "react";

export function MinecraftExplosion() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationFrame;
    let state = "idle";
    let startTime = 0;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const plankSize = 64;
    const tntSize = 112;
    const explosionMaxRadius = Math.max(
      280,
      width * (window.innerWidth <= 768 ? 0.35 : 0.5),
    );

    let particles = [];
    let removedPlanks = new Set();

    // Load textures
    const oakTexture = new Image();
    oakTexture.src = "/textures/oakplanks.png";

    const tntTexture = new Image();
    tntTexture.src = "/textures/tnt.png";

    const explosionTexture = new Image();
    explosionTexture.src = "/textures/explosion.png";

    const explosionX = () => width / 2;
    const explosionY = () => height / 2;

    // Resize canvas to section
    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      dpr = window.devicePixelRatio || 1;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.imageSmoothingEnabled = false;

      draw();
    }

    // Draw square oak plank texture
    function drawPlank(x, y, size) {
      if (!oakTexture.complete || !oakTexture.naturalWidth) return;

      ctx.drawImage(oakTexture, x, y, size, size);
    }

    // Draw larger TNT texture
    function drawTNT(x, y, size, flashing) {
      if (!tntTexture.complete || !tntTexture.naturalWidth) return;

      ctx.save();

      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 6;

      if (flashing) {
        ctx.filter = "brightness(0) invert(1)";
      }

      ctx.drawImage(tntTexture, x, y, size, size);

      ctx.restore();
    }

    // Create explosion particles
    function createParticles() {
      particles = [];

      const cx = explosionX();
      const cy = explosionY();

      const isMobile = window.innerWidth <= 768;
      const radiusX = explosionMaxRadius * (isMobile ? 1 : 1.5);
      const radiusY = explosionMaxRadius;

      // Create particles randomly across the entire explosion area
      for (let i = 0; i < 40; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.sqrt(Math.random());

        const x = cx + Math.cos(angle) * distance * radiusX;
        const y = cy + Math.sin(angle) * distance * radiusY;

        particles.push({
          x,
          y,
          size: 40 + Math.random() * 50,
          life: 1,
          maxLife: 0.3 + Math.random() * 0.5,
        });
      }
    }

    // Render particles
    function drawParticles(delta) {
      particles.forEach((particle) => {
        particle.life -= (delta * 0.016) / (particle.maxLife * 16);

        if (particle.life <= 0) return;

        if (!explosionTexture.complete || !explosionTexture.naturalWidth) {
          return;
        }

        const frame = Math.min(15, Math.floor((1 - particle.life) * 16));

        const frameSize = 32;

        ctx.save();

        ctx.globalAlpha = particle.life;

        ctx.drawImage(
          explosionTexture,
          frame * frameSize,
          320,
          frameSize,
          frameSize,
          particle.x - particle.size / 2,
          particle.y - particle.size / 2,
          particle.size,
          particle.size,
        );

        ctx.restore();
      });

      particles = particles.filter((particle) => particle.life > 0);
    }

    // Render wall
    function drawWall(radius) {
      const cols = Math.ceil(width / plankSize);
      const rows = Math.ceil(height / plankSize);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * plankSize;
          const y = row * plankSize;

          const cx = x + plankSize / 2;
          const cy = y + plankSize / 2;

          const dx = cx - explosionX();
          const dy = cy - explosionY();

          const isMobile = window.innerWidth <= 768;

          const horizontalRadius = isMobile ? radius : radius * 1.5;

          const verticalRadius = radius;

          const insideExplosion =
            (dx * dx) / (horizontalRadius * horizontalRadius) +
              (dy * dy) / (verticalRadius * verticalRadius) <
            1;

          // Remove planks instantly
          if (state === "exploding" && insideExplosion) {
            continue;
          }

          // Remove planks that were clicked after the explosion
          if (removedPlanks.has(`${col},${row}`)) {
            continue;
          }

          drawPlank(x, y, plankSize);
        }
      }
    }

    // Main animation render
    function draw() {
      ctx.clearRect(0, 0, width, height);

      let radius = 0;

      if (state === "exploding") {
        const elapsed = performance.now() - startTime;

        radius = Math.min(explosionMaxRadius, elapsed * 2.5);
      }

      // Wall
      drawWall(radius);

      // TNT
      if (state === "idle" || state === "igniting") {
        const x = explosionX() - tntSize / 2;
        const y = explosionY() - tntSize / 2;

        const flashing =
          state === "igniting" &&
          Math.floor((performance.now() - startTime) / 150) % 2 === 0;

        drawTNT(x, y, tntSize, flashing);
      }

      // Explosion flash and particles
      if (state === "exploding") {
        const elapsed = performance.now() - startTime;

        if (elapsed < 100) {
          ctx.fillStyle = "rgba(255,255,255,0.8)";

          ctx.beginPath();

          ctx.arc(explosionX(), explosionY(), 80, 0, Math.PI * 2);

          ctx.fill();
        }

        drawParticles(1);
      }

      if (state !== "idle") {
        animationFrame = requestAnimationFrame(draw);
      }
    }

    // Ignite TNT
    function ignite() {
      if (state !== "idle") return;

      state = "igniting";
      startTime = performance.now();

      function ignitionLoop() {
        const elapsed = performance.now() - startTime;

        if (elapsed >= 1200) {
          state = "exploding";
          startTime = performance.now();

          createParticles();

          draw();
          return;
        }

        draw();

        animationFrame = requestAnimationFrame(ignitionLoop);
      }

      ignitionLoop();
    }

    // Click detection
    function handleClick(event) {
      const rect = canvas.getBoundingClientRect();

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Before explosion: only allow clicking TNT
      if (state === "idle") {
        const tntX = explosionX() - tntSize / 2;
        const tntY = explosionY() - tntSize / 2;

        if (
          x >= tntX &&
          x <= tntX + tntSize &&
          y >= tntY &&
          y <= tntY + tntSize
        ) {
          ignite();
        }

        return;
      }

      // Planks can only be removed after the explosion
      if (state !== "exploding") return;

      const col = Math.floor(x / plankSize);
      const row = Math.floor(y / plankSize);

      removedPlanks.add(`${col},${row}`);

      draw();
    }

    // Texture loading
    oakTexture.onload = resizeCanvas;
    tntTexture.onload = resizeCanvas;

    canvas.addEventListener("click", handleClick);
    window.addEventListener("explodeTNT", ignite);

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);

    resizeCanvas();

    return () => {
      cancelAnimationFrame(animationFrame);

      observer.disconnect();

      canvas.removeEventListener("click", handleClick);
      window.removeEventListener("explodeTNT", ignite);

      oakTexture.onload = null;
      tntTexture.onload = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        imageRendering: "pixelated",
        cursor: "pointer",
        zIndex: 10,
      }}
    />
  );
}

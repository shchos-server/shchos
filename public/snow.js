(() => {
  const scriptUrl = document.currentScript.src;
  const textureUrl = new URL("./snow.png", scriptUrl);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "99999",
  });

  document.body.appendChild(canvas);

  const texture = new Image();

  const SCALE = 3;
  const SPEED = 0.8;

  let offset = 0;
  let width = 0;
  let height = 0;
  let animationId;

  const tileWidth = 64 * SCALE;
  const tileHeight = 256 * SCALE;

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;
    offset = (offset + SPEED) % tileHeight;

    for (let x = 0; x < width; x += tileWidth) {
      for (let y = -tileHeight + offset; y < height; y += tileHeight) {
        ctx.drawImage(texture, x, y, tileWidth, tileHeight);
      }
    }

    animationId = requestAnimationFrame(animate);
  };

  texture.onload = () => {
    resize();
    animate();
  };

  texture.onerror = () => {
    console.error("Minecraft snow texture failed to load.");
  };

  window.addEventListener("resize", resize);

  texture.src = textureUrl.href;
})();

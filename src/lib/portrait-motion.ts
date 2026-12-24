import { faceRows, glyphRamp } from "@/data/signal-face";

// Work in a fixed coordinate system so the effect costs the same at every DPR.
const size = 560;
const center = size / 2;
const stepX = 4;
const stepY = 4.65;
const tile = 6;

function buildField() {
  // Rasterize each character once, with a second bank for the highlights.
  const atlas = document.createElement("canvas");
  atlas.width = glyphRamp.length * tile * 2;
  atlas.height = tile * 4;
  const brush = atlas.getContext("2d")!;
  brush.font = "bold 12px monospace";
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  for (let level = 1; level < glyphRamp.length; level++) {
    const light = level / (glyphRamp.length - 1);
    for (let bank = 0; bank < 2; bank++) {
      brush.fillStyle = bank ? "#e0ffa8" : `rgba(185, 246, 114, ${0.25 + light ** 1.65 * 0.75})`;
      brush.fillText(glyphRamp.charAt(level), (level + 0.5) * tile * 2, (bank + 0.5) * tile * 2);
    }
  }

  const pixels = faceRows.flatMap((line, row) => Array.from(line, (glyph, column) => {
    const level = glyphRamp.indexOf(glyph);
    const x = (column - 56) * stepX + center;
    const y = (row - faceRows.length / 2) * stepY + center;
    const seed = (row * 137 + column * 73 + row * column * 23) % 997 / 997;
    const angle = seed * 2 * Math.PI;
    return {
      x, y, level, seed,
      dx: Math.cos(angle) * (32 + (column * 31 % 99)),
      dy: Math.sin(angle) * (25 + (row * 47 % 96)),
    };
  }).filter(({ level }) => level > 0));

  const still = document.createElement("canvas");
  still.width = still.height = size * 2;
  const context = still.getContext("2d")!;
  function stamp(ctx: CanvasRenderingContext2D, level: number, x: number, y: number, bright: boolean) {
    ctx.drawImage(atlas, level * tile * 2, bright ? tile * 2 : 0, tile * 2, tile * 2,
      Math.round(x * 2), Math.round(y * 2), tile * 2, tile * 2);
  }
  for (const point of pixels) stamp(context, point.level, point.x, point.y, false);
  return { still, stamp, pixels };
}

// The two portrait sizes share one glyph atlas and settled canvas.
let sharedField: ReturnType<typeof buildField> | undefined;

export function animatePortrait(
  canvas: HTMLCanvasElement,
  scatter: boolean,
  reduced: boolean,
) {
  const ctx = canvas.getContext("2d");
  const parent = canvas.parentElement;
  if (!ctx || !parent) return;
  const context = ctx;
  const figure = parent;

  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  // Pre-filter the settled field once per visible size. Repeatedly resampling
  // the full field at high quality is expensive on software-backed canvas.
  const background = document.createElement("canvas");
  let needsResize = true;

  function resolution() {
    return Math.max(1, Math.min(size * 2, Math.round(figure.clientWidth * window.devicePixelRatio)));
  }

  function resize() {
    const target = resolution();
    if (background.width === target) return;
    needsResize = true;
    requestDraw();
  }

  function prepare(still: HTMLCanvasElement) {
    const width = resolution();
    canvas.width = canvas.height = width;
    background.width = background.height = width;
    const cache = background.getContext("2d")!;
    cache.imageSmoothingQuality = "high";
    cache.drawImage(still, 0, 0, width, width);
    const scale = width / (size * 2);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    needsResize = false;
  }

  let frame = 0;
  let visible = false;
  let start = -1;
  let last = 0;
  let assembling = !reduced;
  let targetX = center;
  let targetY = center;
  let x = center;
  let y = center;
  let strength = 0;
  let targetStrength = 0;

  function draw(now: number) {
    frame = 0;
    const field = (sharedField ??= buildField());
    if (needsResize) prepare(field.still);
    if (start < 0) start = now;
    const elapsed = now - start;
    const dt = Math.min(64, now - last);
    last = now;
    const follow = 1 - Math.exp(-dt / 44);
    x += (targetX - x) * follow;
    y += (targetY - y) * follow;
    strength += (targetStrength - strength) * (1 - Math.exp(-dt / (targetStrength ? 68 : 142)));
    if (Math.abs(strength - targetStrength) < 0.005) strength = targetStrength;

    const duration = scatter ? 1050 : 1760;
    if (elapsed >= duration) assembling = false;
    context.clearRect(0, 0, size * 2, size * 2);

    // Copy settled pixels as one image. Only the assembling band or lens area
    // needs individual glyph draws while a pointer is moving.
    const front = assembling ? size * elapsed / duration : size;
    const settled = assembling ? Math.max(0, front - 64) : size;
    if (settled) {
      const height = Math.round(background.height * settled / size);
      context.drawImage(background, 0, 0, background.width, height, 0, 0, size * 2, settled * 2);
    }
    const radius = scatter ? 176 : 95;
    if (strength) {
      context.save();
      if (!assembling) {
        // Clip the redraw to the lens so its boundary never double-stamps a glyph.
        context.beginPath();
        context.arc(x * 2, y * 2, radius * 2, 0, Math.PI * 2);
        context.clip();
      }
      context.clearRect((x - radius) * 2, (y - radius) * 2, radius * 4, radius * 4);
    }

    if (assembling || strength) {
      for (const point of field.pixels) {
        const dx = point.x - x;
        const dy = point.y - y;
        const inLens = strength && Math.abs(dx) < radius + tile && Math.abs(dy) < radius + tile;
        if (point.y < settled - tile && !inLens) continue;
        const progress = Math.min(1, (front - point.y + 60 - point.seed * 72) / 46);
        if (progress <= 0) continue;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const light = strength * Math.max(0, 1 - distance / (radius - tile));
        const scatterAmount = (1 - progress) + (scatter ? light * 1.55 : 0);
        const warp = light * (scatter ? 0.32 : 0.42);
        const px = point.x + point.dx * scatterAmount + dx * warp;
        const py = point.y + point.dy * scatterAmount + dy * warp;
        if (scatterAmount > 0.28) {
          context.fillStyle = point.seed > 0.62 ? "#caff85" : "#76974e";
          context.fillRect(px * 2, py * 2, 2.5, 2.5);
        } else {
          field.stamp(context, point.level, px, py, light > point.seed * 0.85 + 0.07);
        }
      }
    }

    if (strength) context.restore();
    if (!canvas.dataset.rendered) canvas.dataset.rendered = "true";
    const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.35;
    if (assembling || strength !== targetStrength || (moving && strength)) requestDraw();
  }

  function requestDraw() {
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function move(event: PointerEvent) {
    if (reduced || event.pointerType !== "mouse" || !fine.matches) return;
    const rect = figure.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width * size;
    targetY = (event.clientY - rect.top) / rect.height * size;
    if (strength === 0) {
      x = targetX;
      y = targetY;
    }
    targetStrength = 1;
    requestDraw();
  }

  function reset() {
    targetStrength = 0;
    requestDraw();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    targetStrength = strength = 0;
    if (start >= 0) assembling = false;
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) requestDraw();
    else stop();
  });
  const dimensions = new ResizeObserver(resize);
  dimensions.observe(canvas);
  observer.observe(canvas);
  const replay = () => {
    if (reduced) return;
    start = -1;
    assembling = true;
    requestDraw();
  };
  const network = figure.closest(".signal-network");
  network?.addEventListener("signal-replay", replay);
  const onVisibility = () => document.hidden ? stop() : requestDraw();
  document.addEventListener("visibilitychange", onVisibility);
  figure.addEventListener("pointermove", move);
  figure.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);
  fine.addEventListener("change", reset);
  return () => {
    stop();
    dimensions.disconnect();
    observer.disconnect();
    network?.removeEventListener("signal-replay", replay);
    document.removeEventListener("visibilitychange", onVisibility);
    figure.removeEventListener("pointermove", move);
    figure.removeEventListener("pointerleave", reset);
    window.removeEventListener("blur", reset);
    fine.removeEventListener("change", reset);
  };
}

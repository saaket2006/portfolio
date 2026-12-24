"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { bundledProfilePhoto, type ProfilePhoto } from "@/data/profile-photo";

export function SignalPortrait({ photo, name, eager = false }: { photo: ProfilePhoto; name: string; eager?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderedSource, setRenderedSource] = useState<string>();

  useEffect(() => {
    const image = new window.Image();
    image.onload = () => {
      const display = canvasRef.current?.getContext("2d");
      const sample = document.createElement("canvas");
      const context = sample.getContext("2d");
      if (!display || !context) return;

      const columns = 88;
      const rows = 62;
      const glyphs = ".:-=+*#%@";
      sample.width = columns;
      sample.height = rows;
      const bundled = photo.src === bundledProfilePhoto.src;
      const crop = bundled
        ? { x: 285, y: 28, width: 610, height: 635 }
        : { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight };
      const scale = Math.min((columns * 5 * 0.8) / crop.width, (rows * 7 * 0.9) / crop.height);
      const width = crop.width * scale / 5;
      const height = crop.height * scale / 7;
      context.drawImage(image, crop.x, crop.y, crop.width, crop.height, (columns - width) / 2, (rows - height) / 2, width, height);
      const { data } = context.getImageData(0, 0, columns, rows);

      display.clearRect(0, 0, columns * 5, rows * 7);
      display.font = "7px monospace";
      display.textBaseline = "top";
      for (let index = 0; index < columns * rows; index += 1) {
        const pixel = index * 4;
        const alpha = (data[pixel + 3] ?? 0) / 255;
        if (alpha < 0.2) continue;
        const light = ((data[pixel] ?? 0) * 0.24 + (data[pixel + 1] ?? 0) * 0.66 + (data[pixel + 2] ?? 0) * 0.1) / 255;
        const edgeFade = bundled ? Math.min(1, (rows * 0.94 - Math.floor(index / columns)) / 9) : 1;
        const strength = Math.min(1, 0.15 + light * 1.12) * alpha * Math.max(0, edgeFade);
        display.fillStyle = `rgba(198, 245, 132, ${strength})`;
        const glyph = glyphs.charAt(Math.round(light * (glyphs.length - 1)));
        display.fillText(glyph, (index % columns) * 5, Math.floor(index / columns) * 7);
      }
      setRenderedSource(photo.src);
    };
    image.src = photo.src;
    return () => { image.onload = null; };
  }, [photo.src]);

  const ready = renderedSource === photo.src;
  return (
    <figure className="signal-portrait" aria-label={`Portrait of ${name}`}>
      <div className="signal-portrait__orbit" aria-hidden="true" />
      <Image
        src={photo.src}
        alt=""
        fill
        loading={eager ? "eager" : "lazy"}
        unoptimized={photo.src.startsWith("/api/media/")}
        sizes="(max-width: 760px) 85vw, 46vw"
        className={ready ? "signal-portrait__fallback is-ready" : "signal-portrait__fallback"}
      />
      <canvas ref={canvasRef} width={440} height={434} aria-hidden="true" />
    </figure>
  );
}

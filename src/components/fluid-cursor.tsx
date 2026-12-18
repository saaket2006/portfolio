"use client";

import { useEffect, useRef } from "react";

const SIM_RESOLUTION = 128;
const DYE_RESOLUTION = 1024;
const VELOCITY_DISSIPATION = 0.982;
const DENSITY_DISSIPATION = 0.991;
const PRESSURE_ITERATIONS = 20;
const PRESSURE_CLEAR = 0.8;
const CURL_STRENGTH = 6;
const SPLAT_FORCE = 2600;
const MOVE_SPLAT_RADIUS = 0.0013;
const CLICK_SPLAT_RADIUS = 0.0031;
const IDLE_SLEEP_MS = 6000;

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  swap: () => void;
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  switch (i % 6) {
    case 0:
      return [v, t, p];
    case 1:
      return [q, v, p];
    case 2:
      return [p, v, t];
    case 3:
      return [p, q, v];
    case 4:
      return [t, p, v];
    default:
      return [v, p, q];
  }
}

export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const extColorBufferFloat = gl.getExtension("EXT_color_buffer_float");
    if (!extColorBufferFloat) return;
    gl.getExtension("OES_texture_float_linear");

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const createProgram = (vertexSrc: string, fragmentSrc: string) => {
      const vs = compileShader(gl.VERTEX_SHADER, vertexSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fragmentSrc);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }
      return program;
    };

    const baseVertexShader = `#version 300 es
      in vec2 aPosition;
      out vec2 vUv;
      out vec2 vL;
      out vec2 vR;
      out vec2 vT;
      out vec2 vB;
      uniform vec2 texelSize;
      void main () {
        vUv = aPosition * 0.5 + 0.5;
        vL = vUv - vec2(texelSize.x, 0.0);
        vR = vUv + vec2(texelSize.x, 0.0);
        vT = vUv + vec2(0.0, texelSize.y);
        vB = vUv - vec2(0.0, texelSize.y);
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const displayShaderSource = `#version 300 es
      precision highp float;
      in vec2 vUv;
      uniform sampler2D uTexture;
      out vec4 fragColor;
      void main () {
        vec3 c = texture(uTexture, vUv).rgb;
        float maxC = max(c.r, max(c.g, c.b));
        float alpha = clamp(smoothstep(0.008, 0.45, maxC) * 0.78 + maxC * 0.14, 0.0, 0.86);
        vec3 hueColor = maxC > 0.0001 ? c / maxC : vec3(1.0);
        vec3 finalColor = mix(vec3(1.0), hueColor, clamp(0.42 + maxC * 0.58, 0.0, 1.0));
        fragColor = vec4(finalColor * alpha, alpha);
      }
    `;

    const splatShaderSource = `#version 300 es
      precision highp float;
      in vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec3 color;
      uniform vec2 point;
      uniform float radius;
      out vec4 fragColor;
      void main () {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        vec3 base = texture(uTarget, vUv).xyz;
        fragColor = vec4(base + splat, 1.0);
      }
    `;

    const advectionShaderSource = `#version 300 es
      precision highp float;
      in vec2 vUv;
      uniform sampler2D uVelocity;
      uniform sampler2D uSource;
      uniform vec2 texelSize;
      uniform float dt;
      uniform float dissipation;
      out vec4 fragColor;
      void main () {
        vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
        vec4 result = texture(uSource, coord);
        float decay = 1.0 + (1.0 - dissipation) * dt * 60.0;
        fragColor = result / decay;
      }
    `;

    const divergenceShaderSource = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      out vec4 fragColor;
      void main () {
        float L = texture(uVelocity, vL).x;
        float R = texture(uVelocity, vR).x;
        float T = texture(uVelocity, vT).y;
        float B = texture(uVelocity, vB).y;
        float div = 0.5 * (R - L + T - B);
        fragColor = vec4(div, 0.0, 0.0, 1.0);
      }
    `;

    const curlShaderSource = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      out vec4 fragColor;
      void main () {
        float L = texture(uVelocity, vL).y;
        float R = texture(uVelocity, vR).y;
        float T = texture(uVelocity, vT).x;
        float B = texture(uVelocity, vB).x;
        float vorticity = R - L - T + B;
        fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
      }
    `;

    const vorticityShaderSource = `#version 300 es
      precision highp float;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uVelocity;
      uniform sampler2D uCurl;
      uniform float curl;
      uniform float dt;
      out vec4 fragColor;
      void main () {
        float L = texture(uCurl, vL).x;
        float R = texture(uCurl, vR).x;
        float T = texture(uCurl, vT).x;
        float B = texture(uCurl, vB).x;
        float C = texture(uCurl, vUv).x;
        vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        force /= length(force) + 0.0001;
        force *= curl * C;
        force.y *= -1.0;
        vec2 velocity = texture(uVelocity, vUv).xy;
        velocity += force * dt;
        fragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
      }
    `;

    const pressureShaderSource = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uPressure;
      uniform sampler2D uDivergence;
      out vec4 fragColor;
      void main () {
        float L = texture(uPressure, vL).x;
        float R = texture(uPressure, vR).x;
        float T = texture(uPressure, vT).x;
        float B = texture(uPressure, vB).x;
        float divergence = texture(uDivergence, vUv).x;
        float pressure = (L + R + B + T - divergence) * 0.25;
        fragColor = vec4(pressure, 0.0, 0.0, 1.0);
      }
    `;

    const gradientSubtractShaderSource = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      in vec2 vL;
      in vec2 vR;
      in vec2 vT;
      in vec2 vB;
      uniform sampler2D uPressure;
      uniform sampler2D uVelocity;
      out vec4 fragColor;
      void main () {
        float L = texture(uPressure, vL).x;
        float R = texture(uPressure, vR).x;
        float T = texture(uPressure, vT).x;
        float B = texture(uPressure, vB).x;
        vec2 velocity = texture(uVelocity, vUv).xy;
        velocity.xy -= vec2(R - L, T - B);
        fragColor = vec4(velocity, 0.0, 1.0);
      }
    `;

    const clearShaderSource = `#version 300 es
      precision mediump float;
      in vec2 vUv;
      uniform sampler2D uTexture;
      uniform float value;
      out vec4 fragColor;
      void main () {
        fragColor = value * texture(uTexture, vUv);
      }
    `;

    const displayProgram = createProgram(baseVertexShader, displayShaderSource);
    const splatProgram = createProgram(baseVertexShader, splatShaderSource);
    const advectionProgram = createProgram(
      baseVertexShader,
      advectionShaderSource,
    );
    const divergenceProgram = createProgram(
      baseVertexShader,
      divergenceShaderSource,
    );
    const curlProgram = createProgram(baseVertexShader, curlShaderSource);
    const vorticityProgram = createProgram(
      baseVertexShader,
      vorticityShaderSource,
    );
    const pressureProgram = createProgram(
      baseVertexShader,
      pressureShaderSource,
    );
    const gradientProgram = createProgram(
      baseVertexShader,
      gradientSubtractShaderSource,
    );
    const clearProgram = createProgram(baseVertexShader, clearShaderSource);

    if (
      !displayProgram ||
      !splatProgram ||
      !advectionProgram ||
      !divergenceProgram ||
      !curlProgram ||
      !vorticityProgram ||
      !pressureProgram ||
      !gradientProgram ||
      !clearProgram
    ) {
      return;
    }

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW,
    );

    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW,
    );

    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (target: FBO | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const createFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number,
    ): FBO | null => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!texture || !fbo) return null;

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        w,
        h,
        0,
        format,
        type,
        null,
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return { texture, fbo, width: w, height: h };
    };

    const createDoubleFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      filter: number,
    ): DoubleFBO | null => {
      const fbo1 = createFBO(w, h, internalFormat, format, type, filter);
      const fbo2 = createFBO(w, h, internalFormat, format, type, filter);
      if (!fbo1 || !fbo2) return null;

      return {
        read: fbo1,
        write: fbo2,
        swap() {
          const temp = this.read;
          this.read = this.write;
          this.write = temp;
        },
      };
    };

    const getResolution = (resolution: number) => {
      let aspectRatio = gl.drawingBufferWidth / gl.drawingBufferHeight;
      if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
      const min = Math.round(resolution);
      const max = Math.round(resolution * aspectRatio);
      return gl.drawingBufferWidth > gl.drawingBufferHeight
        ? { width: max, height: min }
        : { width: min, height: max };
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        return true;
      }
      return false;
    };

    resizeCanvas();

    const simRes = getResolution(SIM_RESOLUTION);
    const dyeRes = getResolution(DYE_RESOLUTION);

    const dye = createDoubleFBO(
      dyeRes.width,
      dyeRes.height,
      gl.RGBA16F,
      gl.RGBA,
      gl.HALF_FLOAT,
      gl.LINEAR,
    );
    const velocity = createDoubleFBO(
      simRes.width,
      simRes.height,
      gl.RG16F,
      gl.RG,
      gl.HALF_FLOAT,
      gl.LINEAR,
    );
    const divergence = createFBO(
      simRes.width,
      simRes.height,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );
    const curl = createFBO(
      simRes.width,
      simRes.height,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );
    const pressure = createDoubleFBO(
      simRes.width,
      simRes.height,
      gl.R16F,
      gl.RED,
      gl.HALF_FLOAT,
      gl.NEAREST,
    );

    if (!dye || !velocity || !divergence || !curl || !pressure) return;

    // Continuous hue state (cycles smoothly along strokes, jumps distinctly on click).
    let hue = 0.88;
    let lastX = -1;
    let lastY = -1;
    let pendingDx = 0;
    let pendingDy = 0;
    let pointerX = 0;
    let pointerY = 0;
    let moved = false;
    const pendingClicks: Array<{ x: number; y: number }> = [];

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: readonly [number, number, number],
      radius: number,
    ) => {
      gl.useProgram(splatProgram);
      gl.uniform1i(gl.getUniformLocation(splatProgram, "uTarget"), 0);
      gl.uniform1f(
        gl.getUniformLocation(splatProgram, "aspectRatio"),
        canvas.width / canvas.height,
      );
      gl.uniform2f(gl.getUniformLocation(splatProgram, "point"), x, y);
      gl.uniform3f(gl.getUniformLocation(splatProgram, "color"), dx, dy, 0.0);
      gl.uniform1f(gl.getUniformLocation(splatProgram, "radius"), radius);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(gl.getUniformLocation(splatProgram, "uTarget"), 0);
      gl.uniform3f(
        gl.getUniformLocation(splatProgram, "color"),
        color[0],
        color[1],
        color[2],
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
      blit(dye.write);
      dye.swap();
    };

    let lastTime = performance.now();
    let lastActivityTime = lastTime;
    let rafId = 0;
    let isRunning = false;

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isRunning = false;
    };

    const startLoop = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(step);
    };

    const wakeOnActivity = () => {
      lastActivityTime = performance.now();
      startLoop();
    };

    const handleMouseMove = (event: MouseEvent) => {
      wakeOnActivity();
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1.0 - (event.clientY - rect.top) / rect.height;

      if (lastX < 0) {
        lastX = x;
        lastY = y;
        return;
      }

      const aspect = rect.width / rect.height;
      const dx = (x - lastX) * (aspect > 1 ? aspect : 1);
      const dy = (y - lastY) * (aspect < 1 ? 1 / aspect : 1);

      lastX = x;
      lastY = y;
      pointerX = x;
      pointerY = y;
      pendingDx += dx;
      pendingDy += dy;
      moved = true;
    };

    const handleMouseDown = (event: MouseEvent) => {
      wakeOnActivity();
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1.0 - (event.clientY - rect.top) / rect.height;

      pendingClicks.push({ x, y });
      lastX = x;
      lastY = y;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        wakeOnActivity();
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("pointermove", wakeOnActivity, { passive: true });
    window.addEventListener("pointerdown", wakeOnActivity, { passive: true });
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const step = (now: number) => {
      if (document.hidden) {
        stopLoop();
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.016667);
      lastTime = now;

      resizeCanvas();

      gl.disable(gl.BLEND);

      while (pendingClicks.length > 0) {
        const click = pendingClicks.shift()!;
        // Jump to a visibly distinct hue and emit a symmetric radial color burst.
        hue = (hue + 0.34) % 1.0;
        const burstColor = hsvToRgb(hue, 0.92, 1.15);
        splat(click.x, click.y, 0, 0, burstColor, CLICK_SPLAT_RADIUS);
      }

      if (moved) {
        moved = false;
        const speed = Math.hypot(pendingDx, pendingDy);
        if (speed > 0.0004) {
          // Smoothly cycle hue within a single stroke to create layered pastel ribbons.
          hue = (hue + Math.min(0.035, 0.008 + speed * 0.28)) % 1.0;
          const strokeColor = hsvToRgb(hue, 0.88, 0.58);
          splat(
            pointerX,
            pointerY,
            pendingDx * SPLAT_FORCE,
            pendingDy * SPLAT_FORCE,
            strokeColor,
            MOVE_SPLAT_RADIUS,
          );
        }
        pendingDx = 0;
        pendingDy = 0;
      }

      // Curl
      gl.useProgram(curlProgram);
      gl.uniform2f(
        gl.getUniformLocation(curlProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(curlProgram, "uVelocity"), 0);
      blit(curl);

      // Vorticity
      gl.useProgram(vorticityProgram);
      gl.uniform2f(
        gl.getUniformLocation(vorticityProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(vorticityProgram, "uVelocity"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, curl.texture);
      gl.uniform1i(gl.getUniformLocation(vorticityProgram, "uCurl"), 1);
      gl.uniform1f(gl.getUniformLocation(vorticityProgram, "curl"), CURL_STRENGTH);
      gl.uniform1f(gl.getUniformLocation(vorticityProgram, "dt"), dt);
      blit(velocity.write);
      velocity.swap();

      // Divergence
      gl.useProgram(divergenceProgram);
      gl.uniform2f(
        gl.getUniformLocation(divergenceProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(divergenceProgram, "uVelocity"), 0);
      blit(divergence);

      // Clear pressure
      gl.useProgram(clearProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
      gl.uniform1i(gl.getUniformLocation(clearProgram, "uTexture"), 0);
      gl.uniform1f(
        gl.getUniformLocation(clearProgram, "value"),
        PRESSURE_CLEAR,
      );
      blit(pressure.write);
      pressure.swap();

      // Pressure solve
      gl.useProgram(pressureProgram);
      gl.uniform2f(
        gl.getUniformLocation(pressureProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, divergence.texture);
      gl.uniform1i(gl.getUniformLocation(pressureProgram, "uDivergence"), 1);
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
        gl.uniform1i(gl.getUniformLocation(pressureProgram, "uPressure"), 0);
        blit(pressure.write);
        pressure.swap();
      }

      // Gradient subtract
      gl.useProgram(gradientProgram);
      gl.uniform2f(
        gl.getUniformLocation(gradientProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pressure.read.texture);
      gl.uniform1i(gl.getUniformLocation(gradientProgram, "uPressure"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(gradientProgram, "uVelocity"), 1);
      blit(velocity.write);
      velocity.swap();

      // Advect velocity
      gl.useProgram(advectionProgram);
      gl.uniform2f(
        gl.getUniformLocation(advectionProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, "uVelocity"), 0);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, "uSource"), 0);
      gl.uniform1f(gl.getUniformLocation(advectionProgram, "dt"), dt);
      gl.uniform1f(
        gl.getUniformLocation(advectionProgram, "dissipation"),
        VELOCITY_DISSIPATION,
      );
      blit(velocity.write);
      velocity.swap();

      // Advect dye
      gl.uniform2f(
        gl.getUniformLocation(advectionProgram, "texelSize"),
        1 / velocity.read.width,
        1 / velocity.read.height,
      );
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, velocity.read.texture);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, "uVelocity"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, "uSource"), 1);
      gl.uniform1f(
        gl.getUniformLocation(advectionProgram, "dissipation"),
        DENSITY_DISSIPATION,
      );
      blit(dye.write);
      dye.swap();

      // Render to screen
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(displayProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dye.read.texture);
      gl.uniform1i(gl.getUniformLocation(displayProgram, "uTexture"), 0);
      blit(null);

      if (
        !moved &&
        pendingClicks.length === 0 &&
        now - lastActivityTime >= IDLE_SLEEP_MS
      ) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        stopLoop();
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    if (!document.hidden) {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("pointermove", wakeOnActivity);
      window.removeEventListener("pointerdown", wakeOnActivity);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      const textures = [
        dye.read.texture,
        dye.write.texture,
        velocity.read.texture,
        velocity.write.texture,
        divergence.texture,
        curl.texture,
        pressure.read.texture,
        pressure.write.texture,
      ];
      textures.forEach((t) => gl.deleteTexture(t));

      const fbos = [
        dye.read.fbo,
        dye.write.fbo,
        velocity.read.fbo,
        velocity.write.fbo,
        divergence.fbo,
        curl.fbo,
        pressure.read.fbo,
        pressure.write.fbo,
      ];
      fbos.forEach((f) => gl.deleteFramebuffer(f));

      gl.deleteBuffer(quadBuffer);
      gl.deleteBuffer(indexBuffer);
      [
        displayProgram,
        splatProgram,
        advectionProgram,
        divergenceProgram,
        curlProgram,
        vorticityProgram,
        pressureProgram,
        gradientProgram,
        clearProgram,
      ].forEach((p) => gl.deleteProgram(p));
    };
  }, []);

  return (
    <div className="pointer-events-none fixed top-0 left-0 z-0">
      <canvas ref={canvasRef} id="fluid" className="h-screen w-screen" />
    </div>
  );
}

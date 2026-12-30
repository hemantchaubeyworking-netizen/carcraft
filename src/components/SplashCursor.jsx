import { useEffect, useRef } from 'react';

/**
 * Strict warm watercolor / glowing smoke palette:
 *   Bright Yellow  #FFD54F -> (1.000, 0.835, 0.310)
 *   Golden Amber   #FFB300 -> (1.000, 0.702, 0.000)
 *   Vibrant Orange #FF7043 -> (1.000, 0.439, 0.263)
 *   Soft Coral-Red #FF5252 -> (1.000, 0.322, 0.322)
 */
const WARM_PALETTE = [
  [1.0, 213 / 255, 79 / 255],
  [1.0, 179 / 255, 0.0],
  [1.0, 112 / 255, 67 / 255],
  [1.0, 82 / 255, 82 / 255],
];

function sampleWarmColor(t) {
  const n = WARM_PALETTE.length;
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i0 = Math.floor(scaled) % n;
  const i1 = (i0 + 1) % n;
  const frac = scaled - Math.floor(scaled);
  // Smoothstep interpolation between adjacent warm hues
  const s = frac * frac * (3 - 2 * frac);
  const a = WARM_PALETTE[i0];
  const b = WARM_PALETTE[i1];
  return [
    a[0] + (b[0] - a[0]) * s,
    a[1] + (b[1] - a[1]) * s,
    a[2] + (b[2] - a[2]) * s,
  ];
}

function SplashCursor({
  simResolution = 128,
  dyeResolution = 512,
  densityDissipation = 1.15,
  velocityDissipation = 1.55,
  pressure = 0.8,
  pressureIterations = 16,
  curl = 28,
  splatRadius = 0.24,
  splatForce = 5200,
  maxOpacity = 0.38,
  zIndex = 999,
  paused = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect user reduced-motion preferences
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const config = {
      SIM_RESOLUTION: simResolution,
      DYE_RESOLUTION: dyeResolution,
      DENSITY_DISSIPATION: densityDissipation,
      VELOCITY_DISSIPATION: velocityDissipation,
      PRESSURE: pressure,
      PRESSURE_ITERATIONS: pressureIterations,
      CURL: curl,
      SPLAT_RADIUS: splatRadius,
      SPLAT_FORCE: splatForce,
      MAX_OPACITY: maxOpacity,
      PAUSED: paused,
    };

    const { gl, ext } = getWebGLContext(canvas);
    if (!gl || !ext || !ext.formatRGBA || !ext.formatRG || !ext.formatR) {
      return;
    }

    const hasLinear = ext.supportLinearFiltering;
    if (!hasLinear) {
      config.DYE_RESOLUTION = Math.min(config.DYE_RESOLUTION, 256);
    }

    const baseVertexShader = compileShader(
      gl,
      gl.VERTEX_SHADER,
      `
        precision highp float;
        attribute vec2 aPosition;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform vec2 texelSize;

        void main () {
          vUv = aPosition * 0.5 + 0.5;
          vL = vUv - vec2(texelSize.x, 0.0);
          vR = vUv + vec2(texelSize.x, 0.0);
          vT = vUv + vec2(0.0, texelSize.y);
          vB = vUv - vec2(0.0, texelSize.y);
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `
    );

    const clearShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        uniform sampler2D uTexture;
        uniform float value;

        void main () {
          gl_FragColor = value * texture2D(uTexture, vUv);
        }
      `
    );

    // Non-muddy hue-preserving premultiplied splat shader for dye
    const dyeSplatShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;
        uniform float intensity;

        void main () {
          vec4 base = texture2D(uTarget, vUv);
          vec2 p = vUv - point.xy;
          p.x *= aspectRatio;
          float mask = exp(-dot(p, p) / radius);
          float addAlpha = mask * intensity;

          // Smooth saturation cap without turning dark, muddy, or clipped white
          float newAlpha = clamp(base.a + addAlpha * (1.0 - base.a * 0.6), 0.0, 1.0);
          if (newAlpha < 0.0005) {
            gl_FragColor = vec4(0.0);
            return;
          }
          vec3 baseColor = base.a > 0.0005 ? (base.rgb / base.a) : color;
          float mixWeight = clamp(addAlpha / max(base.a + addAlpha, 0.0005), 0.0, 1.0);
          vec3 mixedColor = mix(baseColor, color, mixWeight);

          gl_FragColor = vec4(mixedColor * newAlpha, newAlpha);
        }
      `
    );

    // Velocity splat shader (additive impulse)
    const velocitySplatShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;

        void main () {
          vec2 p = vUv - point.xy;
          p.x *= aspectRatio;
          vec3 splat = exp(-dot(p, p) / radius) * color;
          vec3 base = texture2D(uTarget, vUv).xyz;
          gl_FragColor = vec4(base + splat, 1.0);
        }
      `
    );

    const advectionShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uSource;
        uniform vec2 texelSize;
        uniform vec2 dyeTexelSize;
        uniform float dt;
        uniform float dissipation;

        vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
          vec2 st = uv / tsize - 0.5;
          vec2 iuv = floor(st);
          vec2 fuv = fract(st);
          vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
          vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
          vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
          vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
          return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
        }

        void main () {
          #ifdef MANUAL_FILTERING
            vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
            vec4 result = bilerp(uSource, coord, dyeTexelSize);
          #else
            vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
            vec4 result = texture2D(uSource, coord);
          #endif
          float decay = 1.0 + dissipation * dt;
          gl_FragColor = result / decay;
        }
      `,
      hasLinear ? null : ['MANUAL_FILTERING']
    );

    const divergenceShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;

        void main () {
          float L = texture2D(uVelocity, vL).x;
          float R = texture2D(uVelocity, vR).x;
          float T = texture2D(uVelocity, vT).y;
          float B = texture2D(uVelocity, vB).y;

          vec2 C = texture2D(uVelocity, vUv).xy;
          if (vL.x < 0.0) { L = -C.x; }
          if (vR.x > 1.0) { R = -C.x; }
          if (vT.y > 1.0) { T = -C.y; }
          if (vB.y < 0.0) { B = -C.y; }

          float div = 0.5 * (R - L + T - B);
          gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
      `
    );

    const curlShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;

        void main () {
          float L = texture2D(uVelocity, vL).y;
          float R = texture2D(uVelocity, vR).y;
          float T = texture2D(uVelocity, vT).x;
          float B = texture2D(uVelocity, vB).x;
          float vorticity = R - L - T + B;
          gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
      `
    );

    const vorticityShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        uniform sampler2D uCurl;
        uniform float curl;
        uniform float dt;

        void main () {
          float L = texture2D(uCurl, vL).x;
          float R = texture2D(uCurl, vR).x;
          float T = texture2D(uCurl, vT).x;
          float B = texture2D(uCurl, vB).x;
          float C = texture2D(uCurl, vUv).x;

          vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
          force /= length(force) + 0.0001;
          force *= curl * C;
          force.y *= -1.0;

          vec2 vel = texture2D(uVelocity, vUv).xy;
          vel += force * dt;
          vel = min(max(vel, -1000.0), 1000.0);
          gl_FragColor = vec4(vel, 0.0, 1.0);
        }
      `
    );

    const pressureShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uDivergence;

        void main () {
          float L = texture2D(uPressure, vL).x;
          float R = texture2D(uPressure, vR).x;
          float T = texture2D(uPressure, vT).x;
          float B = texture2D(uPressure, vB).x;
          float divergence = texture2D(uDivergence, vUv).x;
          float pressure = (L + R + B + T - divergence) * 0.25;
          gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
      `
    );

    const gradientSubtractShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uVelocity;

        void main () {
          float L = texture2D(uPressure, vL).x;
          float R = texture2D(uPressure, vR).x;
          float T = texture2D(uPressure, vT).x;
          float B = texture2D(uPressure, vB).x;
          vec2 velocity = texture2D(uVelocity, vUv).xy;
          velocity.xy -= vec2(R - L, T - B);
          gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `
    );

    // Display shader: un-premultiplies pure warm watercolor hues with soft alpha
    const displayShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uTexture;
        uniform float uMaxAlpha;

        void main () {
          vec4 c = texture2D(uTexture, vUv);
          vec4 neighbors =
            texture2D(uTexture, vL) +
            texture2D(uTexture, vR) +
            texture2D(uTexture, vT) +
            texture2D(uTexture, vB);
          // Soft organic watercolor diffusion at edges
          vec4 soft = mix(c, neighbors * 0.25, 0.35);

          float a = soft.a;
          if (a < 0.002) {
            gl_FragColor = vec4(0.0);
            return;
          }

          // Recover pure warm RGB hue (never dark, grey, or muddy during fade)
          vec3 col = clamp(soft.rgb / max(a, 0.0001), 0.0, 1.0);

          // Gentle warm golden lift in denser cores
          float glow = smoothstep(0.35, 0.95, a) * 0.14;
          col = mix(col, vec3(1.0, 0.87, 0.38), glow);

          // Smooth snap to exact 0 alpha so no faint haze remains when faded out
          float fade = smoothstep(0.003, 0.045, a);
          float outAlpha = clamp(pow(a, 0.78) * uMaxAlpha * fade, 0.0, uMaxAlpha);

          gl_FragColor = vec4(col * outAlpha, outAlpha);
        }
      `
    );

    const programs = {
      clear: createProgram(gl, baseVertexShader, clearShader),
      dyeSplat: createProgram(gl, baseVertexShader, dyeSplatShader),
      velocitySplat: createProgram(gl, baseVertexShader, velocitySplatShader),
      advection: createProgram(gl, baseVertexShader, advectionShader),
      divergence: createProgram(gl, baseVertexShader, divergenceShader),
      curl: createProgram(gl, baseVertexShader, curlShader),
      vorticity: createProgram(gl, baseVertexShader, vorticityShader),
      pressure: createProgram(gl, baseVertexShader, pressureShader),
      gradientSubtract: createProgram(gl, baseVertexShader, gradientSubtractShader),
      display: createProgram(gl, baseVertexShader, displayShader),
    };

    // Fullscreen quad geometry
    const quadVertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVertexBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );

    const quadIndexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIndexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);

    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    function blit(target, clear = false) {
      if (target == null) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      if (clear) {
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    function createFBO(w, h, internalFormat, format, type, param) {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0.0, 0.0, 0.0, 0.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1.0 / w,
        texelSizeY: 1.0 / h,
        attach(id) {
          gl.activeTexture(gl.TEXTURE0 + id);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return id;
        },
        dispose() {
          gl.deleteFramebuffer(fbo);
          gl.deleteTexture(texture);
        },
      };
    }

    function createDoubleFBO(w, h, internalFormat, format, type, param) {
      let fbo1 = createFBO(w, h, internalFormat, format, type, param);
      let fbo2 = createFBO(w, h, internalFormat, format, type, param);

      return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        get read() {
          return fbo1;
        },
        set read(value) {
          fbo1 = value;
        },
        get write() {
          return fbo2;
        },
        set write(value) {
          fbo2 = value;
        },
        swap() {
          const temp = fbo1;
          fbo1 = fbo2;
          fbo2 = temp;
        },
        clear() {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo1.fbo);
          gl.clearColor(0.0, 0.0, 0.0, 0.0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo2.fbo);
          gl.clearColor(0.0, 0.0, 0.0, 0.0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        },
        dispose() {
          fbo1.dispose();
          fbo2.dispose();
        },
      };
    }

    function resizeDoubleFBO(target, w, h, internalFormat, format, type, param) {
      if (target && target.width === w && target.height === h) return target;
      if (target) target.dispose();
      return createDoubleFBO(w, h, internalFormat, format, type, param);
    }

    function getResolution(resolution) {
      let aspectRatio = gl.drawingBufferWidth / Math.max(gl.drawingBufferHeight, 1);
      if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
      const min = Math.round(resolution);
      const max = Math.round(resolution * aspectRatio);
      if (gl.drawingBufferWidth > gl.drawingBufferHeight) {
        return { width: max, height: min };
      }
      return { width: min, height: max };
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        return true;
      }
      return false;
    }

    resizeCanvas();

    let dye = null;
    let velocity = null;
    let divergence = null;
    let curlFBO = null;
    let pressureFBO = null;

    function initFramebuffers() {
      const simRes = getResolution(config.SIM_RESOLUTION);
      const dyeRes = getResolution(config.DYE_RESOLUTION);

      const texType = ext.halfFloatTexType;
      const rgba = ext.formatRGBA;
      const rg = ext.formatRG;
      const r = ext.formatR;
      const filtering = hasLinear ? gl.LINEAR : gl.NEAREST;

      gl.disable(gl.BLEND);

      dye = resizeDoubleFBO(
        dye,
        dyeRes.width,
        dyeRes.height,
        rgba.internalFormat,
        rgba.format,
        texType,
        filtering
      );
      velocity = resizeDoubleFBO(
        velocity,
        simRes.width,
        simRes.height,
        rg.internalFormat,
        rg.format,
        texType,
        filtering
      );

      if (divergence) divergence.dispose();
      divergence = createFBO(
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST
      );

      if (curlFBO) curlFBO.dispose();
      curlFBO = createFBO(
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST
      );

      pressureFBO = resizeDoubleFBO(
        pressureFBO,
        simRes.width,
        simRes.height,
        r.internalFormat,
        r.format,
        texType,
        gl.NEAREST
      );
    }

    initFramebuffers();

    let colorPhase = Math.random();
    let lastInteractionTime = performance.now();
    let lastFrameTime = performance.now();
    let rafId = null;
    let isIdle = true;
    let disposed = false;

    const pointer = {
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      initialized: false,
    };

    function getCorrectRadius(radius) {
      const aspectRatio = canvas.width / Math.max(canvas.height, 1);
      const scale = Math.min(Math.max(aspectRatio, 0.85), 1.45);
      return (radius / 100.0) * scale;
    }

    function splat(x, y, dx, dy, color, intensity = 0.72, radiusOverride = null) {
      gl.disable(gl.BLEND);
      const aspectRatio = canvas.width / Math.max(canvas.height, 1);
      const radius = getCorrectRadius(radiusOverride ?? config.SPLAT_RADIUS);

      // Velocity impulse
      const vp = programs.velocitySplat;
      gl.useProgram(vp.program);
      gl.uniform1i(vp.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(vp.uniforms.aspectRatio, aspectRatio);
      gl.uniform2f(vp.uniforms.point, x, y);
      gl.uniform3f(vp.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(vp.uniforms.radius, radius);
      blit(velocity.write);
      velocity.swap();

      // Hue-preserving warm dye splat
      const dp = programs.dyeSplat;
      gl.useProgram(dp.program);
      gl.uniform1i(dp.uniforms.uTarget, dye.read.attach(0));
      gl.uniform1f(dp.uniforms.aspectRatio, aspectRatio);
      gl.uniform2f(dp.uniforms.point, x, y);
      gl.uniform3f(dp.uniforms.color, color[0], color[1], color[2]);
      gl.uniform1f(dp.uniforms.radius, radius * 1.15);
      gl.uniform1f(dp.uniforms.intensity, intensity);
      blit(dye.write);
      dye.swap();
    }

    function triggerClickSplash(x, y) {
      const baseColorPhase = colorPhase;
      const petals = 4;
      for (let i = 0; i < petals; i++) {
        const angle = (Math.PI * 2 * i) / petals + Math.random() * 0.6;
        const speed = 170 + Math.random() * 140;
        const offset = 0.008 + Math.random() * 0.012;
        const aspectRatio = canvas.width / Math.max(canvas.height, 1);
        const ox = x + (Math.cos(angle) * offset) / Math.max(aspectRatio, 0.5);
        const oy = y + Math.sin(angle) * offset;
        const col = sampleWarmColor(baseColorPhase + i * 0.23);
        splat(ox, oy, Math.cos(angle) * speed, Math.sin(angle) * speed, col, 0.78, config.SPLAT_RADIUS * 1.1);
      }
      colorPhase = (colorPhase + 0.28) % 1;
    }

    function wakeUp() {
      lastInteractionTime = performance.now();
      if (isIdle && !disposed) {
        isIdle = false;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(update);
      }
    }

    function step(dt) {
      gl.disable(gl.BLEND);

      // 1. Curl
      const curlProg = programs.curl;
      gl.useProgram(curlProg.program);
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curlFBO);

      // 2. Vorticity confinement (realistic swirling eddies)
      const vortProg = programs.vorticity;
      gl.useProgram(vortProg.program);
      gl.uniform2f(vortProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vortProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vortProg.uniforms.uCurl, curlFBO.attach(1));
      gl.uniform1f(vortProg.uniforms.curl, config.CURL);
      gl.uniform1f(vortProg.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      // 3. Divergence
      const divProg = programs.divergence;
      gl.useProgram(divProg.program);
      gl.uniform2f(divProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      // 4. Pressure dissipation
      const clearProg = programs.clear;
      gl.useProgram(clearProg.program);
      gl.uniform1i(clearProg.uniforms.uTexture, pressureFBO.read.attach(0));
      gl.uniform1f(clearProg.uniforms.value, config.PRESSURE);
      blit(pressureFBO.write);
      pressureFBO.swap();

      // 5. Pressure Jacobi solver
      const pressProg = programs.pressure;
      gl.useProgram(pressProg.program);
      gl.uniform2f(pressProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressProg.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(pressProg.uniforms.uPressure, pressureFBO.read.attach(1));
        blit(pressureFBO.write);
        pressureFBO.swap();
      }

      // 6. Gradient subtraction (incompressible flow)
      const gradProg = programs.gradientSubtract;
      gl.useProgram(gradProg.program);
      gl.uniform2f(gradProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradProg.uniforms.uPressure, pressureFBO.read.attach(0));
      gl.uniform1i(gradProg.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      // 7. Advect velocity
      const advProg = programs.advection;
      gl.useProgram(advProg.program);
      gl.uniform2f(advProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      if (!hasLinear) {
        gl.uniform2f(advProg.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
      }
      const velocityId = velocity.read.attach(0);
      gl.uniform1i(advProg.uniforms.uVelocity, velocityId);
      gl.uniform1i(advProg.uniforms.uSource, velocityId);
      gl.uniform1f(advProg.uniforms.dt, dt);
      gl.uniform1f(advProg.uniforms.dissipation, config.VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      // 8. Advect dye with smooth dissipation
      if (!hasLinear) {
        gl.uniform2f(advProg.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
      }
      gl.uniform1i(advProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advProg.uniforms.dissipation, config.DENSITY_DISSIPATION);
      blit(dye.write);
      dye.swap();
    }

    function render() {
      gl.disable(gl.BLEND);
      const disp = programs.display;
      gl.useProgram(disp.program);
      gl.uniform2f(disp.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(disp.uniforms.uTexture, dye.read.attach(0));
      gl.uniform1f(disp.uniforms.uMaxAlpha, config.MAX_OPACITY);
      blit(null, true);
    }

    function update() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastFrameTime) / 1000, 0.033);
      lastFrameTime = now;

      if (document.hidden || config.PAUSED) {
        rafId = requestAnimationFrame(update);
        return;
      }

      if (resizeCanvas()) {
        initFramebuffers();
      }

      step(dt);
      render();

      // Sleep once fluid has gracefully dissipated after inactivity
      if (now - lastInteractionTime > 5200) {
        dye.clear();
        velocity.clear();
        pressureFBO.clear();
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        isIdle = true;
        rafId = null;
        return;
      }

      rafId = requestAnimationFrame(update);
    }

    function getNormalizedCoords(clientX, clientY) {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      return {
        x: clientX / w,
        y: 1.0 - clientY / h,
      };
    }

    function handleMoveInput(clientX, clientY) {
      const { x, y } = getNormalizedCoords(clientX, clientY);
      if (!pointer.initialized) {
        pointer.x = x;
        pointer.y = y;
        pointer.prevX = x;
        pointer.prevY = y;
        pointer.initialized = true;
        return;
      }

      let dx = x - pointer.x;
      let dy = y - pointer.y;
      const aspectRatio = canvas.width / Math.max(canvas.height, 1);
      if (aspectRatio < 1) dx *= aspectRatio;
      if (aspectRatio > 1) dy /= aspectRatio;

      const dist = Math.hypot(dx, dy);
      if (dist < 0.0004) return;

      // Advance smoothly through our 4-color warm palette
      colorPhase = (colorPhase + dist * 0.65 + 0.004) % 1;
      const col = sampleWarmColor(colorPhase);

      // Interpolate fast pointer sweeps so trails remain silky continuous
      const steps = Math.min(Math.max(1, Math.ceil(dist / 0.018)), 5);
      const forceScale = config.SPLAT_FORCE * (1 / steps);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const ix = pointer.x + (x - pointer.x) * t;
        const iy = pointer.y + (y - pointer.y) * t;
        splat(ix, iy, dx * forceScale, dy * forceScale, col, 0.52);
      }

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = x;
      pointer.y = y;
      wakeUp();
    }

    const onMouseMove = (e) => {
      handleMoveInput(e.clientX, e.clientY);
    };

    const onMouseDown = (e) => {
      const { x, y } = getNormalizedCoords(e.clientX, e.clientY);
      pointer.x = x;
      pointer.y = y;
      pointer.initialized = true;
      triggerClickSplash(x, y);
      wakeUp();
    };

    const onTouchStart = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const touch = e.touches[0];
      const { x, y } = getNormalizedCoords(touch.clientX, touch.clientY);
      pointer.x = x;
      pointer.y = y;
      pointer.initialized = true;
      triggerClickSplash(x, y);
      wakeUp();
    };

    const onTouchMove = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const touch = e.touches[0];
      handleMoveInput(touch.clientX, touch.clientY);
    };

    const onResize = () => {
      if (resizeCanvas()) {
        initFramebuffers();
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    // Start cleared and ready (no background waste until user moves or clicks)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0.0, 0.0, 0.0, 0.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    return () => {
      disposed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);

      if (dye) dye.dispose();
      if (velocity) velocity.dispose();
      if (divergence) divergence.dispose();
      if (curlFBO) curlFBO.dispose();
      if (pressureFBO) pressureFBO.dispose();

      gl.deleteBuffer(quadVertexBuffer);
      gl.deleteBuffer(quadIndexBuffer);
      Object.values(programs).forEach((p) => {
        if (p && p.program) gl.deleteProgram(p.program);
      });
      gl.deleteShader(baseVertexShader);
      gl.deleteShader(clearShader);
      gl.deleteShader(dyeSplatShader);
      gl.deleteShader(velocitySplatShader);
      gl.deleteShader(advectionShader);
      gl.deleteShader(divergenceShader);
      gl.deleteShader(curlShader);
      gl.deleteShader(vorticityShader);
      gl.deleteShader(pressureShader);
      gl.deleteShader(gradientSubtractShader);
      gl.deleteShader(displayShader);
    };
  }, [
    simResolution,
    dyeResolution,
    densityDissipation,
    velocityDissipation,
    pressure,
    pressureIterations,
    curl,
    splatRadius,
    splatForce,
    maxOpacity,
    paused,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex,
        background: 'transparent',
        display: 'block',
      }}
    />
  );
}

/* ---------- WebGL Helper Functions ---------- */

function getWebGLContext(canvas) {
  const params = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    premultipliedAlpha: true,
  };

  let gl = canvas.getContext('webgl2', params);
  const isWebGL2 = Boolean(gl);
  if (!isWebGL2) {
    gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);
  }
  if (!gl) return { gl: null, ext: null };

  let halfFloat;
  let supportLinearFiltering;
  if (isWebGL2) {
    gl.getExtension('EXT_color_buffer_float');
    gl.getExtension('EXT_color_buffer_half_float');
    // Half-float linear filtering is core in WebGL2
    supportLinearFiltering = true;
  } else {
    halfFloat = gl.getExtension('OES_texture_half_float');
    supportLinearFiltering = Boolean(gl.getExtension('OES_texture_half_float_linear'));
  }

  gl.clearColor(0.0, 0.0, 0.0, 0.0);

  const halfFloatTexType = isWebGL2
    ? gl.HALF_FLOAT
    : halfFloat
      ? halfFloat.HALF_FLOAT_OES
      : null;

  if (!halfFloatTexType) {
    return { gl: null, ext: null };
  }

  let formatRGBA;
  let formatRG;
  let formatR;

  if (isWebGL2) {
    formatRGBA = getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl, gl.RG16F, gl.RG, halfFloatTexType);
    formatR = getSupportedFormat(gl, gl.R16F, gl.RED, halfFloatTexType);
  } else {
    formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
    formatRG = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
    formatR = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
  }

  return {
    gl,
    ext: {
      formatRGBA,
      formatRG,
      formatR,
      halfFloatTexType,
      supportLinearFiltering,
    },
  };
}

function getSupportedFormat(gl, internalFormat, format, type) {
  if (!supportRenderTextureFormat(gl, internalFormat, format, type)) {
    switch (internalFormat) {
      case gl.R16F:
        return getSupportedFormat(gl, gl.RG16F, gl.RG, type);
      case gl.RG16F:
        return getSupportedFormat(gl, gl.RGBA16F, gl.RGBA, type);
      default:
        return null;
    }
  }
  return { internalFormat, format };
}

function supportRenderTextureFormat(gl, internalFormat, format, type) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fbo);
  gl.deleteTexture(texture);

  return status === gl.FRAMEBUFFER_COMPLETE;
}

function compileShader(gl, type, source, keywords = null) {
  let finalSource = source;
  if (keywords && keywords.length > 0) {
    finalSource = keywords.map((kw) => `#define ${kw}\n`).join('') + source;
  }
  const shader = gl.createShader(type);
  gl.shaderSource(shader, finalSource);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('SplashCursor shader compile error:', gl.getShaderInfoLog(shader));
  }
  return shader;
}

function createProgram(gl, vertexShader, fragmentShader) {
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('SplashCursor program link error:', gl.getProgramInfoLog(program));
  }

  const uniforms = {};
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < uniformCount; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }

  return { program, uniforms };
}

export default SplashCursor;

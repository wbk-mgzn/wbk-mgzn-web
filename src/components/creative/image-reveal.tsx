'use client';

import { useEffect, useRef } from 'react';

// A short alpha-mask pass over the responsive HTML image. It never uploads the photo.
const vertexSource = `#version 300 es
const vec2 corners[3] = vec2[](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
out vec2 uv;
void main() {
  vec2 p = corners[gl_VertexID];
  uv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0., 1.);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
in vec2 uv;
uniform float time;
uniform vec3 paper;
out vec4 mask;
float grain(vec2 p) {
  return fract(sin(dot(p, vec2(13.127, 78.233))) * 43758.5453);
}
void main() {
  float diagonal = uv.x * 0.66 + (1.0 - uv.y) * 0.26;
  float noise = grain(floor(uv * vec2(111., 65.))) * 0.08;
  float alpha = smoothstep(time - 0.08, time + 0.025, diagonal + noise);
  mask = vec4(paper * (0.77 + noise), alpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function renderMask(parent: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'shader-reveal';
  canvas.width = Math.min(parent.clientWidth, 1200);
  canvas.height = Math.min(parent.clientHeight, 840);
  const context = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
  });
  if (!context) return;
  const gl = context;
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  let frame = 0;
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    cancelAnimationFrame(frame);
    canvas.remove();
    if (program) gl.deleteProgram(program);
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  if (!vertex || !fragment || !program) {
    release();
    return;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    release();
    return;
  }
  gl.useProgram(program);
  const time = gl.getUniformLocation(program, 'time');
  gl.uniform3f(gl.getUniformLocation(program, 'paper'), 0.125, 0.125, 0.125);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const start = performance.now();
  function draw(now: number) {
    const progress = (now - start) / 650;
    if (progress >= 1 || document.hidden) return release();
    gl.uniform1f(time, (1 - (1 - progress) ** 2) * 1.18 - 0.075);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  }
  canvas.addEventListener('webglcontextlost', release, { once: true });
  parent.append(canvas);
  draw(start);
  return release;
}

export function ImageReveal() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const parent = marker.current?.parentElement;
    if (!parent || !window.WebGL2RenderingContext) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let release: (() => void) | undefined;
    let played = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          release?.();
          return;
        }
        if (played || preference.matches) return;
        played = true;
        release = renderMask(parent);
      },
      { threshold: 0.25 },
    );
    const onPreference = () => {
      if (preference.matches) release?.();
    };
    preference.addEventListener('change', onPreference);
    observer.observe(parent);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', onPreference);
      release?.();
    };
  }, []);

  return <span ref={marker} hidden />;
}

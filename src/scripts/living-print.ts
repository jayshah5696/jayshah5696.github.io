// Brings the halftone print behind a page header to life: wind in the leaves, moving water, drifting mist,
// lamps at night. Theme changes and page changes re-ink the print dot by dot.
// It moves for a few seconds, comes to rest, and wakes when a pointer moves over it. At rest it draws no frames.
// The CSS background stays underneath, so no JavaScript, no WebGL2 and reduced motion all show the still print.
import type { Life } from '../utils/backdrops';

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D now, was, life;
uniform vec2 size, wasSize, origin;   // css px
uniform float dpr, focus, wasFocus, t, ink, night, mist, same;
uniform vec4 mover, wind[8], lamps[4], sparks;  // mover: centre, half size. wind: x, y, push x, push y
uniform vec2 sail; uniform float age[8];
out vec4 o;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
// background-size: cover, position 50% focus. Every print is 5:2.
vec2 cover(vec2 px, vec2 box, float f){
  vec2 s = vec2(2.5, 1.) * max(box.x / 2.5, box.y);
  return (px - (box - s) * vec2(.5, f)) / s;
}
// Distance from the centre of a 45 degree halftone cell, 0 to about 1.
float cell(vec2 px, float pitch, out vec2 mid){
  mat2 r = mat2(.7071, .7071, -.7071, .7071);
  vec2 g = r * px / pitch, c = floor(g) + .5;
  mid = (c * pitch) * r;
  return length(g - c) * 1.4142;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 uv = cover(px, size, focus);
  vec3 m = texture(life, uv).rgb;
  vec2 d = vec2(0);                       // displacement in thousandths of the print width
  float gust = .6 + .4 * sin(t * .37 + uv.x * 3.) ;
  d.x += m.r * gust * (3.6 * sin(t * 1.3 + uv.y * 9. + uv.x * 14.) + 1.6 * sin(t * 2.9 + uv.x * 31.));
  d.y += m.r * gust * 1.8 * sin(t * 1.7 + uv.x * 17.);
  d.x += m.g * 3.2 * sin(uv.y * 210. - t * 2.1 + sin(uv.x * 24. + t * .6) * 1.4);
  for (int i = 0; i < 8; i++) {
    if (age[i] > 2.5) continue;
    vec2 r = px - wind[i].xy; float l = length(r), fade = exp(-age[i] * 2.2);
    float soft = exp(-l * l / 9000.);
    d += wind[i].zw * soft * fade * cos(age[i] * 9.) * (.35 + m.r);
    float ring = l - age[i] * 120.;       // the same touch leaves a ring on water
    d += m.g * normalize(r + .001) * 7. * sin(ring * .16) * exp(-ring * ring / 900.) * fade;
  }
  vec2 b = abs(uv - mover.xy) / max(mover.zw, vec2(.001));
  d += sail * (1. - smoothstep(.55, 1., max(b.x, b.y)));
  vec2 w = d / vec2(1000., 400.);

  // Clouds drift with two offset copies that cross-fade, so the drift never ends or jumps.
  float a = fract(t * .035), z = fract(a + .5), k = abs(a * 2. - 1.);
  vec2 blow = vec2(.03, 0.) * m.b;
  vec3 c = texture(now, uv - w).rgb;
  if (m.b > .01) c = mix(texture(now, uv - w - blow * (a - .5)).rgb, texture(now, uv - w - blow * (z - .5)).rgb, k);

  // Mist is printed too: dots of paper that swell and shrink as it passes.
  vec2 mid; float e = cell(px, 5.5, mid);
  if (mist > 0.) {
    vec2 q = cover(mid, size, focus);
    float f = noise(vec2(q.x * 5. - t * .06, q.y * 7.)) * .65 + noise(vec2(q.x * 12. - t * .1, q.y * 15. + 4.)) * .35;
    float band = smoothstep(.12, .45, q.y) * (1. - smoothstep(.5, .86, q.y));
    float r = smoothstep(.44, .86, f) * band * mist * 1.15;
    c = mix(c, mix(vec3(.965, .9, .78), vec3(.36, .36, .47), night), (1. - smoothstep(r - .16, r + .1, e)) * step(.05, r) * .78);
  }
  if (night > 0.) {
    for (int i = 0; i < 4; i++) {
      if (lamps[i].z <= 0.) continue;
      vec2 r = (cover(mid, size, focus) - lamps[i].xy) * vec2(2.5, 1.);
      float flick = .9 + .1 * noise(vec2(t * 3., float(i) * 9.));
      float g = exp(-dot(r, r) / (lamps[i].z * lamps[i].z)) * flick;
      c += vec3(1., .66, .26) * g * (.28 + .5 * (1. - smoothstep(g - .15, g + .15, e))) * night;
    }
    if (sparks.x > 0.) {                  // 1: fireflies that wander. 2: stars that only twinkle
      vec2 g = uv * vec2(2.5, 1.) * (sparks.x > 1.5 ? 26. : 11.), id = floor(g);
      float h = hash(id);
      vec2 at = vec2(hash(id + 3.), hash(id + 7.)) * .6 + .2;
      if (sparks.x < 1.5) at += .18 * vec2(sin(t * .7 + h * 40.), cos(t * .5 + h * 90.));
      float r = length(fract(g) - at) / (sparks.x > 1.5 ? 26. : 11.);
      float blink = pow(.5 + .5 * sin(t * (.6 + h) + h * 60.), sparks.x > 1.5 ? 1. : 5.);
      float on = step(sparks.w, h) * step(sparks.y, uv.y) * step(uv.y, sparks.z) * blink * night;
      if (sparks.x > 1.5) on *= 1. - smoothstep(.16, .3, dot(c, vec3(.33)));
      c += (sparks.x > 1.5 ? vec3(.95, .9, .75) : vec3(1., .85, .35)) * on * (1. - smoothstep(.0022, .0042, r));
      if (sparks.x < 1.5) c += vec3(.8, .6, .15) * on * exp(-r * r * 3500.) * .4;
    }
  }
  if (ink < 1.) {
    float e2 = cell(px, 9., mid);
    float reach = ink * 2.3 - distance(mid, origin) / max(size.x, size.y) * 1.2;
    float dotMask = 1. - smoothstep(reach - .08, reach + .08, e2);
    vec3 old = texture(was, same > .5 ? uv - w : cover(px, wasSize, wasFocus)).rgb;
    c = mix(old, c, reach > 1.1 ? 1. : dotMask);
  }
  o = vec4(c, 1.);
}`;

type Print = { url: string; tex: WebGLTexture; focus: number; size: [number, number]; key: string };

const still = matchMedia('(prefers-reduced-motion: reduce)');
let canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, prog: WebGLProgram;
const at: Record<string, WebGLUniformLocation | null> = {};
let host: HTMLElement | null = null;
let recipe: Life = {};
let now: Print | null = null, was: Print | null = null;
let inkStart = -1e9, onScreen = true, frame = 0, turn = 0, seen: IntersectionObserver, shape: ResizeObserver;
let press: [number, number] = [0, 0];
// Its own clock: `left` is the ms of motion still to play, `pace` eases between rest (0) and full speed (1).
const MOVE = 3400, EASE = 1300;
let clock = 0, left = 0, pace = 0, before = 0;
const textures = new Map<string, Promise<WebGLTexture>>();
const gusts = Array.from({ length: 8 }, () => ({ x: 0, y: 0, px: 0, py: 0, born: -1e9 }));

function setup(): boolean {
  if (canvas) return Boolean(gl) && !gl.isContextLost();
  canvas = document.createElement('canvas');
  canvas.className = 'living-print';
  const got = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!got) return false;
  gl = got;
  prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Living print:', gl.getProgramInfoLog(prog));
    gl = undefined as never;
    return false;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['now', 'was', 'life', 'size', 'wasSize', 'origin', 'dpr', 'focus', 'wasFocus', 't', 'ink', 'night', 'mist', 'same', 'mover', 'wind', 'lamps', 'sparks', 'sail', 'age'])
    at[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(at.now, 0);
  gl.uniform1i(at.was, 1);
  gl.uniform1i(at.life, 2);
  // If the GPU drops the context, step aside: the CSS print is still there.
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); frame = 0; canvas.remove(); });
  seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); });
  shape = new ResizeObserver(() => { resize(); draw(); });
  return true;
}

function upload(source: TexImageSource, tex = gl.createTexture()!): WebGLTexture {
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return tex;
}

function load(url: string): Promise<WebGLTexture> {
  let got = textures.get(url);
  if (!got) {
    const img = new Image();
    img.src = url;
    got = img.decode().then(() => upload(img));
    got.catch(() => textures.delete(url));
    textures.set(url, got);
  }
  return got;
}

/** Paint the soft ellipses of a recipe into one small map: red sways, green is water, blue is sky. */
let map: WebGLTexture;
function paintLife(r: Life) {
  const c = document.createElement('canvas');
  c.width = 250; c.height = 100;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, 250, 100);
  g.globalCompositeOperation = 'lighter';
  for (const [spots, rgb] of [[r.sway, '255,0,0'], [r.water, '0,255,0'], [r.air, '0,0,255']] as const)
    for (const [x, y, rx, ry, k = 1] of spots ?? []) {
      g.save();
      g.translate(x * 250, y * 100);
      g.scale(rx * 250, ry * 100);
      const fade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0, `rgba(${rgb},${k})`);
      fade.addColorStop(0.55, `rgba(${rgb},${k * 0.8})`);
      fade.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = fade;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
  map = upload(c, map);
}

function resize() {
  if (!host) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

function draw() {
  if (!host || !now || !canvas.isConnected) return;
  const time = performance.now(), r = recipe, box: [number, number] = [host.clientWidth, host.clientHeight];
  if (!box[0] || !box[1]) return;
  now.size = box;
  const old = was ?? now;
  [now.tex, old.tex, map].forEach((tex, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex); });
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(at.size, ...box);
  gl.uniform2f(at.wasSize, ...old.size);
  gl.uniform2f(at.origin, ...press);
  gl.uniform1f(at.dpr, canvas.width / box[0]);
  gl.uniform1f(at.focus, now.focus);
  gl.uniform1f(at.wasFocus, old.focus);
  gl.uniform1f(at.same, old.key === now.key ? 1 : 0);
  gl.uniform1f(at.t, clock % 3600);
  const ink = Math.min(1, (time - inkStart) / 1100);
  gl.uniform1f(at.ink, was ? 1 - (1 - ink) ** 2 : 1);
  gl.uniform1f(at.night, document.documentElement.classList.contains('dark') ? 1 : 0);
  gl.uniform1f(at.mist, r.mist ?? 0);
  const [mx, my, hw, hh, dx, dy] = r.mover ?? [0, 0, 0, 0, 0, 0], s = clock;
  gl.uniform4f(at.mover, mx, my, hw, hh);
  gl.uniform2f(at.sail, dx * Math.sin(s * 0.22), dy * Math.sin(s * 0.9));
  gl.uniform4fv(at.lamps, Array.from({ length: 4 }, (_, i) => [...(r.lamps?.[i] ?? [0, 0, 0]), 0]).flat());
  gl.uniform4f(at.sparks, ...(r.sparks ?? [0, 0, 0, 0]));
  gl.uniform4fv(at.wind, gusts.flatMap((g) => [g.x, g.y, g.px, g.py]));
  gl.uniform1fv(at.age, gusts.map((g) => Math.min(9, (time - g.born) / 1000)));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (ink === 1) was = null;
}

function loop() {
  frame = 0;
  if (!onScreen || document.hidden || !canvas.isConnected) return;
  const time = performance.now(), dt = before ? time - before : 0;
  before = time;
  left = Math.max(0, left - dt);
  pace = Math.min(1, Math.max(0, pace + (left ? dt : -dt) / EASE));
  clock += (dt / 1000) * pace * pace * (3 - 2 * pace);
  draw();
  if (left || pace || was || gusts.some((g) => time - g.born < 2500)) frame = requestAnimationFrame(loop);
}
/** Draw at least one frame, and go on while anything still moves. */
function wake() { if (!frame && host && now) { before = 0; frame = requestAnimationFrame(loop); } }
/** Set the picture moving for a few seconds. */
function stir() { left = MOVE; wake(); }

function wanted(el: HTMLElement) {
  const { day, night, focus } = el.dataset;
  const full = el.closest('[data-backdrop="full"]');
  const small = !full && matchMedia('(max-width: 640px)').matches ? '-640.webp' : '.webp';
  const pick = document.documentElement.classList.contains('dark') ? night! : day!;
  return { url: pick.replace('.webp', small), focus: Number(focus) / 100, key: day! };
}

/** Show the print this page and theme ask for. Re-inks from the last one when there is a last one. */
async function show() {
  const el = host;
  if (!el) return;
  const want = wanted(el), id = ++turn;
  let tex: WebGLTexture;
  try { tex = await load(want.url); } catch { return; }
  if (id !== turn || !el.isConnected || now?.url === want.url) { wake(); return; }
  if (now && el.contains(canvas)) { was = now; inkStart = performance.now(); }
  now = { ...want, tex, size: [el.clientWidth, el.clientHeight] };
  recipe = JSON.parse(el.dataset.life || '{}');
  paintLife(recipe);
  if (!el.contains(canvas)) el.append(canvas);
  resize();
  draw();
  stir();
}

function mount() {
  const el = document.querySelector<HTMLElement>('.backdrop-print[data-life]');
  if (el === host && el?.contains(canvas)) return;
  seen?.disconnect();
  shape?.disconnect();
  host = el;
  if (still.matches || !el || !setup()) { host = null; return; }
  // Carry the last print over, so the new page starts from it.
  if (now) { el.append(canvas); resize(); }
  seen.observe(el);
  shape.observe(el);
  stir();
  void show();
}

let last = { x: 0, y: 0, t: 0 }, slot = 0;
function touch(e: PointerEvent, poke = 0) {
  if (!host || !onScreen) return;
  const box = host.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, time = performance.now();
  if (poke) press = [x, y];
  const dx = x - last.x, dy = y - last.y, far = Math.hypot(dx, dy);
  if (!poke && (far < 26 || time - last.t < 40)) return;
  if (x > -40 && x < box.width + 40 && y > -40 && y < box.height + 40) {
    const push = Math.min(11, far * 0.16) + poke, n = Math.max(far, 1);
    gusts[slot++ % 8] = { x, y, px: (dx / n) * push, py: (dy / n) * push, born: time };
    stir();
  }
  last = { x, y, t: time };
}

mount();
document.addEventListener('astro:after-swap', mount);
document.addEventListener('astro:page-load', mount);
document.addEventListener('visibilitychange', wake);
addEventListener('pointermove', (e) => touch(e), { passive: true });
addEventListener('pointerdown', (e) => touch(e, 6), { passive: true });
new MutationObserver(() => void show()).observe(document.documentElement, { attributeFilter: ['class'] });
still.addEventListener('change', () => {
  if (still.matches) { cancelAnimationFrame(frame); frame = 0; canvas?.remove(); host = null; } else mount();
});

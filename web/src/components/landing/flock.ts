import * as THREE from "three";

/** Every shape the paper planes can take. The numbers match the branches in FORMS below. */
export const SHAPE = { swarm: 0, atom: 1, molecule: 2, wave: 3, helix: 4, ring: 5, ask: 6, play: 7, tick: 8 } as const;
export type Shape = keyof typeof SHAPE;
/** Where a scene puts its shape: x, y and size, for wide and for tall screens. `sun` is the disc height, null hides it. */
export type Scene = { shape: Shape; wide: [number, number, number]; tall: [number, number, number]; sun?: number };

const FORMS = /* glsl */ `
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 form(float id, float t) {
  vec4 s = aSeed; vec3 p; float a = 6.28318 * s.x;
  if (id < .5) { // loose swarm, waiting below the screen
    a += t * .16 * (.8 + .4 * s.y); a += .75 * sin(a + .6);
    float r = 1. + .42 * (s.y - .5) + .14 * sin(a * 3. + t * .35);
    p = vec3(cos(a) * 4.5 * r, sin(a) * 2.35 * r + (s.z - .5) * 1.3, -sin(a) * 2.6 * r + (s.w - .5) * 1.2); if (sin(a) < 0.) p.y *= 1.18; p.xy *= rot(.3);
    p.z = mix(min(p.z, -.5 - s.w), p.z, smoothstep(3.7, 5., abs(p.x)));
  } else if (id < 1.5) { // atom
    float k = floor(s.y * 3.7);
    if (k > 2.5) { float z = s.z * 2. - 1.; p = vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .82; }
    else { a += t * .45; p = vec3(cos(a) * 3.5, sin(a) * 1.15, (s.z - .5) * .3); p.y += (s.w - .5) * .28; p.xy *= rot(k * 1.0472 + .3); }
    p.xz *= rot(.5 * sin(t * .3));
  } else if (id < 2.5) { // benzene ring
    float e = floor(s.y * 6.), n = 1.0472; vec2 v = vec2(cos(e * n), sin(e * n)) * 2.35, w = vec2(cos((e + 1.) * n), sin((e + 1.) * n)) * 2.35;
    if (s.z < .42) { float z = s.w * 2. - 1.; p = vec3(v, 0.) + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .5; }
    else if (s.z < .82) { float d = mod(e, 2.) < .5 ? (s.w < .5 ? -.2 : .2) : 0.; vec2 q = normalize(v + w); p = vec3(mix(v, w, s.x) + q * d, (s.w - .5) * .16); }
    else if (s.z < .91) p = vec3(v * mix(1.2, 1.62, s.x), (s.w - .5) * .16);
    else { float z = s.w * 2. - 1.; p = vec3(v * 1.7, 0.) + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .27; }
    p.xz *= rot(.75 * sin(t * .35)); p.xy *= rot(.26);
  } else if (id < 3.5) { // ripple surface
    vec2 q = vec2(floor(s.x * 46.) / 46. - .49, floor(s.y * 30.) / 30. - .49) * vec2(8., 7.); float r = length(q);
    p = vec3(q.x, 2.6 * cos(r * 1.9 - t * 1.1) / (1. + r * .75), q.y); p.xz *= rot(.5 + t * .05); p.yz *= rot(-.52);
  } else if (id < 4.5) { // double helix
    float y = (fract(s.x + t * .012) - .5) * 7.4, g = y * 1.15 + t * .4;
    if (s.y < .74) p = vec3(cos(g + (s.y < .37 ? 0. : 3.14159)) * 1.5, y, sin(g + (s.y < .37 ? 0. : 3.14159)) * 1.5) + (vec3(s.z, s.w, s.y) - .5) * .32;
    else { y = floor(y * 2.2) / 2.2; g = y * 1.15 + t * .4; p = vec3(cos(g), 0., sin(g)) * 1.5 * (s.z * 2. - 1.); p.y = y; }
    p.xy *= rot(-.42);
  } else if (id < 5.5) { // ring around the text
    a += t * .1; float r = 1. + (s.y - .5) * .17;
    p = vec3(cos(a) * 7.4 * r, sin(a) * 3.75 * r, sin(a * 2. + t * .2) * .9 + (s.z - .5) * 1.1); if (uTall > .5) p.xy = vec2(p.y, -p.x);
  } else { // drawn marks: question, play, tick
    vec2 g = id < 6.5 ? aAsk : id < 7.5 ? aPlay : aTick;
    p = vec3(g * 3.3, (s.z - .5) * .8 + .25 * sin(g.x * 3. + t)); p.xz *= rot(.32 * sin(t * .4));
  }
  return p;
}`;

const VERT = /* glsl */ `
attribute vec4 aSeed; attribute vec2 aAsk, aPlay, aTick; attribute vec3 aCol;
uniform float uT, uA, uB, uM, uSize; uniform float uTall; uniform vec4 uOA, uOB; uniform vec3 uMouse;
varying vec3 vP, vCol; varying float vFog;
${FORMS}
vec3 place(float t, float m) {
  vec3 a = form(uA, t) * uOA.w + uOA.xyz, b = form(uB, t) * uOB.w + uOB.xyz, p = mix(a, b, m);
  float air = sin(m * 3.14159);
  p += air * vec3(sin(aSeed.y * 21. + t * .7) * 1.5, cos(aSeed.z * 17. + t * .6) * 1.2 + .5, sin(aSeed.w * 19. + t * .5) * 2.4);
  p += .05 * vec3(sin(t * 1.1 + aSeed.x * 40.), cos(t * .9 + aSeed.y * 40.), sin(t * .8 + aSeed.z * 40.));
  return p;
}
void main() {
  float m = smoothstep(aSeed.w * .45, aSeed.w * .45 + .55, uM), m2 = smoothstep(aSeed.w * .45, aSeed.w * .45 + .55, min(1., uM + .02));
  vec3 p = place(uT, m), q = place(uT + .06, m2), d = p - vec3(uMouse.xy, p.z); float near = exp(-dot(d, d) * .9) * uMouse.z;
  p.xy += normalize(d.xy + .001) * near * 1.3;
  vec3 f = normalize((q - p) + vec3(.035, .022 + .02 * sin(aSeed.x * 30.), .02) + near * vec3(d.xy, .5));
  vec3 r = normalize(cross(vec3(0., 1., .05), f)), u = cross(f, r); float k = .45 * sin(uT * 1.4 + aSeed.y * 40.);
  vec3 r2 = r * cos(k) + u * sin(k), u2 = u * cos(k) - r * sin(k);
  float size = uSize * (.75 + .5 * aSeed.z + (uA < .5 ? (1. - m) : uB < .5 ? m : 0.) * 3.4 * pow(aSeed.y, 26.));
  vec3 g = position; g.y += abs(g.x) * .35 * sin(uT * 3.2 + aSeed.x * 60.);
  vec4 v = modelViewMatrix * vec4(p + (r2 * g.x + u2 * g.y + f * g.z) * size, 1.);
  vP = v.xyz; vCol = aCol; vFog = smoothstep(11., 21., -v.z); gl_Position = projectionMatrix * v;
}`;
const FRAG = /* glsl */ `
varying vec3 vP, vCol; varying float vFog;
void main() {
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float l = .5 + .5 * dot(n, normalize(vec3(-.35, .8, .5)));
  vec3 c = mix(vCol * vec3(.42, .34, .62), vCol, smoothstep(.15, .95, l)); gl_FragColor = vec4(mix(c, vec3(.25, .17, .42), vFog * .75), 1.);
}`;

/** Random points inside a mark drawn on a small canvas, in the range -1 to 1. */
function points(n: number, draw: (c: CanvasRenderingContext2D) => void) {
  const S = 220, el = document.createElement("canvas"); el.width = el.height = S; const c = el.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = c.strokeStyle = "#fff"; c.lineCap = c.lineJoin = "round"; draw(c);
  const px = c.getImageData(0, 0, S, S).data, on: number[] = []; for (let i = 0; i < S * S; i++) if (px[i * 4 + 3] > 128) on.push(i);
  const out = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const k = on[(Math.random() * on.length) | 0]; out[i * 2] = ((k % S) + Math.random()) / S * 2 - 1; out[i * 2 + 1] = 1 - (Math.floor(k / S) + Math.random()) / S * 2; } return out;
}

function planes(n: number) {
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n;
  // Nose, wing tips, centre fold and keel of a folded dart.
  const N = [0, .02, 1], L = [-.62, .16, -.8], R = [.62, .16, -.8], CL = [-.07, .05, -.8], CR = [.07, .05, -.8], K = [0, -.3, -.7];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([N, L, CL, N, CR, R, N, CL, K, N, K, CR].flat()), 3));
  const seed = new Float32Array(n * 4).map(() => Math.random()), col = new Float32Array(n * 3), pal = ["#ffffff", "#ffffff", "#e6dcff", "#c3a6ff", "#8a4dff", "#b9b4c9"].map(x => new THREE.Color(x).convertLinearToSRGB());
  for (let i = 0; i < n; i++) pal[(Math.random() * pal.length) | 0].toArray(col, i * 3);
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4)); g.setAttribute("aCol", new THREE.InstancedBufferAttribute(col, 3));
  const mark = (k: string, f: (c: CanvasRenderingContext2D) => void) => g.setAttribute(k, new THREE.InstancedBufferAttribute(points(n, f), 2));
  mark("aAsk", c => { c.lineWidth = 30; c.beginPath(); c.arc(110, 72, 47, Math.PI * 1.02, Math.PI * .28); c.quadraticCurveTo(110, 122, 110, 150); c.stroke(); c.beginPath(); c.arc(110, 196, 19, 0, 7); c.fill(); });
  mark("aPlay", c => { c.lineWidth = 24; c.beginPath(); c.moveTo(58, 32); c.lineTo(188, 110); c.lineTo(58, 188); c.closePath(); c.fill(); c.stroke(); });
  mark("aTick", c => { c.lineWidth = 36; c.beginPath(); c.moveTo(34, 118); c.lineTo(88, 172); c.lineTo(188, 52); c.stroke(); });
  return g;
}

const HALF = Math.tan(Math.PI / 9);
export function startFlock(canvas: HTMLCanvasElement, scenes: () => { el: Element; scene: Scene }[]) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, small = innerWidth < 768;
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: "high-performance" }); gl.setPixelRatio(Math.min(devicePixelRatio, 1.5)); gl.outputColorSpace = THREE.LinearSRGBColorSpace; THREE.ColorManagement.enabled = false;
  const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 60); cam.position.z = 14;
  const u = { uT: { value: 8 }, uA: { value: 0 }, uB: { value: 0 }, uM: { value: 0 }, uTall: { value: 0 }, uSize: { value: small ? .14 : .15 }, uOA: { value: new THREE.Vector4() }, uOB: { value: new THREE.Vector4() }, uMouse: { value: new THREE.Vector3() } };
  const geo = planes(small ? 1100 : 2400), mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide }), flock = new THREE.Mesh(geo, mat); flock.frustumCulled = false; world.add(flock);
  const sunMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 v; void main(){ float r = length(v) * 2.6; float disc = 1. - smoothstep(.992, 1.004, r); vec3 c = mix(vec3(.43,.16,.93), vec3(.93,.87,1.), smoothstep(-.42, .4, v.y)); float glow = .5 * pow(max(0., 1. - (r - 1.) / 1.6), 2.4); gl_FragColor = vec4(mix(vec3(.55,.3,1.), c, disc), max(disc, r > 1. ? glow : 0.)); }" });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sunMat); sun.position.z = -4; sun.renderOrder = -1; world.add(sun);

  let w = 0, h = 0, raf = 0, last = performance.now(), tall = false, mx = 0, my = 0, md = 0; const local = new Map<Element, { from: Shape; to: Shape; m: number }>();
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); tall = w / h < 1.05; u.uTall.value = +tall; };
  const at = (s: Scene, v: THREE.Vector4) => { const p = tall ? s.tall : s.wide, k = tall ? 1 : Math.min(1, w / h / 1.75); v.set(p[0] * k, p[1], 0, p[2] * (tall ? 1 : Math.max(.72, k))); };
  const ease = (x: number) => x * x * (3 - 2 * x);
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame); const box = canvas.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!still) u.uT.value += dt; const t = u.uT.value;
    const list = scenes(); if (!list.length) return; const mid = innerHeight / 2, c = list.map(({ el }) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
    let i = 0; while (i < list.length - 1 && c[i + 1] <= mid) i++; const j = Math.min(i + 1, list.length - 1), f = j === i ? 0 : Math.max(0, Math.min(1, (mid - c[i]) / (c[j] - c[i]))), m = Math.max(0, Math.min(1, i ? (f - .22) / .56 : (f - .62) / .36)), A = list[i].scene, B = list[j].scene;
    // The first change waits until the film has nearly left, so its edge never cuts the planes. Text that crosses the planes stays readable because they dim on the way.
    const mid01 = Math.min(1, Math.min(f, 1 - f) / .16), dim = j !== i && (tall || j === list.length - 1) ? 1 - .82 * mid01 : 1; canvas.style.opacity = String(dim);
    for (const { el, scene } of list) { const s = local.get(el); if (!s) local.set(el, { from: scene.shape, to: scene.shape, m: 1 }); else if (s.to !== scene.shape) { s.from = s.m > .5 ? s.to : s.from; s.to = scene.shape; s.m = 0; } else if (s.m < 1) s.m = still ? 1 : Math.min(1, s.m + dt / 1.7); }
    const near = m < .5 ? i : j, l = local.get(list[near].el)!;
    if ((m === 0 || m === 1) && l.m < 1) { u.uA.value = SHAPE[l.from]; u.uB.value = SHAPE[l.to]; u.uM.value = l.m; at(list[near].scene, u.uOA.value); at(list[near].scene, u.uOB.value); }
    else { u.uA.value = SHAPE[A.shape]; u.uB.value = SHAPE[B.shape]; u.uM.value = still ? (m > .5 ? 1 : 0) : m; at(A, u.uOA.value); at(B, u.uOB.value); }
    // The sun belongs to scenes that name a height, and travels off screen between them.
    const e = ease(m), low = -11, sy = (A.sun ?? low) * (1 - e) + (B.sun ?? low) * e, o = i === 0 ? u.uOA.value : u.uOB.value, R = (tall ? 1.75 : 3.05) * 5.2; sun.scale.setScalar(R); sun.position.set((i === 0 ? o.x : 0) * 1.28, sy * 1.25, -4);
    const H = HALF * 14; u.uMouse.value.set(mx * H * cam.aspect, my * H, md *= .985); cam.position.x += (mx * .5 - cam.position.x) * .04; cam.position.y += (my * .3 - cam.position.y) * .04; cam.lookAt(0, 0, 0);
    gl.render(world, cam);
  };
  const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || still) return; mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; md = 1; };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas); addEventListener("pointermove", move, { passive: true }); raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("pointermove", move); world.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); gl.dispose(); };
}

"use client";
// The PureMinds Universe — one persistent WebGL scene, re-formed chapter by chapter.
// Layers: energy particles · Creative Nucleus (instanced light-blades + core) · media corridor · globe markers.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { store, type SceneKey } from "@/lib/store";
import { CAMERA, CORE_SCALE, CORRIDOR, GLOBE_R, PALETTES, C, makeBlades, makeParticles } from "./shapes";
import locations from "@/content/locations.json";

export type Quality = { particles: number; blades: number; dpr: [number, number]; rich: boolean };
type Mode = 0 | 1 | 2; // 0 additive glow (signature) · 1 ink (light) · 2 metal (editorial)
const modeOf = (t: string): Mode => (t === "light" ? 1 : t === "editorial" ? 2 : 0);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));

/* ---------------------------------------------------------------- shared morph state */
function useMorph(onRetarget: (next: SceneKey, mix: number) => void, reduced: boolean) {
  const current = useRef<SceneKey>(store.get().scene);
  const mix = useRef(1);
  const { invalidate } = useThree();
  useEffect(() => store.subscribe(() => {
    const next = store.get().scene; if (next === current.current) return;
    onRetarget(next, mix.current); current.current = next; mix.current = reduced ? 1 : 0; invalidate();
  }), [onRetarget, reduced, invalidate]);
  return { current, mix };
}

/* ---------------------------------------------------------------- ENERGY PARTICLES */
const pVert = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aRand;
  uniform float uMix, uTime, uSize, uPR, uMotion, uAspect, uAudio; uniform vec2 uPointer; uniform vec3 uColA, uColB;
  varying vec3 vColor; varying float vAlpha;
  float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
  void main(){
    float m = ease(clamp(uMix*1.4 - aRand*0.4, 0., 1.));
    vec3 p = mix(aFrom, aTo, m);
    p += sin(m*3.14159) * vec3(sin(aRand*40.+uTime), cos(aRand*31.), sin(aRand*17.)) * 0.9;
    p += uMotion * vec3(sin(uTime*.35 + aRand*20.), cos(uTime*.3 + aRand*13.), sin(uTime*.25+aRand*9.)) * (.05 + uAudio*.08);
    vec4 mv = modelViewMatrix * vec4(p,1.);
    vec4 clip = projectionMatrix * mv; vec2 ndc = clip.xy/clip.w;
    vec2 d = (ndc - uPointer) * vec2(uAspect, 1.);
    float f = smoothstep(.35, 0., length(d)) * uMotion;
    mv.xy += normalize(d + 1e-4) * f * .55;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aRand*0.9) * uPR * (9. / max(-mv.z, .5)) * (1. + f*1.5);
    vColor = mix(uColA, uColB, step(.82, aRand)) + f*0.3;
    vAlpha = clamp(0.5 + aRand*0.6, 0., 1.) * smoothstep(45., 6., -mv.z) * smoothstep(.2, 1.4, -mv.z);
  }`;
const pFrag = /* glsl */ `
  uniform float uOpacity; uniform float uMode; varying vec3 vColor; varying float vAlpha;
  void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d); a *= a;
    if (uMode > .5) a = smoothstep(.5, .3, d) * .8;
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity); }`;

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const cache = useRef(new Map<SceneKey, Float32Array>());
  const get = (k: SceneKey) => { let s = cache.current.get(k); if (!s) { s = makeParticles(k, count); cache.current.set(k, s); } return s; };
  const { size } = useThree();
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry(); const start = makeParticles(store.get().scene, count);
    const rand = new Float32Array(count); for (let i = 0; i < count; i++) rand[i] = ((i * 9301 + 49297) % 233280) / 233280;
    g.setAttribute("position", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aTo", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    const m = new THREE.ShaderMaterial({ vertexShader: pVert, fragmentShader: pFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uMix: { value: 1 }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) }, uSize: { value: 3.2 }, uPR: { value: 1 }, uMotion: { value: reduced ? 0 : 1 },
        uAspect: { value: 1 }, uAudio: { value: 0 }, uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uOpacity: { value: 1 }, uMode: { value: 0 } } });
    return { geometry: g, material: m };
  }, [count, reduced]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const { current, mix } = useMorph((next, mx) => {
    const fa = geometry.getAttribute("aFrom").array as Float32Array, ta = geometry.getAttribute("aTo").array as Float32Array, ra = geometry.getAttribute("aRand").array as Float32Array;
    for (let i = 0; i < count; i++) { const m = ease(Math.min(1, Math.max(0, mx * 1.4 - ra[i] * 0.4))); for (let j = 0; j < 3; j++) fa[i * 3 + j] += (ta[i * 3 + j] - fa[i * 3 + j]) * m; }
    ta.set(get(next)); geometry.getAttribute("aFrom").needsUpdate = true; geometry.getAttribute("aTo").needsUpdate = true;
  }, reduced);

  const ca = useRef(new THREE.Color()), cb = useRef(new THREE.Color()), tmp = useRef(new THREE.Color());
  useFrame((state, dt) => {
    const s = store.get(); const u = material.uniforms; const d = Math.min(dt, 0.05);
    if (mix.current < 1) mix.current = Math.min(1, mix.current + d / 2.0);
    u.uMix.value = mix.current; u.uTime.value += reduced ? 0 : d; u.uPR.value = state.gl.getPixelRatio();
    u.uAspect.value = size.width / Math.max(1, size.height); u.uAudio.value = s.audioLevel;
    u.uPointer.value.set(reduced ? 9 : s.pointer.x, reduced ? 9 : s.pointer.y);
    const mode = modeOf(s.theme); u.uMode.value = mode;
    const wantBlend = mode === 0 ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== wantBlend) { material.blending = wantBlend; material.needsUpdate = true; }
    u.uSize.value = mode === 1 ? 2.2 : 3.2; u.uOpacity.value = mode === 1 ? 0.55 : mode === 2 ? 0.7 : 1;
    const [a, b] = PALETTES[s.theme](current.current); const k = reduced ? 1 : Math.min(1, d * 2.5);
    ca.current.lerp(tmp.current.setRGB(...a), k); cb.current.lerp(tmp.current.setRGB(...b), k);
    u.uColA.value.copy(ca.current); u.uColB.value.copy(cb.current);
    if (mix.current < 1) state.invalidate();
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/* ---------------------------------------------------------------- CREATIVE NUCLEUS: light-blades */
const bVert = /* glsl */ `
  attribute vec4 aFrom; attribute vec4 aTo; attribute vec3 aDFrom; attribute vec3 aDTo; attribute float aRand;
  uniform float uMix, uTime, uPulse, uAudio, uMotion, uWidth;
  varying vec3 vN; varying float vAlong; varying float vRand; varying float vDepth;
  float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
  void main(){
    float m = ease(clamp(uMix*1.3 - aRand*0.3, 0., 1.));
    vec3 p = mix(aFrom.xyz, aTo.xyz, m); float len = mix(aFrom.w, aTo.w, m);
    vec3 d = normalize(mix(aDFrom, aDTo, m) + vec3(1e-4, 2e-4, 0.));
    p += sin(m*3.14159) * vec3(sin(aRand*31.+uTime*.7), cos(aRand*17.), sin(aRand*11.)) * .7;
    float breathe = 1. + (uPulse*.14 + uAudio*.07) * sin(uTime*2.4 + aRand*6.2831);
    p *= breathe;
    p += uMotion * .04 * vec3(sin(uTime*.6+aRand*20.), cos(uTime*.5+aRand*13.), sin(uTime*.4+aRand*7.));
    vec3 up = abs(d.y) > .95 ? vec3(1.,0.,0.) : vec3(0.,1.,0.);
    vec3 x = normalize(cross(up, d)); vec3 y = cross(d, x);
    float w = uWidth * (.7 + aRand*.6) * (1. + uPulse*.8);
    vec3 world = p + x*position.x*w + y*position.y*w + d*position.z*len;
    vN = normalize(normalMatrix * (x*normal.x + y*normal.y + d*normal.z));
    vAlong = position.z + .5; vRand = aRand;
    vec4 mv = modelViewMatrix * vec4(world, 1.); vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const bFrag = /* glsl */ `
  uniform vec3 uColA, uColB; uniform float uOpacity, uMode, uTime;
  varying vec3 vN; varying float vAlong; varying float vRand; varying float vDepth;
  void main(){
    vec3 n = normalize(vN); float fres = pow(1. - abs(n.z), 2.);
    vec3 base = mix(uColA, uColB, step(.84, vRand));
    float travel = .5 + .5*sin(vAlong*6.2831 - uTime*3. + vRand*20.);
    vec3 col; float a = uOpacity;
    if (uMode < .5) { col = base * (.55 + fres*1.3) * (.65 + travel*.7); }
    else if (uMode < 1.5) { col = base * (.85 + fres*.25); a *= .92; }
    else { float spec = pow(max(dot(n, normalize(vec3(.35,.75,.55))), 0.), 28.); col = mix(base*.32, vec3(1.), spec) + fres*.22*uColB; }
    a *= smoothstep(48., 8., vDepth) * smoothstep(.4, 1.8, vDepth);
    gl_FragColor = vec4(col, a);
  }`;

function Nucleus({ count, reduced }: { count: number; reduced: boolean }) {
  const cache = useRef(new Map<SceneKey, ReturnType<typeof makeBlades>>());
  const get = (k: SceneKey) => { let s = cache.current.get(k); if (!s) { s = makeBlades(k, count); cache.current.set(k, s); } return s; };
  const { geometry, material } = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const g = new THREE.InstancedBufferGeometry(); g.index = box.index;
    g.setAttribute("position", box.getAttribute("position")); g.setAttribute("normal", box.getAttribute("normal"));
    const s = makeBlades(store.get().scene, count);
    const rand = new Float32Array(count); for (let i = 0; i < count; i++) rand[i] = ((i * 7919 + 104729) % 65536) / 65536;
    g.setAttribute("aFrom", new THREE.InstancedBufferAttribute(s.pos.slice(), 4)); g.setAttribute("aTo", new THREE.InstancedBufferAttribute(s.pos.slice(), 4));
    g.setAttribute("aDFrom", new THREE.InstancedBufferAttribute(s.dir.slice(), 3)); g.setAttribute("aDTo", new THREE.InstancedBufferAttribute(s.dir.slice(), 3));
    g.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
    g.instanceCount = count; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    const m = new THREE.ShaderMaterial({ vertexShader: bVert, fragmentShader: bFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uMix: { value: 1 }, uTime: { value: 0 }, uPulse: { value: 0 }, uAudio: { value: 0 }, uMotion: { value: reduced ? 0 : 1 }, uWidth: { value: 0.02 },
        uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uOpacity: { value: 1 }, uMode: { value: 0 } } });
    box.dispose();
    return { geometry: g, material: m };
  }, [count, reduced]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const { current, mix } = useMorph((next, mx) => {
    const F = geometry.getAttribute("aFrom") as THREE.InstancedBufferAttribute, T = geometry.getAttribute("aTo") as THREE.InstancedBufferAttribute;
    const DF = geometry.getAttribute("aDFrom") as THREE.InstancedBufferAttribute, DT = geometry.getAttribute("aDTo") as THREE.InstancedBufferAttribute;
    const ra = geometry.getAttribute("aRand").array as Float32Array;
    const fa = F.array as Float32Array, ta = T.array as Float32Array, dfa = DF.array as Float32Array, dta = DT.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const m = ease(Math.min(1, Math.max(0, mx * 1.3 - ra[i] * 0.3)));
      for (let j = 0; j < 4; j++) fa[i * 4 + j] += (ta[i * 4 + j] - fa[i * 4 + j]) * m;
      for (let j = 0; j < 3; j++) dfa[i * 3 + j] += (dta[i * 3 + j] - dfa[i * 3 + j]) * m;
    }
    const nx = get(next); ta.set(nx.pos); dta.set(nx.dir);
    F.needsUpdate = T.needsUpdate = DF.needsUpdate = DT.needsUpdate = true;
  }, reduced);

  const lastPulse = useRef(store.get().pulse);
  const ca = useRef(new THREE.Color()), cb = useRef(new THREE.Color()), tmp = useRef(new THREE.Color());
  useFrame((state, dt) => {
    const s = store.get(); const u = material.uniforms; const d = Math.min(dt, 0.05);
    if (mix.current < 1) mix.current = Math.min(1, mix.current + d / 2.2);
    u.uMix.value = mix.current; u.uTime.value += reduced ? 0 : d; u.uAudio.value = s.audioLevel;
    if (s.pulse !== lastPulse.current) { lastPulse.current = s.pulse; u.uPulse.value = 1; }
    u.uPulse.value = damp(u.uPulse.value, 0, 2.2, d);
    const mode = modeOf(s.theme); u.uMode.value = mode;
    const blend = mode === 0 ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (material.blending !== blend) { material.blending = blend; material.depthWrite = mode === 2; material.needsUpdate = true; }
    u.uWidth.value = mode === 2 ? 0.03 : 0.02;
    const [a, b] = PALETTES[s.theme](current.current); const k = reduced ? 1 : Math.min(1, d * 2.5);
    ca.current.lerp(tmp.current.setRGB(...a), k); cb.current.lerp(tmp.current.setRGB(...b), k);
    u.uColA.value.copy(ca.current); u.uColB.value.copy(cb.current);
    if (mix.current < 1 || u.uPulse.value > 0.01) state.invalidate();
  });
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/* ---------------------------------------------------------------- CORE: the brand dot as a glass light-body */
const cVert = /* glsl */ `
  uniform float uTime, uAudio; varying vec3 vN; varying vec3 vP;
  void main(){ vec3 p = position * (1. + .025*sin(position.y*7.+uTime*1.6) + uAudio*.04*sin(position.x*9.+uTime*3.));
    vN = normalize(normalMatrix*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const cFrag = /* glsl */ `
  uniform vec3 uColA, uColB; uniform float uTime, uMode, uOpacity; varying vec3 vN; varying vec3 vP;
  void main(){ float fres = pow(1.-abs(vN.z), 2.4);
    float bands = .5+.5*sin(dot(vP, vec3(3.1,4.7,2.3))*2. + uTime*.9) * sin(vP.y*5. - uTime*.6);
    vec3 col; float a;
    if (uMode < .5) { col = uColA*(fres*1.6 + bands*.25) + uColB*pow(fres,6.)*.8; a = clamp(fres*1.1 + bands*.18, 0., 1.); }
    else if (uMode < 1.5) { col = mix(vec3(1.), uColA, .25 + fres*.6) ; col -= bands*.05; a = .55 + fres*.4; }
    else { float spec = pow(max(dot(vN, normalize(vec3(.3,.8,.5))),0.), 40.); col = mix(vec3(.08,.09,.1), vec3(.85), fres*.7) + spec + uColB*bands*.08; a = .95; }
    gl_FragColor = vec4(col, a*uOpacity); }`;

function Core({ reduced, rich }: { reduced: boolean; rich: boolean }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: cVert, fragmentShader: cFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAudio: { value: 0 }, uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uMode: { value: 0 }, uOpacity: { value: 1 } } }), []);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.62, rich ? 5 : 3), [rich]);
  useEffect(() => () => { material.dispose(); geometry.dispose(); }, [material, geometry]);
  const lastPulse = useRef(0); const pulse = useRef(0); const sc = useRef(CORE_SCALE[store.get().scene]);
  useFrame((_, dt) => {
    const s = store.get(); const d = Math.min(dt, 0.05); const u = material.uniforms;
    u.uTime.value += reduced ? 0 : d; u.uAudio.value = s.audioLevel;
    if (s.pulse !== lastPulse.current) { lastPulse.current = s.pulse; pulse.current = 1; }
    pulse.current = damp(pulse.current, 0, 2.5, d);
    const mode = modeOf(s.theme); u.uMode.value = mode;
    const blend = mode === 0 ? THREE.AdditiveBlending : THREE.NormalBlending; if (material.blending !== blend) { material.blending = blend; material.needsUpdate = true; }
    const [a, b] = PALETTES[s.theme](s.scene); u.uColA.value.setRGB(...(mode === 0 ? C.cyan : a)); u.uColB.value.setRGB(...b);
    sc.current = reduced ? CORE_SCALE[s.scene] : damp(sc.current, CORE_SCALE[s.scene], 2.2, d);
    const k = sc.current * (1 + pulse.current * 0.18 + s.audioLevel * 0.08);
    mesh.current.scale.setScalar(Math.max(k, 0.0001)); mesh.current.visible = k > 0.01;
    mesh.current.rotation.y += reduced ? 0 : d * 0.15;
  });
  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}

/* ---------------------------------------------------------------- MEDIA CORRIDOR (Imagination → Reality) */
const mVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const mFrag = /* glsl */ `
  uniform sampler2D uMap; uniform float uReveal, uOpacity, uTime, uHas; uniform vec3 uEdge, uBg; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
  void main(){
    float noise = n(vUv*9. + uTime*.15)*.65 + n(vUv*31.)*.35;
    float edge = uReveal*1.25 - .12;
    float shown = smoothstep(edge-.02, edge+.02, 1.-noise);
    vec3 img = uHas > .5 ? texture2D(uMap, vUv).rgb : uBg;
    float rim = smoothstep(.06, 0., abs((1.-noise) - edge)) * step(.01, uReveal) * (1.-step(.99, uReveal));
    vec2 g = abs(fract(vUv*vec2(16.,10.))-.5); float grid = smoothstep(.47,.5,max(g.x,g.y))*.35;
    vec3 col = mix(uEdge*grid, img, shown) + uEdge*rim*1.6;
    float frame = step(.006, vUv.x)*step(vUv.x,.994)*step(.01, vUv.y)*step(vUv.y,.99);
    col = mix(uEdge, col, frame);
    gl_FragColor = vec4(col, uOpacity * max(shown, grid + rim + (1.-frame)) ); }`;

function Corridor({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const items = useRef(store.get().corridor);
  const planes = useRef<{ mesh: THREE.Mesh; mat: THREE.ShaderMaterial; z: number }[]>([]);
  const loaded = useRef(false);
  const geo = useMemo(() => new THREE.PlaneGeometry(3.4, 2.125), []);
  const build = () => {
    const g = group.current; if (!g) return;
    planes.current.forEach((p) => { g.remove(p.mesh); p.mat.dispose(); (p.mat.uniforms.uMap.value as THREE.Texture | null)?.dispose(); });
    planes.current = items.current.map((it, k) => {
      const mat = new THREE.ShaderMaterial({ vertexShader: mVert, fragmentShader: mFrag, transparent: true, depthWrite: false,
        uniforms: { uMap: { value: null }, uHas: { value: 0 }, uReveal: { value: 0 }, uOpacity: { value: 0 }, uTime: { value: 0 }, uEdge: { value: new THREE.Color(...C.cyanHi) }, uBg: { value: new THREE.Color(0.02, 0.05, 0.09) } } });
      const mesh = new THREE.Mesh(geo, mat); const side = k % 2 ? 1 : -1; const z = 2 - k * CORRIDOR.spacing - CORRIDOR.spacing / 2;
      mesh.position.set(side * 1.75, (k % 3 - 1) * 0.25, z); mesh.rotation.y = -side * 0.32; g.add(mesh);
      return { mesh, mat, z };
    });
    loaded.current = false;
  };
  useEffect(() => { build(); const un = store.subscribe(() => { const c = store.get().corridor; if (c !== items.current) { items.current = c; build(); } }); return () => { un(); planes.current.forEach((p) => { p.mat.dispose(); (p.mat.uniforms.uMap.value as THREE.Texture | null)?.dispose(); }); geo.dispose(); }; }, []); // eslint-disable-line
  useFrame((state, dt) => {
    const s = store.get(); const near = ["production", "reality", "gallery"].includes(s.scene);
    if (near && !loaded.current && planes.current.length) {
      loaded.current = true; const loader = new THREE.TextureLoader();
      planes.current.forEach((p, k) => loader.load(items.current[k].src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; p.mat.uniforms.uMap.value = t; p.mat.uniforms.uHas.value = 1; state.invalidate(); }));
    }
    const on = s.scene === "reality"; const camZ = state.camera.position.z; const d = Math.min(dt, 0.05);
    group.current.visible = on || planes.current.some((p) => p.mat.uniforms.uOpacity.value > 0.01);
    for (const p of planes.current) {
      const u = p.mat.uniforms; const dist = camZ - p.z;
      const target = on ? THREE.MathUtils.clamp(1 - (dist - 4) / 12, 0, 1) : 0;
      u.uReveal.value = reduced ? (target > 0 ? 1 : 0) : damp(u.uReveal.value, target, 3, d);
      u.uOpacity.value = reduced ? (on ? 1 : 0) : damp(u.uOpacity.value, on ? (dist < -1 ? 0 : 1) : 0, 3, d);
      u.uTime.value += d;
    }
  });
  return <group ref={group} />;
}

/* ---------------------------------------------------------------- GLOBE MARKERS */
function dotTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function GlobeMarkers({ reduced }: { reduced: boolean }) {
  const geo = useMemo(() => {
    const items = (locations as any).items as { lat: number; lng: number; kind: string }[];
    const pos = new Float32Array(items.length * 3), col = new Float32Array(items.length * 3);
    items.forEach((l, i) => { const la = (l.lat * Math.PI) / 180, ln = (l.lng * Math.PI) / 180, R = GLOBE_R * 1.04;
      pos.set([R * Math.cos(la) * Math.sin(ln), R * Math.sin(la), R * Math.cos(la) * Math.cos(ln)], i * 3); col.set(l.kind === "country" ? C.white : l.kind === "international" ? C.amber : C.orange, i * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ size: 0.16, map: dotTexture(), alphaTest: 0.01, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true }), []);
  useEffect(() => () => { geo.dispose(); mat.map?.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame((_, dt) => { const on = store.get().scene === "globe"; mat.opacity = reduced ? (on ? 1 : 0) : THREE.MathUtils.lerp(mat.opacity, on ? 1 : 0, Math.min(1, dt * 3)); mat.size = 0.16 + (reduced ? 0 : Math.sin(performance.now() / 400) * 0.03); });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ---------------------------------------------------------------- WORLD GROUP (motion per chapter) */
function World({ q, reduced }: { q: Quality; reduced: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const spin = useRef(0);
  const { size } = useThree();
  useFrame((_, dt) => {
    const s = store.get(); const k = s.scene; const d = Math.min(dt, 0.05); const l = reduced ? 1 : Math.min(1, d * 2.5);
    let tx = 0, ty = 0, tz = 0;
    if (k === "globe") { if (s.globeTarget) { tx = (s.globeTarget.lat * Math.PI) / 180; ty = (-s.globeTarget.lng * Math.PI) / 180; } else { spin.current -= reduced ? 0 : d * 0.08; tx = 0.35; ty = spin.current; } }
    else if (k === "campaigns") { spin.current += reduced ? 0 : d * 0.05; ty = spin.current; tx = 0.05; }
    else if (k === "production") { spin.current += reduced ? 0 : d * 0.06; tz = spin.current; }
    else if (k === "hero" || k === "connection" || k === "impact") { spin.current += reduced ? 0 : d * (k === "connection" ? 0.12 : 0.07); ty = spin.current + (s.pointer.x < 2 ? s.pointer.x * 0.25 : 0); tx = s.pointer.y < 2 ? -s.pointer.y * 0.12 : 0; }
    else spin.current = 0;
    const lerpA = (a: number, b: number) => { let x = (b - a) % (Math.PI * 2); if (x > Math.PI) x -= Math.PI * 2; if (x < -Math.PI) x += Math.PI * 2; return a + x * l; };
    g.current.rotation.x = lerpA(g.current.rotation.x, tx); g.current.rotation.y = lerpA(g.current.rotation.y, ty); g.current.rotation.z = lerpA(g.current.rotation.z, tz);
    const wide = size.width > 1100; const rtl = document.documentElement.dir === "rtl";
    const ox = wide && k === "globe" ? (rtl ? 2.4 : -2.4) : 0; const oy = !wide && k === "globe" ? 1.6 : 0;
    g.current.position.x = THREE.MathUtils.lerp(g.current.position.x, ox, l); g.current.position.y = THREE.MathUtils.lerp(g.current.position.y, oy, l);
  });
  return (
    <group ref={g}>
      <Particles count={q.particles} reduced={reduced} />
      <Nucleus count={q.blades} reduced={reduced} />
      <Core reduced={reduced} rich={q.rich} />
      <GlobeMarkers reduced={reduced} />
    </group>
  );
}

/* ---------------------------------------------------------------- CAMERA CHOREOGRAPHY */
function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size } = useThree();
  const prog = useRef(0); const look = useRef(new THREE.Vector3()); const tgt = useRef(new THREE.Vector3()); const lk = useRef(new THREE.Vector3());
  const from = useRef(new THREE.Vector3()), to = useRef(new THREE.Vector3());
  useFrame((_, dt) => {
    const s = store.get(); const c = CAMERA[s.scene]; const d = Math.min(dt, 0.05); const cam = camera as THREE.PerspectiveCamera;
    const travel = s.scene === "reality";
    prog.current = reduced ? s.sceneProgress : damp(prog.current, s.sceneProgress, travel ? 6 : 3, d);
    const t = ease(prog.current);
    from.current.set(...c.from); to.current.set(...c.to); tgt.current.lerpVectors(from.current, to.current, travel ? prog.current : t);
    const aspect = size.width / Math.max(1, size.height);
    if (!travel && aspect < 1) { lk.current.set(...c.look); tgt.current.sub(lk.current).multiplyScalar(1 + (1 - aspect) * 0.85).add(lk.current); }
    if (!reduced && s.pointer.x < 2) { tgt.current.x += s.pointer.x * 0.5; tgt.current.y += s.pointer.y * 0.3; }
    if (reduced) cam.position.copy(tgt.current); else cam.position.x = damp(cam.position.x, tgt.current.x, travel ? 6 : 2, d), cam.position.y = damp(cam.position.y, tgt.current.y, travel ? 6 : 2, d), cam.position.z = damp(cam.position.z, tgt.current.z, travel ? 7 : 2, d);
    if (travel) lk.current.set(cam.position.x * 0.2, 0, cam.position.z - 10); else lk.current.set(...c.look);
    look.current.lerp(lk.current, reduced ? 1 : Math.min(1, d * (travel ? 6 : 2.5))); cam.lookAt(look.current);
    const fov = damp(cam.fov, c.fov, reduced ? 100 : 2, d); if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  });
  return null;
}

/* ---------------------------------------------------------------- lifecycle helpers */
function Ready() { const sent = useRef(false); useFrame(() => { if (!sent.current) { sent.current = true; requestAnimationFrame(() => store.set({ sceneReady: true })); } }); return null; }
function Invalidator() { const { invalidate } = useThree(); useEffect(() => store.subscribe(() => invalidate()), [invalidate]); return null; }
function AdaptiveQuality() {
  const { gl } = useThree(); const acc = useRef({ t: 0, f: 0, n: 0 });
  useFrame((_, dt) => { const a = acc.current; if (a.n > 2) return; a.t += dt; a.f++; if (a.f === 120) { const avg = a.t / a.f; if (avg > 1 / 40 && gl.getPixelRatio() > 1) gl.setPixelRatio(Math.max(1, gl.getPixelRatio() - 0.35)); a.t = 0; a.f = 0; a.n++; } });
  return null;
}
function Visibility() { const { setFrameloop } = useThree() as any; useEffect(() => { const on = () => setFrameloop(document.hidden ? "never" : "always"); document.addEventListener("visibilitychange", on); return () => document.removeEventListener("visibilitychange", on); }, [setFrameloop]); return null; }

export default function Scene({ q, reduced }: { q: Quality; reduced: boolean }) {
  return (
    <Canvas dpr={q.dpr} frameloop={reduced ? "demand" : "always"} aria-hidden
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: true }}
      camera={{ fov: 50, near: 0.1, far: 120, position: [0, 0, 3.2] }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}>
      <World q={q} reduced={reduced} />
      <Corridor reduced={reduced} />
      <CameraRig reduced={reduced} />
      <Ready />
      {reduced ? <Invalidator /> : <><AdaptiveQuality /><Visibility /></>}
    </Canvas>
  );
}

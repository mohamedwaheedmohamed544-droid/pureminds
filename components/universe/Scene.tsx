"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { store, type SceneKey } from "@/lib/store";
import { CAMERA, GLOBE_R, PALETTE, makeShape, BRAND } from "./shapes";
import locations from "@/content/locations.json";

const vert = /* glsl */ `
  attribute vec3 aFrom; attribute vec3 aTo; attribute float aRand;
  uniform float uMix; uniform float uTime; uniform vec2 uPointer; uniform float uSize; uniform float uPR; uniform float uMotion; uniform float uAspect;
  uniform vec3 uColA; uniform vec3 uColB;
  varying vec3 vColor; varying float vAlpha;
  float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
  void main(){
    float m = ease(clamp(uMix*1.4 - aRand*0.4, 0., 1.));
    vec3 p = mix(aFrom, aTo, m);
    // in-flight swirl while morphing
    float fly = sin(m*3.14159);
    p += fly * vec3(sin(aRand*40.+uTime), cos(aRand*31.), sin(aRand*17.)) * 0.9;
    // ambient drift
    p += uMotion * vec3(sin(uTime*.35 + aRand*20.)*.05, cos(uTime*.3 + aRand*13.)*.05, sin(uTime*.25+aRand*9.)*.05);
    vec4 mv = modelViewMatrix * vec4(p,1.);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = (ndc - uPointer) * vec2(uAspect, 1.);
    float f = smoothstep(.35, 0., length(d)) * uMotion;
    mv.xy += normalize(d + 1e-4) * f * .55;
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.55 + aRand*0.9);
    gl_PointSize = size * uPR * (9. / -mv.z) * (1. + f*1.5);
    vColor = mix(uColA, uColB, step(.82, aRand)) + f*0.35;
    vAlpha = clamp(0.55 + aRand*0.6, 0., 1.) * smoothstep(40., 6., -mv.z);
  }`;
const frag = /* glsl */ `
  uniform float uOpacity; varying vec3 vColor; varying float vAlpha;
  void main(){
    vec2 c = gl_PointCoord - .5; float d = length(c);
    float a = smoothstep(.5, .0, d); a *= a;
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }`;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const pts = useRef<THREE.Points>(null!);
  const group = useRef<THREE.Group>(null!);
  const cache = useRef(new Map<SceneKey, Float32Array>());
  const shape = (k: SceneKey) => { let s = cache.current.get(k); if (!s) { s = makeShape(k, count); cache.current.set(k, s); } return s; };
  const current = useRef<SceneKey>(store.get().scene);
  const mixRef = useRef(1);
  const colA = useRef(new THREE.Color(...PALETTE[current.current][0]));
  const colB = useRef(new THREE.Color(...PALETTE[current.current][1]));
  const { invalidate, size } = useThree();

  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const start = makeShape(current.current, count);
    const rand = new Float32Array(count); for (let i = 0; i < count; i++) rand[i] = ((i * 9301 + 49297) % 233280) / 233280;
    g.setAttribute("position", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aTo", new THREE.BufferAttribute(start.slice(), 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uMix: { value: 1 }, uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(9, 9) }, uSize: { value: 3.4 }, uPR: { value: 1 },
        uMotion: { value: reduced ? 0 : 1 }, uAspect: { value: 1 }, uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uOpacity: { value: 1 } },
    });
    return { geometry: g, material: m };
  }, [count, reduced]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  // Retarget the morph when the chapter changes
  useEffect(() => store.subscribe(() => {
    const next = store.get().scene;
    if (next === current.current) return;
    const from = geometry.getAttribute("aFrom") as THREE.BufferAttribute;
    const to = geometry.getAttribute("aTo") as THREE.BufferAttribute;
    const rand = geometry.getAttribute("aRand") as THREE.BufferAttribute;
    const mx = mixRef.current;
    const fa = from.array as Float32Array, ta = to.array as Float32Array, ra = rand.array as Float32Array;
    for (let i = 0; i < count; i++) { // freeze current interpolated position as the new origin
      const m = ease(Math.min(1, Math.max(0, mx * 1.4 - ra[i] * 0.4)));
      for (let j = 0; j < 3; j++) fa[i * 3 + j] = fa[i * 3 + j] + (ta[i * 3 + j] - fa[i * 3 + j]) * m;
    }
    ta.set(shape(next));
    from.needsUpdate = true; to.needsUpdate = true;
    mixRef.current = reduced ? 1 : 0;
    current.current = next;
    invalidate();
  }), [geometry, count, reduced, invalidate]);

  const globeRot = useRef(new THREE.Euler());
  useFrame((state, dt) => {
    const s = store.get();
    const u = material.uniforms;
    const d = Math.min(dt, 0.05);
    if (mixRef.current < 1) mixRef.current = Math.min(1, mixRef.current + d / 2.0);
    u.uMix.value = mixRef.current;
    u.uTime.value += reduced ? 0 : d;
    u.uPR.value = state.gl.getPixelRatio();
    u.uAspect.value = size.width / Math.max(1, size.height);
    u.uPointer.value.set(reduced ? 9 : s.pointer.x, reduced ? 9 : s.pointer.y);
    const [a, b] = PALETTE[current.current];
    colA.current.lerp(new THREE.Color(...a), reduced ? 1 : d * 2); colB.current.lerp(new THREE.Color(...b), reduced ? 1 : d * 2);
    u.uColA.value.copy(colA.current); u.uColB.value.copy(colB.current);
    // group motion per scene
    const g = group.current;
    const k = current.current;
    let tx = 0, ty = 0, tz = 0;
    if (k === "globe") {
      const tgt = s.globeTarget;
      if (tgt) { tx = (tgt.lat * Math.PI) / 180; ty = (-tgt.lng * Math.PI) / 180; }
      else { tx = 0.35; ty = globeRot.current.y - d * 0.08; }
      globeRot.current.set(tx, ty, 0);
    } else if (k === "campaigns") { ty = g.rotation.y + d * 0.08; tx = 0.15; }
    else if (k === "production") { tz = g.rotation.z + d * 0.05; }
    else if (k === "hero") { ty = s.pointer.x * 0.15; tx = -s.pointer.y * 0.08; }
    const lerp = reduced ? 1 : Math.min(1, d * 2.5);
    if (k === "campaigns" || k === "production") { g.rotation.set(THREE.MathUtils.lerp(g.rotation.x, tx, lerp), k === "campaigns" ? ty : THREE.MathUtils.lerp(g.rotation.y, 0, lerp), k === "production" ? tz : 0); }
    else if (k === "globe" && !s.globeTarget) { g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, tx, lerp); g.rotation.y = ty; g.rotation.z = 0; }
    else { g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, tx, lerp); g.rotation.y = lerpAngle(g.rotation.y, ty, lerp); g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, tz, lerp); }
    // Offset formations that share the viewport with a side panel (globe list, ecosystem panel)
    const wide = size.width > 1100; const rtl = document.documentElement.dir === "rtl";
    const ox = wide && k === "globe" ? (rtl ? 2.4 : -2.4) : 0;
    const oy = !wide && k === "globe" ? 1.6 : 0;
    g.position.x = THREE.MathUtils.lerp(g.position.x, ox, lerp); g.position.y = THREE.MathUtils.lerp(g.position.y, oy, lerp);
    if (mixRef.current < 1 && reduced === false) state.invalidate();
  });

  return (
    <group ref={group}>
      <points ref={pts} geometry={geometry} material={material} frustumCulled={false} />
      <GlobeMarkers reduced={reduced} />
    </group>
  );
}
function lerpAngle(a: number, b: number, t: number) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

function dotTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function GlobeMarkers({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const items = (locations as any).items as { lat: number; lng: number; kind: string }[];
    const pos = new Float32Array(items.length * 3); const col = new Float32Array(items.length * 3);
    items.forEach((l, i) => {
      const la = (l.lat * Math.PI) / 180, ln = (l.lng * Math.PI) / 180, R = GLOBE_R * 1.04;
      pos.set([R * Math.cos(la) * Math.sin(ln), R * Math.sin(la), R * Math.cos(la) * Math.cos(ln)], i * 3);
      const c = l.kind === "country" ? BRAND.white : l.kind === "international" ? BRAND.amber : BRAND.orange; col.set(c, i * 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ size: 0.14, map: dotTexture(), alphaTest: 0.01, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }), []);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame((_, dt) => {
    const on = store.get().scene === "globe";
    mat.opacity = reduced ? (on ? 1 : 0) : THREE.MathUtils.lerp(mat.opacity, on ? 1 : 0, Math.min(1, dt * 3));
    mat.size = 0.16 + (reduced ? 0 : Math.sin(performance.now() / 400) * 0.03);
  });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = store.get();
    const k = s.scene; const [x, y, z, ly] = CAMERA[k];
    const px = reduced ? 0 : s.pointer.x * 0.6, py = reduced ? 0 : s.pointer.y * 0.35;
    const dolly = reduced ? 0 : s.sceneProgress * 1.4;
    target.set(x + px, y + py, z - dolly);
    camera.position.lerp(target, reduced ? 1 : Math.min(1, dt * 1.6));
    camera.lookAt(0, k === "inside" ? -0.8 : ly ?? 0, 0);
  });
  return null;
}

function Invalidator() {
  const { invalidate } = useThree();
  useEffect(() => store.subscribe(() => invalidate()), [invalidate]);
  return null;
}

function AdaptiveQuality({ onDegrade }: { onDegrade: () => void }) {
  const { gl } = useThree();
  const acc = useRef({ t: 0, f: 0, done: false });
  useFrame((_, dt) => {
    const a = acc.current; if (a.done) return;
    a.t += dt; a.f++;
    if (a.f === 120) { a.done = true; const avg = a.t / a.f; if (avg > 1 / 40) { gl.setPixelRatio(1); onDegrade(); } }
  });
  return null;
}

export default function Scene({ count, reduced, dpr }: { count: number; reduced: boolean; dpr: [number, number] }) {
  const countRef = useRef(count);
  return (
    <Canvas
      dpr={dpr}
      frameloop={reduced ? "demand" : "always"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: false }}
      camera={{ fov: 50, near: 0.1, far: 80, position: CAMERA.hero.slice(0, 3) as [number, number, number] }}
      aria-hidden
      onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); }}
    >
      <Particles count={countRef.current} reduced={reduced} />
      <CameraRig reduced={reduced} />
      {reduced && <Invalidator />}
      {!reduced && <AdaptiveQuality onDegrade={() => document.documentElement.dataset.gpu = "low"} />}
    </Canvas>
  );
}

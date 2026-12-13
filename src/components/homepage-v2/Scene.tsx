"use client";
/* eslint-disable react-hooks/immutability -- R3F pattern: three.js objects and the shared motion
   state are mutated per frame inside useFrame/effects, outside React render. */

// Homepage V2 — real-time 3D layer: the glass iD sculpture (extruded from the traced official mark)
// and the continuous electric-blue ribbon. Everything is laid out in "reference pixels" (the
// approved 1672×941 desktop mockup, or a 390×844 mobile frame) so the composition matches the
// mockups at any viewport size.

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, MeshTransmissionMaterial } from "@react-three/drei";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as THREE from "three";
import shapesJson from "./logo-shapes.json";

export type MotionState = {
  p: number; // scroll transition progress 0 → 1 (hero → solutions)
  intro: number; // entrance timeline 0 → 1
  px: number; // pointer −1..1
  py: number;
  reduced: boolean;
  mobile: boolean;
  rtl: boolean;
  invalidate?: () => void;
};

type V3 = [number, number, number];
type RibbonDef = {
  pts: V3[];
  width: number;
  twist: [number, number][]; // [t, angle]
  wave: number;
  kind: "main" | "accent" | "pale";
  draw: [number, number]; // intro window in which the ribbon draws itself
  followHero?: boolean; // moves with the HTML hero zoom (keeps clear of the headline)
};
type Layout = {
  refW: number;
  refH: number;
  sculpt: { u: number; v: number; h: number; rotY: number; rotX: number };
  zoom: { s: number; u: number; v: number };
  heroZoom: { s: number; u: number; v: number };
  ribbons: RibbonDef[];
};

const DESKTOP: Layout = {
  refW: 1672,
  refH: 941,
  sculpt: { u: 1236, v: 528, h: 610, rotY: 0.2, rotX: 0.06 },
  zoom: { s: 0.773, u: 1122, v: -184 },
  heroZoom: { s: 0.8, u: 395, v: -180 },
  ribbons: [
    {
      kind: "main",
      width: 104,
      wave: 0.2,
      draw: [0.0, 0.62],
      pts: [
        [-760, 1090, 240], [-320, 985, 190], [150, 962, 140], [560, 868, 70], [790, 770, -40],
        [930, 690, -200], [1080, 610, -250], [1300, 515, -255], [1530, 420, -255], [1780, 330, -270], [2200, 225, -310],
      ],
      twist: [[0, 0.3], [0.2, 0.2], [0.34, 1.25], [0.44, 2.45], [0.56, 3.0], [0.76, 3.25], [1, 3.55]],
    },
    {
      kind: "accent",
      width: 92,
      wave: 0.18,
      draw: [0.18, 0.6],
      followHero: true,
      pts: [[-320, -90, -60], [-10, 50, 0], [88, 140, 30], [44, 248, 20], [-140, 340, -20], [-380, 425, -60]],
      twist: [[0, 0.9], [0.35, 0.45], [0.55, 0.25], [0.8, 0.7], [1, 1.0]],
    },
    {
      kind: "pale",
      width: 210,
      wave: 0.12,
      draw: [0.35, 0.85],
      pts: [[1420, 620, -520], [1610, 300, -470], [1760, 170, -440], [2100, 60, -420]],
      twist: [[0, 0.5], [0.5, 0.2], [1, 0.4]],
    },
  ],
};

const MOBILE: Layout = {
  refW: 390,
  refH: 844,
  sculpt: { u: 232, v: 640, h: 262, rotY: 0.2, rotX: 0.06 },
  zoom: { s: 0.8, u: 200, v: -120 },
  heroZoom: { s: 0.82, u: 195, v: -120 },
  ribbons: [
    {
      kind: "main",
      width: 50,
      wave: 0.2,
      draw: [0.0, 0.62],
      pts: [
        [-320, 820, 120], [-90, 762, 80], [40, 728, -40], [120, 700, -130], [230, 648, -160],
        [330, 598, -165], [440, 540, -175], [610, 468, -200],
      ],
      twist: [[0, 0.3], [0.22, 0.2], [0.36, 1.25], [0.46, 2.45], [0.58, 3.0], [0.78, 3.25], [1, 3.55]],
    },
    {
      kind: "accent",
      width: 40,
      wave: 0.18,
      draw: [0.18, 0.6],
      followHero: true,
      pts: [[470, 110, -40], [384, 160, 0], [362, 206, 10], [386, 252, 5], [480, 296, -20]],
      twist: [[0, 0.9], [0.4, 0.4], [0.7, 0.5], [1, 1.0]],
    },
    {
      kind: "pale",
      width: 100,
      wave: 0.12,
      draw: [0.35, 0.85],
      pts: [[290, 720, -400], [352, 580, -380], [420, 488, -360], [570, 420, -350]],
      twist: [[0, 0.5], [0.5, 0.2], [1, 0.4]],
    },
  ],
};

const FOV = 26;
const CAM_Z = 18;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeBack = (x: number) => {
  const t = clamp01(x) - 1;
  const c = 1.55;
  return 1 + (c + 1) * t * t * t + c * t * t;
};
function keyed(keys: [number, number][], t: number) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, a0] = keys[i - 1];
      const [t1, a1] = keys[i];
      const k = (t - t0) / (t1 - t0);
      return a0 + (a1 - a0) * (k * k * (3 - 2 * k));
    }
  }
  return keys[keys.length - 1][1];
}

/* ------------------------------------------------------------------ ribbon */

const SEG = 340; // samples along the ribbon
const COLS = 7; // vertices across (slightly curled cross-section)

function Ribbon({ def, state, mirror }: { def: RibbonDef; state: React.RefObject<MotionState>; mirror: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const { geometry, curve, base } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = (SEG + 1) * COLS;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const col = new Float32Array(n * 3);
    const deep = new THREE.Color("#0066FF");
    const edge = new THREE.Color("#5a9bff");
    const pale = new THREE.Color("#c9dbff");
    for (let i = 0; i <= SEG; i++)
      for (let j = 0; j < COLS; j++) {
        const s = Math.abs(j / (COLS - 1) - 0.5) * 2; // 0 centre → 1 edge
        const c = def.kind === "pale" ? pale : deep.clone().lerp(edge, s * s * 0.85);
        c.toArray(col, (i * COLS + j) * 3);
      }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const idx: number[] = [];
    for (let i = 0; i < SEG; i++)
      for (let j = 0; j < COLS - 1; j++) {
        const a = i * COLS + j;
        const b = a + 1;
        const c = a + COLS;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    g.setIndex(idx);
    const base = def.pts.map(([u, v, z]) => new THREE.Vector3(mirror ? -u : u, -v, z));
    const curve = new THREE.CatmullRomCurve3(base.map((b) => b.clone()), false, "centripetal");
    curve.arcLengthDivisions = 320;
    return { geometry: g, curve, base };
  }, [def, mirror]);

  const tmp = useMemo(
    () => ({ P: new THREE.Vector3(), T: new THREE.Vector3(), S: new THREE.Vector3(), N: new THREE.Vector3(), Z: new THREE.Vector3(0, 0, 1) }),
    [],
  );

  useFrame(({ clock }) => {
    const st = state.current;
    if (!st) return;
    const time = st.reduced ? 0 : clock.elapsedTime;
    // gentle continuous drift of the control points
    curve.points.forEach((pt, i) => {
      const b = base[i];
      pt.set(
        b.x + Math.sin(time * 0.35 + i * 1.7) * 10,
        b.y + Math.sin(time * 0.42 + i * 2.3) * 14,
        b.z + Math.cos(time * 0.3 + i * 1.1) * 18,
      );
    });
    curve.updateArcLengths();
    const pos = geometry.attributes.position.array as Float32Array;
    const nor = geometry.attributes.normal.array as Float32Array;
    const { P, T, S, N, Z } = tmp;
    const half = def.width / 2;
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG;
      curve.getPointAt(t, P);
      curve.getTangentAt(t, T);
      S.crossVectors(T, Z);
      if (S.lengthSq() < 1e-6) S.set(1, 0, 0);
      S.normalize();
      N.crossVectors(S, T).normalize();
      let th = keyed(def.twist, t) + def.wave * Math.sin(Math.PI * 2 * (1.3 * t - 0.07 * time));
      if (mirror) th = -th;
      const c = Math.cos(th);
      const s = Math.sin(th);
      // rotate S/N about T by th
      const sx = S.x * c + N.x * s, sy = S.y * c + N.y * s, sz = S.z * c + N.z * s;
      const nx = N.x * c - S.x * s, ny = N.y * c - S.y * s, nz = N.z * c - S.z * s;
      for (let j = 0; j < COLS; j++) {
        const q = (j / (COLS - 1)) * 2 - 1;
        const curl = q * q * half * 0.16;
        const k = (i * COLS + j) * 3;
        pos[k] = P.x + sx * q * half - nx * curl;
        pos[k + 1] = P.y + sy * q * half - ny * curl;
        pos[k + 2] = P.z + sz * q * half - nz * curl;
        // normal of the curled cross-section
        const bend = q * 0.32;
        nor[k] = nx + sx * bend;
        nor[k + 1] = ny + sy * bend;
        nor[k + 2] = nz + sz * bend;
      }
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.normal.needsUpdate = true;
    geometry.computeBoundingSphere();
    const d = easeInOut((st.intro - def.draw[0]) / (def.draw[1] - def.draw[0]));
    geometry.setDrawRange(0, Math.floor(d * SEG) * (COLS - 1) * 6);
    if (ref.current) ref.current.visible = d > 0.001;
  });

  const material = useMemo(() => {
    if (def.kind === "pale")
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#cddcff"), envMapIntensity: 0.5, specularIntensity: 0.1, roughness: 0.3,
        side: THREE.DoubleSide, toneMapped: false,
      });
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#0066FF"),
      roughness: 0.3,
      metalness: 0,
      specularIntensity: 0.06,
      clearcoat: 0.28,
      clearcoatRoughness: 0.03,
      emissive: new THREE.Color("#0050ff"),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
      envMapIntensity: 1.0,
      toneMapped: false,
    });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include emissivemap_fragment",
        `#include emissivemap_fragment
        float facing = pow(clamp(abs(normal.z), 0.0, 1.0), 0.7);
        float fold = mix(0.22, 1.0, facing) * (gl_FrontFacing ? 1.0 : 0.62);
        diffuseColor.rgb *= fold;
        totalEmissiveRadiance *= fold;`,
      );
    };
    return m;
  }, [def.kind]);

  return <mesh ref={ref} geometry={geometry} material={material} castShadow={false} frustumCulled={false} />;
}

/* --------------------------------------------------------------- sculpture */

type Piece = { geo: THREE.ExtrudeGeometry; mat: "clear" | "blue" | "chevron"; delay: number; drop: boolean };

function useLogoPieces(): Piece[] {
  return useMemo(() => {
    const data = shapesJson as { color: string; outer: number[][]; holes: number[][][] }[];
    return data.map((d) => {
      const shape = new THREE.Shape(d.outer.map(([x, y]) => new THREE.Vector2(x, y)));
      d.holes.forEach((h) => shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
      const depth = 0.19;
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.028,
        bevelSegments: 10,
        curveSegments: 4,
      });
      geo.translate(0, 0, -depth / 2);
      const smooth = toCreasedNormals(geo, Math.PI / 4.5) as THREE.ExtrudeGeometry;
      const ys = d.outer.map((p) => p[1]);
      const top = Math.max(...ys);
      const isDot = d.color === "blue" && top > 0.45;
      const isChevron = d.color === "blue" && !isDot;
      const xs = d.outer.map((p) => p[0]);
      const isStem = d.color === "white" && Math.min(...xs) < -0.4;
      return {
        geo: smooth,
        mat: isDot ? "blue" : isChevron ? "chevron" : "clear",
        delay: isDot ? 0.5 : isChevron ? 0.34 : isStem ? 0.16 : 0.24,
        drop: isDot,
      } as Piece;
    });
  }, []);
}

function Sculpture({ layout, state, mirror }: { layout: Layout; state: React.RefObject<MotionState>; mirror: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pieceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pieces = useLogoPieces();
  const mats = useMemo(
    () => ({
      clear: new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transmission: 1,
        thickness: 0.14,
        roughness: 0,
        ior: 1.5,
        dispersion: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0,
        specularIntensity: 1,
        envMapIntensity: 1.7,
      }),
      blue: new THREE.MeshPhysicalMaterial({
        color: "#0066FF",
        transmission: 0.45,
        thickness: 0.3,
        roughness: 0.12,
        ior: 1.5,
        attenuationColor: new THREE.Color("#0050ff"),
        attenuationDistance: 0.7,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        emissive: new THREE.Color("#0040d0"),
        emissiveIntensity: 0.15,
        envMapIntensity: 0.8,
        toneMapped: false,
      }),
      chevron: new THREE.MeshPhysicalMaterial({
        color: "#2f7bff",
        transmission: 0.75,
        thickness: 0.28,
        roughness: 0.08,
        ior: 1.5,
        attenuationColor: new THREE.Color("#0066FF"),
        attenuationDistance: 1.1,
        clearcoat: 1,
        envMapIntensity: 1.2,
      }),
    }),
    [],
  );
  const { sculpt } = layout;
  const ux = mirror ? -sculpt.u : sculpt.u;

  useFrame(({ clock }) => {
    const st = state.current;
    const g = group.current;
    if (!st || !g) return;
    const t = st.reduced ? 0 : clock.elapsedTime;
    const tiltY = st.reduced ? 0 : st.px * 0.12;
    const tiltX = st.reduced ? 0 : st.py * 0.05;
    const ry = (mirror ? -sculpt.rotY : sculpt.rotY) + Math.sin(t * 0.45) * 0.035 + tiltY;
    const rx = sculpt.rotX + tiltX;
    g.rotation.y += (ry - g.rotation.y) * 0.06;
    g.rotation.x += (rx - g.rotation.x) * 0.06;
    g.position.set(ux, -sculpt.v + Math.sin(t * 0.7) * 5, 0);
    pieces.forEach((pc, i) => {
      const m = pieceRefs.current[i];
      if (!m) return;
      const k = (st.intro - pc.delay) / 0.42;
      if (pc.drop) {
        const e = easeBack(k);
        m.position.set(0, (1 - e) * 0.55, (1 - easeOut(k)) * 0.2);
        m.rotation.set((1 - easeOut(k)) * -0.9, (1 - easeOut(k)) * 0.7, 0);
      } else {
        const e = easeOut(k);
        m.position.set(0, (1 - e) * -0.12, (1 - e) * -0.6);
        m.rotation.set(0, (1 - e) * 0.5, 0);
      }
      const sc = 0.001 + 0.999 * easeOut(k * 1.6);
      m.scale.setScalar(sc);
      m.visible = k > 0;
    });
  });

  return (
    <group ref={group} scale={sculpt.h}>
      {pieces.map((pc, i) => (
        <mesh
          key={i}
          ref={(el) => {
            pieceRefs.current[i] = el;
          }}
          geometry={pc.geo}
          material={pc.mat === "clear" ? undefined : mats[pc.mat]}
        >
          {/* Clear glass renders its own transmission buffer, so it stays correct next to the reflective floor. */}
          {pc.mat === "clear" && (
            <MeshTransmissionMaterial
              transmission={1}
              thickness={0.16}
              roughness={0}
              ior={1.5}
              chromaticAberration={0.035}
              anisotropicBlur={0.05}
              distortion={0}
              backside
              backsideThickness={0.08}
              resolution={768}
              samples={6}
              color="#ffffff"
              clearcoat={1}
              clearcoatRoughness={0}
              envMapIntensity={1.4}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------- soft shadow */

function SoftShadow({ x, y, size }: { x: number; y: number; size: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(24,38,90,0.55)");
    r.addColorStop(0.35, "rgba(24,38,90,0.28)");
    r.addColorStop(0.7, "rgba(40,70,160,0.08)");
    r.addColorStop(1, "rgba(40,70,160,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh position={[x + size * 0.04, y, size * 0.02]} rotation-x={-Math.PI / 2} scale={[size * 1.15, size * 0.4, 1]} renderOrder={-1}>
      <planeGeometry />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------ studio floor */

function Floor({ x, y, size, bg }: { x: number; y: number; size: number; bg: string }) {
  const alpha = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.45, "#888");
    r.addColorStop(1, "#000");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh position={[x, y - 1, 0]} rotation-x={-Math.PI / 2} scale={[size * 2.4, size * 1.3, 1]} renderOrder={-2}>
      <planeGeometry />
      <MeshReflectorMaterial
        color={bg}
        resolution={512}
        blur={[420, 120]}
        mixBlur={1}
        mixStrength={0.55}
        mixContrast={1}
        depthScale={0.6}
        minDepthThreshold={0.5}
        maxDepthThreshold={1.2}
        roughness={1}
        metalness={0}
        envMapIntensity={0}
        alphaMap={alpha}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------- stage */

function Stage({ state, bg }: { state: React.RefObject<MotionState>; bg: string }) {
  const outer = useRef<THREE.Group>(null);
  const zoomer = useRef<THREE.Group>(null);
  const heroZ = useRef<THREE.Group>(null);
  const { size, invalidate } = useThree();
  const mobile = state.current?.mobile ?? false;
  const mirror = state.current?.rtl ?? false;
  const layout = mobile ? MOBILE : DESKTOP;

  useEffect(() => {
    if (state.current) state.current.invalidate = invalidate;
  }, [invalidate, state]);

  useFrame(() => {
    const st = state.current;
    if (!st || !outer.current || !zoomer.current) return;
    const kpx = Math.min(size.width / layout.refW, size.height / layout.refH);
    const worldPerPx = (2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / size.height;
    const wr = kpx * worldPerPx;
    outer.current.scale.setScalar(wr);
    outer.current.position.set(mirror ? (layout.refW / 2) * wr : (-layout.refW / 2) * wr, (layout.refH / 2) * wr, 0);
    const p = easeInOut(st.p);
    const s = 1 + (layout.zoom.s - 1) * p;
    const zu = mirror ? -layout.zoom.u : layout.zoom.u;
    zoomer.current.scale.setScalar(s);
    zoomer.current.position.set(zu * (1 - s), -layout.zoom.v * (1 - s), 0);
    if (heroZ.current) {
      const hs = 1 + (layout.heroZoom.s - 1) * p;
      const hu = mirror ? -layout.heroZoom.u : layout.heroZoom.u;
      heroZ.current.scale.setScalar(hs);
      heroZ.current.position.set(hu * (1 - hs), -layout.heroZoom.v * (1 - hs), 0);
    }
  });

  const floorY = -(layout.sculpt.v + layout.sculpt.h * 0.475);
  const sx = mirror ? -layout.sculpt.u : layout.sculpt.u;
  return (
    <group ref={outer}>
      <group ref={zoomer}>
        {layout.ribbons.map((r, i) => (r.followHero ? null : <Ribbon key={i} def={r} state={state} mirror={mirror} />))}
        <Sculpture layout={layout} state={state} mirror={mirror} />
        <Floor x={sx} y={floorY} size={layout.sculpt.h} bg={bg} />
        <SoftShadow x={sx} y={floorY} size={layout.sculpt.h} />
      </group>
      <group ref={heroZ}>
        {layout.ribbons.map((r, i) => (r.followHero ? <Ribbon key={i} def={r} state={state} mirror={mirror} /> : null))}
      </group>
    </group>
  );
}

export default function Scene({ state, bg }: { state: React.RefObject<MotionState>; bg: string }) {
  const reduced = state.current?.reduced ?? false;
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={reduced ? "demand" : "always"}
      camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.5, far: 80 }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.92, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={[bg]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 8, 6]} intensity={0.6} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#e9ecf3"]} />
        <Lightformer form="rect" intensity={2.4} position={[0, 6, -4]} scale={[14, 4, 1]} />
        <Lightformer form="rect" intensity={3.2} position={[-7, 1.5, 3]} rotation-y={Math.PI / 2} scale={[9, 1.4, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[7, 2, 2]} rotation-y={-Math.PI / 2} scale={[9, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[40, 40, 1]} color="#5a6684" />
        <Lightformer form="rect" intensity={2.2} position={[-4.5, 3, 8]} rotation-y={0.5} scale={[1.6, 9, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[5, 2.5, 8]} rotation-y={-0.55} scale={[1, 9, 1]} />
        <Lightformer form="circle" intensity={2} position={[3, 4, 5]} scale={2} />
        {/* dark strips: give the glass crisp edge definition on a white set */}
        <Lightformer form="rect" intensity={1} color="#1b2340" position={[-5, -1, 6]} rotation-y={0.7} scale={[1.2, 12, 1]} />
        <Lightformer form="rect" intensity={1} color="#2a3557" position={[5.5, 0, 5]} rotation-y={-0.8} scale={[0.8, 12, 1]} />
        <Lightformer form="rect" intensity={1} color="#3d4a70" position={[0, -2.5, -6]} scale={[16, 1.2, 1]} />
      </Environment>
      <Stage state={state} bg={bg} />
    </Canvas>
  );
}

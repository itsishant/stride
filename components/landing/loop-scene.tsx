"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/use-media";

const TAU = Math.PI * 2;
const WIDTH = 1.7;
const THICKNESS = 0.12;
const LANES = 6;
const SEGMENTS = 2400;
const COLORS = { orange: "#ff5c00", cream: "#fff3df", blue: "#2238d8", ink: "#1b1a45", peach: "#ffc79a" };

const loop = new THREE.CatmullRomCurve3(
  Array.from({ length: 20 }, (_, index) => {
    const angle = (index / 20) * TAU;
    return new THREE.Vector3(4.5 * Math.sin(angle), 1.05 * Math.cos(angle), 2.5 * Math.sin(2 * angle));
  }),
  true,
);
loop.arcLengthDivisions = 600;

type Frame = { point: THREE.Vector3; forward: THREE.Vector3; up: THREE.Vector3; side: THREE.Vector3 };
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const createFrame = (): Frame => ({
  point: new THREE.Vector3(),
  forward: new THREE.Vector3(),
  up: new THREE.Vector3(),
  side: new THREE.Vector3(),
});

const frameAt = (position: number, frame: Frame) => {
  const t = ((position % 1) + 1) % 1;
  loop.getPointAt(t, frame.point);
  loop.getTangentAt(t, frame.forward);
  frame.side.crossVectors(frame.forward, WORLD_UP).normalize();
  const roll = TAU * THREE.MathUtils.smootherstep(t, 0.58, 0.92);
  frame.side.applyAxisAngle(frame.forward, roll);
  frame.up.crossVectors(frame.side, frame.forward);
  return frame;
};

const buildTrack = () => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const geometry = new THREE.BufferGeometry();
  const frame = createFrame();
  const corner = new THREE.Vector3();
  const corners = [
    [-1, 1],
    [1, 1],
    [1, 1],
    [1, -1],
    [1, -1],
    [-1, -1],
    [-1, -1],
    [-1, 1],
  ];
  for (let ring = 0; ring <= SEGMENTS; ring += 1) {
    frameAt(ring / SEGMENTS, frame);
    corners.forEach(([side, up], index) => {
      corner
        .copy(frame.point)
        .addScaledVector(frame.side, (side * WIDTH) / 2)
        .addScaledVector(frame.up, (up * THICKNESS) / 2);
      positions.push(corner.x, corner.y, corner.z);
      uvs.push(index % 2, (ring / SEGMENTS) * 14);
    });
  }
  const indices: number[] = [];
  [0, 2, 4, 6].forEach((face, group) => {
    const start = indices.length;
    for (let ring = 0; ring < SEGMENTS; ring += 1) {
      const a = ring * 8 + face;
      const b = a + 1;
      indices.push(a, b, a + 8, b, b + 8, a + 8);
    }
    geometry.addGroup(start, indices.length - start, [0, 1, 2, 1][group]);
  });
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const paintLanes = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 768;
  const context = canvas.getContext("2d")!;
  context.fillStyle = COLORS.orange;
  context.fillRect(0, 0, 768, 768);
  for (let speck = 0; speck < 9000; speck += 1) {
    const seed = Math.sin(speck * 12.9898) * 43758.5453;
    const x = (seed - Math.floor(seed)) * 768;
    const second = Math.sin(speck * 78.233) * 12543.123;
    const y = (second - Math.floor(second)) * 768;
    context.fillStyle = speck % 2 ? "rgba(185,60,0,.28)" : "rgba(255,170,110,.3)";
    context.fillRect(x, y, 3, 3);
  }
  context.fillStyle = COLORS.cream;
  for (let lane = 0; lane <= LANES; lane += 1) {
    const x = THREE.MathUtils.clamp((lane / LANES) * 768 - 5, 4, 754);
    context.fillRect(x, 0, 10, 768);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
};

function Track() {
  const geometry = useMemo(() => buildTrack(), []);
  const lanes = useMemo(() => paintLanes(), []);
  useEffect(
    () => () => {
      geometry.dispose();
      lanes.dispose();
    },
    [geometry, lanes],
  );
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial attach="material-0" map={lanes} roughness={0.75} side={THREE.DoubleSide} />
      <meshStandardMaterial attach="material-1" color={COLORS.cream} roughness={0.6} side={THREE.DoubleSide} />
      <meshStandardMaterial attach="material-2" map={lanes} roughness={0.75} side={THREE.DoubleSide} />
    </mesh>
  );
}

const limb = new THREE.CapsuleGeometry(0.05, 0.2, 4, 10).translate(0, -0.13, 0);
const torso = new THREE.CapsuleGeometry(0.095, 0.24, 6, 14);
const head = new THREE.SphereGeometry(0.105, 20, 16);

type Look = { shirt: string; shorts: string; skin: string };

function Runner({ look, pose }: { look: Look; pose: RefObject<Pose> }) {
  const root = useRef<THREE.Group>(null);
  const joints = useRef<Record<string, THREE.Object3D | null>>({});
  const frame = useMemo(() => createFrame(), []);
  const basis = useMemo(() => ({ matrix: new THREE.Matrix4(), right: new THREE.Vector3() }), []);
  const join = (name: string) => (node: THREE.Object3D | null) => {
    joints.current[name] = node;
  };

  useFrame(() => {
    if (!root.current) return;
    const { position, lane } = pose.current;
    frameAt(position, frame);
    const stride = position * 260;
    const bounce = Math.abs(Math.sin(stride)) * 0.07;
    root.current.position
      .copy(frame.point)
      .addScaledVector(frame.side, ((lane + 0.5) / LANES - 0.5) * WIDTH)
      .addScaledVector(frame.up, THICKNESS / 2 + 0.33 + bounce);
    basis.right.copy(frame.side).negate();
    root.current.quaternion.setFromRotationMatrix(basis.matrix.makeBasis(basis.right, frame.up, frame.forward));
    for (const [side, phase] of [["L", 0], ["R", Math.PI]] as const) {
      const swing = Math.sin(stride + phase);
      const lift = Math.max(0, Math.cos(stride + phase));
      joints.current[`hip${side}`]?.rotation.set(-swing * 0.95, 0, 0);
      joints.current[`knee${side}`]?.rotation.set(0.25 + lift * 1.5, 0, 0);
      joints.current[`shoulder${side}`]?.rotation.set(swing * 0.9, 0, side === "L" ? 0.18 : -0.18);
      joints.current[`elbow${side}`]?.rotation.set(-1.5, 0, 0);
    }
  });

  return (
    <group ref={root} scale={0.66}>
      <mesh geometry={torso} position={[0, 0.24, 0]} rotation={[0.16, 0, 0]} castShadow>
        <meshStandardMaterial color={look.shirt} roughness={0.5} />
      </mesh>
      <mesh geometry={head} position={[0, 0.53, 0.05]} castShadow>
        <meshStandardMaterial color={look.skin} roughness={0.6} />
      </mesh>
      {([["L", 1], ["R", -1]] as const).map(([side, sign]) => (
        <group key={side}>
          <group ref={join(`hip${side}`)} position={[0.06 * sign, 0.08, 0]}>
            <mesh geometry={limb} scale={[1.2, 1, 1.2]} castShadow>
              <meshStandardMaterial color={look.shorts} roughness={0.6} />
            </mesh>
            <group ref={join(`knee${side}`)} position={[0, -0.27, 0]}>
              <mesh geometry={limb} scale={[0.9, 1, 0.9]} castShadow>
                <meshStandardMaterial color={look.skin} roughness={0.6} />
              </mesh>
            </group>
          </group>
          <group ref={join(`shoulder${side}`)} position={[0.14 * sign, 0.38, 0.02]}>
            <mesh geometry={limb} scale={[0.8, 0.8, 0.8]} castShadow>
              <meshStandardMaterial color={look.shirt} roughness={0.5} />
            </mesh>
            <group ref={join(`elbow${side}`)} position={[0, -0.21, 0]}>
              <mesh geometry={limb} scale={[0.7, 0.75, 0.7]} castShadow>
                <meshStandardMaterial color={look.skin} roughness={0.6} />
              </mesh>
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}

type Pose = { position: number; lane: number };

const PACK: { lane: number; start: number; speed: number; look: Look }[] = [
  { lane: 0, start: 0.02, speed: 0.021, look: { shirt: COLORS.cream, shorts: COLORS.ink, skin: "#8d5a36" } },
  { lane: 4, start: 0.2, speed: 0.026, look: { shirt: COLORS.ink, shorts: COLORS.cream, skin: "#c98a5b" } },
  { lane: 1, start: 0.38, speed: 0.024, look: { shirt: COLORS.peach, shorts: COLORS.blue, skin: "#6f4326" } },
  { lane: 5, start: 0.56, speed: 0.022, look: { shirt: COLORS.cream, shorts: COLORS.blue, skin: "#e0a878" } },
  { lane: 2, start: 0.8, speed: 0.028, look: { shirt: COLORS.ink, shorts: COLORS.peach, skin: "#a86f45" } },
];

function PackRunner({ lane, start, speed, look, still }: (typeof PACK)[number] & { still: boolean }) {
  const pose = useRef<Pose>({ position: start, lane });
  useFrame((_, delta) => {
    if (!still) pose.current.position += speed * Math.min(delta, 0.05);
  });
  return <Runner look={look} pose={pose} />;
}

const LEAD_LOOK: Look = { shirt: COLORS.blue, shorts: COLORS.ink, skin: "#b87a4b" };
const SHOTS = [
  { up: 1.15, side: 1.7, forward: 1.9 },
  { up: 1.5, side: -1.9, forward: 1.1 },
  { up: 1.0, side: 1.9, forward: -1.4 },
  { up: 1.9, side: -1.2, forward: -2.1 },
  { up: 1.2, side: 1.4, forward: 2.3 },
];
const LAPS = 1.35;

function Director({ progress, still, centered }: { progress?: RefObject<number>; still: boolean; centered: boolean }) {
  const lead = useRef<Pose>({ position: 0.1, lane: 3 });
  const idle = useRef(0.1);
  const frame = useMemo(() => createFrame(), []);
  const goal = useMemo(() => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), current: new THREE.Vector3() }), []);
  const started = useRef(false);

  useFrame(({ camera, size, pointer, clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const travelled = progress?.current ?? 0;
    if (!still) idle.current += 0.018 * delta;
    const wanted = idle.current + travelled * LAPS;
    lead.current.position = THREE.MathUtils.damp(lead.current.position, wanted, 7, delta);
    frameAt(lead.current.position, frame);

    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    const chapter = travelled * (SHOTS.length + 1) - 1;
    const chase = THREE.MathUtils.smoothstep(chapter, -0.75, 0);
    const from = SHOTS[THREE.MathUtils.clamp(Math.floor(chapter), 0, SHOTS.length - 1)];
    const to = SHOTS[THREE.MathUtils.clamp(Math.floor(chapter) + 1, 0, SHOTS.length - 1)];
    const blend = THREE.MathUtils.smoothstep(chapter - Math.floor(chapter), 0.55, 1);
    const mix = (key: keyof (typeof SHOTS)[number]) => THREE.MathUtils.lerp(from[key], to[key], blend) * (portrait ? 1.5 : 1.25);

    const float = still ? 0 : Math.sin(clock.elapsedTime * 0.9);
    const diagonal = portrait && !centered;
    const spread = diagonal ? Math.max(2.3, 1.17 / aspect) : Math.max(centered ? 0.9 : 1.05, (centered ? 1.85 : 1.7) / aspect);
    const wide = goal.current.set(pointer.x * 0.9, 5 + pointer.y * 0.6 + float * 1.3, 8.6).setLength(10.5 * spread);
    goal.eye
      .copy(frame.point)
      .addScaledVector(frame.up, mix("up"))
      .addScaledVector(frame.side, mix("side"))
      .addScaledVector(frame.forward, mix("forward"))
      .lerp(wide, 1 - chase);
    goal.look.copy(frame.point).addScaledVector(frame.up, 0.35).multiplyScalar(chase);

    const ease = started.current ? 1 - Math.exp(-4 * delta) : 1;
    started.current = true;
    camera.position.lerp(goal.eye, ease);
    camera.lookAt(goal.look);
    if (diagonal) camera.rotateZ(0.85 * (1 - chase));
    if (camera instanceof THREE.PerspectiveCamera) {
      const shiftX = portrait || centered ? 0 : THREE.MathUtils.lerp(0.012, -0.2, chase) * size.width;
      const rest = centered ? 0 : portrait ? 0.13 : 0.06;
      const shiftY = (THREE.MathUtils.lerp(rest, diagonal ? 0.2 : 0, chase) + float * 0.035 * (1 - chase)) * size.height;
      camera.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    }
  });

  return <Runner look={LEAD_LOOK} pose={lead} />;
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type LoopSceneProps = { progress?: RefObject<number>; centered?: boolean };

export default function LoopScene({ progress, centered = false }: LoopSceneProps) {
  const still = useReducedMotion();
  const holder = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(holder.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={holder} className="absolute inset-0" aria-hidden>
      <SceneBoundary>
        <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={visible ? "always" : "never"} camera={{ fov: 38, near: 0.1, far: 60, position: [0, 5, 8.6] }}>
          <hemisphereLight args={["#fffaf0", "#ffb27a", 1.7]} />
          <directionalLight
            position={[5, 9, 4]}
            intensity={2.4}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0008}
            shadow-normalBias={0.03}
          >
            <orthographicCamera attach="shadow-camera" args={[-7, 7, 6, -6, 0.5, 24]} />
          </directionalLight>
          <Track />
          {PACK.map((runner) => (
            <PackRunner key={runner.lane} {...runner} still={still} />
          ))}
          <Director progress={progress} still={still} centered={centered} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}

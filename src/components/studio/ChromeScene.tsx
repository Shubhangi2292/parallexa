import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import headModel from "@/assets/models/fragmented-head.glb.asset.json";

type SceneProps = { reduced: boolean; onReady?: (() => void) | undefined };
const teal = new THREE.Color("#082f32");
const crimson = new THREE.Color("#5f1119");
const cream = new THREE.Color("#f6e7ca");
const target = new THREE.Vector3();

function Rooms() {
  const rooms = [
    { p: [-4.6, 2.6, -2] as const, r: [0.12, 0.35, 0.08] as const, s: 1.25 },
    { p: [4.3, 3.5, -3.5] as const, r: [-0.1, -0.5, -0.12] as const, s: 1.45 },
    { p: [0.4, 5.2, -5] as const, r: [Math.PI, 0.15, 0.08] as const, s: 1.15 },
    { p: [-6.7, 0.2, -6] as const, r: [0, 0.8, -0.2] as const, s: 0.85 },
  ];
  return <group>{rooms.map((room, index) => <group key={index} position={[...room.p]} rotation={[...room.r]} scale={room.s}>
    <mesh castShadow receiveShadow position={[0, -1.1, 0]}><boxGeometry args={[3.2, 0.18, 2.5]} /><meshStandardMaterial color="#8a6240" metalness={0.42} roughness={0.48} /></mesh>
    <mesh castShadow position={[0, 1.1, 0]}><boxGeometry args={[3.2, 0.14, 2.5]} /><meshStandardMaterial color="#345556" metalness={0.55} roughness={0.38} /></mesh>
    <mesh castShadow position={[-1.5, 0, 0]}><boxGeometry args={[0.16, 2.2, 2.5]} /><meshStandardMaterial color="#27494b" metalness={0.48} roughness={0.44} /></mesh>
    <mesh castShadow position={[1.5, 0, -0.85]}><boxGeometry args={[0.16, 2.2, 0.8]} /><meshStandardMaterial color="#9b7147" metalness={0.45} roughness={0.42} /></mesh>
    <mesh position={[0, 0, -1.17]}><boxGeometry args={[3, 2.1, 0.12]} /><meshStandardMaterial color="#173c3e" metalness={0.4} roughness={0.52} /></mesh>
    <mesh position={[0, -0.98, 0]}><boxGeometry args={[2.65, 0.025, 2.05]} /><meshStandardMaterial color="#d99c50" emissive="#b77530" emissiveIntensity={0.32} metalness={0.7} roughness={0.3} /></mesh>
  </group>)}</group>;
}

function Staircase({ position, rotation, inverted = false }: { position: [number, number, number]; rotation: [number, number, number]; inverted?: boolean }) {
  return <group position={position} rotation={rotation} scale={inverted ? [1, -1, 1] : 1}>{Array.from({ length: 11 }, (_, index) => <mesh key={index} castShadow position={[0, index * 0.22, index * -0.3]}>
    <boxGeometry args={[1.25, 0.16, 0.42]} /><meshStandardMaterial color={index % 3 === 0 ? "#b48750" : "#486566"} metalness={0.58} roughness={0.4} />
  </mesh>)}</group>;
}

function City() {
  const towers = useRef<THREE.InstancedMesh>(null);
  const inverted = useRef<THREE.InstancedMesh>(null);
  const fragments = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    for (let index = 0; index < 32; index += 1) {
      const angle = index * 2.399;
      const radius = 2.2 + (index % 7) * 0.72;
      const height = 0.8 + (index * 17 % 13) * 0.24;
      dummy.position.set(Math.cos(angle) * radius, -1.35 + height / 2, -2.5 + Math.sin(angle) * radius * 0.6);
      dummy.scale.set(0.35 + (index % 4) * 0.14, height, 0.4 + (index % 3) * 0.16);
      dummy.rotation.set(0, angle * 0.15, 0); dummy.updateMatrix(); towers.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.y = 4.6 - height / 2 + (index % 3) * 0.45;
      dummy.rotation.z = Math.PI; dummy.updateMatrix(); inverted.current?.setMatrixAt(index, dummy.matrix);
    }
    for (let index = 0; index < 42; index += 1) {
      const angle = index * 1.87;
      dummy.position.set(Math.cos(angle) * (3.2 + index % 8), -0.2 + (index * 31 % 50) * 0.12, -3 + Math.sin(angle) * 4);
      const scale = 0.04 + (index % 5) * 0.025; dummy.scale.set(scale, scale * 1.8, scale * 0.7);
      dummy.rotation.set(angle, angle * 0.4, angle * 0.8); dummy.updateMatrix(); fragments.current?.setMatrixAt(index, dummy.matrix);
    }
    if (towers.current) towers.current.instanceMatrix.needsUpdate = true;
    if (inverted.current) inverted.current.instanceMatrix.needsUpdate = true;
    if (fragments.current) fragments.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <>
    <instancedMesh ref={towers} args={[undefined, undefined, 32]} castShadow receiveShadow><boxGeometry /><meshStandardMaterial color="#36595a" metalness={0.58} roughness={0.42} /></instancedMesh>
    <instancedMesh ref={inverted} args={[undefined, undefined, 32]} castShadow><coneGeometry args={[0.5, 1, 4]} /><meshStandardMaterial color="#88613f" metalness={0.55} roughness={0.42} /></instancedMesh>
    <instancedMesh ref={fragments} args={[undefined, undefined, 42]}><tetrahedronGeometry /><meshStandardMaterial color="#d7b27a" metalness={0.88} roughness={0.2} /></instancedMesh>
  </>;
}

function FloatingFragment({ index }: { index: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const position = useMemo<[number, number, number]>(() => [Math.cos(index * 2.1) * (3.5 + index % 4), 0.8 + (index * 13 % 31) * 0.14, -1 + Math.sin(index * 1.7) * 3], [index]);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * (0.25 + index * 0.02) + index) * 0.18;
    ref.current.rotation.y = state.clock.elapsedTime * 0.08 + index;
  });
  return <mesh ref={ref} position={position} rotation={[index, index * 0.4, 0]}><boxGeometry args={[0.3 + index % 3 * 0.18, 0.06, 0.65]} /><meshStandardMaterial color={index % 2 ? "#ad7b47" : "#608082"} metalness={0.72} roughness={0.32} /></mesh>;
}

function Architecture() {
  return <group><City /><Rooms />
    <Staircase position={[-2.8, -0.9, 1]} rotation={[0.1, 0.55, -0.12]} />
    <Staircase position={[3.2, 2.1, -2]} rotation={[0.15, -0.6, Math.PI]} inverted />
    <Staircase position={[0.8, 2.7, -4]} rotation={[0, 0.4, 0.15]} />
    {Array.from({ length: 7 }, (_, index) => <FloatingFragment key={index} index={index} />)}
    <mesh position={[0, 3.1, -5.5]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.2, 0.16, 12, 80]} /><meshStandardMaterial color="#a77b48" metalness={0.72} roughness={0.35} /></mesh>
    <mesh position={[-4.2, 3.8, -3]} rotation={[0.2, 0.5, 0]}><torusGeometry args={[1.65, 0.12, 10, 64]} /><meshStandardMaterial color="#537879" metalness={0.8} roughness={0.25} /></mesh>
  </group>;
}

function ChromeHead() {
  const { scene } = useGLTF(headModel.url);
  const model = useMemo(() => {
    const root = new THREE.Group();
    const bust = clone(scene);
    const box = new THREE.Box3().setFromObject(bust);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const chrome = new THREE.MeshPhysicalMaterial({ color: "#aebfc1", metalness: 1, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.8 });
    bust.traverse((child) => { if (child instanceof THREE.Mesh) { child.material = chrome; child.castShadow = true; } });
    bust.position.set(-center.x, -box.min.y, -center.z);
    root.add(bust); root.scale.setScalar(3.6 / size.y);
    return root;
  }, [scene]);
  const shards = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    for (let index = 0; index < 34; index += 1) {
      const angle = index * 2.39;
      const radius = 1.65 + (index % 6) * 0.23;
      dummy.position.set(Math.cos(angle) * radius, -0.9 + (index * 19 % 37) * 0.1, Math.sin(angle) * radius * 0.55);
      dummy.rotation.set(angle, angle * 1.4, angle * 0.7);
      dummy.scale.set(0.06 + index % 4 * 0.035, 0.16 + index % 5 * 0.055, 0.025 + index % 3 * 0.02);
      dummy.updateMatrix(); shards.current?.setMatrixAt(index, dummy.matrix);
    }
    if (shards.current) shards.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <group>
    <primitive object={model} position={[0, -1.75, 0]} rotation={[0, -0.3, -0.06]} />
    <instancedMesh ref={shards} args={[undefined, undefined, 34]}><boxGeometry /><meshPhysicalMaterial color="#a5b9bd" metalness={1} roughness={0.16} clearcoat={1} /></instancedMesh>
    <mesh position={[0, 0.15, -0.15]} rotation={[0.1, 0.35, 0.35]}><torusGeometry args={[1.9, 0.14, 7, 80, Math.PI * 1.35]} /><meshPhysicalMaterial color="#91a9ae" metalness={1} roughness={0.15} clearcoat={1} /></mesh>
    <mesh position={[0.2, 0.25, -0.3]} rotation={[0.2, -0.4, -0.8]}><torusGeometry args={[2.2, 0.09, 6, 72, Math.PI * 0.8]} /><meshPhysicalMaterial color="#4e6b78" metalness={1} roughness={0.18} /></mesh>
  </group>;
}

function ReadySignal({ onReady }: { onReady?: (() => void) | undefined }) {
  const sent = useRef(false);
  useFrame(() => { if (!sent.current) { sent.current = true; onReady?.(); } });
  return null;
}

function World({ reduced, onReady }: SceneProps) {
  const architecture = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const fragmentGroup = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const background = useMemo(() => teal.clone(), []);
  useEffect(() => {
    const move = (event: PointerEvent) => { pointer.current = { x: event.clientX / window.innerWidth * 2 - 1, y: event.clientY / window.innerHeight * 2 - 1 }; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  useFrame((state, delta) => {
    const hero = document.getElementById("home");
    const rect = hero?.getBoundingClientRect();
    const distance = Math.max((hero?.offsetHeight ?? window.innerHeight) - window.innerHeight, 1);
    const progress = reduced ? 0 : THREE.MathUtils.clamp(-(rect?.top ?? 0) / distance, 0, 1);
    const reveal = THREE.MathUtils.smoothstep(progress, 0.32, 0.78);
    const dt = Math.min(delta, 0.05);
    background.copy(teal).lerp(crimson, reveal);
    state.scene.background = background;
    if (state.scene.fog instanceof THREE.FogExp2) state.scene.fog.color.copy(background);
    if (architecture.current) {
      architecture.current.position.y = progress * 3.8;
      architecture.current.rotation.y = progress * 0.3;
      architecture.current.scale.setScalar(1 - reveal * 0.28);
    }
    if (head.current) {
      head.current.scale.setScalar(Math.max(0.001, reveal));
      head.current.rotation.y = -0.3 + state.clock.elapsedTime * 0.075 + pointer.current.x * 0.16;
      head.current.position.y = -0.15 + Math.sin(state.clock.elapsedTime * 0.45) * 0.07;
    }
    if (fragmentGroup.current) fragmentGroup.current.rotation.z = state.clock.elapsedTime * 0.018;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, pointer.current.x * 0.75, 2.5, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, 0.55 + progress * 0.9 - pointer.current.y * 0.24, 2.5, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 12 - progress * 3.1, 2.5, dt);
    target.set(0, 0.55 + progress * 0.45, -0.5); state.camera.lookAt(target);
  });
  return <>
    <fogExp2 attach="fog" args={[background, 0.042]} />
    <ambientLight intensity={0.52} />
    <hemisphereLight args={[cream, teal, 1.1]} />
    <directionalLight castShadow position={[-4, 8, 5]} intensity={3.2} color="#ffc476" shadow-mapSize={[1024, 1024]} />
    <pointLight position={[5, 1, 3]} intensity={70} distance={15} color="#26c5c2" />
    <pointLight position={[-4, 2, 2]} intensity={85} distance={14} color="#ff594c" />
    <group ref={architecture}><Architecture /></group>
    <group ref={fragmentGroup}><group ref={head}><ChromeHead /><ReadySignal onReady={onReady} /></group></group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.45, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} /><MeshReflectorMaterial blur={[220, 60]} resolution={256} mixBlur={1.2} mixStrength={9} roughness={0.72} depthScale={0.8} minDepthThreshold={0.4} maxDepthThreshold={1.4} color="#123b3d" metalness={0.72} mirror={0.72} />
    </mesh>
    <Environment resolution={128}>
      <Lightformer intensity={4} color="#d7ffff" position={[0, 5, 4]} scale={[7, 2, 1]} />
      <Lightformer intensity={5} color="#ffc064" position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[3, 7, 1]} />
      <Lightformer intensity={4} color="#36cbd0" position={[4, 1, 2]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
      <Lightformer intensity={5} color="#ff574d" position={[0, 0, -4]} scale={[6, 5, 1]} />
      <Lightformer intensity={3} color="#b9e9ff" position={[0, -3, 2]} rotation-x={Math.PI / 2} scale={[5, 3, 1]} />
    </Environment>
  </>;
}

export default function ChromeScene({ reduced, onReady }: SceneProps) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.55, 12], fov: 43 }} gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }} frameloop={reduced ? "demand" : "always"} shadows aria-label="Interactive impossible architecture transforming into a fragmented chrome head">
    <World reduced={reduced} onReady={onReady} />
  </Canvas>;
}

function MiniObject({ variant, reduced }: { variant: "about" | "contact"; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += Math.min(delta, 0.05) * 0.22;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.1;
  });
  return <>
    <ambientLight intensity={0.7} /><pointLight position={[3, 3, 4]} intensity={40} color={variant === "about" ? "#ffc46d" : "#ff655c"} /><pointLight position={[-3, 0, 2]} intensity={30} color="#65dce1" />
    <group ref={group}>{variant === "about" ? <>
      <mesh><boxGeometry args={[2.4, 0.16, 2.4]} /><meshStandardMaterial color="#b7884f" metalness={0.75} roughness={0.28} /></mesh>
      <mesh position={[0, 2.2, 0]} rotation={[0.1, 0, Math.PI]}><boxGeometry args={[2.4, 0.16, 2.4]} /><meshStandardMaterial color="#547577" metalness={0.7} roughness={0.3} /></mesh>
      {[[-1, 1, -1], [1, 1, -1], [-1, 1, 1], [1, 1, 1]].map((p, index) => <mesh key={index} position={p as [number, number, number]}><boxGeometry args={[0.12, 2, 0.12]} /><meshStandardMaterial color="#c7b287" metalness={0.8} roughness={0.24} /></mesh>)}
      <mesh position={[0, 1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.65, 0.12, 10, 48]} /><meshStandardMaterial color="#4d9b9d" metalness={0.85} roughness={0.2} /></mesh>
    </> : <>
      <mesh rotation={[0.4, 0.2, 0.5]}><torusKnotGeometry args={[1.05, 0.3, 120, 18, 2, 3]} /><meshPhysicalMaterial color="#b5c5c6" metalness={1} roughness={0.12} clearcoat={1} /></mesh>
      {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.cos(index * 2.4) * 1.8, Math.sin(index * 1.8) * 1.2, Math.sin(index) * 0.6]} rotation={[index, index * 0.5, 0]}><tetrahedronGeometry args={[0.14 + index % 3 * 0.06]} /><meshStandardMaterial color="#c6a57e" metalness={0.9} roughness={0.18} /></mesh>)}
    </>}</group>
    <Environment resolution={64}><Lightformer intensity={4} color="#fff0d0" position={[0, 4, 3]} scale={[5, 2, 1]} /><Lightformer intensity={3} color="#51d7da" position={[-3, 0, 2]} scale={[2, 4, 1]} /><Lightformer intensity={4} color="#ff6359" position={[3, 0, 1]} scale={[2, 4, 1]} /></Environment>
  </>;
}

export function MiniScene({ variant, reduced }: { variant: "about" | "contact"; reduced: boolean }) {
  return <Canvas dpr={[1, 1.25]} camera={{ position: [0, 1.1, 5.8], fov: 42 }} frameloop={reduced ? "demand" : "always"} gl={{ antialias: true, alpha: true }} aria-label={variant === "about" ? "Floating architectural study" : "Rotating chrome sculpture"}>
    <MiniObject variant={variant} reduced={reduced} />
  </Canvas>;
}

useGLTF.preload(headModel.url);

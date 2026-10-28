"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const petalShape = new THREE.Shape();
petalShape.moveTo(0, -42);
petalShape.bezierCurveTo(-24, -30, -40, 8, 0, 43);
petalShape.bezierCurveTo(37, 12, 23, -29, 0, -42);
const petalGeometry = new THREE.ExtrudeGeometry(petalShape, {
  depth: 5,
  steps: 1,
  bevelEnabled: true,
  bevelSegments: 3,
  bevelThickness: 1.2,
  bevelSize: 1.4,
});
const leafVein = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, -39, 3.5),
  new THREE.Vector3(0, -12, 5),
  new THREE.Vector3(0, 16, 5),
  new THREE.Vector3(0, 39, 3.5),
]);
const veinGeometry = new THREE.TubeGeometry(leafVein, 14, 0.8, 5, false);
const dressGeometry = new THREE.LatheGeometry([
  new THREE.Vector2(0, -45),
  new THREE.Vector2(15, -44),
  new THREE.Vector2(16, -38),
  new THREE.Vector2(12, -25),
  new THREE.Vector2(8, -10),
  new THREE.Vector2(7, 4),
  new THREE.Vector2(10, 11),
  new THREE.Vector2(0, 13),
], 32);
const smileCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4, 0, 0),
  new THREE.Vector3(-2, -2, 1),
  new THREE.Vector3(0, -2.5, 1),
  new THREE.Vector3(2, -2, 1),
  new THREE.Vector3(4, 0, 0),
]);
const smileGeometry = new THREE.TubeGeometry(smileCurve, 10, 0.55, 5, false);
const nahiaraMarkGeometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
  new THREE.Vector3(-5, 6, 0),
  new THREE.Vector3(-6, 1, 0),
  new THREE.Vector3(-4, -3, 0),
  new THREE.Vector3(0, -4, 0),
  new THREE.Vector3(0, 2, 0),
  new THREE.Vector3(2, 7, 0),
  new THREE.Vector3(5, 6, 0),
  new THREE.Vector3(6, 2, 0),
  new THREE.Vector3(4, -2, 0),
  new THREE.Vector3(0, -4, 0),
  new THREE.Vector3(1, -9, 0),
]), 32, 0.75, 8, false);
const wingPetals = [
  { position: [-22, 17, -14], rotation: [0.1, 0.12, 0.56], scale: 0.58, color: "#fff9ed" },
  { position: [-30, 10, -15], rotation: [0.1, 0.12, 0.94], scale: 0.62, color: "#f4e9d9" },
  { position: [-34, 0, -13], rotation: [0.1, 0.12, 1.32], scale: 0.57, color: "#e8dac9" },
  { position: [22, 17, -14], rotation: [0.1, -0.12, -0.56], scale: 0.58, color: "#fff9ed" },
  { position: [30, 10, -15], rotation: [0.1, -0.12, -0.94], scale: 0.62, color: "#f4e9d9" },
  { position: [34, 0, -13], rotation: [0.1, -0.12, -1.32], scale: 0.57, color: "#e8dac9" },
];

function Petal({ position, rotation, scale, color }) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={petalGeometry} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.28} clearcoatRoughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={veinGeometry}>
        <meshStandardMaterial color="#f3dca4" roughness={0.42} />
      </mesh>
    </group>
  );
}

function Twig({ points, radius = 1, color = "#765b39" }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    return new THREE.TubeGeometry(curve, 18, radius, 7, false);
  }, [points, radius]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}

function FlowerAngel({ activeStop, replay }) {
  const root = useRef();
  const headGroup = useRef();
  const leftWing = useRef();
  const rightWing = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const halo = useRef();
  const motes = useRef([]);
  const pointer = useRef({ x: 0, y: 0 });
  const flight = useRef({ stop: activeStop, replay, start: null, fromX: 0, fromY: 0, duration: 1.8 });
  const wingPhase = useRef(0);
  const { viewport, size } = useThree();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const onPointerMove = (event) => {
      pointer.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.current.y = 1 - (event.clientY / Math.max(1, window.innerHeight)) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    if (!root.current) return;
    const width = viewport.width;
    const height = viewport.height;
    const xSide = width * (size.width < 700 ? 0.34 : 0.4);
    const yLow = -height * 0.36;
    const anchors = [[xSide, yLow], [xSide, -height * 0.21], [-xSide, yLow], [xSide, yLow]];
    const [targetX, targetY] = anchors[activeStop] ?? anchors[0];
    const elapsed = state.clock.elapsedTime;
    if (flight.current.start === null) {
      flight.current.start = elapsed;
      flight.current.fromX = width * 0.62;
      flight.current.fromY = targetY + Math.min(125, height * 0.2);
    } else if (flight.current.replay !== replay) {
      flight.current = {
        stop: activeStop,
        replay,
        start: elapsed,
        fromX: width * 0.62,
        fromY: targetY + Math.min(125, height * 0.2),
        duration: 1.8,
      };
    } else if (flight.current.stop !== activeStop) {
      flight.current = {
        stop: activeStop,
        replay,
        start: elapsed,
        fromX: root.current.position.x,
        fromY: root.current.position.y,
        duration: 1.55,
      };
    }

    const journey = flight.current;
    const progress = reduceMotion ? 1 : Math.min(1, (elapsed - journey.start) / journey.duration);
    const ease = 1 - Math.pow(1 - progress, 3);
    const arc = reduceMotion ? 0 : Math.sin(Math.PI * progress) * Math.min(100, height * 0.17);
    const inFlight = progress < 1;
    const smooth = reduceMotion ? 1 : 1 - Math.exp(-delta * 7);
    const scale = size.width < 700 ? 0.46 : 0.72;
    const bob = reduceMotion ? 0 : Math.sin(elapsed * 2.1) * (inFlight ? 1.5 : 5);
    const greetingTime = elapsed - journey.start - journey.duration;
    const greeting = reduceMotion || greetingTime < 0 || greetingTime > 2.2
      ? 0
      : Math.sin(Math.PI * greetingTime / 2.2);

    root.current.position.x = journey.fromX + (targetX - journey.fromX) * ease;
    root.current.position.y = journey.fromY + (targetY - journey.fromY) * ease + arc + bob;
    const travelLean = inFlight ? Math.sign(targetX - journey.fromX) * Math.sin(Math.PI * progress) * -0.18 : 0;
    root.current.rotation.y += ((-0.24 + pointer.current.x * 0.17) - root.current.rotation.y) * smooth;
    root.current.rotation.z += ((reduceMotion ? 0 : travelLean + Math.sin(elapsed * 0.65) * 0.035) - root.current.rotation.z) * smooth;
    root.current.scale.setScalar(scale);

    if (headGroup.current) {
      headGroup.current.rotation.z += ((reduceMotion ? 0 : Math.sin(elapsed * 0.92) * 0.065 - greeting * 0.22) - headGroup.current.rotation.z) * smooth;
      headGroup.current.rotation.x += ((pointer.current.y * 0.08) - headGroup.current.rotation.x) * smooth;
      headGroup.current.rotation.y += ((reduceMotion ? 0 : pointer.current.x * 0.12 + Math.sin(elapsed * 0.72) * 0.1) - headGroup.current.rotation.y) * smooth;
    }
    if (leftWing.current && rightWing.current) {
      wingPhase.current += delta * (inFlight ? 15 : 8);
      const flap = reduceMotion ? 0 : Math.sin(wingPhase.current) * (inFlight ? 0.62 : 0.46);
      leftWing.current.rotation.z = -(0.16 + flap);
      rightWing.current.rotation.z = 0.16 + flap;
      leftWing.current.rotation.y = reduceMotion ? 0 : flap * 0.7;
      rightWing.current.rotation.y = reduceMotion ? 0 : -flap * 0.7;
      leftWing.current.position.y = 10 + flap * 5;
      rightWing.current.position.y = 10 + flap * 5;
    }
    if (leftArm.current) leftArm.current.rotation.z = reduceMotion ? 0 : Math.sin(elapsed * 1.8) * 0.06;
    if (rightArm.current) rightArm.current.rotation.z = greeting * (1.4 + Math.sin(greetingTime * 14) * 0.2);
    if (halo.current) halo.current.rotation.z = reduceMotion ? 0.18 : elapsed * 0.12 + 0.18;
    motes.current.forEach((node, index) => {
      if (!node) return;
      const angle = elapsed * (reduceMotion ? 0 : 0.34) + index * (Math.PI * 2 / 5);
      node.position.set(
        Math.cos(angle) * (38 + (index % 2) * 8),
        Math.sin(angle * 1.3) * 35 + 2,
        12 + Math.sin(angle) * 15,
      );
      node.visible = !reduceMotion || index < 2;
    });
  });

  return (
    <group ref={root} position={[viewport.width * 0.66, -viewport.height * 0.38, 0]}>
      <mesh position={[0, -3, -28]} rotation={[0.9, 0.3, 0.18]} scale={[1, 0.48, 1]}>
        <torusGeometry args={[47, 0.55, 8, 64]} />
        <meshBasicMaterial color="#d8c875" transparent opacity={0.36} depthWrite={false} />
      </mesh>
      <mesh ref={halo} position={[0, 73, -11]} rotation={[0.86, 0.12, 0.05]} scale={[0.72, 1, 1]}>
        <torusGeometry args={[15, 0.85, 10, 48]} />
        <meshPhysicalMaterial color="#e7cb79" metalness={0.22} roughness={0.3} clearcoat={0.4} />
      </mesh>

      <group position={[0, 0, -1]}>
        <mesh position={[0, -3, 0]} scale={[54, 70, 3]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshBasicMaterial color="#efc982" transparent opacity={0.09} depthWrite={false} />
        </mesh>
      </group>

      <group ref={leftWing} position={[-7, 10, -11]}>
        <mesh position={[-20, 8, -2]} rotation={[0, 0, 0.36]} scale={[25, 22, 5]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshPhysicalMaterial color="#f9f0e1" roughness={0.7} />
        </mesh>
        {wingPetals.slice(0, 3).map((petal, index) => <Petal key={`left-${index}`} {...petal} />)}
      </group>
      <group ref={rightWing} position={[7, 10, -11]}>
        <mesh position={[20, 8, -2]} rotation={[0, 0, -0.36]} scale={[25, 22, 5]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshPhysicalMaterial color="#f9f0e1" roughness={0.7} />
        </mesh>
        {wingPetals.slice(3).map((petal, index) => <Petal key={`right-${index}`} {...petal} />)}
      </group>

      <mesh geometry={dressGeometry} castShadow>
        <meshPhysicalMaterial color="#f5ead5" roughness={0.65} clearcoat={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 9, 3]} scale={[10, 11, 7]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshPhysicalMaterial color="#ead0b4" roughness={0.7} />
      </mesh>
      <mesh position={[0, -23, 10]} scale={[5, 20, 1.5]}>
        <sphereGeometry args={[1, 20, 16]} />
        <meshStandardMaterial color="#dfd1b8" roughness={0.85} />
      </mesh>
      <group ref={leftArm} position={[-8, 9, 3]}>
        <Twig points={[[0, 0, 0], [-7, -8, 2], [-12, -24, 5]]} radius={2.5} color="#edcfb4" />
        <mesh position={[-12, -24, 5]} scale={[3, 4, 3]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#edcfb4" /></mesh>
      </group>
      <group ref={rightArm} position={[8, 9, 3]}>
        <Twig points={[[0, 0, 0], [7, -8, 2], [12, -24, 5]]} radius={2.5} color="#edcfb4" />
        <mesh position={[12, -24, 5]} scale={[3, 4, 3]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#edcfb4" /></mesh>
      </group>
      <mesh position={[-6, -46, 1]} scale={[3.5, 5, 4]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#a98d73" /></mesh>
      <mesh position={[6, -46, 1]} scale={[3.5, 5, 4]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color="#a98d73" /></mesh>

      <group ref={headGroup} position={[0, 38, 2]}>
        <mesh position={[0, 3, -3]} scale={[14.4, 17.2, 11]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial color="#8e6b58" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0, 2]} scale={[12.2, 14.5, 10.4]} castShadow>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial color="#f1d2b7" roughness={0.7} clearcoat={0.1} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 10.5, -1, -1]} rotation={[0, 0, side * 0.23]} scale={[4, 12, 7]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#8e6b58" /></mesh>
            <mesh position={[side * 5.7, 11.5, 8]} rotation={[0, 0, side * 0.2]} scale={[7, 4, 5]}><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#8e6b58" /></mesh>
            <mesh position={[side * 4.3, 1, 12.1]} scale={[1.25, 1.8, 0.8]}><sphereGeometry args={[1, 16, 14]} /><meshBasicMaterial color="#443c32" /></mesh>
            <mesh position={[side * 7.2, -4.2, 11.5]} scale={[2.7, 1.35, 0.55]}><sphereGeometry args={[1, 16, 12]} /><meshBasicMaterial color="#d79f98" transparent opacity={0.5} /></mesh>
          </group>
        ))}
        <mesh position={[0, -5.4, 12]} geometry={smileGeometry} scale={0.5}><meshBasicMaterial color="#855d52" /></mesh>
        <Petal position={[-4, 16, -3]} rotation={[0, 0, -0.24]} scale={0.12} color="#ebc38f" />
        <Petal position={[2, 18, -4]} rotation={[0, 0, 0.2]} scale={0.1} color="#dda99b" />
      </group>

      <mesh position={[0, 5, 11]} geometry={nahiaraMarkGeometry}>
        <meshStandardMaterial color="#d4af34" metalness={0.45} roughness={0.3} emissive="#8b6626" emissiveIntensity={0.18} />
      </mesh>
      {Array.from({ length: 5 }, (_, index) => (
        <mesh key={`mote-${index}`} ref={(node) => { motes.current[index] = node; }}>
          <sphereGeometry args={[index % 2 === 0 ? 1.45 : 1, 12, 10]} />
          <meshBasicMaterial color={index % 2 === 0 ? "#f4d889" : "#c7d98e"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function ParityStage({ activeStop, replay }) {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-40 pointer-events-none">
      <Canvas
        orthographic
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 420], zoom: 1, near: 0.1, far: 900 }}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      >
        <ambientLight intensity={1.1} color="#fff8e9" />
        <directionalLight position={[-100, 140, 180]} intensity={1.8} color="#fff0c7" />
        <directionalLight position={[110, 70, 40]} intensity={0.8} color="#c5dd96" />
        <pointLight position={[0, 8, 90]} intensity={0.7} color="#f2d278" distance={190} />
        <FlowerAngel activeStop={activeStop} replay={replay} />
      </Canvas>
    </div>
  );
}

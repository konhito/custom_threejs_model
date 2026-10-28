"use client";

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { angelReaction } from '@/lib/angelReaction.mjs';

function FlowerAngel({ speaking, reaction, reactionEvent, reducedMotion }) {
  const body = useRef();
  const wings = useRef();
  const eyes = useRef();
  const mouth = useRef();
  const smile = useRef();
  const gaze = useRef({ x: 0, y: 0 });
  const pupils = useRef([]);
  const arms = useRef([]);
  const sparkles = useRef();
  const reactionStart = useRef(-10);
  const { gl, clock } = useThree();
  useEffect(() => { reactionStart.current = reaction ? clock.getElapsedTime() : -10; }, [reaction, reactionEvent, clock]);
  useEffect(() => {
    const follow = event => {
      if (event.pointerType !== 'mouse') return;
      const rect = gl.domElement.getBoundingClientRect();
      gaze.current.x = THREE.MathUtils.clamp((event.clientX - rect.left - rect.width / 2) / (window.innerWidth / 2), -1, 1);
      gaze.current.y = THREE.MathUtils.clamp((rect.top + rect.height / 2 - event.clientY) / (window.innerHeight / 2), -1, 1);
    };
    const reset = () => { gaze.current = { x: 0, y: 0 }; };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('blur', reset);
    document.documentElement.addEventListener('pointerleave', reset);
    return () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('blur', reset);
      document.documentElement.removeEventListener('pointerleave', reset);
    };
  }, [gl]);
  const color = reaction === 'minion' ? '#efba83' : reaction === 'guardian' || reaction === 'guardian-protect' ? '#b9eacb' : '#ffe0a0';
  const smileGeometry = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.12, -0.13, 0.65), new THREE.Vector3(0, -0.25, 0.69), new THREE.Vector3(0.12, -0.13, 0.65)), 16, 0.018, 6, false), []);
  useEffect(() => () => smileGeometry.dispose(), [smileGeometry]);
  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const pose = angelReaction(reaction, time - reactionStart.current, reducedMotion);
    body.current.position.y = (reducedMotion ? 0 : Math.sin(time * 1.8) * 0.045) + pose.lift;
    body.current.rotation.z = (reducedMotion ? 0 : Math.sin(time * 0.9) * 0.025) + pose.tilt;
    arms.current.forEach((arm,index) => { arm.rotation.z = (index === 0 ? -1 : 1) * (0.5 + pose.arms); });
    sparkles.current.visible = pose.pulse > 0.02 && reaction !== 'minion';
    sparkles.current.rotation.z = pose.pulse * 0.3;
    sparkles.current.scale.setScalar(0.8 + pose.pulse * 0.2);
    wings.current.children.forEach((wing, index) => {
      wing.rotation.y = reducedMotion ? 0 : (index === 0 ? -1 : 1) * Math.sin(time * (3 + pose.pulse * 5)) * (0.18 + pose.pulse * 0.18);
    });
    const blink = time % 4.7;
    eyes.current.scale.y = reducedMotion || blink > 0.16 ? 1 : 0.12 + Math.abs(blink - 0.08) * 11;
    for (const pupil of pupils.current) {
      pupil.position.x = THREE.MathUtils.damp(pupil.position.x, reducedMotion ? 0 : gaze.current.x * 0.035, 10, delta);
      pupil.position.y = THREE.MathUtils.damp(pupil.position.y, reducedMotion ? 0 : gaze.current.y * 0.03, 10, delta);
    }
    mouth.current.visible = speaking || (reaction === 'minion' && pose.pulse > 0.1);
    smile.current.visible = !mouth.current.visible;
    mouth.current.scale.y = speaking && !reducedMotion ? 0.04 + Math.abs(Math.sin(time * 14)) * 0.055 : 0.045;
  });
  return <group ref={body} rotation={[0, -0.08, 0]}>
    <group ref={sparkles} visible={false}>
      {[0,1,2,3,4].map(index => {
        const angle = index / 5 * Math.PI * 2;
        return <mesh key={index} position={[Math.sin(angle)*0.95, Math.cos(angle)*0.95,0.1]} rotation={[0,0,angle]}><octahedronGeometry args={[0.055,0]}/><meshBasicMaterial color={reaction === 'guardian' || reaction === 'guardian-protect' ? '#79ba92' : '#e2ae3d'}/></mesh>;
      })}
    </group>
    <group ref={wings} position={[0, -0.05, -0.2]}>
      {[-1, 1].map(side => <group key={side}>
        {[0, 1, 2].map(feather => <mesh key={feather} position={[side * (0.55 + feather * 0.11), 0.14 - feather * 0.16, -feather * 0.025]} rotation={[0, 0, side * (-0.65 - feather * 0.25)]} scale={[0.17 - feather * 0.02, 0.47 - feather * 0.07, 0.065]}>
          <sphereGeometry args={[1, 20, 16]}/><meshStandardMaterial color={feather === 0 ? '#fffdf1' : '#e0eee1'} roughness={0.5}/>
        </mesh>)}
      </group>)}
    </group>
    <mesh position={[0, -0.33, 0]} scale={[0.29, 0.4, 0.2]}><sphereGeometry args={[1, 24, 20]}/><meshStandardMaterial color="#43866a" roughness={0.55}/></mesh>
    {[-1, 1].map(side => <group key={side}>
      <group ref={node => { arms.current[side === -1 ? 0 : 1] = node; }} position={[side * 0.25, -0.1, 0.03]} rotation={[0,0,side*0.5]}><mesh position={[0,-0.18,0]} scale={[0.075, 0.23, 0.08]}><sphereGeometry args={[1, 16, 12]}/><meshStandardMaterial color={color} roughness={0.5}/></mesh></group>
      <mesh position={[side * 0.13, -0.76, 0.025]} rotation={[0, 0, side * -0.1]} scale={[0.075, 0.2, 0.085]}><sphereGeometry args={[1, 16, 12]}/><meshStandardMaterial color="#32694e" roughness={0.5}/></mesh>
      <mesh position={[side * 0.14, -0.91, 0.08]} scale={[0.1, 0.065, 0.17]}><sphereGeometry args={[1, 16, 12]}/><meshStandardMaterial color="#28553e" roughness={0.5}/></mesh>
    </group>)}
    {[0, 1, 2, 3, 4].map(petal => {
      const angle = petal / 5 * Math.PI * 2;
      return <mesh key={petal} position={[Math.sin(angle) * 0.22, -0.06 + Math.cos(angle) * 0.12, 0.18]} rotation={[0, 0, -angle]} scale={[0.12, 0.23, 0.055]}><sphereGeometry args={[1, 20, 16]}/><meshStandardMaterial color={petal % 2 ? '#f5c66b' : '#fff0b8'} roughness={0.5}/></mesh>;
    })}
    <mesh position={[0, -0.14, 0.25]}><sphereGeometry args={[0.07, 16, 12]}/><meshStandardMaterial color="#d9943a" roughness={0.4}/></mesh>
    <group position={[0, 0.4, 0.04]} scale={0.65}>
      <mesh scale={[0.96, 1.03, 0.92]}><sphereGeometry args={[0.67, 36, 28]}/><meshStandardMaterial color={color} roughness={0.48}/></mesh>
      <mesh position={[0, 0.37, -0.04]} scale={[0.65, 0.34, 0.59]}><sphereGeometry args={[1, 28, 20]}/><meshStandardMaterial color="#71432c" roughness={0.7}/></mesh>
      {[-1, 0, 1].map(lock => <mesh key={lock} position={[lock * 0.22, 0.49 - Math.abs(lock) * 0.04, 0.43]} rotation={[0.2, 0, -0.4 + lock * 0.2]} scale={[0.18, 0.29, 0.12]}><sphereGeometry args={[1, 20, 16]}/><meshStandardMaterial color="#855032" roughness={0.65}/></mesh>)}
      <group ref={eyes} position={[0, 0.06, 0.57]}>
        {[-1, 1].map(side => <group key={side} position={[side * 0.225, 0, 0]}>
          <mesh scale={[0.13, 0.14, 0.06]}><sphereGeometry args={[1, 20, 16]}/><meshStandardMaterial color="#fffcf2" roughness={0.4}/></mesh>
          <group ref={node => { pupils.current[side === -1 ? 0 : 1] = node; }}>
          <mesh position={[0, -0.008, 0.055]} scale={[0.073, 0.09, 0.03]}><sphereGeometry args={[1, 16, 12]}/><meshBasicMaterial color="#28574a"/></mesh>
          <mesh position={[0, -0.008, 0.08]} scale={[0.035, 0.06, 0.018]}><sphereGeometry args={[1, 16, 12]}/><meshBasicMaterial color="#102f29"/></mesh>
          <mesh position={[-0.022, 0.025, 0.095]} scale={0.023}><sphereGeometry args={[1, 12, 8]}/><meshBasicMaterial color="#ffffff"/></mesh>
          </group>
          <mesh position={[0, 0.2, -0.015]} rotation={[0, 0, side * -0.1]} scale={[0.12, 0.026, 0.025]}><sphereGeometry args={[1, 16, 12]}/><meshBasicMaterial color="#71432c"/></mesh>
        </group>)}
      </group>
      <mesh position={[0, -0.06, 0.62]} scale={[0.055, 0.065, 0.065]}><sphereGeometry args={[1, 16, 12]}/><meshStandardMaterial color="#eebc83" roughness={0.5}/></mesh>
      <mesh ref={smile} geometry={smileGeometry}><meshBasicMaterial color="#754635"/></mesh>
      <mesh ref={mouth} position={[0, -0.18, 0.64]} scale={[0.105, 0.07, 0.025]}><sphereGeometry args={[1, 20, 16]}/><meshBasicMaterial color="#754635"/></mesh>
    </group>
    <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}><torusGeometry args={[0.3, 0.025, 10, 40]}/><meshStandardMaterial color="#f5ca67" emissive="#f5ca67" emissiveIntensity={0.5} roughness={0.3}/></mesh>
  </group>;
}

export default function AraihanCharacter({ speaking, reaction, reactionEvent }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return <Canvas camera={{ position: [0, 0.04, 3.6], fov: 43 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
    <ambientLight intensity={1.3}/><directionalLight position={[-3, 4, 5]} intensity={2.4}/><directionalLight position={[3, 1, -2]} intensity={1.5} color="#c7f4dd"/>
    <FlowerAngel speaking={speaking} reaction={reaction} reactionEvent={reactionEvent} reducedMotion={reducedMotion}/>
  </Canvas>;
}

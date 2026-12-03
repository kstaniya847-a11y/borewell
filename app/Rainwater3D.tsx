"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox, Text } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

function Drop({ start }: { start: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const [offset] = useState(Math.random() * 5);
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = ((clock.elapsedTime + offset) % 3);
      ref.current.position.set(start[0] + Math.sin(t * 2) * 0.05, start[1] - t * 0.8, start[2]);
    }
  });
  return <mesh ref={ref}><sphereGeometry args={[0.035, 12, 12]} /><meshStandardMaterial color="#67d7ef" emissive="#16866f" emissiveIntensity={.6} /></mesh>
}

function House() {
  return <group>
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[3.8, 1.1, 3]} />
      <meshStandardMaterial color="#f4f1e8" />
    </mesh>
    <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 4]}>
      <boxGeometry args={[3.1, 3.1, .18]} />
      <meshStandardMaterial color="#173f55" />
    </mesh>
    {[[-1.4, -.05], [1.4, -.05]].map((p, i) => <mesh key={i} position={[p[0], .35, 1.51]}>
      <boxGeometry args={[.55, .75, .06]} />
      <meshStandardMaterial color="#77b9cf" />
    </mesh>)}
  </group>
}

function Label({ text, position }: { text: string; position: [number, number, number] }) {
  return <Text position={position} fontSize={.12} color="#173f55" anchorX="center" outlineWidth={.008} outlineColor="white">{text}</Text>
}

function System({ mode }: { mode: "storage" | "recharge" }) {
  const pipe = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (pipe.current) pipe.current.rotation.z = Math.sin(clock.elapsedTime * .8) * .02 });
  return <group>
    <House />
    <Label text="Roof catchment" position={[0, 2.25, 0]} />
    <mesh ref={pipe} position={[1.55, .85, 1.1]}>
      <cylinderGeometry args={[.07, .07, 1.7, 16]} />
      <meshStandardMaterial color="#7de1dd" />
    </mesh>
    <Label text="Rain pipe" position={[1.9, .9, 1.1]} />
    <RoundedBox position={[1.7, .1, 1.25]} args={[.55, .35, .5]} radius={.07}>
      <meshStandardMaterial color="#16866f" />
    </RoundedBox>
    <Label text="First flush" position={[1.7, -.25, 1.25]} />
    <mesh position={[2.55, -.05, 1.15]}>
      <cylinderGeometry args={[.38, .38, 1, 20]} />
      <meshStandardMaterial color="#9ed9d2" transparent opacity={.8} />
    </mesh>
    <Label text="Filtration" position={[2.55, .75, 1.15]} />
    {mode === "storage" ?
      <>
        <mesh position={[3.25, -.55, .7]}>
          <cylinderGeometry args={[.55, .55, 1.5, 24]} />
          <meshStandardMaterial color="#287f78" />
        </mesh>
        <Label text="Storage tank" position={[3.25, .55, .7]} />
        <mesh position={[3.25, .22, .7]}>
          <torusGeometry args={[.56, .035, 8, 32]} />
          <meshStandardMaterial color="#67d7ef" />
        </mesh>
      </> :
      <>
        <mesh position={[3.25, -1.05, .7]}>
          <cylinderGeometry args={[.75, .75, .25, 24]} />
          <meshStandardMaterial color="#8e7b64" />
        </mesh>
        <Label text="Recharge pit" position={[3.25, -.55, .7]} />
      </>}
    <mesh position={[0, -1.05, 0]}>
      <boxGeometry args={[8, .12, 5]} />
      <meshStandardMaterial color="#dbe8df" />
    </mesh>
    {Array.from({ length: 18 }).map((_, i) => <Drop key={i} start={[-1.7 + (i % 6) * .55, 2.2, -1 + (Math.floor(i / 6) * .8)]} />)}
  </group>
}

export default function Rainwater3D() {
  const [mode, setMode] = useState<"storage" | "recharge">("storage");
  return <div className="overflow-hidden rounded-[28px] border border-slate-100 bg-[#edf4f1]">
    <div className="flex items-center justify-between p-5">
      <div>
        <p className="font-bold">Interactive harvesting system</p>
        <p className="mt-1 text-xs text-slate-500">Rotate and zoom to explore the components</p>
      </div>
      <div className="flex rounded-xl bg-white p-1 text-xs font-bold">
        <button onClick={() => setMode("storage")} className={`rounded-lg px-3 py-2 ${mode === "storage" ? "bg-[#0a3d37] text-white" : "text-slate-500"}`}>Storage</button>
        <button onClick={() => setMode("recharge")} className={`rounded-lg px-3 py-2 ${mode === "recharge" ? "bg-[#0a3d37] text-white" : "text-slate-500"}`}>Recharge</button>
      </div>
    </div>
    <div className="h-[430px]">
      <Canvas camera={{ position: [6, 4.5, 7], fov: 38 }} shadows>
        <ambientLight intensity={1.4} />
        <directionalLight position={[5, 8, 5]} intensity={2} />
        <group position={[0, .2, 0]}>
          <System mode={mode} />
        </group>
        <OrbitControls enablePan={false} minDistance={5} maxDistance={12} />
      </Canvas>
    </div>
  </div>
}

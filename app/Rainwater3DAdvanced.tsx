"use client";

import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Pause, Play, RotateCcw, CloudRain, CloudOff, Move3D, Cylinder } from "lucide-react";

export type SystemData = {
  area: number;
  rainfall: number;
  annualPotential: number;
  tankCapacity: number;
  rechargeStructure: string;
};

type ComponentId = "roof" | "gutter" | "flush" | "filter" | "tank" | "pit";
const componentInfo: Record<ComponentId, { title:string; purpose:string; detail:string; importance:string }> = {
  roof:{title:"Rooftop Catchment",purpose:"Collect rainwater from the roof surface.",detail:"Rain runs toward sloped gutters and is directed into the downpipe.",importance:"The roof surface determines the available collection volume."},
  gutter:{title:"Gutter & Downpipe",purpose:"Transport rooftop runoff downward.",detail:"The gutter channel carries water to the vertical downpipe and treatment components.",importance:"Proper slope and screened openings prevent debris entry and overflow."},
  flush:{title:"First-Flush Diverter",purpose:"Discard the initially contaminated roof runoff.",detail:"The first rain flush is diverted until roof surfaces have been rinsed.",importance:"It reduces leaves, dust and bird droppings entering storage or recharge systems."},
  filter:{title:"Filtration Unit",purpose:"Remove remaining leaves, grit and suspended particles.",detail:"Water passes through mesh and graded filter media before reuse or recharge.",importance:"Filtration protects pumps, storage quality and subsurface soil pores."},
  tank:{title:"Storage Tank",purpose:"Store harvested water for household reuse.",detail:"Stored water can supply gardens, toilets and cleaning applications.",importance:"Tank sizing balances annual supply, demand and available installation space."},
  pit:{title:"Recharge Pit",purpose:"Return excess water safely underground.",detail:"Water enters graded soil layers and gradually replenishes groundwater.",importance:"Recharge suitability depends on infiltration, groundwater depth and local conditions."},
};

function Tube({points,color="#35d8ef",radius=.055,opacity=1}:{points:[number,number,number][];color?:string;radius?:number;opacity?:number}){
 const curve=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points]);
 return <mesh><tubeGeometry args={[curve,40,radius,10,false]}/><meshPhysicalMaterial color={color} transparent opacity={opacity} roughness={.12} metalness={.05} clearcoat={1}/></mesh>
}

function FlowParticles({ running, rainfall, mode }: { running: boolean; rainfall: boolean; mode: "storage" | "recharge" }) {
 const count = 30;
 const refs = useRef<THREE.Mesh[]>([]);
 useFrame(({ clock }) => {
  if (!running) return;
  const t = clock.elapsedTime;
  refs.current.forEach((mesh, i) => {
   if (!mesh) return;
   const u = ((t * .22 + i * .083) % 1);
   let x = 0, y = 0, z = 1.15;
   if (u < .25) {
    x = -2.4 + i * .16; y = 2.15 - (u / .25) * .12; z = 1 + (i % 5) * .16;
   } else if (u < .42) {
    x = 1.85; y = 2.05 - ((u - .25) / .17) * 1.9;
   } else if (u < .58) {
    x = 1.85 - ((u - .42) / .16) * 1.65; y = .12;
   } else if (u < .76) {
    x = .2; y = .12 - ((u - .58) / .18) * (mode === "storage" ? .7 : .1);
   } else if (mode === "storage") {
    x = .2 + ((u - .76) / .24) * 3.05; y = -.45;
   } else {
    x = 3.8 - ((u - .76) / .24) * 1.5; y = -.35 - ((u - .76) / .24) * 1.1;
   }
   mesh.position.set(x, y, z);
  });
 });
 return <group>{rainfall&&Array.from({length:count}).map((_,i)=><mesh ref={el=>{if(el)refs.current[i]=el}} key={i}><sphereGeometry args={[.025,8,8]}/><meshPhysicalMaterial color="#66dff5" emissive="#25a8c8" emissiveIntensity={.7}/></mesh>)}</group>
}

function Rain({enabled,running}:{enabled:boolean;running:boolean}){
 const refs=useRef<THREE.Mesh[]>([]);
 useFrame(({clock})=>{if(!running||!enabled)return;refs.current.forEach((mesh,i)=>{if(!mesh)return;const t=((clock.elapsedTime*.9+i*.071)%1);mesh.position.set(-2.8+(i%9)*.65,3.25-t*2.25,1.25+(Math.floor(i/9)%3)*.55)})});
 return enabled?<group>{Array.from({length:27}).map((_,i)=><mesh ref={el=>{if(el)refs.current[i]=el}} key={i}><cylinderGeometry args={[.008,.018,.16,5]}/><meshPhysicalMaterial color="#77d9ef" transparent opacity={.75} emissive="#168fb3" emissiveIntensity={.3}/></mesh>)}</group>:null
}

function FloatingLabel({id,label,position,selected,onSelect}:{id:ComponentId;label:string;position:[number,number,number];selected:boolean;onSelect:(id:ComponentId)=>void}){
 return <Html position={position} center distanceFactor={8} style={{pointerEvents:"auto"}}><button onClick={()=>onSelect(id)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] font-bold shadow-lg backdrop-blur transition ${selected?"border-[#77dbe7] bg-[#102e3a] text-[#9cebf3]":"border-white/50 bg-white/95 text-[#183b48]"}`}>{label}</button></Html>
}

function House({selected,onSelect}:{selected:ComponentId|null;onSelect:(id:ComponentId)=>void}){
 const roofSelected=selected=== "roof";
 return <group>
  <mesh position={[0,.55,0]} castShadow receiveShadow><boxGeometry args={[4.5,1.1,3.5]}/><meshStandardMaterial color="#e8e3d6" roughness={.78}/></mesh>
  <mesh position={[-1.55,.55,1.76]} castShadow><boxGeometry args={[.85,1.85,.08]}/><meshStandardMaterial color="#3a6674" metalness={.15}/></mesh>
  <mesh position={[.15,.65,1.76]} castShadow><boxGeometry args={[.65,.7,.09]}/><meshStandardMaterial color="#77b4c2" metalness={.25} roughness={.2}/></mesh>
  <mesh position={[1.25,.65,1.76]} castShadow><boxGeometry args={[.65,.7,.09]}/><meshStandardMaterial color="#77b4c2" metalness={.25} roughness={.2}/></mesh>
  <mesh position={[-.55,1.15,0]} rotation={[0,0,-.76]} castShadow><boxGeometry args={[3.3,.12,3.7]}/><meshStandardMaterial color={roofSelected?"#43b8c9":"#315766"} roughness={.48} emissive={roofSelected?"#1c7891":"#000000"} emissiveIntensity={roofSelected?.65:0}/></mesh>
  <mesh position={[1.45,1.15,0]} rotation={[0,0,.76]} castShadow><boxGeometry args={[3.3,.12,3.7]}/><meshStandardMaterial color={roofSelected?"#43b8c9":"#315766"} roughness={.48} emissive={roofSelected?"#1c7891":"#000000"} emissiveIntensity={roofSelected?.65:0}/></mesh>
  <mesh position={[0,2.15,0]} rotation={[0,0,0]} castShadow><boxGeometry args={[.18,.18,3.7]}/><meshStandardMaterial color="#263e48"/></mesh>
  <FloatingLabel id="roof" label="Rooftop Catchment" position={[0,2.55,.2]} selected={selected=== "roof"} onSelect={onSelect}/>
 </group>
}

function Ground({mode,selected,onSelect}:{mode:"storage"|"recharge";selected:ComponentId|null;onSelect:(id:ComponentId)=>void}){
 const pit=selected=== "pit";
 return <group>
  <mesh position={[0,-1.18,0]} receiveShadow><boxGeometry args={[10,.14,7]}/><meshStandardMaterial color="#173847" roughness={.72}/></mesh>
  <gridHelper args={[10,20,"#315b68","#1d4250"]} position={[0,-1.09,0]}/>
  <mesh position={[.2,-1.38,1.2]}><boxGeometry args={[9,.48,5.8]}/><meshStandardMaterial color="#6c614a" roughness={.9}/></mesh>
  <mesh position={[.2,-1.72,1.2]}><boxGeometry args={[9,.38,5.8]}/><meshStandardMaterial color="#8e7b62" roughness={.9}/></mesh>
  <mesh position={[.2,-2.05,1.2]}><boxGeometry args={[9,.28,5.8]}/><meshPhysicalMaterial color="#5b91a3" transparent opacity={.55} roughness={.2}/></mesh>
  {mode=== "recharge"&&<><mesh position={[3.8,-1.48,1.15]}><cylinderGeometry args={[.8,.8,.52,32]}/><meshPhysicalMaterial color={pit?"#77e5df":"#9a8a70"} emissive={pit?"#278f91":"#000000"} emissiveIntensity={pit?.8:0}/></mesh><mesh position={[3.8,-1.72,1.15]}><cylinderGeometry args={[.65,.65,.18,32]}/><meshPhysicalMaterial color="#54aebe" transparent opacity={.75}/></mesh><FloatingLabel id="pit" label="Recharge Pit" position={[3.8,-.85,1.15]} selected={pit} onSelect={onSelect}/></>}
 </group>
}

function Components({mode,selected,onSelect}:{mode:"storage"|"recharge";selected:ComponentId|null;onSelect:(id:ComponentId)=>void}){
 const gutter=selected=== "gutter", flush=selected=== "flush", filter=selected=== "filter", tank=selected=== "tank";
 const selectedMaterial=(active:boolean)=>({emissive:active?"#31b6c3":"#000000",emissiveIntensity:active?.85:0});
 return <group>
  <Tube points={[[-2.25,1.85,1.55],[2.25,1.85,1.55]]} radius={gutter?.09:.07} color={gutter?"#7fe9ef":"#6aa6aa"}/>
  <Tube points={[[2.25,1.82,1.55],[2.25,.48,1.55],[1.72,.48,1.55]]} radius={gutter?.09:.07} color={gutter?"#7fe9ef":"#6aa6aa"}/>
  <RoundedBox position={[1.72,.15,1.55]} args={[.58,.58,.58]} radius={.09} castShadow><meshPhysicalMaterial color="#16866f" {...selectedMaterial(flush)}/></RoundedBox>
  <RoundedBox position={[.78,.15,1.55]} args={[.9,.62,.72]} radius={.08} castShadow><meshPhysicalMaterial color="#d7edf0" {...selectedMaterial(filter)} roughness={.25}/></RoundedBox>
  <Tube points={[[1.42,.15,1.55],[.35,.15,1.55]]} radius={.055} />
  {mode=== "storage"?<><mesh position={[3.25,-.28,1.15]} castShadow><cylinderGeometry args={[.72,.72,1.75,32]}/><meshPhysicalMaterial color="#2e8d91" roughness={.22} metalness={.12} {...selectedMaterial(tank)}/></mesh><mesh position={[3.25,.62,1.15]}><cylinderGeometry args={[.74,.74,.08,32]}/><meshPhysicalMaterial color="#72d8df" transparent opacity={.8}/></mesh><Tube points={[[.35,.15,1.55],[2.25,.15,1.55],[3.25,.15,1.15],[3.25,.55,1.15]]} /><FloatingLabel id="tank" label="Storage Tank" position={[3.25,.95,1.15]} selected={tank} onSelect={onSelect}/></>:<><Tube points={[[.35,.15,1.55],[1.8,.15,1.55],[3.8,-.35,1.15],[3.8,-1.15,1.15]]} /><FloatingLabel id="pit" label="Recharge Pit" position={[3.8,-.75,1.15]} selected={selected=== "pit"} onSelect={onSelect}/></>}
  <FloatingLabel id="gutter" label="Gutter & Downpipe" position={[2.25,1.05,1.55]} selected={gutter} onSelect={onSelect}/>
  <FloatingLabel id="flush" label="First-Flush Diverter" position={[1.72,.75,1.55]} selected={flush} onSelect={onSelect}/>
  <FloatingLabel id="filter" label="Filtration Unit" position={[.78,.75,1.55]} selected={filter} onSelect={onSelect}/>
 </group>
}

export default function Rainwater3DAdvanced(props:Partial<SystemData> & {initialMode?:"storage"|"recharge"}){
 const data:Partial<SystemData>=props;
 const initialMode=props.initialMode||"storage";
 const [mode,setMode]=useState<"storage"|"recharge">(initialMode); const [running,setRunning]=useState(true); const [rain,setRain]=useState(true); const [selected,setSelected]=useState<ComponentId|null>(null);
 const controls=useRef<OrbitControlsImpl>(null);
 const reset=()=>{if(controls.current){controls.current.reset();controls.current.update()}};
 const active=selected?componentInfo[selected]:null;
 const tankLabel=(data.tankCapacity||4000).toLocaleString();
 return <div className="overflow-hidden rounded-[28px] bg-[#081f2b] shadow-2xl ring-1 ring-white/10">
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 text-white"><div><p className="text-sm font-bold">Interactive rainwater system</p><p className="mt-1 text-xs text-[#91b4bd]">{mode=== "storage"?"Storage pathway":"Groundwater recharge pathway"}</p></div><div className="flex flex-wrap items-center gap-2"><button onClick={()=>setMode("storage")} className={`rounded-lg px-3 py-2 text-xs font-bold ${mode=== "storage"?"bg-[#51c9bc] text-[#092d31]":"bg-white/10 text-white"}`}>Storage</button><button onClick={()=>setMode("recharge")} className={`rounded-lg px-3 py-2 text-xs font-bold ${mode=== "recharge"?"bg-[#51c9bc] text-[#092d31]":"bg-white/10 text-white"}`}>Recharge</button><button onClick={()=>setRunning(v=>!v)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10" title="Start or pause flow">{running?<Pause size={16}/>:<Play size={16}/>}</button><button onClick={()=>setRain(v=>!v)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10" title="Toggle rainfall">{rain?<CloudRain size={17}/>:<CloudOff size={17}/>}</button><button onClick={reset} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10" title="Reset camera"><RotateCcw size={16}/></button></div></div>
  <div className="grid lg:grid-cols-[1fr_280px]"><div className="relative h-[560px] max-sm:h-[460px]"><Canvas shadows dpr={[1,1.7]} camera={{position:[7,5,8],fov:38}} gl={{antialias:true,powerPreference:"high-performance"}}><color attach="background" args={["#081f2b"]}/><fog attach="fog" args={["#081f2b",10,18]}/><hemisphereLight intensity={1.2} color="#bfeeff" groundColor="#173847"/><directionalLight position={[5,8,5]} intensity={2.4} castShadow shadow-mapSize={[1024,1024]}/><group position={[0,.35,0]}><House selected={selected} onSelect={setSelected}/><Components mode={mode} selected={selected} onSelect={setSelected}/><Ground mode={mode} selected={selected} onSelect={setSelected}/><Rain enabled={rain} running={running}/><FlowParticles running={running} rainfall={rain} mode={mode}/></group><OrbitControls ref={controls} makeDefault enablePan enableDamping dampingFactor={.06} minDistance={5} maxDistance={14} maxPolarAngle={Math.PI*.82}/></Canvas><div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/25 px-3 py-2 text-[10px] font-bold text-[#a7cfd5] backdrop-blur"><Move3D size={14}/> Drag to rotate · Scroll to zoom · Shift-drag to pan</div></div><aside className="border-l border-white/10 bg-[#0d2935] p-5 text-white"><div className="flex items-center gap-2 text-[#78d7ca]"><Cylinder size={17}/><p className="text-xs font-bold uppercase tracking-[.16em]">Calculated system</p></div><div className="mt-4 grid grid-cols-2 gap-3"><Metric label="Roof area" value={`${data.area?.toLocaleString()||"—"} m²`}/><Metric label="Rainfall" value={`${data.rainfall?.toLocaleString()||"—"} mm`}/><Metric label="Collection" value={`${data.annualPotential?.toLocaleString()||"—"} L`}/><Metric label="Tank" value={`${tankLabel} L`}/></div><div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-[10px] font-bold uppercase text-[#78d7ca]">Recharge recommendation</p><p className="mt-2 text-sm font-bold">{data.rechargeStructure||"Assessment required"}</p></div>{active&&<div className="mt-5 rounded-2xl border border-[#51c9bc]/30 bg-[#51c9bc]/10 p-4"><p className="text-sm font-bold text-[#91eee0]">{active.title}</p><p className="mt-2 text-xs leading-5 text-[#b3ccd2]"><b>Purpose:</b> {active.purpose}</p><p className="mt-2 text-xs leading-5 text-[#b3ccd2]"><b>How it works:</b> {active.detail}</p><p className="mt-2 text-xs leading-5 text-[#b3ccd2]"><b>Importance:</b> {active.importance}</p></div>}<button onClick={()=>setSelected(null)} className="mt-4 w-full rounded-xl border border-white/10 py-2.5 text-xs font-bold text-[#b8d2d7]">Clear selection</button></aside></div>
 </div>
}

function Metric({label,value}:{label:string;value:string}){return <div className="rounded-xl bg-white/5 p-3"><p className="text-[9px] uppercase text-[#8dabb3]">{label}</p><p className="mt-1 text-sm font-bold">{value}</p></div>}

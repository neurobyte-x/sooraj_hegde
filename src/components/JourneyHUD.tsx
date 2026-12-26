"use client";
import { useEffect, useRef, useState } from "react";
import type { WorldControl } from "./RequestWorld";
const routes=["gateway / about","projects / rate-limiter","projects / cp-gpt","skills / data","coding / practice","response / contact"];
export default function JourneyHUD({control,active,launched,supported}:{control:React.RefObject<WorldControl>;active:number;launched:boolean;supported:boolean}) {
 const [sound,setSound]=useState(false),[log,setLog]=useState(""),[elapsed,setElapsed]=useState(0),[visited,setVisited]=useState<number[]>([]);
 const audio=useRef<AudioContext|null>(null),gain=useRef<GainNode|null>(null),start=useRef(0),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!launched)return;let n=0;const message="routing to /"+routes[active];const timer=setInterval(()=>{setLog(message.slice(0,++n));if(n>=message.length)clearInterval(timer)},28);return()=>clearInterval(timer)},[active,launched]);
 useEffect(()=>{if(!launched)return; const update=setTimeout(()=>setVisited(old=>old.includes(active)?old:[...old,active]),0);return()=>clearTimeout(update)},[active,launched]);
 useEffect(()=>{if(!launched)return;start.current=Date.now();const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-start.current)/1000)),1000);return()=>clearInterval(timer)},[launched]);
 useEffect(()=>{let frame=0;let magnetic:HTMLElement|null=null;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const move=(e:PointerEvent)=>{root.current?.style.setProperty("--cursor-x",e.clientX+"px");root.current?.style.setProperty("--cursor-y",e.clientY+"px");if(reduced||e.pointerType!=="mouse")return;const button=(e.target as HTMLElement).closest<HTMLElement>("button,.primary-control");if(magnetic&&magnetic!==button)magnetic.style.translate="";magnetic=button;if(button){const r=button.getBoundingClientRect();button.style.translate=((e.clientX-r.left-r.width/2)*.1)+"px "+((e.clientY-r.top-r.height/2)*.1)+"px";}};
  const click=(e:MouseEvent)=>{if(!(e.target as HTMLElement).closest("button,a"))return;control.current.pulse=performance.now();const ctx=audio.current;if(ctx&&ctx.state==="running"&&gain.current&&gain.current.gain.value>0){const osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.setValueAtTime(900,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(220,ctx.currentTime+.08);g.gain.setValueAtTime(.018,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.1);osc.onended=()=>{osc.disconnect();g.disconnect()};}};
  const copies=Array.from(document.querySelectorAll<HTMLElement>(".scene-copy"));
  const tick=()=>{const progress=control.current.progress;root.current?.style.setProperty("--trace",String(progress/5));copies.forEach((copy,i)=>{const distance=Math.min(1,Math.abs(progress-i));copy.style.opacity=String(1-distance*.3);copy.style.transform=reduced?"none":"perspective(900px) translateY("+(distance*22)+"px) rotateX("+(distance*-3)+"deg)";});frame=requestAnimationFrame(tick)};tick();window.addEventListener("pointermove",move);window.addEventListener("click",click);return()=>{cancelAnimationFrame(frame);window.removeEventListener("pointermove",move);window.removeEventListener("click",click);if(magnetic)magnetic.style.translate="";void audio.current?.close()};
 },[control]);
 const toggleSound=()=>{try{if(!audio.current){const ctx=new AudioContext();audio.current=ctx;const hum=ctx.createOscillator();hum.type="sine";hum.frequency.value=65;const g=ctx.createGain();g.gain.value=0;gain.current=g;hum.connect(g);g.connect(ctx.destination);hum.start();}void audio.current.resume();gain.current!.gain.setTargetAtTime(sound?0:.008,audio.current.currentTime,.2);setSound(!sound)}catch{setSound(false)}};
 return <div ref={root} className={"journey-hud "+(launched?"is-launched":"")}>
  <div className="cursor-aura" aria-hidden="true"/>
  <div className="trace-bar" aria-label="Request journey"><div className="trace-fill"/>{["gateway","limiter","AI","data","coding","response"].map((s,i)=><span key={s} className={active===i?"current":visited.includes(i)?"visited":""}>{s}</span>)}</div>
  {!supported&&<div className="fallback-request" aria-label="Your request: SH">SH</div>}
  <div className="live-route"><span aria-hidden="true">›</span> {log}<span className="log-caret" aria-hidden="true">_</span></div>
  <div className="journey-telemetry"><span>{visited.length}/6 stops · {Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,"0")}</span><button onClick={toggleSound} aria-pressed={sound}>SOUND {sound?"ON":"OFF"}</button></div>
  {active===5&&<div className="journey-receipt"><b>200 / YOUR TRACE</b><span>{visited.map(i=>routes[i].split(" / ")[0]).join(" → ")}</span><small>{visited.length} stops visited in {elapsed}s</small></div>}
 </div>;
}

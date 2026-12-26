"use client";

import { useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export default function Hero() {
  const [point, setPoint] = useState({ x: 0, y: 0 });
  return <section id="home" className="new-hero" onPointerMove={e => { if (e.pointerType === "mouse") setPoint({ x: (e.clientX / window.innerWidth - .5) * 2, y: (e.clientY / window.innerHeight - .5) * 2 }); }}>
    <div className="hero-grid" />
    <div className="hero-art" style={{ transform: `translate3d(${point.x * -12}px, ${point.y * -12}px, 0) rotateY(${point.x * 8}deg) rotateX(${-point.y * 8}deg)` }} aria-hidden="true"><div className="art-halo"/><div className="art-ring art-ring-one"/><div className="art-ring art-ring-two"/><div className="art-ring art-ring-three"/><div className="art-core"><span>SH</span></div><span className="art-label art-label-one">CREATIVE<br/>ENGINEERING</span><span className="art-label art-label-two">AI × WEB<br/>SYSTEMS</span></div>
    <div className="hero-copy"><div className="hero-eyebrow"><span className="hero-dot"/> SOFTWARE ENGINEER <span className="hero-eyebrow-line"/> PORTFOLIO / 2026</div><h1>Building what<br/><em>comes next<span>.</span></em></h1><p>I&apos;m <strong>Sooraj Hegde</strong>, a software engineer building thoughtful digital products at the intersection of AI and the web.</p><div className="hero-buttons"><a href="#projects" className="hero-primary">EXPLORE WORK <ArrowUpRight size={17}/></a><a href="#about" className="hero-secondary">MORE ABOUT ME <ArrowDown size={16}/></a></div><div className="hero-current"><span className="hero-current-mark">H<span>+</span></span><span><small>CURRENTLY</small><strong>SDE Intern at HealthEdge</strong></span></div></div>
    <span className="hero-rail">SCROLL TO EXPLORE ↓</span><span className="hero-count">01 — 05</span>
  </section>;
}

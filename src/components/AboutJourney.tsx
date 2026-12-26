"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

export default function AboutJourney() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scale = useTransform(p, [0, .18, .35, .55, 1], [.3, 1.08, 1, .68, .68]);
  const y = useTransform(p, [0, .18, .35, .58], [140, 0, 0, -180]);
  const rotate = useTransform(p, [0, .18, .35, .58], [-18, 3, 0, 0]);
  const photoOpacity = useTransform(p, [0, .1, .8, 1], [0, 1, 1, .6]);
  const detailsOpacity = useTransform(p, [.38, .62], [0, 1]);
  const detailsY = useTransform(p, [.38, .65], [160, 0]);
  const introOpacity = useTransform(p, [0, .12, .32, .45], [0, 1, 1, 0]);
  return <section id="about" ref={ref} className={`about-journey ${reduced ? "journey-reduced" : ""}`}>
    <div className="journey-stage">
      <div className="journey-label">02 / THE HUMAN BEHIND THE CODE</div>
      <motion.div className="journey-intro" style={reduced ? {} : { opacity: introOpacity }}><span>MEET</span><h2>Sooraj Hegde.</h2></motion.div>
      <motion.div className="journey-portrait" style={reduced ? {} : { scale, y, rotate, opacity: photoOpacity }}><Image src="/sooraj-portrait.png" alt="Sooraj Hegde" width={1320} height={1192}/><div className="journey-orbit"/></motion.div>
      <motion.div className="journey-details" style={reduced ? {} : { opacity: detailsOpacity, y: detailsY }}>
        <div><span className="overline">ENGINEER. TEAMMATE. ALWAYS CURIOUS.</span><h3>There’s more<br/>behind the code.</h3><p>I’m an SDE intern at HealthEdge and an engineering student at REVA University. I build backend systems, full stack applications, and AI tools.</p></div>
        <div className="journey-personal"><div className="job-card"><Image src="/healthedge_logo.jpg" alt="HealthEdge logo" width={48} height={48}/><div><small>CURRENTLY</small><strong>HealthEdge</strong><span>Software Development Engineer Intern</span></div></div><span className="overline">OFF THE CLOCK</span><div className="hobby-orbit"><span>Cricket</span><span>Volleyball</span><span>Table Tennis</span></div><p>400+ coding problems solved. Six featured projects. Plenty more to build.</p></div>
      </motion.div>
      <span className="journey-scroll">SCROLL TO GET TO KNOW ME ↓</span>
    </div>
  </section>;
}

"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [["#home", "Home"], ["#projects", "Work"], ["#about", "About"], ["#skills", "Expertise"], ["#cp", "CP & DSA"], ["#contact", "Contact"]];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  return <nav className="portfolio-nav"><a className="portfolio-brand" href="#home" aria-label="Sooraj Hegde, home"><span>S<span>.</span></span><small>SOORAJ<br/>HEGDE</small></a><div className={`portfolio-links ${open ? "open" : ""}`}>{links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}</div><a className="portfolio-cta" href="mailto:bytexneuro@gmail.com">LET&apos;S TALK <ArrowUpRight size={15}/></a><button className="portfolio-menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button></nav>;
}

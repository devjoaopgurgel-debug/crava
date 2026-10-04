"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
import "../app/cravado-moment.css";

export default function CravadoMoment() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.timeline({ scrollTrigger: { trigger: element, start: "top top", end: "bottom bottom", scrub: .55 } })
          .fromTo(".cm-check", { scale: .36, opacity: 0, rotate: -30 }, { scale: 1, opacity: 1, rotate: 0, duration: .34, ease: "power3.out" }, 0)
          .fromTo(".cm-copy", { y: 45, opacity: 0 }, { y: 0, opacity: 1, duration: .34, ease: "power3.out" }, .18)
          .to(".cm-dark", { opacity: 1, duration: .3 }, .6)
          .to(".cm-check", { scale: 2.7, opacity: 0, duration: .38, ease: "power2.in" }, .56)
          .to(".cm-copy", { y: -75, opacity: 0, duration: .24, ease: "power2.in" }, .69);
      }, element);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);

  return <section className="cravado-moment" aria-labelledby="cravado-moment-title" ref={root}>
    <div className="cm-sticky">
      <div className="cm-dark" aria-hidden="true"/>
      <div className="container cm-inner">
        <div className="cm-top mono"><span>DECISÃO / 03</span><span>APROVAÇÃO REGISTRADA</span></div>
        <div className="cm-center">
          <div className="cm-check" aria-hidden="true"><Check size={74} strokeWidth={1.5}/></div>
          <div className="cm-copy"><p className="mono">UMA VERSÃO. UMA DECISÃO.</p><h2 id="cravado-moment-title">Foi aprovado.<br/><strong>Ficou cravado.</strong></h2></div>
        </div>
        <div className="cm-bottom mono"><span>V.03 / BANCADA GOURMET</span><span>PRÓXIMA ETAPA: PRODUÇÃO</span></div>
      </div>
    </div>
  </section>;
}

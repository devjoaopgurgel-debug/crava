"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

const changes = [
  { label: "Material", before: "Branco Prime", after: "Preto São Gabriel" },
  { label: "Medida", before: "2,00 m", after: "2,20 m" },
  { label: "Valor", before: "R$ 3.900", after: "R$ 4.450" },
  { label: "Prazo", before: "25/09", after: "27/09" },
];

export default function ComparisonScene() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
        },
      });
      timeline.to(".compare-before", { yPercent: -65, opacity: 0, stagger: 0.08, duration: 0.24, ease: "power2.inOut" }, 0.17)
        .fromTo(".compare-after", { yPercent: 65, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.08, duration: 0.3, ease: "power2.out" }, 0.38)
        .fromTo(".compare-impact", { y: 35, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, ease: "power2.out" }, 0.64)
        .to(root.current, { "--travel": 1, duration: 0.8, ease: "none" }, 0);
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: self => root.current?.setAttribute("data-phase", self.progress > 0.58 ? "after" : "before"),
      });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);

  return <section className="compare-scene" id="recursos" ref={root} data-phase="before" aria-labelledby="compare-title">
    <div className="compare-sticky">
      <div className="container compare-layout">
        <div className="compare-intro">
          <div className="chapter"><span className="chapter-number">04</span><span className="chapter-rule"/><span>A DECISÃO TEM CONTEXTO.</span></div>
          <h2 id="compare-title">Mudou?<br/><em>Fica claro.</em></h2>
          <p>Uma alteração muda o projeto.<br/>Você vê exatamente o que mudou.</p>
          <div className="compare-index mono"><span>VERSÃO 01</span><span className="compare-track"><span className="compare-progress-fill"/></span><span>VERSÃO 03</span></div>
        </div>
        <div className="compare-data" aria-label="Comparação entre as versões 01 e 03">
          <div className="compare-data-head mono"><span>PROJETO / BANCADA GOURMET</span><span>01 → 03</span></div>
          {changes.map((change, i) => <div className="compare-item" key={change.label}>
            <span className="compare-item-label mono">0{i + 1} / {change.label}</span>
            <div className="compare-value" role="group" aria-label={`${change.label}: antes ${change.before}; agora ${change.after}`}>
              <span className="compare-before" aria-hidden="true">{change.before}</span>
              <strong className="compare-after" aria-hidden="true">{change.after}</strong>
            </div>
            <ArrowUpRight className="compare-change-icon" size={18} aria-hidden="true"/>
          </div>)}
          <div className="compare-impact"><span className="mono">IMPACTO DA NOVA VERSÃO</span><div><span><strong>+ R$ 550</strong><small>no orçamento</small></span><span><strong>+ 2 dias</strong><small>no prazo</small></span></div><ArrowDownRight aria-hidden="true" size={22}/></div>
        </div>
        <div className="compare-endnote mono">ALTERAÇÃO VISÍVEL. DECISÃO CONSCIENTE.</div>
      </div>
    </div>
  </section>;
}



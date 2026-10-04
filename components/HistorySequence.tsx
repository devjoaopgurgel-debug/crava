"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Check,
  FileText,
  Image as ImageIcon,
  Layers3,
  Link2,
  MessageSquareText,
  PackageCheck,
  Ruler,
  Send,
} from "lucide-react";
import { ProjectDrawing } from "./ProjectDrawing";
import "../app/history-sequence.css";

const events = [
  { title: "Projeto criado", detail: "V01 · Branco Prime · 2,00 m", icon: Layers3, version: 1 },
  { title: "Medida alterada", detail: "V02 · comprimento 2,20 m", icon: Ruler, version: 2 },
  { title: "Material alterado", detail: "V03 · Preto São Gabriel", icon: FileText, version: 3 },
  { title: "Link enviado", detail: "Cliente confere a V03", icon: Link2, version: 3 },
  { title: "Cliente aprovou", detail: "V03 fica CRAVADA", icon: Check, version: 3 },
  { title: "Produção liberada", detail: "Só a V03 segue adiante", icon: Send, version: 3 },
  { title: "Entrega registrada", detail: "Histórico completo", icon: PackageCheck, version: 3 },
] as const;

export default function HistorySequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const item = events[active];
  const version = item.version;
  const approved = active >= 4;

  useLayoutEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const fill = section.querySelector<HTMLElement>(".hs-timeline-fill");
    let previous = -1;
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const next = Math.min(events.length - 1, Math.floor(self.progress * events.length));
        if (next !== previous) {
          previous = next;
          setActive(next);
        }
        if (fill) fill.style.setProperty("--hs-progress", String(self.progress));
      },
    });
    return () => trigger.kill();
  }, [reduced]);

  const goTo = (index: number) => {
    setActive(index);
    if (reduced || !sectionRef.current) return;
    const section = sectionRef.current;
    window.scrollTo({
      top: section.offsetTop + (section.offsetHeight - window.innerHeight) * ((index + 0.45) / events.length),
      behavior: "smooth",
    });
  };

  return (
    <section ref={sectionRef} className="history-sequence" id="historico" aria-labelledby="history-title">
      <div className="hs-sticky">
        <div className="hs-inner">
          <div className="hs-intro">
            <span className="hs-kicker"><span className="hs-kicker-mark" /> 08 / HISTÓRICO DO PROJETO <span aria-hidden="true">/</span> DEMONSTRAÇÃO</span>
            <h2 id="history-title">Do primeiro pedido à entrega, <em>tudo fica registrado.</em></h2>
            <p>Medidas, arquivos e decisões ligados à versão certa. Mudou depois da aprovação? Uma nova versão começa.</p>
          </div>

          <div className="hs-board">
            <div className="hs-timeline">
              <div className="hs-timeline-fill" aria-hidden="true" />
              <ol>
                {events.map((event, index) => {
                  const Icon = event.icon;
                  return <li key={event.title}>
                    <button type="button" className={index === active ? "hs-active" : ""} aria-current={index === active ? "step" : undefined} aria-label={`${index + 1} de ${events.length}: ${event.title}. ${event.detail}`} onClick={() => goTo(index)}>
                      <span className="hs-node" aria-hidden="true"><Icon size={16} strokeWidth={1.55} /></span>
                      <span className="hs-event-copy"><strong>{event.title}</strong><small>{event.detail}</small></span>
                      <span className="hs-event-number" aria-hidden="true">0{index + 1}</span>
                    </button>
                  </li>;
                })}
              </ol>
            </div>

            <div className="hs-preview">
              <div className="hs-preview-header"><span>CRAVA / PROJETO 0003</span><span>REGISTRO DE DECISÕES</span></div>
              <div className="hs-paper" key={version}>
                <div className="hs-paper-heading"><div><span className="hs-label">PROJETO SOB MEDIDA</span><h3>Bancada Gourmet</h3></div><div className="hs-version">V<span>0{version}</span></div></div>
                <div className="hs-drawing"><ProjectDrawing revised={version > 1} length={version > 1 ? 2200 : 2000} double={version === 3} material="history" /></div>
                <div className="hs-specs"><div><span>MATERIAL</span><strong>{version === 3 ? "Preto São Gabriel" : "Branco Prime"}</strong></div><div><span>MEDIDA</span><strong>{version === 1 ? "2,00" : "2,20"} × 0,60 m</strong></div><div><span>ETAPA</span><strong className={approved && active < 6 ? "hs-approved" : ""}>{active >= 6 ? "Entregue" : active >= 5 ? "Produção liberada" : approved ? "CRAVADO ✓" : active >= 3 ? "Em aprovação" : "Em revisão"}</strong></div></div>
              </div>
              <div className="hs-files"><span className="hs-files-title">NO MESMO PROJETO</span><div><ImageIcon size={16}/><span>FOTOS <b>03</b></span></div><div><Ruler size={16}/><span>MEDIDAS <b>{version === 1 ? "2,00" : "2,20"} m</b></span></div><div><FileText size={16}/><span>DESENHO <b>PDF</b></span></div><div><MessageSquareText size={16}/><span>OBSERVAÇÃO <b>CUBA DUPLA</b></span></div></div>
            </div>
          </div>

          <div className="hs-bottom"><span>0{active + 1} / 0{events.length}</span><span className="hs-bottom-current" aria-live="polite"><strong>{item.title}</strong> / {item.detail}</span><span>UMA VERSÃO APROVADA NUNCA É SOBRESCRITA EM SILÊNCIO.</span></div>
        </div>
      </div>
    </section>
  );
}


"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotionPreference as useReducedMotion } from "./useReducedMotionPreference";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Check,
  Eye,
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
  { title: "Projeto criado", detail: "Branco Prime · 2,00 m", time: "25 SET / 09:10", icon: Layers3, version: 1, status: "Projeto iniciado", approved: false },
  { title: "Versão 02 criada", detail: "Comprimento atualizado: 2,20 m", time: "25 SET / 10:35", icon: Ruler, version: 2, status: "Em revisão", approved: false },
  { title: "Alteração solicitada", detail: "Novo material e cuba dupla", time: "25 SET / 11:08", icon: MessageSquareText, version: 2, status: "Alteração registrada", approved: false },
  { title: "Versão 03 criada", detail: "Preto São Gabriel · cuba dupla", time: "25 SET / 11:42", icon: FileText, version: 3, status: "Versão atualizada", approved: false },
  { title: "Link enviado", detail: "V03 disponível para conferência", time: "25 SET / 11:45", icon: Link2, version: 3, status: "Em aprovação", approved: false },
  { title: "Cliente visualizou", detail: "Material, medidas e prazo conferidos", time: "25 SET / 12:03", icon: Eye, version: 3, status: "Cliente conferindo", approved: false },
  { title: "Cliente aprovou", detail: "Aprovação vinculada à V03", time: "25 SET / 12:08", icon: Check, version: 3, status: "Aprovado pelo cliente", approved: true },
  { title: "CRAVADO", detail: "A decisão fica registrada", time: "25 SET / 12:08", icon: Check, version: 3, status: "CRAVADO ✓", approved: true },
  { title: "Liberado para produção", detail: "Só a versão certa segue adiante", time: "25 SET / 12:10", icon: Send, version: 3, status: "Produção liberada", approved: true },
  { title: "Entregue", detail: "Projeto concluído · histórico preservado", time: "27 SET / 16:30", icon: PackageCheck, version: 3, status: "Entregue", approved: true },
] as const;

const number = (value: number) => String(value).padStart(2, "0");

export default function HistorySequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const item = events[active];
  const version = item.version;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    const fill = section.querySelector<HTMLElement>(".hs-timeline-fill");
    let previous = -1;
    const update = (progress: number) => {
      const next = Math.min(events.length - 1, Math.floor(progress * events.length));
      if (next !== previous) {
        previous = next;
        setActive(next);
      }
      fill?.style.setProperty("--hs-progress", String(Math.min(1, progress * events.length / (events.length - 1))));
    };
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    return () => trigger.kill();
  }, [reduced]);

  useLayoutEffect(() => {
    const rail = railRef.current;
    const button = buttonRefs.current[active];
    if (!rail || !button) return;
    if (reduced) {
      rail.querySelector<HTMLElement>(".hs-timeline-fill")?.style.setProperty("--hs-progress", String(active / (events.length - 1)));
    }
    // Keep the current event visible inside the rail without moving the page.
    const rect = button.getBoundingClientRect();
    const viewport = rail.getBoundingClientRect();
    if (window.matchMedia("(max-width: 700px)").matches) {
      const left = rect.left - viewport.left + rail.scrollLeft - (rail.clientWidth - rect.width) / 2;
      rail.scrollTo({ left: Math.max(0, Math.min(left, rail.scrollWidth - rail.clientWidth)), behavior: reduced ? "auto" : "smooth" });
    } else {
      const top = rect.top - viewport.top + rail.scrollTop - (rail.clientHeight - rect.height) / 2;
      rail.scrollTo({ top: Math.max(0, Math.min(top, rail.scrollHeight - rail.clientHeight)), behavior: "auto" });
    }
  }, [active, reduced]);

  const goTo = (index: number) => {
    if (reduced || !sectionRef.current) {
      setActive(index);
      return;
    }
    const section = sectionRef.current;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (section.offsetHeight - window.innerHeight) * ((index + 0.45) / events.length),
      behavior: "smooth",
    });
  };

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "Home" ? 0
      : event.key === "End" ? events.length - 1
        : event.key === "ArrowDown" || event.key === "ArrowRight" ? Math.min(index + 1, events.length - 1)
          : event.key === "ArrowUp" || event.key === "ArrowLeft" ? Math.max(index - 1, 0)
            : null;
    if (next === null) return;
    event.preventDefault();
    buttonRefs.current[next]?.focus({ preventScroll: true });
    goTo(next);
  };

  return (
    <section ref={sectionRef} className={["history-sequence", item.approved ? "hs-is-approved" : ""].join(" ")} id="historico" aria-labelledby="history-title">
      <div className="hs-sticky">
        <div className="hs-inner">
          <div className="hs-intro">
            <span className="hs-kicker"><span className="hs-kicker-mark" /> 08 / HISTÓRICO DO PROJETO <span aria-hidden="true">/</span> DEMONSTRAÇÃO</span>
            <h2 id="history-title">Do primeiro pedido à entrega, <em>tudo fica registrado.</em></h2>
            <p>Medidas, arquivos e decisões ligados à versão certa. Mudou depois da aprovação? Uma nova versão começa.</p>
          </div>

          <div className="hs-board">
            <div className="hs-timeline" ref={railRef}>
              <div className="hs-timeline-track">
                <div className="hs-timeline-fill" aria-hidden="true" />
                <ol aria-label="Histórico de decisões do projeto">
                  {events.map((event, index) => {
                    const Icon = event.icon;
                    const state = index === active ? "hs-active" : index < active ? "hs-complete" : "";
                    return <li key={event.title}>
                      <button ref={(node) => { buttonRefs.current[index] = node; }} type="button" className={[state, event.approved ? "hs-success-event" : ""].join(" ")} aria-current={index === active ? "step" : undefined} aria-controls="hs-project-document" aria-label={[index + 1, "de", events.length, event.title, "V" + number(event.version), event.detail].join(" ")} onClick={() => goTo(index)} onKeyDown={(key) => navigate(key, index)}>
                        <span className="hs-node" aria-hidden="true"><Icon size={15} strokeWidth={1.55} /></span>
                        <span className="hs-event-copy"><strong>{event.title}</strong><small><span>V{number(event.version)}</span> · {event.detail}</small></span>
                        <span className="hs-event-number" aria-hidden="true">{number(index + 1)}</span>
                      </button>
                    </li>;
                  })}
                </ol>
              </div>
            </div>

            <div className="hs-preview">
              <div className="hs-preview-header"><span>CRAVA / PROJETO 0003</span><span>REGISTRO DE DECISÕES</span></div>
              <div className="hs-record" key={active}><span className="hs-record-name"><i aria-hidden="true" />{item.title}</span><span className="hs-record-time">{item.time}</span></div>
              <div className="hs-paper" id="hs-project-document">
                <div className="hs-paper-heading"><div><span className="hs-label">PROJETO SOB MEDIDA</span><h3>Bancada Gourmet</h3></div><div className="hs-version">V<span key={version}>0{version}</span></div></div>
                <div className="hs-drawing"><ProjectDrawing revised={version > 1} length={version > 1 ? 2200 : 2000} double={version === 3} material="history" /></div>
                <div className="hs-specs"><div><span>MATERIAL</span><strong>{version === 3 ? "Preto São Gabriel" : "Branco Prime"}</strong></div><div><span>MEDIDA</span><strong>{version === 1 ? "2,00" : "2,20"} × 0,60 m</strong></div><div><span>ETAPA</span><strong className={item.approved ? "hs-approved" : ""}>{item.status}</strong></div></div>
              </div>
              <div className="hs-files"><span className="hs-files-title">NO MESMO PROJETO</span><div><ImageIcon size={16}/><span>FOTOS <b>03</b></span></div><div><Ruler size={16}/><span>MEDIDAS <b>{version === 1 ? "2,00" : "2,20"} m</b></span></div><div><FileText size={16}/><span>DESENHO <b>PDF</b></span></div><div><MessageSquareText size={16}/><span>OBSERVAÇÃO <b>CUBA {version === 3 ? "DUPLA" : "SIMPLES"}</b></span></div></div>
            </div>
          </div>

          <div className="hs-bottom"><span>{number(active + 1)} / {number(events.length)}</span><span className="hs-bottom-current" aria-live="polite" aria-atomic="true"><strong>{item.title}</strong> / V{number(version)}</span><span>UMA VERSÃO APROVADA NUNCA É SOBRESCRITA EM SILÊNCIO.</span></div>
        </div>
      </div>
    </section>
  );
}


"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, RotateCcw } from "lucide-react";
import { dimensions, getMaterial, requestText, type Configuration } from "./catalog-data";

export type RequestPhase = "configuring" | "assembling" | "received";
type ChoiceKey = "material" | "dimensions" | "finish" | "sink" | "note";
type Origin = { x: number; y: number };
function choices(config: Configuration): { key: ChoiceKey; label: string; value: string; detail?: string }[] {
  const material = getMaterial(config.material);
  return [
    { key: "material", label: "Material / cor", value: material.name, detail: material.tones[config.tone] },
    { key: "dimensions", label: "Comprimento × largura · espessura", value: dimensions(config) },
    { key: "finish", label: "Acabamento", value: config.finish },
    { key: "sink", label: "Cuba", value: config.sink },
    { key: "note", label: "Observações", value: config.note.trim() || "Sem observações" },
  ];
}
function Specification({ config }: { config: Configuration }) {
  return <dl className="cx-specification">{choices(config).map((choice, index) =>
    <div key={choice.key} className={choice.key === "note" ? "cx-summary-note" : ""} style={{ "--cx-choice-delay": `${.55 + index * .07}s` } as CSSProperties}>
      <dt>{choice.label}</dt><dd data-cx-choice={choice.key}>{choice.value}{choice.detail && <span>{choice.detail}</span>}</dd>
    </div>
  )}</dl>;
}
export default function RequestSummary({ config, snapshot, phase, onRequest, onEdit, onLaunch, reducedMotion }: { config: Configuration; snapshot: Configuration | null; phase: RequestPhase; onRequest: () => void; onEdit: () => void; onLaunch: () => void; reducedMotion: boolean }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const origins = useRef<Partial<Record<ChoiceKey, Origin>>>({});
  const hasReceipt = phase !== "configuring" && snapshot;
  const received = phase === "received";
  function organize() {
    if (phase !== "configuring") return;
    const section = root.current?.closest("section");
    const positions: Partial<Record<ChoiceKey, Origin>> = {};
    choices(config).forEach(({ key }) => {
      const candidate = section?.querySelector<HTMLElement>(`[data-cx-origin="${key}"]`);
      const candidateRect = candidate?.getBoundingClientRect();
      const visible = candidateRect && candidateRect.top > 85 && candidateRect.bottom < window.innerHeight;
      const source = visible ? candidate : root.current?.querySelector<HTMLElement>(`[data-cx-choice="${key}"]`);
      const rect = source?.getBoundingClientRect();
      if (rect) positions[key] = { x: rect.left, y: Math.min(window.innerHeight - 48, Math.max(88, rect.top)) };
    });
    origins.current = positions;
    onRequest();
  }
  // Read origins before the state change, then move the five values into their final fields.
  // Transforms run in WAAPI, without React updates or a continuous frame loop.
  useLayoutEffect(() => {
    if (phase !== "assembling" || reducedMotion || !snapshot || !root.current) return;
    const flights: { node: HTMLElement; animation: Animation }[] = [];
    choices(snapshot).forEach(({ key, value }, index) => {
      const destination = root.current?.querySelector<HTMLElement>(`[data-cx-choice="${key}"]`);
      const origin = origins.current[key];
      if (!destination || !origin) return;
      const rect = destination.getBoundingClientRect();
      const node = document.createElement("span");
      node.className = "cx-choice-flight";
      node.setAttribute("aria-hidden", "true");
      node.textContent = value;
      Object.assign(node.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${Math.min(rect.width, 265)}px` });
      document.body.appendChild(node);
      const animation = node.animate([
        { transform: `translate3d(${origin.x - rect.left}px,${origin.y - rect.top}px,0) scale(.98)`, opacity: 0, offset: 0 },
        { opacity: 1, offset: .08 },
        { transform: "translate3d(0,0,0) scale(1)", opacity: 1, offset: .85 },
        { transform: "translate3d(0,0,0) scale(1)", opacity: 0, offset: 1 },
      ], { duration: 660, delay: index * 70, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
      flights.push({ node, animation });
    });
    return () => flights.forEach(({ node, animation }) => { animation.cancel(); node.remove(); });
  }, [phase, reducedMotion, snapshot]);
  useEffect(() => {
    if (phase === "configuring") setCopyState("idle");
    if (phase === "received") {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
    }
  }, [phase, reducedMotion]);
  async function copySummary() {
    if (!snapshot) return;
    try { await navigator.clipboard.writeText(requestText(snapshot)); setCopyState("copied"); }
    catch { setCopyState("error"); }
  }
  return <div ref={root} className={`cx-summary ${hasReceipt ? "cx-summary-received" : ""} ${phase === "assembling" ? "cx-is-assembling" : ""}`} aria-busy={phase === "assembling"}>
    {hasReceipt ? <div className="cx-receipt">
      <div className="cx-receipt-top"><span className="cx-label" role="status">{received ? <Check size={14}/> : <FileText size={14}/>} {received ? "SOLICITAÇÃO RECEBIDA" : "REUNINDO SUAS ESCOLHAS"}</span><span className="cx-label">DEMONSTRAÇÃO / 001</span></div>
      <div className="cx-receipt-body"><div className="cx-receipt-intro"><span className={`cx-receipt-check ${received ? "" : "cx-check-pending"}`} aria-hidden="true">{received ? <Check size={26}/> : <FileText size={21}/>}</span><h3 ref={heading} tabIndex={-1}>As escolhas chegaram.<br/><span>O projeto pode começar.</span></h3><p>Assim sua empresa receberá o contexto do cliente.<br/>Nesta demonstração, nenhum pedido foi enviado.</p><span className="cx-label cx-assembly-caption">CLIENTE ESCOLHE <ArrowRight size={12}/> CRAVA ORGANIZA</span></div><div className="cx-receipt-spec"><p className="cx-label">BANCADA GOURMET</p><Specification config={snapshot}/></div></div>
      <div className="cx-receipt-actions"><button className="cx-text-button" type="button" disabled={!received} onClick={() => { setCopyState("idle"); onEdit(); }}><RotateCcw size={14}/> Revisar escolhas</button><div className="cx-share"><button className="cx-text-button" type="button" disabled={!received} onClick={copySummary}>{copyState === "copied" ? <Check size={14}/> : <Copy size={14}/>} {copyState === "copied" ? "Resumo copiado" : "Copiar resumo"}</button>{received && <a className="cx-text-button" href={`https://wa.me/?text=${encodeURIComponent(requestText(snapshot))}`} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14}/></a>}<span role="status" className={copyState === "error" ? "cx-copy-error" : "sr-only"}>{copyState === "copied" ? "Resumo copiado para a área de transferência." : copyState === "error" ? "Não foi possível copiar. Você pode selecionar o resumo acima." : ""}</span></div><button type="button" disabled={!received} className="cx-primary-button" onClick={onLaunch}>Criar projeto CRAVA <ArrowUpRight size={18}/></button></div>
    </div> : <div className="cx-summary-content">
      <div className="cx-summary-heading"><span className="cx-label"><FileText size={14}/> SUA SOLICITAÇÃO</span><h3>Bancada<br/>Gourmet.</h3><span className="cx-label cx-summary-id">01 / SOB MEDIDA</span></div>
      <Specification config={config}/>
      <div className="cx-summary-action"><p>Suas escolhas, juntas.<br/>Prontas para virar projeto.</p><button id="cx-request-button" type="button" className="cx-primary-button" onClick={organize}><span>Solicitar orçamento</span><ArrowRight size={18}/></button><span className="cx-demo-disclaimer">Experimente o fluxo. É uma demonstração.</span></div>
    </div>}
  </div>;
}

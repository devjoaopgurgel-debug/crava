"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, RotateCcw } from "lucide-react";
import { dimensions, getMaterial, requestText, type Configuration } from "./catalog-data";

export type RequestPhase = "configuring" | "assembling" | "received";

function Specification({ config }: { config: Configuration }) {
  const material = getMaterial(config.material);
  return <dl className="cx-specification">
    <div><dt>Material / cor</dt><dd>{material.name}<span>{material.tones[config.tone]}</span></dd></div>
    <div><dt>Comprimento × largura · espessura</dt><dd>{dimensions(config)}</dd></div>
    <div><dt>Acabamento / cuba</dt><dd>{config.finish}<span>{config.sink === "Sem cuba" ? "Sem cuba" : `Cuba ${config.sink.toLowerCase()}`}</span></dd></div>
    {config.note.trim() && <div className="cx-summary-note"><dt>Observações</dt><dd>{config.note.trim()}</dd></div>}
  </dl>;
}

export default function RequestSummary({ config, snapshot, phase, onRequest, onEdit, onLaunch, reducedMotion }: { config: Configuration; snapshot: Configuration | null; phase: RequestPhase; onRequest: () => void; onEdit: () => void; onLaunch: () => void; reducedMotion: boolean }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const received = phase === "received" && snapshot;
  const focusReceipt = useCallback((element: HTMLHeadingElement | null) => {
    if (!element) return;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
  }, [reducedMotion]);
  useEffect(() => { if (phase === "configuring") setCopyState("idle"); }, [phase]);
  async function copySummary() {
    if (!snapshot) return;
    try { await navigator.clipboard.writeText(requestText(snapshot)); setCopyState("copied"); }
    catch { setCopyState("error"); }
  }
  return <div className={`cx-summary ${received ? "cx-summary-received" : ""}`} aria-busy={phase === "assembling"}>
    <AnimatePresence mode="wait" initial={false}>
      {received ? <motion.div key="receipt" className="cx-receipt" initial={reducedMotion ? false : { clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: reducedMotion ? 0 : .65, ease: [.22, 1, .36, 1] }}>
        <div className="cx-receipt-top"><span className="cx-label"><Check size={14}/> SOLICITAÇÃO RECEBIDA</span><span className="cx-label">DEMONSTRAÇÃO / 001</span></div>
        <div className="cx-receipt-body"><div className="cx-receipt-intro"><span className="cx-receipt-check"><Check size={26}/></span><h3 ref={focusReceipt} tabIndex={-1}>As escolhas chegaram.<br/><span>O projeto pode começar.</span></h3><p>Assim sua empresa receberá o contexto do cliente.<br/>Nesta demonstração, nenhum pedido foi enviado.</p></div><div className="cx-receipt-spec"><p className="cx-label">BANCADA GOURMET</p><Specification config={snapshot}/></div></div>
        <div className="cx-receipt-actions"><button className="cx-text-button" type="button" onClick={() => { setCopyState("idle"); onEdit(); }}><RotateCcw size={14}/> Revisar escolhas</button><div className="cx-share"><button className="cx-text-button" type="button" onClick={copySummary}>{copyState === "copied" ? <Check size={14}/> : <Copy size={14}/>} {copyState === "copied" ? "Resumo copiado" : "Copiar resumo"}</button><a className="cx-text-button" href={`https://wa.me/?text=${encodeURIComponent(requestText(snapshot))}`} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14}/></a><span role="status" className={copyState === "error" ? "cx-copy-error" : "sr-only"}>{copyState === "copied" ? "Resumo copiado para a área de transferência." : copyState === "error" ? "Não foi possível copiar. Você pode selecionar o resumo acima." : ""}</span></div><button type="button" className="cx-primary-button" onClick={onLaunch}>Criar projeto CRAVA <ArrowUpRight size={18}/></button></div>
      </motion.div> : <motion.div key="summary" className="cx-summary-content" exit={reducedMotion ? undefined : { opacity: 0, scale: .985 }} transition={{ duration: reducedMotion ? 0 : .18 }}>
        <div className="cx-summary-heading"><span className="cx-label"><FileText size={14}/> SUA SOLICITAÇÃO</span><h3>Bancada<br/>Gourmet.</h3><span className="cx-label cx-summary-id">01 / SOB MEDIDA</span></div>
        <Specification config={config}/>
        <div className="cx-summary-action"><p>Suas escolhas, juntas.<br/>Prontas para virar projeto.</p><button id="cx-request-button" type="button" className="cx-primary-button" disabled={phase === "assembling"} onClick={onRequest}><span>{phase === "assembling" ? "Organizando escolhas…" : "Solicitar orçamento"}</span>{phase === "assembling" ? <span className="cx-assembling-icon" aria-hidden="true"/> : <ArrowRight size={18}/>}</button><span className="cx-demo-disclaimer">Experimente o fluxo. É uma demonstração.</span></div>
      </motion.div>}
    </AnimatePresence>
  </div>;
}

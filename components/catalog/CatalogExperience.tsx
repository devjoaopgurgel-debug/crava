"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { useReducedMotionPreference as useReducedMotion } from "../useReducedMotionPreference";
import { ArrowRight, ArrowUpRight, Box, Check, MousePointer2 } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProductModel from "./ProductModel";
import ProductConfigurator from "./ProductConfigurator";
import RequestSummary, { type RequestPhase } from "./RequestSummary";
import { getMaterial, initialConfiguration, meters, type Configuration } from "./catalog-data";
import "./catalog-experience.css";

export default function CatalogExperience({ onLaunch }: { onLaunch: () => void }) {
  const [config, setConfig] = useState<Configuration>(initialConfiguration);
  const [phase, setPhase] = useState<RequestPhase>("configuring");
  const [snapshot, setSnapshot] = useState<Configuration | null>(null);
  const reduced = !!useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const submitting = useRef(false);
  const inView = useInView(section, { margin: "100px" });
  const tiltX = useMotionValue(0), tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 70, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 70, damping: 24 });
  const material = getMaterial(config.material);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [phase]);
  useEffect(() => { if (!inView || reduced) { tiltX.set(0); tiltY.set(0); } }, [inView, reduced, tiltX, tiltY]);
  const change = (patch: Partial<Configuration>) => {
    if (submitting.current) return;
    setConfig(previous => ({ ...previous, ...patch }));
    if (phase === "received") { setPhase("configuring"); setSnapshot(null); }
  };
  const request = () => {
    if (submitting.current || phase !== "configuring") return;
    submitting.current = true;
    setSnapshot({ ...config });
    setPhase("assembling");
    timer.current = setTimeout(() => { setPhase("received"); submitting.current = false; }, reduced ? 0 : 1150);
  };
  const edit = () => {
    setPhase("configuring"); setSnapshot(null);
    const controls = section.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
    controls?.focus({ preventScroll: true });
    controls?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "center" });
  };

  return <section id="catalogo" ref={section} className={`catalog-experience ${phase !== "configuring" ? "is-received" : ""}`} aria-labelledby="cx-title">
    <div className="cx-container">
      <div className="cx-chapter"><span>07</span><i/><span>CATÁLOGO CRAVA</span><span className="cx-chapter-end">ESCOLHAS QUE VIRAM PROJETO.</span></div>
      <div className="cx-intro"><h2 id="cx-title">O cliente escolhe.<br/><span>A CRAVA organiza.</span></h2><div><p>Materiais, medidas e acabamentos.<br/>Do seu catálogo para uma solicitação<br className="cx-desktop-break"/> com tudo no lugar.</p><span className="cx-label cx-try"><MousePointer2 size={13}/> EXPERIMENTE ABAIXO</span></div></div>
      <div className="cx-workbench">
        <div className="cx-workbench-bar"><span className="cx-label"><Box size={15}/> ESTÚDIO SOB MEDIDA</span><span className="cx-label">CATÁLOGO INTERATIVO <i/></span></div>
        <div className="cx-editor">
          <div className="cx-stage" onPointerMove={event => {
            if (reduced || !inView || event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            tiltX.set(((event.clientY - rect.top) / rect.height - .5) * -3);
            tiltY.set(((event.clientX - rect.left) / rect.width - .5) * 4);
          }} onPointerLeave={() => { tiltX.set(0); tiltY.set(0); }}>
            <div className="cx-stage-heading"><div><span className="cx-label">COLEÇÃO / 001</span><h3>Bancada Gourmet</h3></div><span className="cx-view-label cx-label"><span/> VISTA EM PERSPECTIVA</span></div>
            <span className="cx-stage-cross cx-cross-one" aria-hidden="true">+</span><span className="cx-stage-cross cx-cross-two" aria-hidden="true">+</span>
            <motion.div className="cx-model-camera" style={reduced ? undefined : { rotateX, rotateY }}>
              <motion.div className="cx-stage-model" animate={{ scale: phase !== "configuring" ? .9 : 1, y: phase !== "configuring" ? -8 : 0 }} transition={{ duration: reduced ? 0 : .7, ease: [.22, 1, .36, 1] }}>
                <ProductModel length={config.length} width={config.width} thickness={config.thickness} material={config.material} tone={config.tone} finish={config.finish} sink={config.sink} reducedMotion={reduced}/>
              </motion.div>
            </motion.div>
            <div className="cx-mobile-dimensions" aria-hidden="true"><span>{meters(config.length)} m</span><i/><span>{config.width} cm</span><i/><span>{config.thickness} cm</span></div>
            <div className="cx-stage-caption"><div><span className="cx-label">{material.family}</span><strong data-cx-origin="material">{material.name}</strong><p>{material.description}</p></div><span className={`cx-material-chip cx-swatch-${config.material}`} aria-hidden="true"/></div>
            <motion.div className="cx-stage-rule" initial={reduced ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reduced ? 0 : 1.2, ease: [.22, 1, .36, 1] }}/>
          </div>
          <ProductConfigurator config={config} onChange={change} busy={phase === "assembling"} reducedMotion={reduced}/>
        </div>
        <RequestSummary config={config} snapshot={snapshot} phase={phase} onRequest={request} onEdit={edit} onLaunch={onLaunch} reducedMotion={reduced}/>
      </div>
      <div className="cx-outro"><p>Seu cliente imagina.<br/><strong>Você recebe o próximo passo.</strong></p><ol className="cx-flow" aria-label="Do catálogo ao projeto"><li className="is-active"><span>01</span> CATÁLOGO</li><li aria-hidden="true"><ArrowRight size={17}/></li><li className={phase === "received" ? "is-complete" : ""}><span>{phase === "received" ? <Check size={13}/> : "02"}</span> SOLICITAÇÃO</li><li aria-hidden="true"><ArrowRight size={17}/></li><li><span>03</span> PROJETO <ArrowUpRight size={13}/></li></ol></div>
    </div>
  </section>;
}

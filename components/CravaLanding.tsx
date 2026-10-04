"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ArrowRight, ArrowDown, Check, Plus, Minus, X, Menu, Link2, FileText, Layers3, SlidersHorizontal, ShieldCheck, Send, MoveUpRight, AudioLines, ImageIcon, Ruler, MessageSquare, Fingerprint, RotateCcw } from "lucide-react";
import { ProjectDrawing } from "./ProjectDrawing";
import ComparisonScene from "./ComparisonScene";
import VersionScene from "./VersionScene";
import HistorySequence from "./HistorySequence";
import CravadoMoment from "./CravadoMoment";
import { useSceneMotion } from "./useSceneMotion";

const stages = [
  { name: "Registre.", label: "REGISTRE", text: "Todo projeto começa com um combinado.", detail: "Material, medida, valor e prazo. O ponto de partida fica claro para todos.", status: "PROJETO CRIADO", version: "01" },
  { name: "Alterou?", label: "ALTEROU?", text: "A medida mudou. Nasceu a versão 02.", detail: "A bancada passou de 2,00 m para 2,20 m. A versão anterior continua registrada.", status: "VERSÃO 02 CRIADA", version: "02" },
  { name: "Aprove.", label: "APROVE", text: "O material mudou. A versão também.", detail: "A versão 03 reúne o novo material e a cuba dupla. O cliente confere tudo pelo Link CRAVA.", status: "AGUARDANDO APROVAÇÃO", version: "03" },
  { name: "Cravado.", label: "CRAVADO", text: "O combinado virou uma decisão.", detail: "Aprovação registrada. Uma única versão de referência para seguir em frente.", status: "CRAVADO", version: "03" },
  { name: "Produza.", label: "PRODUÇÃO", text: "Agora, é fazer acontecer.", detail: "A versão aprovada segue para produção. Do primeiro acordo à entrega.", status: "LIBERADA PARA PRODUÇÃO", version: "03" },
];
const sectors = [
  { name: "Marmoraria", detail: "Da escolha da pedra ao último milímetro.", code: "PEDRA / MEDIDA / ACABAMENTO", sample: "stone" },
  { name: "Marcenaria", detail: "Cada ambiente, cada chapa, cada detalhe.", code: "MADEIRA / COR / FERRAGENS", sample: "wood" },
  { name: "Móveis sob medida", detail: "Do desenho à montagem, com cada escolha à vista.", code: "DESENHO / MEDIDA / MONTAGEM", sample: "wood" },
  { name: "Vidraçaria", detail: "Transparência em cada especificação.", code: "VIDRO / ESPESSURA / INSTALAÇÃO", sample: "glass" },
  { name: "Serralheria", detail: "Estruturas firmes começam em acordos claros.", code: "METAL / CORTE / PINTURA", sample: "metal" },
  { name: "Comunicação visual", detail: "Da arte aprovada à presença na rua.", code: "ARTE / FORMATO / APLICAÇÃO", sample: "print" },
  { name: "Personalizados", detail: "Único para o cliente. Preciso para você.", code: "IDEIA / VARIAÇÃO / PRODUÇÃO", sample: "custom" },
];

function Brand({ className = "" }: { className?: string }) {
  return <span className={`brand ${className}`}><Image src="/assets/crava-wordmark.png" alt="CRAVA" width={256} height={256} quality={85} loading="eager" /></span>;
}
function Symbol({ className = "" }: { className?: string }) {
  return <span className={`brand-symbol ${className}`}><Image src="/assets/crava-symbol.png" alt="" width={128} height={128} quality={85} /></span>;
}
function Chapter({ number, children, light = false }: { number: string; children: ReactNode; light?: boolean }) {
  return <div className={`chapter ${light ? "on-light" : ""}`}><span className="chapter-number">{number}</span><span className="chapter-rule" /><span>{children}</span></div>;
}
function LaunchButton({ onLaunch, children = "Iniciar agora", variant = "orange", className = "" }: { onLaunch: () => void; children?: ReactNode; variant?: "orange" | "outline" | "dark"; className?: string }) {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return <button className={`launch-button ${variant} ${busy ? "launching" : ""} ${className}`} disabled={busy} onClick={() => { setBusy(true); timer.current = setTimeout(() => { setBusy(false); onLaunch(); }, 360); }}><span>{children}</span><span className="button-icon"><ArrowUpRight size={18} strokeWidth={1.5} /></span></button>;
}
function LaunchDialog({ open, close }: { open: boolean; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    element.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = old; };
  }, [open]);
  return <dialog ref={dialog} className="launch-dialog" aria-labelledby="launch-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    {open && <motion.div className="dialog-panel" initial={reduced ? false : { opacity: 0, y: 24, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .45, ease: [.22, 1, .36, 1] }}>
      <button className="icon-button dialog-close" aria-label="Fechar modal" onClick={close}><X size={22} /></button><div className="dialog-topline"><Symbol /><span className="mono">CRAVA / WORK IN PROGRESS</span></div><div className="build-indicator" aria-hidden="true">{Array.from({length:8},(_,i)=><span key={i}/>)}</div>
      <p className="dialog-overline mono">A PRÓXIMA ETAPA JÁ COMEÇOU.</p><h2 id="launch-title">EM<br/><em>PRODUÇÃO!</em></h2><p className="dialog-copy">A CRAVA está sendo construída.<br/>Estamos preparando algo para quem produz sob medida.</p><a className="instagram-link" href="https://www.instagram.com/cravabr/" target="_blank" rel="noopener noreferrer">Acompanhe <strong>@cravabr</strong><ArrowUpRight size={17} /></a><button className="dialog-done" onClick={close}>Entendi <Check size={18} /></button>
    </motion.div>}
  </dialog>;
}

function Catalog({ onLaunch }: { onLaunch: () => void }) {
  const [material, setMaterial] = useState(1);
  const [finish, setFinish] = useState("Polido");
  const [cuba, setCuba] = useState("Dupla");
  const [size, setSize] = useState(220);
  const [tone, setTone] = useState("Preto");
  const [note, setNote] = useState("");
  const tones = [["Branco", "Cinza claro"], ["Preto", "Grafite"], ["Preto e branco", "Grafite"]];
  const materials = ["Branco Prime", "Preto São Gabriel", "Via Láctea"];
  return <section className="catalog section-light" id="catalogo"><div className="container">
    <Chapter number="07" light>CATÁLOGO CRAVA</Chapter><div className="catalog-heading"><h2>Seu catálogo também<br/><span className="text-muted">trabalha por você.</span></h2><p>No seu catálogo público, as escolhas viram<br/>uma solicitação bem organizada.</p></div>
    <div className="catalog-workspace"><div className="workspace-top"><div><Symbol /><span>ESTÚDIO / SOB MEDIDA</span></div><span className="mono">CATÁLOGO INTERATIVO <span className="orange-dot" /></span></div><div className="catalog-body">
      <div className={`catalog-specimen material-${material}`} data-tone={tones[material].indexOf(tone)}><div className="specimen-label"><span className="mono">01 — BANCADAS</span><span className="mono">VISTA TÉCNICA</span></div><div className="material-title" aria-hidden="true">{material === 0 ? "PRIME" : material === 1 ? <>SÃO<br/>GABRIEL</> : <>VIA<br/>LÁCTEA</>}</div><div className="catalog-drawing"><ProjectDrawing revised={size > 200} length={size * 10} double={cuba === "Dupla"} material={`catalog-${material}`} /></div><div className="specimen-bottom"><span className="mono">{materials[material]}<br/>{finish} / {(size / 100).toFixed(2).replace(".", ",")} × 0,60 m</span><span className="sample-square" /></div></div>
      <div className="catalog-controls"><p className="mono muted">CONFIGURE A SUA SOLICITAÇÃO</p><h3>Bancada Gourmet</h3><fieldset><legend>01 / Material</legend><div className="material-options">{materials.map((m, i) => <button className={material === i ? "selected" : ""} aria-pressed={material === i} onClick={() => { setMaterial(i); setTone(tones[i][0]); }} key={m}><span className={`material-dot sample-${i}`} />{m}{material === i && <Check size={13} />}</button>)}</div></fieldset>
      <fieldset className="tone-control"><legend>02 / Cor</legend><div className="segmented">{tones[material].map(color => <button key={color} className={tone === color ? "selected" : ""} aria-pressed={tone === color} onClick={() => setTone(color)}>{color}</button>)}</div></fieldset>
      <div className="config-pair"><fieldset><legend>03 / Acabamento</legend><div className="segmented">{["Polido", "Escovado"].map(f => <button key={f} className={finish === f ? "selected" : ""} aria-pressed={finish === f} onClick={() => setFinish(f)}>{f}</button>)}</div></fieldset><fieldset><legend>04 / Cuba</legend><div className="segmented">{["Simples", "Dupla"].map(c => <button key={c} className={cuba === c ? "selected" : ""} aria-pressed={cuba === c} onClick={() => setCuba(c)}>{c}</button>)}</div></fieldset></div>
      <fieldset className="measure-control"><legend>05 / Comprimento</legend><div><button aria-label="Diminuir comprimento" disabled={size <= 160} onClick={() => setSize(s => s - 10)}><Minus size={15}/></button><output>{(size / 100).toFixed(2).replace(".", ",")} <small>m</small></output><button aria-label="Aumentar comprimento" disabled={size >= 300} onClick={() => setSize(s => s + 10)}><Plus size={15}/></button></div><span className="mono">PROFUNDIDADE 0,60 m</span></fieldset>
      <label className="catalog-observation"><span>06 / Observações</span><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Ex.: preferimos a borda reta" rows={2} maxLength={120}/></label>
      <div className="request-summary"><FileText size={16}/><span>{materials[material]} · {tone} · {finish}<br/>Cuba {cuba.toLowerCase()} · {(size/100).toFixed(2).replace(".",",")} × 0,60 m{note && <><br/>Obs.: {note}</>}</span></div><LaunchButton onLaunch={onLaunch} variant="dark">Solicitar orçamento</LaunchButton></div>
    </div></div><div className="catalog-request-preview"><div><span className="mono">SOLICITAÇÃO ORGANIZADA / DEMONSTRAÇÃO</span><strong>Da escolha do cliente ao projeto da empresa.</strong><p>{materials[material]} · {tone} · {(size/100).toFixed(2).replace(".",",")} m · {finish}</p></div><LaunchButton onLaunch={onLaunch} variant="dark">Criar projeto</LaunchButton></div><div className="catalog-bottom"><p>O cliente configura. Você recebe o contexto.<br/><strong>Uma solicitação de projeto, sem checkout.</strong></p><div className="catalog-route mono"><span>CATÁLOGO</span><ArrowRight size={16}/><span>SOLICITAÇÃO</span><ArrowRight size={16}/><span>PROJETO CRAVA</span></div></div>
  </div></section>;
}

export default function CravaLanding() {
  const root = useRef<HTMLDivElement>(null);
  const heroTilt = useRef<HTMLDivElement>(null);
  const tiltFrame = useRef<number | null>(null);
  const phoneApprovalRef = useRef<HTMLDivElement>(null);
  const [modal, setModal] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [stage, setStage] = useState(0);
  const [sector, setSector] = useState(0);
  const [approved, setApproved] = useState(false);

  const reduced = useReducedMotion();
  useEffect(() => {
    const hero = root.current?.querySelector<HTMLElement>(".hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => hero.classList.toggle("is-active", entry.isIntersecting), { threshold: 0.01 });
    observer.observe(hero);
    return () => { observer.disconnect(); if (tiltFrame.current !== null) cancelAnimationFrame(tiltFrame.current); };
  }, []);
  useSceneMotion(root, reduced, setStage, setSector);
  const current = stages[stage];
  const open = () => { setMenu(false); setModal(true); };
  useEffect(() => { const scroll = () => setScrolled(window.scrollY > 24); scroll(); window.addEventListener("scroll", scroll, { passive: true }); return () => window.removeEventListener("scroll", scroll); }, []);
  useEffect(() => { if (!menu) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); }; window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key); }, [menu]);
  const jumpStage = (index: number) => { setStage(index); if (reduced) return; const el = document.getElementById("fluxo"); if (el) window.scrollTo({ top: el.offsetTop + (el.offsetHeight - window.innerHeight) * ((index + .15) / 5), behavior: "smooth" }); };
  const tilt = (e: React.MouseEvent<HTMLDivElement>) => { if (reduced || window.matchMedia("(pointer: coarse)").matches || !heroTilt.current || tiltFrame.current !== null) return; const target = e.currentTarget, x = e.clientX, y = e.clientY; tiltFrame.current = requestAnimationFrame(() => { const rect = target.getBoundingClientRect(); heroTilt.current?.style.setProperty("--tilt-x", `${((y - rect.top) / rect.height - .5) * -3}deg`); heroTilt.current?.style.setProperty("--tilt-y", `${((x - rect.left) / rect.width - .5) * 4}deg`); tiltFrame.current = null; }); };
  const nav = [{ text: "Como funciona", href: "#como-funciona" }, { text: "Recursos", href: "#recursos" }, { text: "Catálogo", href: "#catalogo" }, { text: "Para quem é", href: "#para-quem" }];

  return <div ref={root} className="crava-site"><a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}><div className="nav-container"><a className="brand-link" href="#top" aria-label="CRAVA — início"><Brand /></a><nav className="desktop-nav" aria-label="Principal">{nav.map(n => <a href={n.href} key={n.href}>{n.text}</a>)}</nav><LaunchButton variant="outline" className="nav-launch" onLaunch={open}/><button className="menu-toggle icon-button" aria-label={menu ? "Fechar menu" : "Abrir menu"} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={23}/> : <Menu size={23}/>}</button></div><AnimatePresence>{menu && <motion.nav id="mobile-navigation" className="mobile-nav" aria-label="Navegação móvel" initial={reduced ? false : { opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0, y: -10 }} transition={{ duration: reduced ? 0 : .25 }}>{nav.map((n,i) => <a href={n.href} onClick={() => setMenu(false)} key={n.href}><span className="mono">0{i+1}</span>{n.text}<ArrowUpRight size={20}/></a>)}<LaunchButton onLaunch={open}/><span className="mono menu-note">O QUE FOI COMBINADO, FICA CRAVADO.</span></motion.nav>}</AnimatePresence></header>
    <main id="conteudo">
      <section id="top" className="hero" onMouseMove={tilt} onMouseLeave={() => { heroTilt.current?.style.setProperty("--tilt-x","0deg"); heroTilt.current?.style.setProperty("--tilt-y","0deg"); }}><div className="hero-media"><Image className="hero-photo" src="/assets/workshop.jpg" alt="Profissional conferindo as medidas de uma bancada em uma oficina" fill priority sizes="100vw" quality={85}/></div><div className="hero-shade"/><div className="grain"/><div className="hero-content container">
        <div className="hero-meta mono"><span><i className="orange-dot"/> PRECISÃO DO ACORDO À ENTREGA</span><span>SOFTWARE PARA QUEM FAZ.</span></div>
        <h1 className="hero-title"><span className="line"><span className="word">Se não tá <em>cravado,</em></span></span><span className="line second-line"><span className="hero-title-note mono" aria-hidden="true">MENOS DÚVIDA.<br/>MAIS PRODUÇÃO.</span><span className="word">não produz.</span></span></h1>
        <div className="hero-scene" aria-label="Projeto com desenho técnico, versão final e confirmação de aprovação"><div className="hero-tilt" ref={heroTilt}><div className="hero-project"><div className="blueprint-top mono"><span><Layers3 size={13}/> BANCADA GOURMET</span><span>VERSÃO 03 <i/></span></div><ProjectDrawing material="hero"/><div className="blueprint-foot mono"><span>PRETO SÃO GABRIEL</span><span>2,20 × 0,60 m</span><span>PROJETO 0003</span></div></div><div className="hero-version mono"><span>V.01</span><span>V.02</span><span className="active">V.03 <Check size={12}/></span></div><div className="hero-confirmation"><span className="check-square"><Check size={20}/></span><div><span className="mono">DECISÃO REGISTRADA</span><strong>Cliente aprovou.</strong></div><span className="live-dot"/></div><div className="hero-seal"><Fingerprint size={21}/><strong>CRAVADO</strong><Check size={22}/></div></div></div>
        <div className="hero-bottom"><div className="hero-intro"><p>Registre alterações, aprove com o cliente<br className="desktop-only"/> e produza com segurança.</p><a href="#como-funciona">Ver como funciona <ArrowDown size={16}/></a></div><div className="hero-action"><LaunchButton onLaunch={open}/><span className="mono">O PRÓXIMO PASSO DO SEU NEGÓCIO.</span></div></div><div className="hero-edge mono"><span>CRAVA® / BRASIL</span><span>01 — O COMBINADO <span className="scroll-cue"/></span></div>
      </div></section>

      <section className="chaos section-light" id="problema"><div className="chaos-sticky"><div className="container chaos-inner"><Chapter number="01" light>TODO MUNDO JÁ OUVIU ISSO.</Chapter><h2 className="chaos-title">Seu cliente mudou<br/><em>o pedido?</em></h2><div className="chaos-fragments"><div className="message-fragment message-one"><span className="mono"><MessageSquare size={13}/> ALTERAÇÃO / 09:41</span><p>“Pode trocar<br/>a pedra?”</p><span className="note-mark">01</span></div><div className="message-fragment message-two"><span className="mono"><Ruler size={13}/> NOVA MEDIDA / 10:18</span><p>“Na verdade faz<br/>com <em>2,20m.</em>”</p><span className="note-mark">02</span></div><div className="message-fragment message-three"><span className="mono"><Plus size={13}/> MAIS UM DETALHE / 11:07</span><p>“Quero a<br/>cuba dupla.”</p><span className="note-mark">03</span></div><div className="message-fragment message-four"><span className="mono"><Layers3 size={13}/> SOBRE A VERSÃO / 14:32</span><p>“Aquela versão antiga<br/><s>não vale mais.</s>”</p><span className="note-mark">04</span></div></div><div className="chaos-attachments" aria-hidden="true"><span className="mono"><AudioLines size={12}/> ÁUDIO / 00:24</span><span className="mono"><ImageIcon size={12}/> FOTO / 03</span><span className="mono"><FileText size={12}/> ARQUIVO / V01</span></div><div className="chaos-question"><span className="mono">4 ALTERAÇÕES. 3 VERSÕES. 1 DÚVIDA.</span><h2>E qual versão vai<br/>para <em>produção?</em></h2><p>O combinado precisa de um lugar certo.</p><div className="chaos-line"/></div><div className="chaos-footer mono"><span>CONVERSA NÃO PODE SER SUA ÚNICA REFERÊNCIA.</span><span>CONTINUE <ArrowDown size={14}/></span></div></div></div></section>

      <VersionScene />
      <section id="fluxo" className="story"><div className="story-sticky"><div className="container story-container"><div className="story-top"><Chapter number="03">DO COMBINADO AO CRAVADO.</Chapter><span className="mono story-counter">0{stage+1} / 05</span></div><div className="story-main"><div className="story-copy"><span className="mono muted">UM PROJETO. UMA LINHA DO TEMPO.</span><AnimatePresence mode="wait"><motion.div key={stage} initial={reduced ? false : { y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduced ? undefined : { y: -12, opacity: 0 }} transition={{ duration: reduced ? 0 : .25 }}><h2 className={stage >= 3 ? "approved-text" : ""}>{current.name}</h2><h3>{current.text}</h3><p>{current.detail}</p></motion.div></AnimatePresence></div><div className="story-model"><div className={`story-project stage-${stage}`}><div className="project-header"><div><span className="mono">PROJETO / 0003</span><h3>Bancada Gourmet</h3></div><span className="version-tab mono">V.{current.version}</span></div><div className="project-plan"><ProjectDrawing revised={stage > 0} double={stage > 1} material="story"/></div><div className="project-fields"><div><span className="mono">MATERIAL</span><strong>{stage < 2 ? "Branco Prime" : "Preto São Gabriel"}</strong></div><div><span className="mono">MEDIDAS</span><strong>{stage === 0 ? "2,00" : "2,20"} × 0,60 m</strong></div><div><span className="mono">VALOR</span><strong>{stage === 0 ? "R$ 3.900" : stage === 1 ? "Em revisão" : "R$ 4.450"}</strong></div></div><div className={`project-status ${stage >= 3 ? "success" : ""}`}>{stage >= 3 ? <Check size={16}/> : <span className="status-dot"/>}<span className="mono">{current.status}</span></div><AnimatePresence>{stage === 1 && <motion.div className="change-slip" initial={reduced ? false : { x: 25, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }}><SlidersHorizontal size={16}/><div><span className="mono">NOVA MEDIDA / V.02</span><strong><s>2,00m</s> <ArrowRight size={14}/> 2,20m</strong></div><span className="mono">V.02</span></motion.div>}{stage === 2 && <motion.div className="story-link-note" initial={reduced ? false : { y: 25, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}><Link2 size={18}/><div><span className="mono">NOVO MATERIAL / V.03</span><strong>Link pronto para o cliente conferir.</strong></div><Send size={16}/></motion.div>}{stage >= 3 && <motion.div className="story-approved" initial={reduced ? false : { scale: 1.2, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: -5, opacity: 1 }} exit={{ opacity: 0 }}><Check size={22}/><span>CRAVADO</span></motion.div>}</AnimatePresence></div></div></div><div className="story-navigation"><div className="story-progress-track"><span className="story-progress-fill"/></div>{stages.map((s,i) => <button key={s.label} className={stage === i ? "current" : stage > i ? "complete" : ""} aria-current={stage === i ? "step" : undefined} onClick={() => jumpStage(i)}><span className="mono">0{i+1}</span><span>{s.label}</span>{stage > i && <Check size={12}/>}</button>)}</div></div></div></section>

      <ComparisonScene />

      <section className="link-scene section-light"><div className="container link-container"><div className="link-copy"><Chapter number="05" light>LINK CRAVA</Chapter><h2>Seu cliente<br/>não precisa<br/><em>instalar nada.</em></h2><p>Compartilhe o Link CRAVA.<br/>Ele confere. Aprova. Pronto.</p><div className="link-address"><Link2 size={18}/><span className="mono">LINK CRAVA / PROJETO 0003</span><ArrowUpRight size={16}/></div><span className="link-demo-note mono">EXPERIMENTE A APROVAÇÃO <ArrowRight size={14}/></span></div><div className="phone-composition"><svg className="link-route" viewBox="0 0 400 500" aria-hidden="true"><path className="link-route-line" d="M0 290H90Q115 290 115 265V125Q115 100 140 100H290" fill="none" stroke="#ff6a00" strokeWidth="1.5" strokeDasharray="500" strokeDashoffset="500"/></svg><div className="phone"><div className="phone-camera"/><div className="phone-screen"><div className="phone-topbar"><Brand/><ShieldCheck size={17}/></div><div className="phone-project-id mono">PROJETO 0003 <span>VERSÃO 03</span></div><h3>Bancada<br/>Gourmet</h3><div className="phone-drawing"><ProjectDrawing material="phone"/></div><dl><div><dt>Material</dt><dd>Preto São Gabriel</dd></div><div><dt>Medidas</dt><dd>2,20 × 0,60 m</dd></div><div><dt>Valor</dt><dd>R$ 4.450</dd></div><div><dt>Prazo</dt><dd>27/09</dd></div><div><dt>Alterações</dt><dd>02 registradas</dd></div></dl><div className="phone-action-area"><AnimatePresence mode="wait">{approved ? <motion.div key="approved" ref={node => { phoneApprovalRef.current = node; node?.focus(); }} role="status" aria-live="polite" tabIndex={-1} className="phone-approved" initial={reduced ? false : { scale: .92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}><Check size={21}/><strong>CRAVADO</strong><p>Versão 03 aprovada.<br/>Tudo certo para produzir.</p></motion.div> : <motion.button key="approve" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setApproved(true)}>APROVAR E CRAVAR <Check size={17}/></motion.button>}</AnimatePresence></div><span className="phone-disclaimer mono">DEMONSTRAÇÃO DO FUTURO LINK CRAVA</span></div></div><div className={`approval-receipt ${approved ? "is-approved" : ""}`}><ShieldCheck size={20}/><div><span className="mono">{approved ? "APROVAÇÃO RECEBIDA" : "DECISÃO COM CLAREZA"}</span><strong>{approved ? "Pode produzir." : "Um link. Uma versão."}</strong></div>{approved && <button aria-label="Reiniciar demonstração de aprovação" onClick={() => setApproved(false)}><RotateCcw size={15}/></button>}</div></div></div></section>

      <CravadoMoment />
      <section className="production"><div className="production-sticky"><div className="container production-container"><Chapter number="06">A VERSÃO CERTA. NO LUGAR CERTO.</Chapter><div className="production-arena"><div className="production-ring"/><div className="production-ring inner"/>{[{t:"ÁUDIO / 00:24",icon:AudioLines},{t:"FOTO / 03",icon:ImageIcon},{t:"MEDIDA ANTIGA",icon:Ruler},{t:"ALTERAÇÃO",icon:SlidersHorizontal},{t:"VERSÃO 01",icon:FileText},{t:"VERSÃO 02",icon:Layers3},{t:"OBSERVAÇÃO",icon:Plus},{t:"MENSAGEM DO CLIENTE",icon:MessageSquare}].map(({t,icon:Icon}) => <div className="production-bit" key={t}><Icon size={16}/><span className="mono">{t}</span></div>)}<div className="production-stamp"><span className="stamp-check"><Check size={38} strokeWidth={1.5}/></span><strong>CRAVADO</strong><div className="release-label"><span className="mono">VERSÃO 03</span><span className="mono">LIBERADA PARA PRODUÇÃO</span></div></div></div><h2>Na produção, só importa<br/><em>a versão certa.</em></h2><span className="production-caption mono">MENOS RUÍDO. MAIS CERTEZA.</span></div></div></section>
      <Catalog onLaunch={open}/>
      <HistorySequence />
      <section className="sectors" id="para-quem"><div className="container"><div className="sector-intro"><Chapter number="09">FEITO PARA QUEM FAZ.</Chapter><h2>Se é sob medida,<br/><strong>é para você.</strong></h2></div><div className="sector-content"><div className="sector-visual"><div className={`sector-sample ${sectors[sector].sample}`}><div className="sample-lines"/><span className="sample-id mono">MATERIAL STUDY / 0{sector+1}</span><span className="sample-big-number">0{sector+1}</span><span className="sample-caption mono">{sectors[sector].code}</span></div><p key={sector}>{sectors[sector].detail}</p><span className="mono sector-footnote">CADA NEGÓCIO TEM SEU JEITO.<br/>TODO PROJETO MERECE CLAREZA.</span></div><div className="sector-list">{sectors.map((s,i) => <button className={`sector-row ${sector === i ? "active" : ""}`} key={s.name} onMouseEnter={() => setSector(i)} onFocus={() => setSector(i)} onClick={() => setSector(i)} aria-pressed={sector === i}><span className="mono">0{i+1}</span><span>{s.name}</span><MoveUpRight size={24}/></button>)}</div></div></div></section>


      <section className="benefit-note" aria-labelledby="benefit-title"><div className="container"><div><span className="mono">CLAREZA PARA FAZER / CONFIANÇA PARA ENTREGAR</span><h2 id="benefit-title">Menos dúvida.<br/>Menos retrabalho.<br/><em>Mais produção.</em></h2></div><p>Quando a decisão, a versão e os arquivos vivem no mesmo projeto, sua equipe sabe o que precisa produzir.</p></div></section>
      <section className="finale"><div className="final-watermark" aria-hidden="true"><Symbol/></div><div className="container final-content"><div className="final-top mono"><span>O PRÓXIMO PASSO COMEÇA AQUI.</span><span>CRAVA / EM BREVE</span></div><h2 className="final-title"><span className="line"><span className="word">O que foi combinado,</span></span><span className="line"><em className="word">fica cravado.</em></span></h2><div className="final-bottom"><p>Mais segurança para decidir.<br/>Mais liberdade para produzir.</p><LaunchButton className="final-launch" onLaunch={open}/></div></div></section>
    </main><footer className="site-footer"><div className="container"><Brand/><p>Se não tá cravado, não produz.</p><a href="https://www.instagram.com/cravabr/" target="_blank" rel="noopener noreferrer">@cravabr <ArrowUpRight size={16}/></a><span className="mono">© 2026 CRAVA</span></div></footer><LaunchDialog open={modal} close={() => setModal(false)}/>
  </div>;
}

















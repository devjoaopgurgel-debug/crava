"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { getMaterial, materials, meters, type Configuration, type Finish, type Sink } from "./catalog-data";

const tabs = ["Material", "Medidas", "Detalhes"] as const;
const finishes: Finish[] = ["Polido", "Fosco", "Acetinado"];
const sinks: Sink[] = ["Simples", "Dupla", "Sem cuba"];

function DimensionControl({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: "m" | "cm"; onChange: (value: number) => void }) {
  const display = unit === "m" ? meters(value) : String(value);
  return <div className="cx-dimension">
    <div className="cx-dimension-heading"><label htmlFor={`cx-${label}`}>{label}</label><output htmlFor={`cx-${label}`}>{display}<small>{unit}</small></output></div>
    <div className="cx-range-row">
      <button type="button" aria-label={`Diminuir ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}><Minus size={14}/></button>
      <input id={`cx-${label}`} type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${display} ${unit === "m" ? "metros" : "centímetros"}`} onChange={event => onChange(Number(event.target.value))} style={{ "--cx-range": `${(value-min)/(max-min)*100}%` } as CSSProperties}/>
      <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}><Plus size={14}/></button>
    </div>
    <div className="cx-range-limits" aria-hidden="true"><span>{unit === "m" ? meters(min) : min} {unit}</span><span>{unit === "m" ? meters(max) : max} {unit}</span></div>
  </div>;
}

export default function ProductConfigurator({ config, onChange, reducedMotion, busy }: { config: Configuration; onChange: (patch: Partial<Configuration>) => void; reducedMotion: boolean; busy: boolean }) {
  const [tab, setTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const material = getMaterial(config.material);
  return <div className="cx-configurator" aria-label="Configurar bancada">
    <div className="cx-dock-heading"><span className="cx-label">FEITO DO SEU JEITO</span><span className="cx-label">0{tab + 1} / 03</span></div>
    <div className="cx-tabs" role="tablist" aria-label="Etapas da configuração">
      {tabs.map((name, index) => <button key={name} ref={node => { tabRefs.current[index] = node; }} id={`cx-tab-${index}`} role="tab" type="button" aria-selected={tab === index} aria-controls="cx-tab-panel" tabIndex={tab === index ? 0 : -1} disabled={busy} onClick={() => setTab(index)} onKeyDown={event => {
        let next = tab;
        if (event.key === "ArrowRight") next = (tab + 1) % tabs.length;
        else if (event.key === "ArrowLeft") next = (tab + tabs.length - 1) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault(); setTab(next); tabRefs.current[next]?.focus();
      }}><span>0{index + 1}</span>{name}</button>)}
    </div>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div className="cx-panel" id="cx-tab-panel" role="tabpanel" aria-labelledby={`cx-tab-${tab}`} key={tab} initial={reducedMotion ? false : { opacity: 0, clipPath: "inset(0 4% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }} exit={reducedMotion ? undefined : { opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .18 }}>
        <fieldset className="cx-fields" disabled={busy}>
          {tab === 0 && <>
            <fieldset className="cx-materials"><legend>Escolha a matéria-prima.</legend>
              {materials.map((item, index) => <button type="button" key={item.id} className={`cx-material-option ${config.material === item.id ? "is-selected" : ""}`} aria-pressed={config.material === item.id} onClick={() => onChange({ material: item.id, tone: 0 })}>
                <span className={`cx-swatch cx-swatch-${item.id}`} aria-hidden="true"/><span><strong>{item.name}</strong><small>{item.family}</small></span><span className="cx-choice-mark">{config.material === item.id ? <Check size={15}/> : <span>0{index + 1}</span>}</span>
              </button>)}
            </fieldset>
            <fieldset className="cx-tones"><legend>Variação de cor</legend><div className="cx-tone-options">{material.tones.map((tone, index) => <button type="button" key={tone} className={config.tone === index ? "is-selected" : ""} aria-pressed={config.tone === index} onClick={() => onChange({ tone: index as 0 | 1 })}><span className={`cx-tone-dot cx-tone-${material.id}-${index}`} aria-hidden="true"/>{tone}{config.tone === index && <Check size={12}/>}</button>)}</div></fieldset>
          </>}
          {tab === 1 && <>
            <p className="cx-panel-title">Cada centímetro conta.</p>
            <DimensionControl label="Comprimento" value={config.length} min={160} max={300} step={10} unit="m" onChange={length => onChange({ length })}/>
            <DimensionControl label="Largura" value={config.width} min={50} max={90} step={5} unit="cm" onChange={width => onChange({ width })}/>
            <DimensionControl label="Espessura" value={config.thickness} min={2} max={6} step={1} unit="cm" onChange={thickness => onChange({ thickness })}/>
          </>}
          {tab === 2 && <>
            <fieldset className="cx-details-group"><legend>Acabamento</legend><div className="cx-segments">{finishes.map(finish => <button type="button" key={finish} data-cx-origin={config.finish === finish ? "finish" : undefined} aria-pressed={config.finish === finish} className={config.finish === finish ? "is-selected" : ""} onClick={() => onChange({ finish })}>{finish}</button>)}</div><p className="cx-finish-note">{config.finish === "Polido" ? "Luz refletida. Superfície de brilho definido." : config.finish === "Fosco" ? "Luz difusa. Superfície suave, sem reflexo marcado." : "Brilho discreto. Entre o polido e o fosco."}</p></fieldset>
            <fieldset className="cx-details-group"><legend>Cuba</legend><div className="cx-sink-options">{sinks.map((sink, index) => <button type="button" key={sink} aria-pressed={config.sink === sink} className={config.sink === sink ? "is-selected" : ""} onClick={() => onChange({ sink })}><span className={`cx-sink-icon cx-sink-${index}`} aria-hidden="true">{index !== 2 && <i/>}{index === 1 && <i/>}</span>{sink}</button>)}</div></fieldset>
            <label className="cx-note-label" htmlFor="cx-observations">Observações <span>opcional</span></label><textarea id="cx-observations" data-cx-origin="note" value={config.note} maxLength={160} rows={2} placeholder="Ex.: rodabanca de 10 cm." onChange={event => onChange({ note: event.target.value })}/>
          </>}
        </fieldset>
      </motion.div>
    </AnimatePresence>
    <div className="cx-dock-footer"><span>{tab === 0 ? "A textura muda na sua frente." : tab === 1 ? "As cotas acompanham sua escolha." : "Tudo aparece no resumo abaixo."}</span>{tab < 2 && <button type="button" disabled={busy} onClick={() => { setTab(tab + 1); tabRefs.current[tab + 1]?.focus(); }} aria-label={`Próxima etapa: ${tabs[tab + 1]}`}><ArrowRight size={19}/></button>}</div>
  </div>;
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { memo, useId } from "react";

export type ProductModelProps = {
  length: number;
  width: number;
  thickness: number;
  material: "prime" | "gabriel" | "quartz";
  tone: 0 | 1;
  finish: "Polido" | "Fosco" | "Acetinado";
  sink: "Simples" | "Dupla" | "Sem cuba";
  reducedMotion: boolean;
};

const MATERIALS = {
  prime: { name: "Branco Prime", colors: ["#edede6", "#e6dfce"] },
  gabriel: { name: "Preto São Gabriel", colors: ["#282c2b", "#464c4b"] },
  quartz: { name: "Quartzo claro", colors: ["#eeece6", "#d9cdb7"] },
} as const;

// Deterministic mineral aggregate. It stays still while the slab changes size.
const mineralChips = Array.from({ length: 92 }, (_, index) => {
  const hash = (salt: number) => {
    const value = Math.sin((index + 1) * salt) * 43758.5453;
    return value - Math.floor(value);
  };
  return {
    x: hash(12.9898) * 290,
    y: hash(78.233) * 180,
    size: 0.35 + hash(39.425) * 1.8,
    opacity: 0.11 + hash(22.145) * 0.34,
    rotation: hash(42.74) * 180,
  };
});

/** Lightweight material study: one projected surface, two solid edges and recessed steel bowls. */
function ProductModel({
  length,
  width,
  thickness,
  material,
  tone,
  finish,
  sink,
  reducedMotion,
}: ProductModelProps) {
  const instanceId = useId().replace(/:/g, "");
  const id = (name: string) => `crava-model-${instanceId}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  const slabLength = length * 1.9;
  const slabWidth = width * 2.1;
  const slabDepth = thickness * 4 + 2;
  const originX = (800 - slabLength + slabWidth * 0.78) / 2;
  const originY = 231 - (slabLength * 0.18 + slabWidth * 0.91) / 2;
  const frontLeft = { x: -slabWidth * 0.78, y: slabWidth * 0.91 };
  const frontRight = { x: slabLength + frontLeft.x, y: slabLength * 0.18 + frontLeft.y };
  const backRight = { x: slabLength, y: slabLength * 0.18 };
  const frontFace = `M ${frontLeft.x} ${frontLeft.y} L ${frontRight.x} ${frontRight.y} L ${frontRight.x} ${frontRight.y + slabDepth} L ${frontLeft.x} ${frontLeft.y + slabDepth} Z`;
  const endFace = `M ${backRight.x} ${backRight.y} L ${frontRight.x} ${frontRight.y} L ${frontRight.x} ${frontRight.y + slabDepth} L ${backRight.x} ${backRight.y + slabDepth} Z`;
  const lengthGuide = `M ${frontLeft.x} ${frontLeft.y + slabDepth + 17} V ${frontLeft.y + slabDepth + 57} M ${frontRight.x} ${frontRight.y + slabDepth + 17} V ${frontRight.y + slabDepth + 57} M ${frontLeft.x} ${frontLeft.y + slabDepth + 45} L ${frontRight.x} ${frontRight.y + slabDepth + 45}`;
  const widthGuide = `M -16 0 H -47 M ${frontLeft.x - 16} ${frontLeft.y} H ${frontLeft.x - 47} M -34 0 L ${frontLeft.x - 34} ${frontLeft.y}`;
  const thicknessGuide = `M ${frontRight.x + 12} ${frontRight.y} H ${frontRight.x + 39} M ${frontRight.x + 12} ${frontRight.y + slabDepth} H ${frontRight.x + 39} M ${frontRight.x + 31} ${frontRight.y} V ${frontRight.y + slabDepth}`;
  const transition = { duration: reducedMotion ? 0 : 0.62, ease: [0.22, 1, 0.36, 1] as const };
  const baseColor = MATERIALS[material].colors[tone];
  const gloss = finish === "Polido" ? 0.7 : finish === "Acetinado" ? 0.28 : 0.06;
  const bowlWidth = sink === "Dupla" ? 171 : 111;
  const bowlX = slabLength * 0.64 - bowlWidth / 2;
  const bowlY = slabWidth / 2 - 43;
  const formattedLength = (length / 100).toFixed(2).replace(".", ",");
  const accessibleTitle = `Bancada em ${MATERIALS[material].name}`;
  const accessibleDescription = `${formattedLength} metros de comprimento, ${width} centímetros de largura e ${thickness} centímetros de espessura. Acabamento ${finish.toLowerCase()}. ${sink === "Sem cuba" ? "Sem cuba." : `Cuba ${sink.toLowerCase()} de aço inox.`} Visualização ilustrativa do material.`;

  return (
    <svg
      className="catalog-product-model"
      viewBox="0 60 800 400"
      role="img"
      aria-labelledby={`${id("title")} ${id("description")}`}
      style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }}
    >
      <title id={id("title")}>{accessibleTitle}</title>
      <desc id={id("description")}>{accessibleDescription}</desc>
      <defs>
        <linearGradient id={id("top-light")} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".48" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#1b201e" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id={id("front-shade")} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#121b18" stopOpacity=".2" />
          <stop offset="1" stopColor="#121b18" stopOpacity=".43" />
        </linearGradient>
        <linearGradient id={id("end-shade")} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#081410" stopOpacity=".24" />
          <stop offset="1" stopColor="#081410" stopOpacity=".53" />
        </linearGradient>
        <linearGradient id={id("reflection")} x1="0" y1="0" x2="1" y2="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".29" stopColor="#fff" stopOpacity="0" />
          <stop offset=".31" stopColor="#fff" stopOpacity=".24" />
          <stop offset=".53" stopColor="#fff" stopOpacity=".03" />
          <stop offset=".64" stopColor="#fff" stopOpacity=".15" />
          <stop offset=".66" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("steel-rim")} x1="0" y1="0" x2=".9" y2="1">
          <stop stopColor="#eff1eb" />
          <stop offset=".2" stopColor="#a5aca8" />
          <stop offset=".45" stopColor="#f3f4ed" />
          <stop offset=".69" stopColor="#787f7c" />
          <stop offset="1" stopColor="#d3d7d0" />
        </linearGradient>
        <linearGradient id={id("steel-wall")} x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#343e3c" />
          <stop offset=".24" stopColor="#646e69" />
          <stop offset=".47" stopColor="#929a93" />
          <stop offset=".78" stopColor="#c7ccc3" />
          <stop offset="1" stopColor="#e3e5dc" />
        </linearGradient>
        <linearGradient id={id("steel-bottom")} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#adb5ab" />
          <stop offset=".36" stopColor="#d9ddd4" />
          <stop offset=".65" stopColor="#b7beb4" />
          <stop offset="1" stopColor="#8e9990" />
        </linearGradient>
        <radialGradient id={id("drain")}>
          <stop offset="0" stopColor="#2e3934" />
          <stop offset=".56" stopColor="#4d5851" />
          <stop offset=".61" stopColor="#dbe0d5" />
          <stop offset=".78" stopColor="#eef0e8" />
          <stop offset="1" stopColor="#757f74" />
        </radialGradient>
        <filter id={id("shadow")} x="-35%" y="-120%" width="170%" height="340%">
          <feGaussianBlur stdDeviation="15" />
        </filter>
        <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".54 .68" numOctaves="2" seed="19" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id={id("vein-drift")} x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".011 .047" numOctaves="2" seed="11" result="drift" />
          <feDisplacementMap in="SourceGraphic" in2="drift" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id={id("aggregate")} width="290" height="180" patternUnits="userSpaceOnUse">
          {mineralChips.map((chip, index) => <path key={index} d={`M ${chip.x} ${chip.y} l ${chip.size} ${chip.size * 0.2} l ${chip.size * 0.4} ${chip.size} l ${-chip.size * 1.1} ${chip.size * 0.3} Z`} fill={index % 5 === 0 ? "#adaf9f" : index % 3 === 0 ? "#747e79" : "#c4c9c0"} opacity={chip.opacity} transform={`rotate(${chip.rotation} ${chip.x} ${chip.y})`} />)}
        </pattern>
        <clipPath id={id("surface-clip")}><motion.rect initial={false} animate={{ width: slabLength, height: slabWidth }} transition={transition} /></clipPath>
      </defs>

      <motion.ellipse initial={false} animate={{ cx: 398, cy: 346 + width * 0.2 + thickness, rx: slabLength * 0.44 + slabWidth * 0.17, ry: 22 + width * 0.12 }} transition={transition} fill="#343c30" opacity=".12" filter={url("shadow")} />
      <motion.g initial={false} animate={{ x: originX, y: originY }} transition={transition}>
        <motion.path initial={false} animate={{ d: frontFace, fill: baseColor }} transition={transition} />
        <motion.path initial={false} animate={{ d: frontFace }} transition={transition} fill={url("front-shade")} />
        <motion.path initial={false} animate={{ d: endFace, fill: baseColor }} transition={transition} />
        <motion.path initial={false} animate={{ d: endFace }} transition={transition} fill={url("end-shade")} />
        <g transform="matrix(1 .18 -.78 .91 0 0)">
          <g clipPath={url("surface-clip")}>
            <motion.rect initial={false} animate={{ width: slabLength, height: slabWidth, fill: baseColor }} transition={transition} />
            <motion.rect initial={false} animate={{ width: slabLength, height: slabWidth, opacity: material === "gabriel" ? 0.27 : material === "prime" ? 0.085 : 0.13 }} transition={transition} filter={url("grain")} style={{ mixBlendMode: material === "gabriel" ? "screen" : "multiply" }} />
            <motion.rect initial={false} animate={{ width: slabLength, height: slabWidth, opacity: material === "gabriel" ? 0.8 : material === "prime" ? 0.075 : 0.18 }} transition={transition} fill={url("aggregate")} />
            <motion.g initial={false} animate={{ opacity: material === "quartz" ? (tone ? 0.45 : 0.62) : 0 }} transition={transition} fill="none" filter={url("vein-drift")}>
              <path d="M -48 101 C 35 86 82 53 136 61 S 221 111 278 93 S 346 38 410 48 S 502 9 615 17" stroke="#a29b8d" strokeWidth="5" opacity=".14" />
              <path d="M -48 99 C 35 84 82 51 136 59 S 221 109 278 91 S 346 36 410 46 S 502 7 615 15" stroke="#817a6d" strokeWidth=".75" opacity=".58" />
              <path d="M 66 197 C 109 175 116 131 174 122 S 241 136 301 125 S 358 103 398 104 S 483 151 596 123" stroke="#fffaf0" strokeWidth="6" opacity=".4" />
              <path d="M 66 199 C 109 177 116 133 174 124 S 241 138 301 127 S 358 105 398 106 S 483 153 596 125" stroke="#989384" strokeWidth=".7" opacity=".48" />
              <path d="M 225 91 C 240 72 242 59 285 42 S 347 20 356 -15 M 175 123 C 196 149 216 164 223 204" stroke="#979082" strokeWidth=".5" opacity=".45" />
            </motion.g>
            <motion.rect initial={false} animate={{ width: slabLength, height: slabWidth }} transition={transition} fill={url("top-light")} />
            <motion.rect initial={false} animate={{ width: slabLength, height: slabWidth, opacity: gloss }} transition={transition} fill={url("reflection")} />
          </g>
          <motion.path initial={false} animate={{ d: `M 0 ${slabWidth} V 0 H ${slabLength}`, opacity: material === "gabriel" ? 0.26 : 0.55 }} transition={transition} fill="none" stroke="#fff" strokeWidth=".85" />

          <AnimatePresence initial={false}>
            {sink !== "Sem cuba" && <motion.g key="sink" initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.94, x: bowlX, y: bowlY }} animate={{ opacity: 1, scale: 1, x: bowlX, y: bowlY }} exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.94 }} transition={transition}>
              <motion.rect initial={false} animate={{ width: bowlWidth + 3 }} transition={transition} x="-1.5" y="-.75" height="87" rx="11" fill="#121e19" opacity=".74" />
              <motion.rect initial={false} animate={{ width: bowlWidth }} transition={transition} height="85" rx="10" fill={url("steel-rim")} stroke="#dde2d7" strokeWidth=".6" />
              <Bowl x={5} width={sink === "Dupla" ? 77 : 101} id={id} transition={transition} />
              <AnimatePresence initial={false}>
                {sink === "Dupla" && <motion.g key="second-bowl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}><Bowl x={89} width={77} id={id} transition={transition} /></motion.g>}
              </AnimatePresence>
            </motion.g>}
          </AnimatePresence>
        </g>
        <motion.path initial={false} animate={{ d: `M ${frontLeft.x} ${frontLeft.y + 0.6} L ${frontRight.x} ${frontRight.y + 0.6} L ${backRight.x} ${backRight.y + 0.6}`, opacity: material === "gabriel" ? 0.19 + gloss * 0.1 : 0.57 }} transition={transition} fill="none" stroke="#fffdf4" strokeWidth="1" />
        <motion.path initial={false} animate={{ d: `M ${frontLeft.x} ${frontLeft.y + slabDepth} L ${frontRight.x} ${frontRight.y + slabDepth} L ${backRight.x} ${backRight.y + slabDepth}` }} transition={transition} fill="none" stroke="#15221a" strokeOpacity=".2" strokeWidth=".8" />

        <g className="catalog-model-dimensions" fill="none" stroke="#7d8880" strokeWidth=".85">
          <motion.path initial={false} animate={{ d: lengthGuide }} transition={transition} />
          <motion.path initial={false} animate={{ d: widthGuide }} transition={transition} />
          <motion.path initial={false} animate={{ d: thicknessGuide }} transition={transition} />
          <motion.path initial={false} animate={{ d: `M ${frontLeft.x - 4} ${frontLeft.y + slabDepth + 49} l 8 -8 M ${frontRight.x - 4} ${frontRight.y + slabDepth + 49} l 8 -8 M -39 0 h 10 M ${frontLeft.x - 39} ${frontLeft.y} h 10` }} transition={transition} stroke="#ff6a00" strokeWidth="1.6" />
        </g>
        <g fill="#49564d" fontFamily="var(--font-mono, ui-monospace, monospace)" fontWeight="500" fontSize="18" textAnchor="middle">
          <motion.text initial={false} animate={{ x: (frontLeft.x + frontRight.x) / 2, y: (frontLeft.y + frontRight.y) / 2 + slabDepth + 74 }} transition={transition} fontSize="21">{formattedLength} m</motion.text>
          <motion.text initial={false} animate={{ x: frontLeft.x / 2 - 69, y: frontLeft.y / 2 + 5 }} transition={transition}>{width} cm</motion.text>
          <motion.text initial={false} animate={{ x: frontRight.x + 44, y: frontRight.y + slabDepth / 2 + 6 }} transition={transition} textAnchor="start" fontSize="17">{thickness} cm</motion.text>
        </g>
      </motion.g>
    </svg>
  );
}

export default memo(ProductModel);

function Bowl({ x, width, id, transition }: { x: number; width: number; id: (name: string) => string; transition: { duration: number; ease: readonly [number, number, number, number] } }) {
  return <g transform={`translate(${x} 5)`}>
    <motion.rect initial={false} animate={{ width }} transition={transition} height="75" rx="8" fill={`url(#${id("steel-wall")})`} stroke="#5b655e" strokeWidth=".7" />
    <motion.rect initial={false} animate={{ width: width - 19 }} transition={transition} x="9.5" y="16" height="52" rx="9" fill={`url(#${id("steel-bottom")})`} stroke="#d3d9cc" strokeOpacity=".6" strokeWidth=".6" />
    <motion.path initial={false} animate={{ d: `M 3 13 Q 3 3 13 3 H ${width - 13} Q ${width - 3} 3 ${width - 3} 13` }} transition={transition} fill="none" stroke="#111f17" strokeOpacity=".34" strokeWidth="2.1" />
    <motion.path initial={false} animate={{ d: `M 12 63 L ${width / 2} 47 L ${width - 12} 63 M 12 23 L ${width / 2} 47 L ${width - 12} 23` }} transition={transition} fill="none" stroke="#f0f2e9" strokeWidth=".65" opacity=".33" />
    <motion.g initial={false} animate={{ x: width / 2, y: 47 }} transition={transition}>
      <circle r="8.3" fill={`url(#${id("drain")})`} />
      <circle r="3" fill="none" stroke="#a2aea1" strokeWidth=".75" />
      <path d="M -4 -2 H 4 M -4 1 H 4 M -2 4 H 2" fill="none" stroke="#a2aea1" strokeWidth=".65" />
    </motion.g>
    <motion.path initial={false} animate={{ d: `M 4 67 Q 4 73 12 73 H ${width - 12} Q ${width - 4} 73 ${width - 4} 67` }} transition={transition} fill="none" stroke="#f8f9ef" strokeOpacity=".8" strokeWidth="1" />
  </g>;
}

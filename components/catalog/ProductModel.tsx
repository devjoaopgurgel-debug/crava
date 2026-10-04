"use client";

import { animate, AnimatePresence, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { memo, useEffect, useId, useRef } from "react";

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
  gabriel: { name: "Preto São Gabriel", colors: ["#171c1b", "#383e3b"] },
  quartz: { name: "Quartzo claro", colors: ["#eeece6", "#d9cdb7"] },
} as const;

// Deterministic mineral aggregate. It stays still while the slab changes size.
const mineralChips = Array.from({ length: 280 }, (_, index) => {
  const hash = (salt: number) => {
    // Integer-only PRNG: unlike transcendental math, this produces the same
    // aggregate coordinates in Node and every browser during hydration.
    let value = Math.imul(index + 1, 0x9e3779b1) ^ salt;
    value = Math.imul(value ^ (value >>> 16), 0x21f0aaad);
    value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
    return ((value ^ (value >>> 15)) >>> 0) / 4294967296;
  };
  const fixed = (value: number) => Number(value.toFixed(3));
  return {
    x: fixed(hash(0x68bc21eb) * 760),
    y: fixed(hash(0x02e5be93) * 260),
    size: fixed(0.25 + hash(0x967a889b) * 1.3),
    opacity: fixed(0.12 + hash(0x368cc8b7) * 0.36),
    rotation: fixed(hash(0xb5297a4d) * 180),
  };
});

const dimensionEase = [0.22, 1, 0.36, 1] as const;
const decimalCentimeters = (value: number) => `${(Math.round(value * 10) / 10).toString().replace(".", ",")} cm`;
const decimalMeters = (value: number) => `${(value / 100).toFixed(2).replace(".", ",")} m`;

// Geometry and dimension text share these values. Interrupted adjustments continue
// from the current physical size, without a React render on each animation frame.
function useAnimatedDimension(target: number, reducedMotion: boolean) {
  const value = useMotionValue(target);
  useEffect(() => {
    if (reducedMotion) { value.set(target); return; }
    const control = animate(value, target, { duration: 0.62, ease: dimensionEase });
    return () => control.stop();
  }, [target, reducedMotion, value]);
  return value;
}

function useDimensionLabel(value: MotionValue<number>, format: (value: number) => string) {
  const ref = useRef<SVGTextElement>(null);
  useMotionValueEvent(value, "change", latest => {
    const label = format(latest);
    if (ref.current && ref.current.textContent !== label) ref.current.textContent = label;
  });
  return { ref, text: format(value.get()) };
}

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
  const animatedLength = useAnimatedDimension(length, reducedMotion);
  const animatedWidth = useAnimatedDimension(width, reducedMotion);
  const animatedThickness = useAnimatedDimension(thickness, reducedMotion);
  const lengthLabel = useDimensionLabel(animatedLength, decimalMeters);
  const widthLabel = useDimensionLabel(animatedWidth, decimalCentimeters);
  const thicknessLabel = useDimensionLabel(animatedThickness, decimalCentimeters);
  const geometry = useTransform([animatedLength, animatedWidth, animatedThickness], ([currentLength, currentWidth, currentThickness]: number[]) => {
    const slabLength = currentLength * 1.9;
    const slabWidth = currentWidth * 2.1;
    const slabDepth = currentThickness * 4 + 2;
    const frontLeft = { x: -slabWidth * 0.78, y: slabWidth * 0.91 };
    const frontRight = { x: slabLength + frontLeft.x, y: slabLength * 0.18 + frontLeft.y };
    const backRight = { x: slabLength, y: slabLength * 0.18 };
    return { slabLength, slabWidth, slabDepth, frontLeft, frontRight, backRight };
  });
  const slabLength = useTransform(geometry, g => g.slabLength);
  const slabWidth = useTransform(geometry, g => g.slabWidth);
  const originX = useTransform(geometry, g => (800 - g.slabLength + g.slabWidth * 0.78) / 2);
  const originY = useTransform(geometry, g => 231 - (g.slabLength * 0.18 + g.slabWidth * 0.91) / 2);
  const frontFace = useTransform(geometry, g => `M ${g.frontLeft.x} ${g.frontLeft.y} L ${g.frontRight.x} ${g.frontRight.y} L ${g.frontRight.x} ${g.frontRight.y + g.slabDepth} L ${g.frontLeft.x} ${g.frontLeft.y + g.slabDepth} Z`);
  const endFace = useTransform(geometry, g => `M ${g.backRight.x} ${g.backRight.y} L ${g.frontRight.x} ${g.frontRight.y} L ${g.frontRight.x} ${g.frontRight.y + g.slabDepth} L ${g.backRight.x} ${g.backRight.y + g.slabDepth} Z`);
  const lengthGuide = useTransform(geometry, g => `M ${g.frontLeft.x} ${g.frontLeft.y + g.slabDepth + 17} V ${g.frontLeft.y + g.slabDepth + 57} M ${g.frontRight.x} ${g.frontRight.y + g.slabDepth + 17} V ${g.frontRight.y + g.slabDepth + 57} M ${g.frontLeft.x} ${g.frontLeft.y + g.slabDepth + 45} L ${g.frontRight.x} ${g.frontRight.y + g.slabDepth + 45}`);
  const widthGuide = useTransform(geometry, g => `M -16 0 H -47 M ${g.frontLeft.x - 16} ${g.frontLeft.y} H ${g.frontLeft.x - 47} M -34 0 L ${g.frontLeft.x - 34} ${g.frontLeft.y}`);
  const thicknessGuide = useTransform(geometry, g => `M ${g.frontRight.x + 12} ${g.frontRight.y} H ${g.frontRight.x + 39} M ${g.frontRight.x + 12} ${g.frontRight.y + g.slabDepth} H ${g.frontRight.x + 39} M ${g.frontRight.x + 31} ${g.frontRight.y} V ${g.frontRight.y + g.slabDepth}`);
  const topEdge = useTransform(geometry, g => `M 0 ${g.slabWidth} V 0 H ${g.slabLength}`);
  const frontEdge = useTransform(geometry, g => `M ${g.frontLeft.x} ${g.frontLeft.y + 0.6} L ${g.frontRight.x} ${g.frontRight.y + 0.6} L ${g.backRight.x} ${g.backRight.y + 0.6}`);
  const bottomEdge = useTransform(geometry, g => `M ${g.frontLeft.x} ${g.frontLeft.y + g.slabDepth} L ${g.frontRight.x} ${g.frontRight.y + g.slabDepth} L ${g.backRight.x} ${g.backRight.y + g.slabDepth}`);
  const edgeJoin = useTransform(geometry, g => `M ${g.frontRight.x} ${g.frontRight.y + 1} V ${g.frontRight.y + g.slabDepth}`);
  const guideTicks = useTransform(geometry, g => `M ${g.frontLeft.x - 4} ${g.frontLeft.y + g.slabDepth + 49} l 8 -8 M ${g.frontRight.x - 4} ${g.frontRight.y + g.slabDepth + 49} l 8 -8 M -39 0 h 10 M ${g.frontLeft.x - 39} ${g.frontLeft.y} h 10`);
  const lengthLabelX = useTransform(geometry, g => (g.frontLeft.x + g.frontRight.x) / 2);
  const lengthLabelY = useTransform(geometry, g => (g.frontLeft.y + g.frontRight.y) / 2 + g.slabDepth + 74);
  const widthLabelX = useTransform(geometry, g => g.frontLeft.x / 2 - 69);
  const widthLabelY = useTransform(geometry, g => g.frontLeft.y / 2 + 5);
  const thicknessLabelX = useTransform(geometry, g => g.frontRight.x + 44);
  const thicknessLabelY = useTransform(geometry, g => g.frontRight.y + g.slabDepth / 2 + 6);
  const shadowRadiusX = useTransform(geometry, g => g.slabLength * 0.44 + g.slabWidth * 0.17);
  const shadowRadiusY = useTransform(animatedWidth, value => 22 + value * 0.12);
  const shadowCenterY = useTransform([animatedWidth, animatedThickness], ([w, t]: number[]) => 346 + w * 0.2 + t);
  const transition = { duration: reducedMotion ? 0 : 0.62, ease: dimensionEase };
  const baseColor = MATERIALS[material].colors[tone];
  const materialGloss = material === "gabriel" ? 0.46 : material === "prime" ? 0.3 : 0.37;
  const gloss = finish === "Polido" ? materialGloss : finish === "Acetinado" ? materialGloss * 0.43 : 0.035;
  const bowlWidth = sink === "Dupla" ? 171 : 111;
  const animatedBowlWidth = useAnimatedDimension(bowlWidth, reducedMotion);
  const bowlX = useTransform([animatedLength, animatedBowlWidth], ([l, bowl]: number[]) => l * 1.9 * 0.64 - bowl / 2);
  const bowlY = useTransform(slabWidth, value => value / 2 - 43);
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
          <stop offset=".34" stopColor="#fff" stopOpacity=".13" />
          <stop offset=".53" stopColor="#fff" stopOpacity=".04" />
          <stop offset=".62" stopColor="#fff" stopOpacity=".075" />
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
        <filter id={id("contact-shadow")} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".54 .68" numOctaves="2" seed="19" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <filter id={id("vein-drift")} x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".011 .047" numOctaves="2" seed="11" result="drift" />
          <feDisplacementMap in="SourceGraphic" in2="drift" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id={id("aggregate")} width="760" height="260" patternUnits="userSpaceOnUse">
          {mineralChips.map((chip, index) => <path key={index} d={`M ${chip.x} ${chip.y} l ${chip.size} ${chip.size * 0.2} l ${chip.size * 0.4} ${chip.size} l ${-chip.size * 1.1} ${chip.size * 0.3} Z`} fill={index % 5 === 0 ? "#adaf9f" : index % 3 === 0 ? "#747e79" : "#c4c9c0"} opacity={chip.opacity} transform={`rotate(${chip.rotation} ${chip.x} ${chip.y})`} />)}
        </pattern>
        <clipPath id={id("surface-clip")}><motion.rect width={slabLength} height={slabWidth} /></clipPath>
      </defs>

      <motion.ellipse cx={398} cy={shadowCenterY} rx={shadowRadiusX} ry={shadowRadiusY} fill="#343c30" opacity=".12" filter={url("shadow")} />
      <motion.g style={{ x: originX, y: originY }}>
        <motion.path d={bottomEdge} fill="none" stroke="#172019" strokeWidth="5" opacity=".17" filter={url("contact-shadow")} />
        <motion.path d={frontFace} initial={false} animate={{ fill: baseColor }} transition={transition} />
        <motion.path d={frontFace} fill={url("front-shade")} />
        <motion.path d={endFace} initial={false} animate={{ fill: baseColor }} transition={transition} />
        <motion.path d={endFace} fill={url("end-shade")} />
        <g transform="matrix(1 .18 -.78 .91 0 0)">
          <g clipPath={url("surface-clip")}>
            <motion.rect width={slabLength} height={slabWidth} initial={false} animate={{ fill: baseColor }} transition={transition} />
            <motion.rect width={slabLength} height={slabWidth} initial={false} animate={{ opacity: material === "gabriel" ? 0.22 : material === "prime" ? 0.055 : 0.11 }} transition={transition} filter={url("grain")} style={{ mixBlendMode: material === "gabriel" ? "screen" : "multiply" }} />
            <motion.rect width={slabLength} height={slabWidth} initial={false} animate={{ opacity: material === "gabriel" ? 0.75 : material === "prime" ? 0.03 : 0.11 }} transition={transition} fill={url("aggregate")} />
            <motion.g initial={false} animate={{ opacity: material === "prime" ? (tone ? 0.44 : 0.55) : material === "quartz" ? 0.075 : 0 }} transition={transition} fill="none" filter={url("vein-drift")}>
              <path d="M -48 101 C 35 86 82 53 136 61 S 221 111 278 93 S 346 38 410 48 S 502 9 615 17" stroke="#a29b8d" strokeWidth="4" opacity=".1" />
              <path d="M -48 99 C 35 84 82 51 136 59 S 221 109 278 91 S 346 36 410 46 S 502 7 615 15" stroke="#8e8b81" strokeWidth=".65" opacity=".33" />
              <path d="M 66 197 C 109 175 116 131 174 122 S 241 136 301 125 S 358 103 398 104 S 483 151 596 123" stroke="#fffaf0" strokeWidth="5" opacity=".27" />
              <path d="M 66 199 C 109 177 116 133 174 124 S 241 138 301 127 S 358 105 398 106 S 483 153 596 125" stroke="#989384" strokeWidth=".65" opacity=".3" />
              <path d="M 225 91 C 240 72 242 59 285 42 S 347 20 356 -15 M 175 123 C 196 149 216 164 223 204" stroke="#979082" strokeWidth=".45" opacity=".23" />
            </motion.g>
            <motion.rect width={slabLength} height={slabWidth} fill={url("top-light")} />
            <motion.rect width={slabLength} height={slabWidth} initial={false} animate={{ opacity: gloss }} transition={transition} fill={url("reflection")} />
          </g>
          <motion.path d={topEdge} initial={false} animate={{ opacity: material === "gabriel" ? 0.19 : 0.46 }} transition={transition} fill="none" stroke="#fff" strokeWidth=".85" />

          <AnimatePresence initial={false}>
            {sink !== "Sem cuba" && <motion.g key="sink" style={{ x: bowlX, y: bowlY }} initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.94 }} transition={transition}>
              <motion.rect initial={false} animate={{ width: bowlWidth + 3 }} transition={transition} x="-1.5" y="-.75" height="87" rx="11" fill="#121e19" opacity=".74" />
              <motion.rect initial={false} animate={{ width: bowlWidth }} transition={transition} height="85" rx="10" fill={url("steel-rim")} stroke="#dde2d7" strokeWidth=".6" />
              <Bowl x={5} width={sink === "Dupla" ? 77 : 101} id={id} transition={transition} />
              <AnimatePresence initial={false}>
                {sink === "Dupla" && <motion.g key="second-bowl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}><Bowl x={89} width={77} id={id} transition={transition} /></motion.g>}
              </AnimatePresence>
            </motion.g>}
          </AnimatePresence>
        </g>
        <motion.path d={frontEdge} initial={false} animate={{ opacity: material === "gabriel" ? 0.14 + gloss * 0.1 : 0.44 }} transition={transition} fill="none" stroke="#fffdf4" strokeWidth=".9" />
        <motion.path d={bottomEdge} fill="none" stroke="#15221a" strokeOpacity=".24" strokeWidth=".8" />
        <motion.path d={edgeJoin} fill="none" stroke="#101a15" strokeOpacity=".2" strokeWidth="1.5" />

        <g className="catalog-model-dimensions" fill="none" stroke="#7d8880" strokeWidth=".85">
          <motion.path d={lengthGuide} />
          <motion.path d={widthGuide} />
          <motion.path d={thicknessGuide} />
          <motion.path d={guideTicks} stroke="#ff6a00" strokeWidth="1.6" />
        </g>
        <g fill="#49564d" fontFamily="var(--font-mono, ui-monospace, monospace)" fontWeight="500" fontSize="18" textAnchor="middle">
          <motion.text ref={lengthLabel.ref} x={lengthLabelX} y={lengthLabelY} fontSize="21">{lengthLabel.text}</motion.text>
          <motion.text ref={widthLabel.ref} x={widthLabelX} y={widthLabelY}>{widthLabel.text}</motion.text>
          <motion.text ref={thicknessLabel.ref} x={thicknessLabelX} y={thicknessLabelY} textAnchor="start" fontSize="17">{thicknessLabel.text}</motion.text>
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

"use client";

import { useId } from "react";
import "../app/sector-material-study.css";

// One physical composition; material, edge and light respond to the selected trade.
// The SVG is decorative, while the adjacent editorial list carries the accessible content.
export default function SectorMaterialStudy() {
  const id = useId().replace(/:/g, "");
  return <svg className="sector-material-study" viewBox="0 0 400 340" aria-hidden="true">
    <defs>
      <clipPath id={`${id}-top`}><path d="M62 131 257 88 345 174 143 224Z"/></clipPath>
      <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".2"/><stop offset=".48" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".2"/></linearGradient>
      <radialGradient id={`${id}-shadow`}><stop stopColor="#000" stopOpacity=".38"/><stop offset="1" stopColor="#000" stopOpacity="0"/></radialGradient>
      <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="2" seed="13"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".18"/></feComponentTransfer></filter>
      <pattern id={`${id}-brush`} width="5" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M0 .5H5" stroke="#fff" strokeOpacity=".09" strokeWidth=".4"/></pattern>
      <pattern id={`${id}-print`} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".65" fill="#10171c" opacity=".24"/></pattern>
    </defs>
    <ellipse cx="206" cy="253" rx="160" ry="34" fill={`url(#${id}-shadow)`}/>
    <g className="material-object">
      <path className="material-edge-back" d="M62 131 143 224 345 174 345 192 143 243 62 149Z"/>
      <path className="material-edge-front" d="M143 224 345 174 345 192 143 243Z"/>
      <path className="material-surface" d="M62 131 257 88 345 174 143 224Z"/>
      <g clipPath={`url(#${id}-top)`}>
        <rect x="55" y="80" width="300" height="165" filter={`url(#${id}-grain)`} className="material-grain"/>
        <g className="material-stone-veins" fill="none" stroke="#8d938b" strokeWidth=".6">
          <path d="M58 96C115 144 129 109 167 146S263 141 339 206"/><path d="M107 87C159 117 136 125 199 172S285 166 360 230"/><path d="M83 90C110 120 101 127 132 133L157 157"/>
        </g>
        <g className="material-wood-grain" fill="none" stroke="#27160c">
          {Array.from({ length: 22 }, (_, n) => <path key={n} d={`M20 ${98 + n * 6}C118 ${72 + n * 6} 138 ${112 + n * 5} 212 ${108 + n * 6}S312 ${110 + n * 6} 390 ${68 + n * 6}`} strokeWidth={n % 4 === 0 ? 1.4 : .5} opacity={n % 3 === 0 ? .32 : .18}/>)}
        </g>
        <g className="material-glass-light"><path d="m136 78 49-10 121 158-49 14Z" fill="#f6fffa" opacity=".23"/><path d="m207 65 7-2 120 158-9 4Z" fill="#fff" opacity=".38"/></g>
        <rect className="material-brushing" x="55" y="80" width="300" height="165" fill={`url(#${id}-brush)`}/>
        <g className="material-print-ink"><path d="M33 100 122 82 285 231 230 255Z" fill="#e8d8bd"/><path d="M176 57 199 52 348 208 326 218Z" fill="#1e2a2b"/><rect x="55" y="80" width="300" height="165" fill={`url(#${id}-print)`}/></g>
        <rect x="55" y="80" width="300" height="165" fill={`url(#${id}-light)`}/>
      </g>
      <path className="material-edge-highlight" d="M62 131 143 224 345 174" fill="none" stroke="#fff" strokeWidth=".7"/>
    </g>
    <g className="material-study-marks" fill="none" stroke="currentColor" strokeWidth=".7"><path d="M37 130V119H48M352 224v11h-11"/><path d="M64 274H94M106 274h4"/></g>
  </svg>;
}

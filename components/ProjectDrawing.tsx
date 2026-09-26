type DrawingProps = {
  revised?: boolean;
  length?: number;
  double?: boolean;
  material?: string;
  className?: string;
};

/** Editable technical diagram, not a photograph or a final product rendering. */
export function ProjectDrawing({ revised = true, length, double = true, material = "dark", className = "" }: DrawingProps) {
  return (
    <svg className={`project-drawing ${className}`} viewBox="0 0 720 350" role="img" aria-label={`Desenho técnico de bancada ${length ? (length / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : revised ? "2,20" : "2,00"} por 0,60 metros, cuba ${double ? "dupla" : "simples"}`}>
      <defs>
        <pattern id={`hatch-${material}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth=".6" opacity=".12" /></pattern>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1" opacity=".3">
        <path d="M68 38V298M651 38V298M57 59H665M57 282H665" strokeDasharray="3 7" />
        <path d="M68 41H651M68 34V48M651 34V48M678 81V260M671 81H685M671 260H685" />
      </g>
      <g className="drawing-shape">
        <rect x="69" y="81" width="582" height="179" rx="3" fill={`url(#hatch-${material})`} stroke="currentColor" strokeWidth="2" />
        <rect x="75" y="87" width="570" height="167" rx="2" fill="none" stroke="currentColor" opacity=".3" />
        <rect x="296" y="107" width={double ? 197 : 112} height="126" rx="13" fill="var(--drawing-cutout, #192126)" stroke="currentColor" strokeWidth="1.5" />
        <rect x="306" y="117" width={double ? 82 : 92} height="106" rx="10" fill="none" stroke="currentColor" opacity=".45" />
        {double && <rect x="401" y="117" width="82" height="106" rx="10" fill="none" stroke="currentColor" opacity=".45" />}
        <circle cx="346" cy="170" r="10" fill="none" stroke="currentColor" opacity=".5" />
        {double && <circle cx="442" cy="170" r="10" fill="none" stroke="currentColor" opacity=".5" />}
        <circle cx="395" cy="97" r="4" fill="none" stroke="currentColor" />
        <path className="drawing-accent" d="M68 81H650V259" fill="none" stroke="var(--orange)" strokeWidth="3" />
      </g>
      <g fill="currentColor" fontFamily="monospace" fontSize="12" letterSpacing="1.5">
        <text x="360" y="30" textAnchor="middle">{length ? length.toLocaleString("pt-BR") : revised ? "2.200" : "2.000"} mm</text>
        <text x="699" y="170" textAnchor="middle" transform="rotate(90 699 170)">600 mm</text>
        <text x="69" y="320" fontSize="9" opacity=".5">VISTA SUPERIOR / ESC. 1:20</text>
        <text x="650" y="320" textAnchor="end" fontSize="9" opacity=".5">{double ? "CUBA DUPLA" : "CUBA SIMPLES"}</text>
      </g>
      <g stroke="var(--orange)" strokeWidth="1.5"><path d="M54 68H64M59 63V73M659 272H669M664 267V277" /></g>
    </svg>
  );
}


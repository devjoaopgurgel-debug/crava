export const materials = [
  { id: "prime", name: "Branco Prime", family: "SUPERFÍCIE UNIFORME", description: "Leveza visual. Uma superfície contínua, de grão delicado.", tones: ["Branco", "Off-white"] },
  { id: "gabriel", name: "Preto São Gabriel", family: "GRANITO NATURAL", description: "Profundidade e presença. Grãos minerais sobre uma base escura.", tones: ["Preto", "Grafite"] },
  { id: "quartz", name: "Quartzo Claro", family: "TEXTURA MINERAL", description: "Grão fino, luz suave. Equilíbrio mineral em uma superfície uniforme.", tones: ["Neve", "Areia"] },
] as const;

export type MaterialId = typeof materials[number]["id"];
export type Finish = "Polido" | "Fosco" | "Acetinado";
export type Sink = "Simples" | "Dupla" | "Sem cuba";
export type Configuration = {
  material: MaterialId;
  tone: 0 | 1;
  length: number;
  width: number;
  thickness: number;
  finish: Finish;
  sink: Sink;
  note: string;
};
export const initialConfiguration: Configuration = {
  material: "gabriel", tone: 0, length: 220, width: 60, thickness: 2,
  finish: "Polido", sink: "Dupla", note: "",
};
export const meters = (cm: number) => (cm / 100).toFixed(2).replace(".", ",");
export const getMaterial = (id: MaterialId) => materials.find(material => material.id === id)!;
export const dimensions = (config: Configuration) => `${meters(config.length)} × ${meters(config.width)} m · ${config.thickness} cm`;
export function requestText(config: Configuration) {
  const material = getMaterial(config.material);
  return ["CRAVA — demonstração de solicitação", "Bancada Gourmet", `Material: ${material.name}`, `Cor: ${material.tones[config.tone]}`, `Medidas: ${dimensions(config)} (comprimento × largura · espessura)`, `Acabamento: ${config.finish}`, `Cuba: ${config.sink}`, `Observações: ${config.note.trim() || "Sem observações"}`].join("\n");
}

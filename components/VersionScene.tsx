"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../app/version-scene.css";

const versions = [
  {
    number: "01",
    change: "PEDIDO INICIAL",
    material: "Branco Prime",
    measure: "2,00 m",
    width: "82%",
    kind: "initial",
  },
  {
    number: "02",
    change: "MEDIDA ALTERADA",
    material: "Branco Prime",
    measure: "2,20 m",
    width: "90%",
    kind: "measure",
  },
  {
    number: "03",
    change: "MATERIAL ALTERADO",
    material: "Preto São Gabriel",
    measure: "2,20 m",
    width: "90%",
    kind: "material",
  },
] as const;

/** A short, independent chapter before approval: each material change creates a new project version. */
export default function VersionScene() {
  const sceneRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add(
      {
        mobile: "(max-width: 700px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        if (context.conditions?.reduce) return;

        const mobile = Boolean(context.conditions?.mobile);
        const sheets = Array.from(scene.querySelectorAll<HTMLElement>(".vs-sheet"));
        const phases = Array.from(scene.querySelectorAll<HTMLElement>(".vs-phase"));
        const progress = scene.querySelector<HTMLElement>(".vs-progress-fill");
        if (sheets.length !== 3 || phases.length !== 3 || !progress) return;

        const [v1, v2, v3] = sheets;
        const [phase1, phase2, phase3] = phases;
        const backX = mobile ? 7 : 12;
        const exitX = mobile ? -57 : -72;

        gsap.set(v1, { xPercent: 0, yPercent: 0, z: 80, rotationY: -4, rotationZ: 0, opacity: 1, force3D: true });
        gsap.set(v2, { xPercent: backX, yPercent: -7, z: -80, rotationY: -8, rotationZ: 2, opacity: 0.76, force3D: true });
        gsap.set(v3, { xPercent: backX * 1.7, yPercent: -13, z: -170, rotationY: -11, rotationZ: 4, opacity: 0.5, force3D: true });
        gsap.set([phase2, phase3], { autoAlpha: 0, y: 12 });
        gsap.set(progress, { scaleX: 0, transformOrigin: "left center" });

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(v1, { xPercent: exitX, yPercent: 42, z: -260, rotationY: 28, rotationZ: -8, opacity: 0, duration: 0.42 }, 0)
          .to(v2, { xPercent: 0, yPercent: 0, z: 80, rotationY: -4, rotationZ: 0, opacity: 1, duration: 0.42 }, 0)
          .to(phase1, { autoAlpha: 0, y: -12, duration: 0.12 }, 0.28)
          .to(phase2, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.3)
          .to(v2, { xPercent: exitX, yPercent: 42, z: -260, rotationY: 28, rotationZ: -8, opacity: 0, duration: 0.42 }, 0.5)
          .to(v3, { xPercent: 0, yPercent: 0, z: 80, rotationY: -4, rotationZ: 0, opacity: 1, duration: 0.42 }, 0.5)
          .to(phase2, { autoAlpha: 0, y: -12, duration: 0.12 }, 0.77)
          .to(phase3, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.79)
          .to(progress, { scaleX: 1, duration: 1 }, 0);
      },
    );

    return () => media.revert();
  }, []);

  return (
    <section className="version-scene" id="como-funciona" ref={sceneRef} aria-labelledby="version-title">
      <div className="vs-sticky">
        <div className="vs-shell">
          <div className="vs-topline">
            <span><b>02</b> / VERSÕES</span>
            <span>CRAVA / PROJETO 0003</span>
          </div>

          <div className="vs-grid">
            <div className="vs-editorial">
              <span className="vs-eyebrow">UM PROJETO. TRÊS DECISÕES.</span>
              <h2 id="version-title">Mudou?<br /><em>Nova versão.</em></h2>
              <p>Medida ou material: cada alteração relevante cria uma nova versão. O histórico continua à vista.</p>
              <div className="vs-phases" aria-hidden="true">
                <span className="vs-phase">01 / PONTO DE PARTIDA</span>
                <span className="vs-phase">02 / MEDIDA ALTERADA</span>
                <span className="vs-phase">03 / MATERIAL ALTERADO</span>
              </div>
            </div>

            <div className="vs-stage">
              <span className="vs-axis vs-axis-horizontal" aria-hidden="true" />
              <span className="vs-axis vs-axis-vertical" aria-hidden="true" />
              <ol className="vs-deck" aria-label="Versões do projeto Bancada Gourmet">
                {versions.map((version) => (
                  <li className={`vs-sheet vs-sheet-${version.number} vs-sheet-${version.kind}`} key={version.number} style={{ "--vs-worktop-width": version.width } as CSSProperties}>
                    <div className="vs-sheet-head">
                      <span>CRAVA / 0003</span>
                      <span>{version.change}</span>
                    </div>
                    <div className="vs-sheet-version" aria-hidden="true">V.{version.number}</div>
                    <div className="vs-plan" aria-hidden="true">
                      <span className="vs-measure-line" />
                      <span className="vs-measure-value">{version.measure}</span>
                      <span className="vs-worktop"><i /></span>
                      <span className="vs-plan-caption">VISTA SUPERIOR / BANCADA GOURMET</span>
                    </div>
                    <div className="vs-sheet-foot">
                      <div><span>PROJETO</span><h3>Bancada Gourmet</h3></div>
                      <div><span>MATERIAL</span><strong>{version.material}</strong></div>
                      <div><span>MEDIDA</span><strong>{version.measure}</strong></div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="vs-bottomline">
            <span>V.01 <i /> V.02 <i /> V.03</span>
            <span className="vs-progress-track" aria-hidden="true"><span className="vs-progress-fill" /></span>
            <span>O QUE MUDOU FICA REGISTRADO</span>
          </div>
        </div>
      </div>
    </section>
  );
}


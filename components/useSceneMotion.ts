"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function useSceneMotion(root: RefObject<HTMLDivElement | null>, reduced: boolean | null, setStage: (stage: number) => void, setSegment: (segment: number) => void) {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add({ mobile: "(max-width: 700px)", desktop: "(min-width: 701px)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
        const { mobile, reduce } = context.conditions!;
        if (reduce) return;
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro.from(".hero-title .word", { yPercent: 110, duration: 1.15, stagger: .11 }, .08)
          .from(".hero-scene", { y: 45, opacity: 0, duration: 1.4 }, .45)
          .from(".hero-meta, .hero-intro, .hero-action", { y: 16, opacity: 0, duration: .8, stagger: .08 }, .7);
        gsap.to(".hero-photo", { yPercent: 13, scale: 1.12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .7 } });
        gsap.to(".hero-project", { rotateX: 0, rotateZ: 0, y: mobile ? 35 : 70, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .8 } });
        gsap.to(".hero-title", { yPercent: -12, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "25% top", end: "bottom top", scrub: .5 } });

        const chaos = gsap.timeline({ scrollTrigger: { trigger: ".chaos", start: "top top", end: "bottom bottom", scrub: .55 } });
        chaos.from(".message-fragment", { y: 100, scale: .82, opacity: 0, stagger: .065, duration: .2 }, 0)
          .to(".chaos-title", { y: -30, opacity: .18, duration: .25 }, .18)
          .to(".message-fragment", { x: (i) => [80, -90, 65, -70][i], y: (i) => [75, 20, -75, -100][i], rotation: 0, scale: .65, opacity: 0, stagger: .025, duration: .3 }, .43)
          .fromTo(".chaos-question", { y: 65, opacity: 0, scale: .95 }, { y: 0, opacity: 1, scale: 1, duration: .3 }, .58)
          .to(".chaos-line", { scaleY: 1, duration: .3 }, .68);

        ScrollTrigger.create({ trigger: ".story", start: "top top", end: "bottom bottom", onUpdate: (self) => setStage(Math.min(4, Math.floor(self.progress * 5))) });
        gsap.to(".story-progress-fill", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: true } });
        gsap.fromTo(".story-project", { rotateY: mobile ? 0 : -6, rotateX: 4 }, { rotateY: mobile ? 0 : 5, rotateX: 0, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: .7 } });

        gsap.from(".comparison-row", { clipPath: "inset(0 100% 0 0)", stagger: .13, duration: .85, ease: "power2.out", scrollTrigger: { trigger: ".comparison-table", start: "top 75%", once: true } });
        gsap.fromTo(".phone", { rotateY: -17, rotateZ: 7, y: 65 }, { rotateY: 0, rotateZ: -3, y: -20, ease: "none", scrollTrigger: { trigger: ".link-scene", start: "top 85%", end: "bottom 20%", scrub: .7 } });
        gsap.to(".link-route-line", { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".link-scene", start: "top 65%", end: "center center", scrub: .4 } });
        gsap.from(".catalog-workspace", { y: 60, rotateX: 9, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".catalog-workspace", start: "top 83%", once: true } });
        gsap.utils.toArray<HTMLElement>(".sector-row").forEach((item, index) => {
          ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 45%", onEnter: () => setSegment(index), onEnterBack: () => setSegment(index) });
        });
        const scatter = [[-340,-170, -13],[275,-185,10],[-390,20,6],[350,35,-9],[-275,190,11],[290,180,-6],[-30,-215,4],[20,230,-3]];
        gsap.set(".production-bit", { x: i => scatter[i][0] * (mobile ? .42 : 1), y: i => scatter[i][1] * (mobile ? .82 : 1), rotation: i => scatter[i][2] });
        const convergence = gsap.timeline({ scrollTrigger: { trigger: ".production", start: "top top", end: "bottom bottom", scrub: .6 } });
        convergence.to(".production-bit", { x: 0, y: 0, rotation: 0, scale: .3, opacity: 0, stagger: .012, duration: .43, ease: "power2.in" }, .05)
          .fromTo(".production-stamp", { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, ease: "back.out(1.2)" }, .43)
          .fromTo(".release-label", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .2 }, .63)
          .to(".production-ring", { scale: 1.45, opacity: .12, duration: .5 }, .38);
        gsap.from(".final-title .word", { yPercent: 105, stagger: .1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".finale", start: "top 70%", once: true } });
      });
    }, root);
    return () => { mm.revert(); ctx.revert(); };
  }, [root, reduced, setStage, setSegment]);
}


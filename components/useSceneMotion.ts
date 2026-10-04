"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let transferId = 0;

/** A clone owns its SVG definitions instead of referencing the hidden original. */
function namespaceClone(element: HTMLElement, prefix: string) {
  const ids = new Map<string, string>();
  element.querySelectorAll<HTMLElement | SVGElement>("[id]").forEach(node => {
    const oldId = node.id, newId = `${prefix}-${oldId}`;
    ids.set(oldId, newId);
    node.id = newId;
  });
  element.querySelectorAll("*").forEach(node => {
    for (const attribute of Array.from(node.attributes)) {
      let value = attribute.value;
      ids.forEach((newId, oldId) => {
        value = value.split(`url(#${oldId})`).join(`url(#${newId})`);
        if ((attribute.name === "href" || attribute.name === "xlink:href") && value === `#${oldId}`) value = `#${newId}`;
      });
      if (attribute.name === "aria-labelledby" || attribute.name === "aria-describedby") {
        value = value.split(/\s+/).map(id => ids.get(id) ?? id).join(" ");
      }
      if (value !== attribute.value) node.setAttribute(attribute.name, value);
    }
  });
}

/** Keep the approved document in view while the next scene takes its shape. */
function carryDocument(root: HTMLElement, mobile: boolean) {
  const source = root.querySelector<HTMLElement>(".story-project");
  const sourceSticky = root.querySelector<HTMLElement>(".story-sticky");
  const destination = root.querySelector<HTMLElement>(".compare-data");
  const destinationSticky = root.querySelector<HTMLElement>(".compare-sticky");
  const scene = root.querySelector<HTMLElement>(".compare-scene");
  if (!source || !sourceSticky || !destination || !destinationSticky || !scene) return () => {};

  const bridge = document.createElement("div");
  bridge.className = "scene-document-transfer";
  bridge.setAttribute("aria-hidden", "true");
  bridge.inert = true;
  const paper = source.cloneNode(true) as HTMLElement;
  const comparison = destination.cloneNode(true) as HTMLElement;
  const prefix = `crava-transfer-${++transferId}`;
  namespaceClone(paper, `${prefix}-paper`);
  namespaceClone(comparison, `${prefix}-comparison`);
  paper.classList.add("scene-transfer-paper");
  comparison.classList.add("scene-transfer-comparison");
  bridge.append(paper, comparison);
  document.body.append(bridge);
  const sourceVisibility = source.style.visibility;
  const destinationVisibility = destination.style.visibility;
  const syncPaper = () => {
    paper.innerHTML = source.innerHTML;
    namespaceClone(paper, `${prefix}-paper`);
  };
  const visibility = (active: boolean) => {
    bridge.style.visibility = active ? "visible" : "hidden";
    source.style.visibility = active ? "hidden" : sourceVisibility;
    destination.style.visibility = active ? "hidden" : destinationVisibility;
  };
  const sourceBox = () => {
    const box = source.getBoundingClientRect();
    const sticky = sourceSticky.getBoundingClientRect();
    return { left: box.left + (box.width - source.offsetWidth) / 2, top: box.top - sticky.top + (box.height - source.offsetHeight) / 2, width: source.offsetWidth, height: source.offsetHeight };
  };
  const destinationBox = () => {
    const box = destination.getBoundingClientRect();
    return { left: box.left, top: box.top - destinationSticky.getBoundingClientRect().top, width: box.width, height: box.height };
  };
  let fromBox = sourceBox(), toBox = destinationBox();
  const measure = () => { fromBox = sourceBox(); toBox = destinationBox(); };
  gsap.set([paper, comparison], { position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, border: 0, boxShadow: "none", background: "transparent", rotateX: 0, rotateY: 0, rotateZ: 0, x: 0, y: 0 });
  gsap.set(comparison.querySelectorAll(".compare-before"), { opacity: 1, yPercent: 0 });
  gsap.set(comparison.querySelectorAll(".compare-after"), { opacity: 0, yPercent: 65 });
  gsap.set(comparison.querySelectorAll(".compare-impact"), { opacity: 0 });
  visibility(false);
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: scene, start: "top bottom", end: "top -8%", scrub: .35, invalidateOnRefresh: true,
      onEnter: syncPaper, onEnterBack: syncPaper,
      onRefreshInit: measure,
      onUpdate: self => visibility(self.progress > 0 && self.progress < 1),
      onRefresh: self => { syncPaper(); visibility(self.progress > 0 && self.progress < 1); },
    },
  })
    .fromTo(bridge, { left: () => fromBox.left, top: () => fromBox.top, width: () => fromBox.width, height: () => fromBox.height, backgroundColor: getComputedStyle(source).backgroundColor, color: getComputedStyle(source).color, borderColor: "#d0d6ce", rotationY: mobile ? 0 : 5 }, { left: () => toBox.left, top: () => toBox.top, width: () => toBox.width, height: () => toBox.height, backgroundColor: getComputedStyle(destination).backgroundColor, color: getComputedStyle(destination).color, borderColor: "#ffffff22", rotationY: 0, duration: 1, ease: "power2.inOut" }, 0)
    .to(paper, { y: -26, opacity: 0, duration: .3, ease: "power2.in" }, .3)
    .fromTo(comparison, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .38, ease: "power2.out" }, .42);
  return () => { timeline.scrollTrigger?.kill(); timeline.kill(); visibility(false); bridge.remove(); };
}

/** One approval check travels into the production seal and waits for its label. */
function carryApproval(root: HTMLElement) {
  const source = root.querySelector<HTMLElement>(".cm-check");
  const sourceSticky = root.querySelector<HTMLElement>(".cm-sticky");
  const destination = root.querySelector<HTMLElement>(".stamp-check");
  const destinationSticky = root.querySelector<HTMLElement>(".production-sticky");
  const scene = root.querySelector<HTMLElement>(".production");
  if (!source || !sourceSticky || !destination || !destinationSticky || !scene) return () => {};
  const bridge = source.cloneNode(true) as HTMLElement;
  namespaceClone(bridge, `crava-transfer-${++transferId}-check`);
  bridge.className = "scene-approval-transfer";
  bridge.setAttribute("aria-hidden", "true");
  bridge.inert = true;
  document.body.append(bridge);
  const icon = bridge.querySelector("svg");
  const sourceIcon = source.querySelector("svg");
  const targetIcon = destination.querySelector("svg");
  const sourceVisibility = source.style.visibility;
  const destinationVisibility = destination.style.visibility;
  const visibility = (active: boolean) => {
    bridge.style.visibility = active ? "visible" : "hidden";
    source.style.visibility = active ? "hidden" : sourceVisibility;
    destination.style.visibility = active ? "hidden" : destinationVisibility;
  };
  const sourceBox = () => {
    const box = source.getBoundingClientRect();
    const width = source.offsetWidth * 1.12, height = source.offsetHeight * 1.12;
    return { left: box.left + box.width / 2 - width / 2, top: box.top + box.height / 2 - sourceSticky.getBoundingClientRect().top - height / 2, width, height };
  };
  const destinationBox = () => {
    const box = destination.getBoundingClientRect();
    return { left: box.left, top: box.top - destinationSticky.getBoundingClientRect().top, width: box.width, height: box.height };
  };
  const travelFraction = () => window.innerHeight / (window.innerHeight + Math.max(0, scene.offsetHeight - window.innerHeight) * .84);
  let fromBox = sourceBox(), toBox = destinationBox();
  let sourceIconSize = sourceIcon ? parseFloat(getComputedStyle(sourceIcon).width) * 1.12 : 0;
  let targetIconSize = targetIcon ? parseFloat(getComputedStyle(targetIcon).width) : 0;
  const measure = () => {
    fromBox = sourceBox(); toBox = destinationBox();
    if (sourceIcon) sourceIconSize = parseFloat(getComputedStyle(sourceIcon).width) * 1.12;
    if (targetIcon) targetIconSize = parseFloat(getComputedStyle(targetIcon).width);
  };
  gsap.set(bridge, { opacity: 1, scale: 1, rotation: 0, x: 0, y: 0 });
  visibility(false);
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: scene, start: "top bottom", end: () => `top -${Math.max(0, scene.offsetHeight - window.innerHeight) * .84}px`, scrub: .35, invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: self => visibility(self.progress > 0 && self.progress < 1),
      onRefresh: self => visibility(self.progress > 0 && self.progress < 1),
    },
  });
  timeline.fromTo(bridge, { left: () => fromBox.left, top: () => fromBox.top, width: () => fromBox.width, height: () => fromBox.height }, { left: () => toBox.left, top: () => toBox.top, width: () => toBox.width, height: () => toBox.height, duration: travelFraction(), ease: "power2.inOut" }, 0)
    .to(bridge, { boxShadow: "0 0 0 10px #0f8f4614", duration: .2 }, .2)
    .to({}, { duration: 1 }, 0);
  if (icon && sourceIcon && targetIcon) {
    timeline.fromTo(icon, { width: () => sourceIconSize, height: () => sourceIconSize }, { width: () => targetIconSize, height: () => targetIconSize, duration: travelFraction(), ease: "power2.inOut" }, 0);
  }
  return () => { timeline.scrollTrigger?.kill(); timeline.kill(); visibility(false); bridge.remove(); };
}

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
          .from(".chaos-attachments", { y: 22, opacity: 0, duration: .18 }, .2)
          .to(".chaos-title", { y: -30, opacity: .18, duration: .25 }, .18)
          .to(".message-fragment", { x: (i) => [80, -90, 65, -70][i], y: (i) => [75, 20, -75, -100][i], rotation: 0, scale: .65, opacity: 0, stagger: .025, duration: .3 }, .43)
          .to(".chaos-attachments", { y: -16, opacity: 0, duration: .16 }, .44)
          .fromTo(".chaos-question", { y: 65, opacity: 0, scale: .95 }, { y: 0, opacity: 1, scale: 1, duration: .3 }, .58)
          .to(".chaos-line", { scaleY: 1, duration: .3 }, .68);

        ScrollTrigger.create({ trigger: ".story", start: "top top", end: "bottom bottom", onUpdate: (self) => setStage(Math.min(4, Math.floor(self.progress * 5))) });
        gsap.to(".story-progress-fill", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: true } });
        gsap.fromTo(".story-project", { rotateY: mobile ? 0 : -6, rotateX: 4 }, { rotateY: mobile ? 0 : 5, rotateX: 0, ease: "none", scrollTrigger: { trigger: ".story", start: "top top", end: "bottom bottom", scrub: .7 } });
        const removeDocumentTransfer = root.current ? carryDocument(root.current, Boolean(mobile)) : () => {};

        gsap.fromTo(".phone", { rotateY: -17, rotateZ: 7, y: 65 }, { rotateY: 0, rotateZ: -3, y: -20, ease: "none", scrollTrigger: { trigger: ".link-scene", start: "top 85%", end: "bottom 20%", scrub: .7 } });
        gsap.to(".link-route-line", { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".link-scene", start: "top 65%", end: "center center", scrub: .4 } });
        gsap.utils.toArray<HTMLElement>(".sector-row").forEach((item, index) => {
          ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 45%", onEnter: () => setSegment(index), onEnterBack: () => setSegment(index) });
        });
        const scatter = [[-340,-170, -13],[275,-185,10],[-390,20,6],[350,35,-9],[-275,190,11],[290,180,-6],[-30,-215,4],[20,230,-3]];
        gsap.set(".production-bit", { x: i => scatter[i][0] * (mobile ? .42 : 1), y: i => scatter[i][1] * (mobile ? .82 : 1), rotation: i => scatter[i][2] });
        const convergence = gsap.timeline({ scrollTrigger: { trigger: ".production", start: "top top", end: "bottom bottom", scrub: .6 } });
        convergence.to(".production-bit", { x: 0, y: 0, rotation: 0, scale: .3, opacity: 0, stagger: .012, duration: .43, ease: "power2.in" }, .05)
          .fromTo(".production-stamp", { scale: 1, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, ease: "power2.out" }, .43)
          .fromTo(".release-label", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .2 }, .63)
          .to(".production-ring", { scale: 1.45, opacity: .12, duration: .5 }, .38);
        const removeApprovalTransfer = root.current ? carryApproval(root.current) : () => {};
        gsap.from(".final-title .word", { yPercent: 105, stagger: .1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".finale", start: "top 70%", once: true } });
        return () => { removeDocumentTransfer(); removeApprovalTransfer(); };
      });
    }, root);
    return () => { mm.revert(); ctx.revert(); };
  }, [root, reduced, setStage, setSegment]);
}



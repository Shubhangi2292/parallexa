import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function StudioEffects() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".hero-enter", { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.15, stagger: 0.1, ease: "power3.out", delay: 0.15 });
      const heroTimeline = gsap.timeline({ scrollTrigger: { trigger: "#home", start: "top top", end: "bottom bottom", scrub: true } });
      heroTimeline.to(".hero-copy", { y: -90, opacity: 0, duration: 0.35, ease: "none" }, 0)
        .to(".hero-bottom", { y: 60, opacity: 0, duration: 0.3, ease: "none" }, 0)
        .fromTo(".hero-later", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.3, ease: "none" }, 0.5)
        .to(".world-interface", { opacity: 0, duration: 0.2, ease: "none" }, 0.65);
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.fromTo(element, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 92%", once: true } });
      });
      gsap.to(".approach-line-fill", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".approach-grid", start: "top 80%", end: "bottom 65%", scrub: true } });
    });
    const move = (event: PointerEvent) => {
      if (!cursor.current || event.pointerType !== "mouse") return;
      cursor.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
      cursor.current.classList.toggle("cursor-active", !!(event.target instanceof Element && event.target.closest("a,button")));
      cursor.current.classList.add("cursor-visible");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { media.revert(); window.removeEventListener("pointermove", move); };
  }, []);
  return <div ref={cursor} className="studio-cursor" aria-hidden="true"><span /></div>;
}

import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, Boxes, BrainCircuit, Code2, Menu, Move3D, Orbit, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { StudioButton } from "@/components/studio/StudioButton";
import { StudioEffects } from "@/components/studio/StudioEffects";

const ChromeScene = lazy(() => import("@/components/studio/ChromeScene"));
const MiniScene = lazy(() => import("@/components/studio/ChromeScene").then((module) => ({ default: module.MiniScene })));

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({ meta: [
    { title: "PARALLAX — We Create Beyond the Ordinary" },
    { name: "description", content: "An experimental creative studio shaping surreal 3D worlds, interactive websites, motion and digital experiences." },
    { property: "og:title", content: "PARALLAX — Experimental 3D Creative Studio" },
    { property: "og:description", content: "Enter impossible worlds shaped through design, technology and imagination." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const services = [
  { name: "Creative Direction", Icon: Sparkles, tag: "IDEAS WITH GRAVITY", description: "Positioning, visual worlds and a precise creative idea that makes every subsequent decision feel inevitable." },
  { name: "Immersive 3D", Icon: Boxes, tag: "SPACE WITHOUT LIMITS", description: "Surreal environments, sculptural forms and real-time worlds built to reward curiosity and exploration." },
  { name: "Interactive Websites", Icon: Code2, tag: "DIGITAL, MADE PHYSICAL", description: "Expressive, accessible websites where thoughtful code and meaningful interaction turn visitors into participants." },
  { name: "Motion Design", Icon: Orbit, tag: "MOVEMENT WITH MEANING", description: "Motion systems, cinematic transitions and kinetic identities that give a brand its own rhythm." },
  { name: "Digital Experiences", Icon: BrainCircuit, tag: "NEW WAYS TO FEEL", description: "Experimental interfaces and emerging technology brought together in experiences people remember." },
];
const experiments = [
  { name: "INVERSION", type: "REAL-TIME ENVIRONMENT", description: "An impossible architectural study where gravity becomes a design material. Suspended rooms, mirrored cities and floating passages shift with the viewer.", scope: "3D direction / Procedural architecture / Real-time lighting", tone: "teal" },
  { name: "AFTER / SELF", type: "CHROME SCULPTURE", description: "A digital self breaking free of its own surface. A sculpted bust becomes reflective chrome, encircled by independent metallic fragments and opposing light.", scope: "3D sculpture / Material study / Interactive motion", tone: "coral" },
  { name: "THE THRESHOLD", type: "SPATIAL TRANSITION", description: "A cinematic passage between two realities. The architectural world recedes as warm gold gives way to crimson and a new form takes focus.", scope: "Creative coding / Camera choreography / Experience design", tone: "amber" },
];
const steps = [
  ["01", "Question gravity", "We begin with the assumption everyone else accepted — then take it apart."],
  ["02", "Build the impossible", "We prototype early, making the boldest version tangible enough to explore."],
  ["03", "Find the feeling", "Light, movement and interaction are tuned until the experience has a pulse."],
  ["04", "Make it real", "We engineer the details, test every state and bring the world into focus."],
];

function DeferredMiniScene({ variant, reduced, supported }: { variant: "about" | "contact"; reduced: boolean; supported: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element || !supported) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: "300px" });
    observer.observe(element); return () => observer.disconnect();
  }, [supported]);
  return <div ref={host} className={`mini-scene mini-${variant}`} aria-hidden="true">{near && supported ? <Suspense fallback={<div className="mini-fallback" />}><MiniScene variant={variant} reduced={reduced} /></Suspense> : <div className="mini-fallback"><Move3D /></div>}</div>;
}

function Index() {
  const [menu, setMenu] = useState(false);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [supported, setSupported] = useState(true);
  const [contact, setContact] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [service, setService] = useState<number | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    try { setSupported(!!document.createElement("canvas").getContext("webgl2")); } catch { setSupported(false); }
    return () => media.removeEventListener("change", update);
  }, []);
  const scrollTo = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" }); };
  const experiment = selected === null ? undefined : experiments[selected];
  const openContact = () => { setDownloaded(false); setContact(true); };
  return <main className="site">
    <StudioEffects />
    <header className="header container-studio">
      <a href="#home" className="logo" aria-label="PARALLAX home"><span className="logo-glyph">P</span>PARALLAX<span className="logo-dot">®</span></a>
      <nav className="desktop-nav" aria-label="Main navigation"><a href="#about">Studio</a><a href="#services">What we do</a><a href="#experiments">Experiments</a><a href="#approach">Approach</a></nav>
      <div className="header-right"><span className="available">INDEPENDENT / EVERYWHERE</span><StudioButton outline onClick={openContact}>START A PROJECT</StudioButton><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label={menu ? "Close navigation" : "Open navigation"} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button></div>
      {menu && <nav className="mobile-nav" aria-label="Mobile navigation">{[["Studio", "about"], ["What we do", "services"], ["Experiments", "experiments"], ["Approach", "approach"]].map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}<StudioButton onClick={openContact}>START A PROJECT</StudioButton></nav>}
    </header>

    <section className="hero" id="home">
      <div className="hero-stage">
        <div className="world-scene" data-scene-ready={ready || undefined}>
          {supported ? <Suspense fallback={<div className="scene-loading"><span />ASSEMBLING THE IMPOSSIBLE</div>}><ChromeScene reduced={reduced} onReady={() => setReady(true)} /></Suspense> : <div className="world-fallback"><i /><i /><i /><i /><span>PARALLAX</span></div>}
        </div>
        <div className="scene-shade" aria-hidden="true" />
        <div className="hero-copy container-studio">
          <p className="eyebrow hero-enter">EXPERIMENTAL CREATIVE STUDIO / EST. 2026</p>
          <h1 className="hero-enter">PARALLAX</h1>
          <p className="hero-manifesto hero-enter">WE CREATE BEYOND<br />THE ORDINARY.</p>
        </div>
        <div className="hero-later container-studio" aria-hidden="true"><span>REALITY / RECONSTRUCTED</span><strong>ENTER THE<br />IN-BETWEEN.</strong></div>
        <span className="world-interface">MOVE TO SHIFT PERSPECTIVE <i /></span>
        <div className="hero-bottom container-studio"><p className="hero-description hero-enter">An independent creative studio shaping extraordinary digital experiences through design, technology and imagination.</p><div className="hero-actions hero-enter"><StudioButton onClick={() => scrollTo("experiments")}>EXPLORE OUR WORLD</StudioButton><StudioButton outline onClick={openContact}>START A PROJECT</StudioButton></div></div>
        <div className="hero-foot container-studio"><span>TEAL / GOLD / CHROME / CORAL</span><Button variant="studioLink" className="scroll-button" onClick={() => scrollTo("about")}>SCROLL TO DISCOVER <ArrowDown size={13} /></Button><span>35.6762° N / IMAGINATION</span></div>
      </div>
    </section>

    <div className="marquee" aria-hidden="true"><div className="marquee-track">{Array.from({ length: 4 }, (_, i) => <div key={i} className="marquee-unit">BEYOND THE ORDINARY <span>✳</span> WORLDS WITHOUT EDGES <span>✳</span> REALITY, RECONSTRUCTED <span>✳</span></div>)}</div></div>

    <section id="about" className="section about-section"><div className="container-studio"><div className="section-top reveal"><p className="eyebrow">01 / THE STUDIO</p><span className="section-number">AN INDEPENDENT CREATIVE PRACTICE</span></div><div className="about-layout"><div><h2 className="reveal">Not another<br />digital agency.<br /><span>An alternate reality.</span></h2><DeferredMiniScene variant="about" reduced={reduced} supported={supported} /></div><div className="about-copy reveal"><p className="body-large">PARALLAX exists in the space between what is possible and what has not been imagined yet.</p><p className="body-copy">We are an experimental creative agency working across 3D, design, motion and technology. We build digital experiences with atmosphere, tension and a point of view — not just another screen to scroll past.</p><p className="body-copy">Every experiment is an invitation to look again.</p><Button variant="studioLink" onClick={() => scrollTo("approach")}>SEE HOW WE THINK <ArrowUpRight /></Button></div></div></div></section>

    <section id="services" className="section services-section"><div className="container-studio"><div className="section-top reveal"><p className="eyebrow">02 / WHAT WE DO</p><span className="section-number">FIVE DISCIPLINES / ONE UNIVERSE</span></div><div className="section-heading reveal"><h2>Different mediums.<br /><span>One altered perspective.</span></h2><p className="body-copy">From the first impossible idea to the final interaction, we connect disciplines to create a singular experience.</p></div><div className="services-list reveal">{services.map(({ name, Icon, tag, description }, index) => <article key={name} className={`service ${service === index ? "expanded" : ""}`}><button className="service-trigger" aria-expanded={service === index} onClick={() => setService(service === index ? null : index)}><span className="service-index">0{index + 1}</span><Icon className="service-icon" strokeWidth={1.2} /><h3>{name}</h3><span className="service-tag">{tag}</span><span className="service-toggle">{service === index ? <X /> : <ArrowUpRight />}</span></button>{service === index && <p className="service-description">{description}</p>}</article>)}</div></div></section>

    <section id="experiments" className="section experiments-section"><div className="container-studio"><div className="section-top reveal"><p className="eyebrow">03 / SELECTED EXPERIMENTS</p><span className="section-number">CONCEPTUAL WORLDS / 2026</span></div><div className="section-heading reveal"><h2>Proof that reality<br /><span>is negotiable.</span></h2><p className="body-copy">Three self-initiated studies in space, surface and perception. Open an experiment to look closer.</p></div><div className="experiment-grid">{experiments.map((item, index) => <article key={item.name} className={`experiment experiment-${item.tone} reveal`}><button className="experiment-open" onClick={() => setSelected(index)} aria-label={`View ${item.name} experiment`}><div className="experiment-visual"><div className="experiment-architecture" aria-hidden="true"><i /><i /><i /><i /><i /></div><span className="experiment-number">EXP. 00{index + 1}</span><span className="experiment-view">OPEN EXPERIMENT <ArrowUpRight /></span></div><div className="experiment-caption"><div><h3>{item.name}</h3><p>{item.type}</p></div><span>2026</span></div></button></article>)}</div><p className="work-note reveal">Independent concept studies, not commissioned client work. Each world is built from genuine real-time 3D geometry.</p></div></section>

    <section id="approach" className="section approach-section"><div className="container-studio"><div className="section-top reveal"><p className="eyebrow">04 / OUR APPROACH</p><span className="section-number">FROM INSTINCT TO IMMERSION</span></div><div className="section-heading reveal"><h2>The shortest distance<br />is rarely <span>the interesting one.</span></h2><p className="body-copy">Our process is part exploration, part precision. We leave room for the unexpected, then craft it until it feels effortless.</p></div><div className="approach-grid"><div className="approach-line"><span className="approach-line-fill" /></div>{steps.map(([number, title, copy]) => <article className="process reveal" key={number}><span className="process-number">{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>

    <section className="contact" id="contact"><div className="contact-orbit"><DeferredMiniScene variant="contact" reduced={reduced} supported={supported} /></div><div className="container-studio contact-content reveal"><p className="eyebrow">HAVE AN IMPOSSIBLE IDEA?</p><h2>LET'S BEND<br /><span>REALITY.</span></h2><p>Bring us the idea you cannot stop thinking about.<br />We will bring a different perspective.</p><StudioButton onClick={openContact}>START A PROJECT</StudioButton></div><span className="contact-coordinate">PARALLAX® / INDEPENDENT MINDS / EXTRAORDINARY POSSIBILITIES</span></section>

    <footer className="footer container-studio"><div className="footer-top"><div><a href="#home" className="logo"><span className="logo-glyph">P</span>PARALLAX<span className="logo-dot">®</span></a><p className="footer-tagline">WE CREATE BEYOND THE ORDINARY.</p></div><nav className="footer-nav" aria-label="Footer navigation"><a href="#about">Studio</a><a href="#services">What we do</a><a href="#experiments">Experiments</a><a href="#contact">Contact</a></nav><Button variant="studioLink" onClick={() => scrollTo("home")} aria-label="Back to top">BACK TO THE OTHER SIDE <ArrowUpRight /></Button></div><div className="footer-bottom"><span>© 2026 PARALLAX. A CONCEPTUAL CREATIVE STUDIO.</span><span>DESIGNED TO SHIFT YOUR PERSPECTIVE.</span></div></footer>

    <Dialog open={!!experiment} onOpenChange={(open) => { if (!open) setSelected(null); }}><DialogContent className={`project-dialog dialog-${experiment?.tone ?? "teal"}`}>{experiment && <><span className="eyebrow">SELECTED EXPERIMENT / 2026</span><DialogTitle>{experiment.name}</DialogTitle><DialogDescription>{experiment.type} — Independent conceptual study</DialogDescription><div className={`dialog-world experiment-${experiment.tone}`}><div className="experiment-architecture" aria-hidden="true"><i /><i /><i /><i /><i /></div><Move3D /></div><p className="body-copy">{experiment.description}</p><p className="dialog-scope">{experiment.scope}</p><StudioButton onClick={() => { setSelected(null); openContact(); }}>CREATE BEYOND THE ORDINARY</StudioButton></>}</DialogContent></Dialog>

    <Dialog open={contact} onOpenChange={setContact}><DialogContent className="contact-dialog"><span className="eyebrow">A NEW PERSPECTIVE STARTS HERE</span><DialogTitle>Tell us the impossible.</DialogTitle><DialogDescription>Shape a short project brief. You can download and keep it to share with your team.</DialogDescription><form className="contact-form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const brief = `PARALLAX PROJECT BRIEF\n\nName: ${data.get("name")}\nEmail: ${data.get("email")}\nInterest: ${data.get("interest")}\n\nProject idea:\n${data.get("message")}`; const url = URL.createObjectURL(new Blob([brief], { type: "text/plain" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "parallax-project-brief.txt"; anchor.click(); URL.revokeObjectURL(url); setDownloaded(true); }}><label>Your name<input name="name" required autoComplete="name" placeholder="Alex Morgan" /></label><label>Email address<input name="email" type="email" required autoComplete="email" placeholder="alex@yourstudio.com" /></label><label>What world are we building?<select name="interest">{services.map((item) => <option key={item.name}>{item.name}</option>)}<option>Something entirely new</option></select></label><label>The impossible idea<textarea name="message" required placeholder="The ambition, the challenge, the feeling you want to create…" /></label><Button variant="studio" type="submit">{downloaded ? "DOWNLOAD BRIEF AGAIN" : "DOWNLOAD PROJECT BRIEF"}<ArrowDown /></Button><p className="contact-note" role="status">{downloaded ? "Your project brief has been downloaded. Nothing has been sent or stored online." : "Enquiries are not connected to a receiving address yet. Download your brief to keep a copy; no information is sent or stored."}</p></form></DialogContent></Dialog>
  </main>;
}

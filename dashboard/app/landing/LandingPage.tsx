"use client";

import { Barlow_Condensed, Inter } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import HireWizard from "./HireWizard";
import {
  INSTALL_FEE,
  PACKAGES,
  WHATSAPP_DISPLAY,
  WHATSAPP_E164,
  formatMxn,
  type PackageId
} from "./packages";
import QuoteCalculator from "./QuoteCalculator";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--tx-sans" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["300", "500", "600"], variable: "--tx-display" });

type SectionId = "inicio" | "como" | "luna" | "tierra" | "saturno" | "cotizar" | "ayuda";

const NAV: { id: SectionId; label: string }[] = [
  { id: "como", label: "Cómo funciona" },
  { id: "luna", label: "Luna" },
  { id: "tierra", label: "Tierra" },
  { id: "saturno", label: "Saturno" },
  { id: "cotizar", label: "Cotizar" },
  { id: "ayuda", label: "Ayuda" }
];

const PLAN_COPY: Record<PackageId, { kicker: string; specs: { value: string; label: string; count?: number }[] }> = {
  luna: {
    kicker: "Para empezar",
    specs: [
      { value: "$2.00", label: "MXN por minuto" },
      { value: "2", label: "Llamadas a la vez", count: 2 },
      { value: "$0", label: "MXN de mensualidad" }
    ]
  },
  tierra: {
    kicker: "Para crecer",
    specs: [
      { value: "$1.50", label: "MXN por minuto" },
      { value: "5", label: "Llamadas a la vez", count: 5 },
      { value: "2", label: "Números de teléfono", count: 2 }
    ]
  },
  saturno: {
    kicker: "Sin límites",
    specs: [
      { value: "$0.99", label: "MXN por minuto" },
      { value: "Sin límite", label: "Llamadas a la vez" },
      { value: "100%", label: "Voz personalizada", count: 100 }
    ]
  }
};

const HOW_STEPS = [
  { title: "Tu cliente marca", text: "Al mismo número de siempre de tu restaurante." },
  { title: "La IA contesta", text: "El desvío llega a un conmutador en la nube que atiende varias llamadas a la vez." },
  { title: "Toma el pedido", text: "Ofrece menú y promociones, confirma extras, domicilio y forma de pago." },
  { title: "Llega a tu cocina", text: "El pedido aparece al instante en tu panel, con la conversación completa." }
];

const FAQ = [
  {
    q: "¿Cambiamos el número del restaurante?",
    a: "No. Tus clientes siguen marcando el mismo número de siempre. Solo configuramos un desvío hacia el conmutador en la nube de Ai-Phones: la IA contesta, toma el pedido y tú conservas tu línea pública sin reimprimir menús ni anuncios."
  },
  {
    q: "¿La cotización cuesta?",
    a: "No. La cotización es 100% en línea y gratis. Indicas cuántas llamadas atiendes y te mostramos qué plan te conviene. Solo pagas cuando decides contratar la instalación y el uso del servicio."
  },
  {
    q: "¿Qué pago cada mes?",
    a: "Depende del plan. En Luna pagas solo los minutos usados, sin mensualidad. En Tierra y Saturno pagas la mensualidad del plan más los minutos a su tarifa. Se cobra el último día del mes, según el uso real."
  },
  {
    q: "¿Cómo pago la instalación?",
    a: `La instalación es un pago único de $1,500 MXN por transferencia a la CLABE. Luego envías el screenshot del comprobante al WhatsApp ${WHATSAPP_DISPLAY}. Sin el comprobante no agendamos la visita al negocio.`
  }
];

function CountUp({ value, count }: { value: string; count?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(count === undefined ? value : value.replace(String(count), "0"));

  useEffect(() => {
    const node = ref.current;
    if (count === undefined || !node) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1200);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(value.replace(String(count), String(Math.round(count * eased))));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [count, value]);

  return <span ref={ref}>{shown}</span>;
}

export default function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionId>("inicio");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hireOpen, setHireOpen] = useState(false);
  const [hirePack, setHirePack] = useState<PackageId | null>(null);
  const [faqIndex, setFaqIndex] = useState(0);
  const [faqAuto, setFaqAuto] = useState(true);

  useEffect(() => {
    if (!faqAuto) return;
    const timer = window.setTimeout(() => setFaqIndex((i) => (i + 1) % FAQ.length), 6000);
    return () => window.clearTimeout(timer);
  }, [faqAuto, faqIndex]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-in", entry.isIntersecting);
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { root, threshold: 0.55 }
    );
    root.querySelectorAll(".tx-section").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hireOpen && !menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setHireOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hireOpen, menuOpen]);

  function go(id: SectionId) {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  function hire(packageId?: string) {
    if (packageId) setHirePack(packageId as PackageId);
    setMenuOpen(false);
    setHireOpen(true);
  }

  const darkNav = active === "cotizar";

  return (
    <div ref={rootRef} className={`tx-root ${inter.variable} ${barlow.variable}`}>
      <header className={`tx-nav${darkNav ? " is-solid" : ""}`}>
        <button type="button" className="tx-brand" onClick={() => go("inicio")} aria-label="Ai-Phones, ir al inicio">
          <img src="/landing/ai-phones-logo.png" alt="Ai-Phones" />
        </button>
        <nav className="tx-links">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={active === item.id ? "is-active" : ""}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="tx-nav-right">
          <button type="button" className="tx-link-btn" onClick={() => hire()}>
            Contratar
          </button>
          <a className="tx-link-btn" href="/login">
            Entrar
          </a>
          <button type="button" className="tx-burger" onClick={() => setMenuOpen(true)} aria-label="Abrir menú">
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`tx-menu${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" className="tx-close" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú">
          ×
        </button>
        {NAV.map((item) => (
          <button key={item.id} type="button" onClick={() => go(item.id)}>
            {item.label}
          </button>
        ))}
        <button type="button" onClick={() => hire()}>
          Contratar
        </button>
        <a href="/login">Entrar</a>
      </div>

      <section id="inicio" className="tx-section tx-hero">
        <img className="tx-bg" src="/landing/call-customer.jpg" alt="" />
        <div className="tx-shade" />
        <div className="tx-top">
          <h1>Ai-Phones</h1>
          <p>Nunca pierdas un pedido.</p>
        </div>
        <div className="tx-bottom">
          <div className="tx-specs">
            <div><strong>24/7</strong><span>Disponible</span></div>
            <div><strong><CountUp value="0" count={0} /></strong><span>Llamadas perdidas</span></div>
            <div><strong>{formatMxn(INSTALL_FEE).replace(".00 MXN", "")} <small>MXN</small></strong><span>Instalación única</span></div>
          </div>
          <div className="tx-ctas">
            <button type="button" className="tx-btn tx-btn-light" onClick={() => go("cotizar")}>
              Cotizar gratis
            </button>
            <button type="button" className="tx-btn tx-btn-ghost" onClick={() => hire()}>
              Contratar
            </button>
          </div>
          <button type="button" className="tx-scroll" onClick={() => go("como")} aria-label="Ver cómo funciona" />
        </div>
      </section>

      <section id="como" className="tx-section tx-how">
        <img className="tx-bg" src="/landing/how-bg.jpg" alt="" />
        <div className="tx-shade tx-shade-strong" />
        <div className="tx-top">
          <small>Conoce el servicio</small>
          <h2>¿Qué es Ai-Phones y cómo funciona?</h2>
          <p>
            Una contestadora con inteligencia artificial que atiende las llamadas de tu
            restaurante, toma el pedido completo y lo manda directo a tu cocina.
          </p>
        </div>
        <div className="tx-bottom">
          <ol className="tx-how-steps">
            {HOW_STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="tx-how-num">0{index + 1}</span>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="tx-note">
            Tu número no cambia · Apaga o prende ingredientes y platillos desde tu panel
          </p>
          <div className="tx-ctas">
            <button type="button" className="tx-btn tx-btn-light" onClick={() => go("luna")}>
              Ver planes
            </button>
            <button type="button" className="tx-btn tx-btn-ghost" onClick={() => go("cotizar")}>
              Cotizar gratis
            </button>
          </div>
        </div>
      </section>

      {PACKAGES.map((pack) => {
        const copy = PLAN_COPY[pack.id];
        return (
          <section key={pack.id} id={pack.id} className={`tx-section tx-plan tx-plan-${pack.id}`}>
            <div className="tx-stars" />
            <div className={`tx-planet tx-planet-${pack.id}`} aria-hidden="true">
              <img src={`/landing/planet-${pack.id}.jpg`} alt="" />
            </div>
            <div className="tx-top">
              <small>{copy.kicker}</small>
              <h2>{pack.name}</h2>
              <p>{pack.tagline}</p>
            </div>
            <div className="tx-bottom">
              <div className="tx-specs">
                {copy.specs.map((spec) => (
                  <div key={spec.label}>
                    <strong><CountUp value={spec.value} count={spec.count} /></strong>
                    <span>{spec.label}</span>
                  </div>
                ))}
              </div>
              <p className="tx-note">
                {pack.monthlyFee ? `${formatMxn(pack.monthlyFee)} al mes` : "Sin mensualidad"} · {pack.voice}
              </p>
              <div className="tx-ctas">
                <button type="button" className="tx-btn tx-btn-light" onClick={() => hire(pack.id)}>
                  Contratar {pack.name}
                </button>
                <button type="button" className="tx-btn tx-btn-ghost" onClick={() => go("cotizar")}>
                  Cotizar
                </button>
              </div>
            </div>
          </section>
        );
      })}

      <section id="cotizar" className="tx-section tx-light">
        <div className="tx-panel">
          <QuoteCalculator onHire={hire} />
        </div>
      </section>

      <section id="ayuda" className="tx-section tx-faq">
        <img className="tx-bg" src="/landing/call-restaurant.jpg" alt="" />
        <div className="tx-shade tx-shade-strong" />
        <div className="tx-faq-body">
          <h2>Preguntas</h2>
          <div className={`tx-ask${faqAuto ? " is-auto" : ""}`}>
            <div className="tx-ask-list" role="tablist" aria-label="Preguntas frecuentes">
              {FAQ.map((item, index) => (
                <button
                  key={item.q}
                  type="button"
                  role="tab"
                  id={`faq-tab-${index}`}
                  aria-selected={faqIndex === index}
                  aria-controls="faq-panel"
                  className={faqIndex === index ? "is-active" : ""}
                  onClick={() => {
                    setFaqAuto(false);
                    setFaqIndex(index);
                  }}
                >
                  <span className="tx-ask-num">0{index + 1}</span>
                  <span className="tx-ask-q">{item.q}</span>
                  <span className="tx-ask-bar" key={faqAuto && faqIndex === index ? `run-${faqIndex}` : "idle"} />
                </button>
              ))}
            </div>
            <div className="tx-ask-panel" id="faq-panel" role="tabpanel" aria-labelledby={`faq-tab-${faqIndex}`}>
              <div className="tx-ask-answer" key={faqIndex}>
                <small>Respuesta 0{faqIndex + 1}</small>
                <h3>{FAQ[faqIndex].q}</h3>
                <p>{FAQ[faqIndex].a}</p>
              </div>
              <div className="tx-ask-dots" aria-hidden="true">
                {FAQ.map((item, index) => (
                  <i key={item.q} className={faqIndex === index ? "is-active" : ""} />
                ))}
              </div>
            </div>
          </div>
          <a className="tx-btn tx-btn-ghost" href={`https://wa.me/${WHATSAPP_E164}`} target="_blank" rel="noreferrer">
            Escríbenos por WhatsApp
          </a>
        </div>
        <footer className="tx-footer">
          <span>Ai-Phones © {new Date().getFullYear()}</span>
          <a href="/login">Panel</a>
          <a href={`https://wa.me/${WHATSAPP_E164}`} target="_blank" rel="noreferrer">WhatsApp {WHATSAPP_DISPLAY}</a>
        </footer>
      </section>

      <div className={`tx-drawer-wrap${hireOpen ? " is-open" : ""}`} aria-hidden={!hireOpen}>
        <button type="button" className="tx-drawer-scrim" onClick={() => setHireOpen(false)} aria-label="Cerrar" tabIndex={-1} />
        <aside className="tx-drawer" role="dialog" aria-label="Contratar Ai-Phones">
          <button type="button" className="tx-close" onClick={() => setHireOpen(false)} aria-label="Cerrar">
            ×
          </button>
          <HireWizard prefill={hirePack ? { packageId: hirePack } : null} />
        </aside>
      </div>
    </div>
  );
}

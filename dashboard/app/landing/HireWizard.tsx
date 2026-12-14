"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Dropdown from "./Dropdown";
import SignaturePad from "./SignaturePad";
import {
  CLABE,
  CLABE_DISPLAY,
  INSTALL_FEE,
  PACKAGES,
  packageTerms,
  WHATSAPP_DISPLAY,
  WHATSAPP_E164,
  formatMxn,
  formatRate,
  type PackageId
} from "./packages";

export type HirePrefill = {
  packageId: PackageId;
};

type HireWizardProps = {
  prefill?: HirePrefill | null;
};

const SERVICE_STATE = "Sonora";
const SERVICE_CITY = "Hermosillo";

const STATE_OPTIONS = [
  { value: "Sonora", label: "Sonora", hint: "Disponible" },
  { value: "Baja California", label: "Baja California", hint: "Próximamente", disabled: true },
  { value: "Sinaloa", label: "Sinaloa", hint: "Próximamente", disabled: true },
  { value: "Chihuahua", label: "Chihuahua", hint: "Próximamente", disabled: true },
  { value: "Jalisco", label: "Jalisco", hint: "Próximamente", disabled: true },
  { value: "CDMX", label: "Ciudad de México", hint: "Próximamente", disabled: true },
  { value: "Nuevo León", label: "Nuevo León", hint: "Próximamente", disabled: true }
] as const;

const CITY_OPTIONS = [
  { value: "Hermosillo", label: "Hermosillo", hint: "Disponible" },
  { value: "Cajeme", label: "Ciudad Obregón", hint: "Próximamente", disabled: true },
  { value: "Nogales", label: "Nogales", hint: "Próximamente", disabled: true },
  { value: "San Luis Río Colorado", label: "San Luis Río Colorado", hint: "Próximamente", disabled: true },
  { value: "Navojoa", label: "Navojoa", hint: "Próximamente", disabled: true },
  { value: "Guaymas", label: "Guaymas", hint: "Próximamente", disabled: true }
] as const;

function contractDateLabel() {
  const now = new Date();
  const months = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre"
  ];
  return `${now.getDate()} de ${months[now.getMonth()]} de ${now.getFullYear()}`;
}

export default function HireWizard({ prefill }: HireWizardProps) {
  const [step, setStep] = useState(1);
  const [packageId, setPackageId] = useState<PackageId>(prefill?.packageId ?? "luna");
  const [address, setAddress] = useState("");
  const [state, setState] = useState<string>(SERVICE_STATE);
  const [city, setCity] = useState<string>(SERVICE_CITY);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [signed, setSigned] = useState(false);
  const [copied, setCopied] = useState(false);
  const [signedOn, setSignedOn] = useState("");

  useEffect(() => {
    setSignedOn(contractDateLabel());
  }, []);

  useEffect(() => {
    if (prefill?.packageId) {
      setPackageId(prefill.packageId);
    }
  }, [prefill?.packageId]);

  const pack = PACKAGES.find((item) => item.id === packageId) ?? PACKAGES[0];

  const onSignChange = useCallback((empty: boolean) => {
    setSigned(!empty);
  }, []);

  const hireDetails = useMemo(
    () => [
      `Nombre: ${name}`,
      `Puesto: ${role}`,
      `Negocio / ubicación: ${address}, ${city}, ${state}`,
      `Teléfono: ${phone}`,
      `Correo: ${email}`,
      `Paquete: ${pack.name} (${formatRate(pack.rate)})`,
      `Firma: ${signedOn || contractDateLabel()}`
    ],
    [address, city, email, name, pack.name, pack.rate, phone, role, signedOn, state]
  );

  const hireNotifyHref = useMemo(() => {
    const text = [
      "Nueva solicitud de instalación Ai-Phones",
      `Instalación: ${formatMxn(INSTALL_FEE)} (va a transferir)`,
      ...hireDetails
    ].join("\n");
    return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(text)}`;
  }, [hireDetails]);

  const waHref = useMemo(() => {
    const text = [
      `Hola, ya pagué la instalación de Ai-Phones (${formatMxn(INSTALL_FEE)}).`,
      ...hireDetails,
      "Adjunto el screenshot de la transferencia."
    ].join("\n");
    return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(text)}`;
  }, [hireDetails]);

  function nextFromForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const agreed = Boolean(new FormData(event.currentTarget).get("accept"));
    if (!agreed) {
      return;
    }
    setAccepted(true);
    setStep(3);
  }

  function nextFromBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== SERVICE_STATE || city !== SERVICE_CITY) {
      return;
    }
    setStep(2);
  }

  function notifyHireByWhatsApp() {
    window.open(hireNotifyHref, "_blank", "noopener,noreferrer");
  }

  async function copyClabe() {
    try {
      await navigator.clipboard.writeText(CLABE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="lp-section lp-hire" id="contratar">
      <div className="lp-wrap">
        <p className="lp-kicker">Contratar e instalar</p>
        <h2>Contratar</h2>
        <p className="lp-lead">
          Completa tus datos, firma el contrato y transfiere {formatMxn(INSTALL_FEE)}{" "}
          de instalación. El uso se cobra el último día de cada mes, según minutos
          reales de tu paquete.
        </p>

        <ol className="lp-steps-mini">
          <li className={step === 1 ? "is-on" : ""}>1. Negocio</li>
          <li className={step === 2 ? "is-on" : ""}>2. Contacto</li>
          <li className={step === 3 ? "is-on" : ""}>3. Firma</li>
          <li className={step === 4 ? "is-on" : ""}>4. Pago</li>
        </ol>

        <div className="ap-hire-grid">
        <aside className="ap-hire-summary">
          <small>Plan seleccionado</small>
          <h3>{pack.name}</h3>
          <p className="lp-rate">{formatRate(pack.rate)}</p>
          <p className="ap-fee">
            {pack.monthlyFee ? `${formatMxn(pack.monthlyFee)} al mes` : "Sin mensualidad"}
          </p>
          <ul className="ap-features">
            <li>{pack.concurrent}</li>
            <li>{pack.lines}</li>
            <li>{pack.voice}</li>
          </ul>
          <p className="ap-hire-install">
            Instalación <strong>{formatMxn(INSTALL_FEE)}</strong> una sola vez
          </p>
        </aside>

        {step === 1 ? (
          <form className="lp-form" onSubmit={nextFromBusiness}>
            <Dropdown
              label="Paquete"
              value={packageId}
              onChange={setPackageId}
              options={PACKAGES.map((item) => ({
                value: item.id,
                label: item.name,
                hint: `${formatRate(item.rate)} · ${item.monthlyFee ? `${formatMxn(item.monthlyFee)}/mes` : "sin mensualidad"}`
              }))}
            />
            <label className="lp-field">
              <span>Ubicación del negocio (calle y número)</span>
              <input
                required
                id="hire-address"
                name="address"
                autoComplete="street-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Ej. Blvd. Solidaridad 123"
              />
            </label>
            <Dropdown
              label="Estado"
              value={state}
              onChange={setState}
              options={[...STATE_OPTIONS]}
            />
            <Dropdown
              label="Ciudad"
              value={city}
              onChange={setCity}
              options={[...CITY_OPTIONS]}
            />
            <p className="ap-hire-coverage">
              Por ahora solo instalamos en <strong>Hermosillo, Sonora</strong>. Las demás ciudades
              están bloqueadas hasta que abramos cobertura.
            </p>
            <button
              type="submit"
              className="lp-btn lp-btn-primary"
              disabled={state !== SERVICE_STATE || city !== SERVICE_CITY}
            >
              Continuar
            </button>
          </form>
        ) : null}

        {step === 2 ? (
          <form className="lp-form" onSubmit={nextFromForm}>
            <label className="lp-field">
              <span>Tu nombre</span>
              <input
                required
                id="hire-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
              />
            </label>
            <label className="lp-field">
              <span>Puesto en la empresa</span>
              <input
                required
                id="hire-role"
                name="role"
                autoComplete="organization-title"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="Dueño, gerente, encargado…"
              />
            </label>
            <label className="lp-field">
              <span>Teléfono</span>
              <input
                required
                type="tel"
                id="hire-phone"
                name="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
              />
            </label>
            <label className="lp-field">
              <span>Correo electrónico</span>
              <input
                required
                type="email"
                id="hire-email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
              />
            </label>
            <label className="lp-check">
              <input
                type="checkbox"
                name="accept"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                required
              />
              <span>
                Acepto el contrato de uso: instalación {formatMxn(INSTALL_FEE)}, el
                restaurante conserva el mismo número, y el último día del mes pago
                la mensualidad de mi plan (si aplica) y los minutos usados.
              </span>
            </label>
            <div className="lp-row">
              <button type="button" className="lp-btn" onClick={() => setStep(1)}>
                Volver
              </button>
              <button type="submit" className="lp-btn lp-btn-primary" disabled={!accepted}>
                Continuar a firmar
              </button>
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <div className="lp-contract">
            <article className="lp-contract-text">
              <h3>Contrato de instalación y uso — Ai-Phones</h3>
              <p>Fecha: {signedOn || "—"}</p>
              <p>
                <strong>{name}</strong>, en su carácter de <strong>{role}</strong>,
                solicita la instalación de la contestadora de IA en{" "}
                <strong>
                  {address}, {city}, {state}
                </strong>
                .
              </p>
              <ul>
                <li>
                  Instalación única de {formatMxn(INSTALL_FEE)}: visita al local,
                  página web de pedidos, menú y promociones, botones para apagar o
                  prender ingredientes, bebidas o platillos, conmutador en la nube
                  y desvío al número de la IA.
                </li>
                <li>
                  El restaurante se queda con el mismo número de siempre.
                </li>
                <li>
                  Plan {pack.name}:{" "}
                  {pack.monthlyFee ? `${formatMxn(pack.monthlyFee)} mensuales + ` : "sin mensualidad, "}
                  {formatRate(pack.rate)}. {packageTerms(pack)}. {pack.concurrent}, {pack.lines.toLowerCase()},{" "}
                  {pack.voice.toLowerCase()}. Se factura el último día del mes.
                </li>
              </ul>
              <p>Firma en el recuadro para autorizar que el equipo asista al negocio.</p>
            </article>
            <SignaturePad onChange={onSignChange} />
            <div className="lp-row">
              <button type="button" className="lp-btn" onClick={() => setStep(2)}>
                Volver
              </button>
              <button
                type="button"
                className="lp-btn lp-btn-primary"
                disabled={!signed}
                onClick={() => {
                  notifyHireByWhatsApp();
                  setStep(4);
                }}
              >
                Firmar y pagar instalación
              </button>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="lp-pay">
            <p className="lp-pay-amount">Paga {formatMxn(INSTALL_FEE)} por transferencia</p>
            <p className="lp-muted">
              Referencia sugerida: Ai-Phones {name || "instalación"}
            </p>
            <div className="lp-clabe">
              <span>CLABE</span>
              <strong>{CLABE_DISPLAY}</strong>
              <button type="button" className="lp-btn" onClick={copyClabe}>
                {copied ? "Copiada" : "Copiar CLABE"}
              </button>
            </div>
            <p>
              Al firmar se abrió WhatsApp con tu solicitud a{" "}
              <strong>{WHATSAPP_DISPLAY}</strong>. Envía ese mensaje y, después de
              transferir, manda el screenshot del comprobante. Sin el comprobante
              no agendamos la visita.
            </p>
            <a className="lp-btn lp-btn-primary" href={waHref} target="_blank" rel="noreferrer">
              Enviar comprobante por WhatsApp
            </a>
            <button type="button" className="lp-btn" onClick={() => setStep(3)}>
              Volver a la firma
            </button>
          </div>
        ) : null}
        </div>
      </div>
    </section>
  );
}

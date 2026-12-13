"use client";

import { useMemo, useState } from "react";
import {
  BILLING_DAYS,
  DEFAULT_CALL_MINUTES,
  PACKAGES,
  formatInt,
  formatMxn,
  formatRate,
  packageCost,
  recommendPackage,
  usageCost
} from "./packages";

type QuoteCalculatorProps = {
  onHire: (packageId: string) => void;
};

type StepperProps = {
  name: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

function Stepper({ name, label, value, min, max, step, onChange }: StepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next / step) * step));
  return (
    <div className="lp-field">
      <span>{label}</span>
      <div className="ap-stepper">
        <button type="button" aria-label={`Menos ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
          −
        </button>
        <input
          type="number"
          id={`quote-${name}`}
          name={name}
          autoComplete="off"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          onBlur={() => onChange(clamp(value))}
        />
        <button type="button" aria-label={`Más ${label}`} disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
          +
        </button>
      </div>
    </div>
  );
}

export default function QuoteCalculator({ onHire }: QuoteCalculatorProps) {
  const [callsPerDay, setCallsPerDay] = useState(40);
  const [minutesPerCall, setMinutesPerCall] = useState(DEFAULT_CALL_MINUTES);

  const minutes = useMemo(
    () => Math.max(0, callsPerDay) * Math.max(0.5, minutesPerCall) * BILLING_DAYS,
    [callsPerDay, minutesPerCall]
  );
  const recommended = recommendPackage(minutes);

  return (
    <section className="lp-section" id="cotizar">
      <div className="lp-wrap">
        <p className="lp-kicker">Cotización gratis</p>
        <h2>¿Cuánto pagarías al mes?</h2>
        <p className="lp-lead">
          Sin costo y 100% en línea. Indica cuántas llamadas atiende tu negocio y
          te decimos qué paquete te conviene. Solo pagas instalación si ya quieres
          que vayamos a instalar.
        </p>

        <div className="lp-quote-card">
          <Stepper
            name="callsPerDay"
            label="Llamadas por día (promedio)"
            value={callsPerDay}
            min={1}
            max={2000}
            step={5}
            onChange={setCallsPerDay}
          />
          <Stepper
            name="minutesPerCall"
            label="Minutos por llamada"
            value={minutesPerCall}
            min={0.5}
            max={30}
            step={0.5}
            onChange={setMinutesPerCall}
          />
          <p className="lp-quote-sum">
            ~{formatInt(minutes)} minutos al mes ({BILLING_DAYS}{" "}
            días)
          </p>
        </div>

        <div className="lp-quote-grid">
          {PACKAGES.map((pack) => {
            const cost = packageCost(minutes, pack);
            const usage = usageCost(minutes, pack);
            const isBest = pack.id === recommended;
            return (
              <article
                key={pack.id}
                className={`lp-quote-result${isBest ? " is-best" : ""}`}
              >
                <span className="lp-badge" aria-hidden={!isBest} style={{ visibility: isBest ? "visible" : "hidden" }}>
                  Te conviene este
                </span>
                <h3>{pack.name}</h3>
                <p className="lp-rate">{formatRate(pack.rate)}</p>
                <p className="lp-quote-price">{formatMxn(cost)}</p>
                <p className="lp-muted">
                  {pack.monthlyFee
                    ? `${formatMxn(pack.monthlyFee)} mensualidad + ${formatMxn(usage)} de minutos`
                    : `${formatMxn(usage)} de minutos`}
                  {minutes < pack.minMinutes
                    ? pack.underRate
                      ? ` (bajo ${formatInt(pack.minMinutes)} min: ${formatRate(pack.underRate)})`
                      : ` (mínimo ${formatInt(pack.minMinutes)} min)`
                    : ""}
                </p>
                <button
                  type="button"
                  className={isBest ? "lp-btn lp-btn-primary" : "lp-btn"}
                  onClick={() => onHire(pack.id)}
                >
                  Contratar {pack.name}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

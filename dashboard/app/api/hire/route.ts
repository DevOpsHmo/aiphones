import { NextResponse } from "next/server";
import {
  CLABE_DISPLAY,
  INSTALL_FEE,
  PACKAGES,
  WHATSAPP_DISPLAY,
  formatMxn,
  formatRate,
  packageTerms
} from "../../landing/packages";

type HireRequest = {
  packageId: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  signedOn: string;
};

const FIELDS: (keyof HireRequest)[] = ["packageId", "name", "role", "phone", "email", "address", "city", "signedOn"];

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.HIRE_NOTIFY_EMAIL;
  const from = process.env.HIRE_FROM_EMAIL ?? "Ai-Phones <onboarding@resend.dev>";
  if (!apiKey || !notifyTo) {
    return NextResponse.json({ error: "Email not configured" }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as Partial<HireRequest> | null;
  if (!body || FIELDS.some((key) => typeof body[key] !== "string" || !body[key]?.trim() || body[key]!.length > 300)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const data = body as HireRequest;
  const pack = PACKAGES.find((item) => item.id === data.packageId);
  if (!pack || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const rows: [string, string][] = [
    ["Fecha de firma", data.signedOn],
    ["Nombre", data.name],
    ["Puesto", data.role],
    ["Teléfono", data.phone],
    ["Correo", data.email],
    ["Ubicación", `${data.address}, ${data.city}`],
    ["Plan", pack.name],
    ["Tarifa", formatRate(pack.rate)],
    ["Mensualidad", pack.monthlyFee ? formatMxn(pack.monthlyFee) : "Sin mensualidad"],
    ["Condiciones", packageTerms(pack)],
    ["Incluye", `${pack.concurrent} · ${pack.lines} · ${pack.voice}`],
    ["Instalación", `${formatMxn(INSTALL_FEE)} una sola vez`],
    ["CLABE", CLABE_DISPLAY],
    ["Referencia", `Ai-Phones ${data.name}`]
  ];

  const table = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;color:#6b21a8;font-weight:700;white-space:nowrap">${label}</td><td style="padding:8px 12px;color:#111827">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  const html = `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto">
  <h2 style="color:#6d28d9">Nueva contratación Ai-Phones — Plan ${pack.name}</h2>
  <p>${escapeHtml(data.name)} firmó el contrato y va a transferir ${formatMxn(INSTALL_FEE)} de instalación.</p>
  <table style="border-collapse:collapse;width:100%;background:#faf5ff;border-radius:12px">${table}</table>
  <p style="color:#6b7280;font-size:13px">El comprobante debe llegar al WhatsApp ${WHATSAPP_DISPLAY}.</p>
</div>`;
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: notifyTo.split(",").map((item) => item.trim()),
      reply_to: data.email,
      subject: `Nueva contratación: ${data.name} — Plan ${pack.name}`,
      html,
      text
    })
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Email failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

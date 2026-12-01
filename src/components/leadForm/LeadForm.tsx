"use client";

import { useRef, useState, type FormEvent } from "react";
import { CLINIC_NAMES } from "./clinics";
import "./leadForm.css";

// Envia direto para a Forms Submissions API do HubSpot (form 21f24cce…, portal 50999563).
const HUBSPOT = {
  portalId: "50999563",
  formId: "21f24cce-6676-49cd-a04c-e65bbc29c4f5",
  endpoint: "https://api.hsforms.com/submissions/v3/integration/submit",
};

// Para onde o lead é levado depois de enviar o formulário com sucesso.
const WHATSAPP_URL =
  "https://api.whatsapp.com/send?phone=5527996409391&text=Ol%C3%A1%2C%20realizei%20a%20consulta%20e%20quero%20financiar%20meu%20procedimento.%20Pode%20me%20ajudar%3F";

const UTM_KEYS =["utm_source", "utm_content", "utm_campaign", "utm_term", "utm_medium"] as const;

type Values = {
  firstname: string;
  email: string;
  phone: string;
  correntista: string;
  consulta: string;
  clinica: string;
  clinicaNome: string;
};

type FieldKey = Exclude<keyof Values, "firstname">;
type Errors = Partial<Record<FieldKey, string>>;

const INITIAL: Values = {
  firstname: "",
  email: "",
  phone: "",
  correntista: "",
  consulta: "",
  clinica: "",
  clinicaNome: "",
};

const FIELD_ORDER: FieldKey[] = ["email", "phone", "correntista", "consulta", "clinica", "clinicaNome"];

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function maskPhone(value: string) {
  const d = digitsOnly(value).slice(0, 11);
  if (!d.length) return "";
  if (d.length <= 2) return "(" + d;
  if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
  if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
  return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
}

function validate(key: FieldKey, v: Values): string {
  switch (key) {
    case "email": {
      const value = v.email.trim();
      if (!value) return "Informe seu e-mail.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return "Informe um e-mail válido.";
      return "";
    }
    case "phone": {
      const d = digitsOnly(v.phone);
      if (!d.length) return "Informe seu telefone.";
      if (d.length < 10 || d.length > 11) return "Informe um telefone válido com DDD.";
      if (d.length === 11 && d.charAt(2) !== "9") return "Celular deve começar com 9 após o DDD.";
      return "";
    }
    case "correntista":
    case "consulta":
      return v[key] ? "" : "Selecione uma opção.";
    case "clinica":
      return v.clinica.trim() ? "" : "Selecione a clínica.";
    case "clinicaNome":
      return v.clinicaNome.trim() ? "" : "Informe o nome da clínica.";
  }
}

function getHubspotUtk() {
  const match = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/);
  return match ? match[1] : "";
}

function getUtms() {
  const params = new URLSearchParams(window.location.search);
  return UTM_KEYS.map((key) => ({ name: key, value: params.get(key) || "" })).filter((f) => f.value);
}

async function submitToHubspot(v: Values) {
  const fields: { name: string; value: string }[] = [];
  if (v.firstname.trim()) fields.push({ name: "firstname", value: v.firstname.trim() });
  fields.push(
    { name: "email", value: v.email.trim() },
    { name: "phone", value: "+55" + digitsOnly(v.phone) },
    { name: "correntista_banco_do_brasil", value: v.correntista },
    { name: "consulta_realizada", value: v.consulta },
    { name: "nome_da_clinicamenu", value: v.clinica.trim() },
    { name: "company", value: v.clinicaNome.trim() },
    ...getUtms(),
  );

  const hutk = getHubspotUtk();
  const context: Record<string, string> = { pageUri: window.location.href, pageName: document.title };
  if (hutk) context.hutk = hutk;

  const response = await fetch(`${HUBSPOT.endpoint}/${HUBSPOT.portalId}/${HUBSPOT.formId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields, context }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    console.error("HubSpot submit error detail:", JSON.stringify(error, null, 2));
    throw new Error(error.message || "Erro ao enviar formulário");
  }
  return response.json();
}

export default function LeadForm() {
  const [values, setValues] = useState<Values>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const setField = (key: keyof Values, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // Depois que um campo ficou inválido, revalida a cada alteração.
    if (key !== "firstname" && errors[key]) {
      setErrors((e) => ({ ...e, [key]: validate(key, next) }));
    }
  };

  const onBlur = (key: FieldKey) => {
    setErrors((e) => ({ ...e, [key]: validate(key, values) }));
  };

  const fieldProps = (key: FieldKey) => ({
    className:
      [errors[key] && key !== "phone" ? "hssc-field--invalid" : "", values[key] ? "" : "hssc-empty"]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid": errors[key] ? true : false,
    "aria-describedby": errors[key] ? `hssc-${key}-error` : undefined,
    onBlur: () => onBlur(key),
  });

  const errorText = (key: FieldKey) =>
    errors[key] ? (
      <p className="hssc-error" id={`hssc-${key}-error`}>
        {errors[key]}
      </p>
    ) : null;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: Errors = {};
    FIELD_ORDER.forEach((key) => {
      nextErrors[key] = validate(key, values);
    });
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#hssc-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      await submitToHubspot(values);
      const w = window as unknown as { fbq?: (...args: unknown[]) => void };
      if (typeof w.fbq === "function") w.fbq("track", "Lead");
      setStatus("success");
      // Pequena pausa para o pixel registrar o Lead antes de sair da página.
      window.setTimeout(() => {
        window.location.href = WHATSAPP_URL;
      }, 800);
    } catch (err) {
      console.error("HubSpot submit error:", err);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="hssc-wrap">
        <div className="hssc-success" role="status">
          <h3>Formulário enviado</h3>
          <p>Recebemos seus dados! Estamos te levando para o WhatsApp…</p>
          <p style={{ marginTop: 8 }}>
            Não abriu?{" "}
            <a href={WHATSAPP_URL} style={{ color: "#005FB9", fontWeight: 700, textDecoration: "underline" }}>
              Clique aqui para falar no WhatsApp
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="hssc-wrap">
      <form ref={formRef} className="hssc-form" onSubmit={onSubmit} noValidate>
        <div className="hssc-field">
          <label htmlFor="hssc-firstname">Nome completo</label>
          <input
            type="text"
            id="hssc-firstname"
            name="firstname"
            autoComplete="name"
            value={values.firstname}
            onChange={(e) => setField("firstname", e.target.value)}
          />
        </div>

        <div className="hssc-row">
          <div className="hssc-field">
            <label htmlFor="hssc-email">E-mail<span className="hssc-req">*</span></label>
            <input
              type="email"
              id="hssc-email"
              name="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              {...fieldProps("email")}
            />
            {errorText("email")}
          </div>

          <div className="hssc-field">
            <label htmlFor="hssc-phone">Telefone<span className="hssc-req">*</span></label>
            <div className={`hssc-phone-group${errors.phone ? " hssc-field--invalid" : ""}`}>
              <span className="hssc-ddi">+55</span>
              <input
                type="tel"
                id="hssc-phone"
                name="phone"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="(00) 00000-0000"
                required
                value={values.phone}
                onChange={(e) => setField("phone", maskPhone(e.target.value))}
                {...fieldProps("phone")}
              />
            </div>
            {errorText("phone")}
          </div>
        </div>

        <div className="hssc-row">
          <div className="hssc-field">
            <label htmlFor="hssc-correntista">
              Correntista do Banco do Brasil?<span className="hssc-req">*</span>
            </label>
            <select
              id="hssc-correntista"
              name="correntista_banco_do_brasil"
              required
              value={values.correntista}
              onChange={(e) => setField("correntista", e.target.value)}
              {...fieldProps("correntista")}
            >
              <option value="">Selecione...</option>
              <option value="Sim">Sim</option>
              <option value="Não">Não</option>
            </select>
            {errorText("correntista")}
          </div>

          <div className="hssc-field">
            <label htmlFor="hssc-consulta">Já fez a consulta?<span className="hssc-req">*</span></label>
            <select
              id="hssc-consulta"
              name="consulta_realizada"
              required
              value={values.consulta}
              onChange={(e) => setField("consulta", e.target.value)}
              {...fieldProps("consulta")}
            >
              <option value="">Selecione...</option>
              <option value="Sim">Sim</option>
              <option value="Não">Não</option>
            </select>
            {errorText("consulta")}
          </div>
        </div>

        <div className="hssc-field">
          <label htmlFor="hssc-clinica">Nome da Clínica<span className="hssc-req">*</span></label>
          <input
            type="text"
            id="hssc-clinica"
            name="nome_da_clinicamenu"
            list="hssc-clinica-list"
            autoComplete="off"
            placeholder="Digite para buscar..."
            required
            value={values.clinica}
            onChange={(e) => setField("clinica", e.target.value)}
            {...fieldProps("clinica")}
          />
          <datalist id="hssc-clinica-list">
            {CLINIC_NAMES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          {errorText("clinica")}
        </div>

        <div className="hssc-field">
          <label htmlFor="hssc-clinicaNome">Qual o nome da Clínica?<span className="hssc-req">*</span></label>
          <input
            type="text"
            id="hssc-clinicaNome"
            name="company"
            required
            value={values.clinicaNome}
            onChange={(e) => setField("clinicaNome", e.target.value)}
            {...fieldProps("clinicaNome")}
          />
          {errorText("clinicaNome")}
        </div>

        <button type="submit" className="hssc-submit" disabled={status === "sending"}>
          {status === "sending" ? "Enviando..." : "Enviar"}
        </button>
        {status === "error" && (
          <p className="hssc-submit-error" role="alert">
            Não foi possível enviar seu formulário. Tente novamente.
          </p>
        )}
      </form>
    </div>
  );
}

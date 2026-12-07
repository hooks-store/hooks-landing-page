import { useState } from "react";
import {
  analyticsConsentAvailable,
  getAnalyticsConsent,
  setAnalyticsConsent,
} from "../analytics";
import { useLanguage } from "../contexts/LanguageContext";

const messages = {
  en: {
    label: "Analytics cookies",
    description: "Allow Google Analytics to measure how people use Hooks?",
    decline: "Decline analytics",
    accept: "Allow analytics",
  },
  es: {
    label: "Cookies de analítica",
    description: "¿Permites que Google Analytics mida cómo se usa Hooks?",
    decline: "Rechazar analítica",
    accept: "Permitir analítica",
  },
};

export default function AnalyticsConsent() {
  const { locale } = useLanguage();
  const copy = messages[locale];
  const [open, setOpen] = useState(() => getAnalyticsConsent() === undefined);

  if (!analyticsConsentAvailable) {
    return null;
  }

  function saveChoice(consent: "granted" | "denied") {
    setAnalyticsConsent(consent);
    setOpen(false);
  }

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 w-fit max-w-[calc(100vw-1.5rem)] text-sm leading-normal">
      {open ? (
        <section aria-label={copy.label} className="max-w-sm rounded-xl border border-white/20 bg-slate-900 p-4 text-white shadow-lg">
          <p className="mb-3">{copy.description}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rounded-md border border-white/50 px-3 py-2" onClick={() => saveChoice("denied")}>{copy.decline}</button>
            <button type="button" className="rounded-md border border-indigo-600 bg-indigo-600 px-3 py-2" onClick={() => saveChoice("granted")}>{copy.accept}</button>
          </div>
        </section>
      ) : (
        <button type="button" className="rounded-md border border-white/20 bg-slate-900 px-2 py-1 text-xs text-white shadow-sm" onClick={() => setOpen(true)}>{copy.label}</button>
      )}
    </div>
  );
}

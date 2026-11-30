import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

const FAQS = [
  {
    q: "¿Necesito tarjeta de crédito para los 15 días gratis?",
    a: "No. Puedes crear tu cuenta y usar todas las funciones de Razoryy durante 15 días sin ingresar datos bancarios.",
  },
  {
    q: "¿Qué pasa cuando terminan los 15 días de prueba?",
    a: "Tu información se conserva intacta. Solo deberás elegir el plan que mejor se ajuste a tu negocio para seguir operando con normalidad.",
  },
  {
    q: "¿Puedo usarlo desde el celular?",
    a: "Sí. Razoryy funciona desde el navegador de cualquier celular, tablet o computador, sin necesidad de descargar nada.",
  },
  {
    q: "¿Qué pasa si necesito más empleados o sucursales de los que incluye mi plan?",
    a: "Puedes escalar tu plan en cualquier momento agregando empleados o sucursales adicionales según el crecimiento de tu negocio.",
  },
  {
    q: "¿Ofrecen ayuda si tengo dudas configurando mi local?",
    a: "Sí, todos los planes incluyen soporte activo directo con nuestro equipo por WhatsApp o correo.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Preguntas frecuentes
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Resolvemos tus dudas
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-md overflow-hidden transition-colors hover:border-white/20"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

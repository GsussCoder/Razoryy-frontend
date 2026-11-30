import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { apiClient } from "../../../services/apiClient";
import { useToast } from "../../../contexts/ToastContext";

export function ContactSection() {
  const { showSuccess, showError } = useToast();
  const [sending, setSending] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    from: "",
    message: "",
  });

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitContactForm = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      await apiClient.post("/api/v1/emails/contact", contactForm);
      showSuccess(
        "¡Mensaje enviado correctamente! \nPronto nos pondremos en contacto contigo.",
      );
      setContactForm({ name: "", from: "", message: "" });
    } catch (err) {
      showError(
        err.message ||
          "¡Ups! No se ha podido enviar el correo, inténtalo más tarde.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative pb-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 mb-4 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-medium uppercase tracking-wider">
            Contacto
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
            Contáctanos
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-xl mx-auto">
            Lleva tu negocio a otro nivel y empieza a automatizar hoy mismo.
          </p>
        </div>

        <div className="mx-auto max-w-md rounded-2xl p-6 sm:p-8 bg-slate-900/70 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/30">
          <form onSubmit={onSubmitContactForm} className="space-y-5">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Nombre
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                value={contactForm.name}
                onChange={handleContactChange}
                placeholder="Tu nombre"
                required
                disabled={sending}
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="contact-from"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="contact-from"
                type="email"
                name="from"
                value={contactForm.from}
                onChange={handleContactChange}
                placeholder="ejemplo@gmail.com"
                required
                disabled={sending}
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Mensaje
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={contactForm.message}
                onChange={handleContactChange}
                placeholder="¡Hola! Estoy interesado en automatizar mi local."
                required
                disabled={sending}
                className="w-full h-32 resize-none bg-slate-950/80 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25"
            >
              {sending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Enviar mensaje
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
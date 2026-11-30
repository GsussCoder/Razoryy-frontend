import LegalLayout from "./LegalLayout";

export default function Privacy() {
  return (
    <LegalLayout
      title="Política de Privacidad y Tratamiento de Datos"
      lastUpdated="28 de noviembre de 2026"
      alternateLink={{ href: "/terms", label: "Ver Términos y Condiciones" }}
    >
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          1. Responsable y marco legal
        </h2>
        <p>
          Razoryy se compromete a proteger la privacidad de sus usuarios en
          cumplimiento de la{" "}
          <strong className="text-white">
            Ley 1581 de 2012 y el Decreto 1377 de 2013
          </strong>{" "}
          de la República de Colombia. Para cualquier consulta o solicitud
          relacionada con tus datos personales, puedes escribirnos a{" "}
          <a
            href="mailto:clustsol@gmail.com"
            className="text-indigo-400 hover:text-indigo-300 underline"
          >
            clustsol@gmail.com
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          2. Datos que recopilamos
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-300">
          <li>
            <strong className="text-white">
              Datos del administrador y negocio:
            </strong>{" "}
            Nombre, apellidos, correo electrónico, teléfono/WhatsApp, nombre de
            la negocio, plan seleccionado y ubicación (país,
            departamento/estado y dirección si aplica).
          </li>
          <li>
            <strong className="text-white">
              Datos de clientes finales de cada negocio:
            </strong>{" "}
            Información que cada negocio registra para operar (como nombre,
            teléfono, citas e historial de servicios).
          </li>
          <li>
            <strong className="text-white">Datos técnicos:</strong>{" "}
            Información básica de sesión necesaria para mantener tu cuenta
            autenticada y segura.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          3. Rol frente a los datos de clientes finales
        </h2>
        <p>
          Respecto a los datos de los clientes finales que cada negocio ingresa
          en la plataforma,{" "}
          <strong className="text-white">
            el negocio actúa como Responsable del Tratamiento
          </strong>{" "}
          y Razoryy actúa únicamente como{" "}
          <strong className="text-white">Encargado del Tratamiento</strong>{" "}
          (proveedor tecnológico). Razoryy no vende, comparte ni utiliza los
          datos de los clientes de tu negocio para fines propios o publicitarios.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          4. Finalidad del tratamiento
        </h2>
        <p>Utilizamos los datos recopilados exclusivamente para:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
          <li>Crear, administrar y autenticar tu cuenta en Razoryy.</li>
          <li>
            Prestar las funciones de gestión de citas, barberos, sucursales y
            operaciones del sistema.
          </li>
          <li>
            Enviar notificaciones operativas y alertas del sistema (por ejemplo,
            a través de Telegram).
          </li>
          <li>
            Brindar soporte técnico, gestionar suscripciones y cumplir
            obligaciones legales.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          5. Servicios de terceros
        </h2>
        <p>
          Para el funcionamiento del sistema nos apoyamos en servicios externos
          puntuales:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-300">
          <li>
            <strong className="text-white">Telegram:</strong> Utilizado para el
            envío de notificaciones del sistema cuando el usuario lo configura.
          </li>
          <li>
            <strong className="text-white">Geolocalización:</strong> Utilizada
            de forma opcional durante el registro (solo si haces clic en
            &quot;Detectar automáticamente&quot;) para autocompletar tu país y
            departamento/estado. No rastreamos tu ubicación en segundo plano.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          6. Cookies y almacenamiento local
        </h2>
        <p>
          Razoryy utiliza únicamente almacenamiento técnico esencial (como
          tokens de sesión y preferencias básicas de interfaz) necesario para
          que puedas iniciar sesión y navegar correctamente. No utilizamos
          cookies de publicidad de terceros.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          7. Tus derechos (Habeas Data)
        </h2>
        <p>
          Como titular de tus datos personales, tienes derecho a conocer,
          actualizar, rectificar y solicitar la supresión de tu información, así
          como a revocar la autorización otorgada.
        </p>
        <p>
          Para ejercer cualquiera de estos derechos o solicitar la eliminación
          completa de tu cuenta y datos, envía un correo a{" "}
          <a
            href="mailto:clustsol@gmail.com"
            className="text-indigo-400 hover:text-indigo-300 underline"
          >
            clustsol@gmail.com
          </a>{" "}
          desde la dirección asociada a tu cuenta. Atenderemos tu solicitud en
          los plazos establecidos por la ley colombiana.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          8. Seguridad y cambios en esta política
        </h2>
        <p>
          Aplicamos medidas técnicas razonables para proteger tu información
          contra acceso no autorizado o pérdida. Si realizamos cambios
          relevantes en esta política, actualizaremos la fecha en la parte
          superior de esta página.
        </p>
      </section>
    </LegalLayout>
  );
}
import LegalLayout from "./LegalLayout";

export default function Terms() {
  return (
    <LegalLayout
      title="Términos y Condiciones de Uso"
      lastUpdated="28 de noviembre de 2026"
      alternateLink={{ href: "/privacy", label: "Ver Política de Privacidad" }}
    >
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          1. Aceptación y alcance del servicio
        </h2>
        <p>
          Razoryy es una plataforma tecnológica de gestión para barberías y
          negocios esteticos afines operada desde Colombia. Al crear una cuenta, acceder o
          utilizar el sistema, aceptas quedar vinculado por estos Términos y
          Condiciones y por nuestra{" "}
          <a
            href="/privacy"
            className="text-indigo-400 hover:text-indigo-300 underline"
          >
            Política de Privacidad
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          2. Registro y responsabilidad de la cuenta
        </h2>
        <p>
          El titular de la cuenta debe proporcionar información veraz y
          mantener la confidencialidad de sus credenciales de acceso. Eres
          responsable de toda la actividad que ocurra bajo tu cuenta y la de los
          barberos o colaboradores que habilites dentro de tu negocio.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          3. Periodo de prueba gratuita (20 días)
        </h2>
        <p>
          Al registrarte, obtienes un periodo de prueba gratuita de{" "}
          <strong className="text-white">20 días calendario</strong> para
          evaluar las funciones del plan seleccionado sin compromiso de compra.
        </p>
        <p>
          Al finalizar los 20 días sin haber activado un plan de pago, podrás
          seguir iniciando sesión en tu panel, pero{" "}
          <strong className="text-white">
            las acciones operativas del sistema quedarán deshabilitadas
          </strong>{" "}
          hasta que regularices tu suscripción. Tus datos se conservarán durante
          un periodo razonable para permitirte reactivar el servicio o solicitar
          su eliminación.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          4. Planes, pagos y política de reembolsos
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-300">
          <li>
            <strong className="text-white">Facturación:</strong> Los planes
            (Pro y Business) se abonan por mensualidad o por periodos
            adelantados, mediante los canales de pago acordados o habilitados
            por Razoryy.
          </li>
          <li>
            <strong className="text-white">Cancelación:</strong> Puedes dejar de
            renovar tu suscripción en cualquier momento sin penalizaciones. El
            acceso operativo permanecerá activo hasta finalizar el periodo ya
            pagado.
          </li>
          <li>
            <strong className="text-white">Reembolsos:</strong> Dado que
            ofrecemos 20 días de prueba gratuita para evaluar el sistema antes
            de pagar, los pagos realizados por mensualidades o periodos
            adelantados no son reembolsables, salvo en caso de fallas técnicas
            graves atribuibles a Razoryy que impidan el uso del servicio o
            cuando proceda el derecho de retracto conforme a la normativa
            colombiana vigente.
          </li>
          <li>
            <strong className="text-white">Cambios de precio:</strong> Razoryy
            podrá actualizar las tarifas de sus planes notificando previamente a
            los usuarios activos antes del siguiente ciclo de facturación.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          5. Datos de los clientes de tu negocio
        </h2>
        <p>
          Cada barbería/negocio es la única propietaria y responsable legal de los datos
          de sus clientes finales que registre en Razoryy. El negocio garantiza
          que cuenta con la autorización necesaria de sus clientes para
          almacenar su información y gestionar citas o historial dentro de la
          plataforma.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          6. Uso aceptable y disponibilidad
        </h2>
        <p>
          Queda prohibido utilizar Razoryy para actividades ilícitas, intentar
          acceder sin autorización a cuentas de terceros o afectar la
          estabilidad del sistema. Trabajamos para mantener la plataforma
          disponible de forma continua, pero no garantizamos la ausencia total
          de interrupciones por mantenimiento o fallas de terceros (como
          proveedores de internet, servidores o Telegram).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          7. Propiedad intelectual
        </h2>
        <p>
          El software, diseño, marca, logotipo y código fuente de Razoryy son
          propiedad exclusiva de su titular. Tu suscripción te otorga una
          licencia limitada, no exclusiva y revocable para usar la plataforma en
          la gestión de tu negocio.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          8. Ley aplicable y contacto
        </h2>
        <p>
          Estos términos se rigen por las leyes de la{" "}
          <strong className="text-white">República de Colombia</strong>. Si
          tienes dudas sobre estos términos, escríbenos a{" "}
          <a
            href="mailto:clustsol@gmail.com"
            className="text-indigo-400 hover:text-indigo-300 underline"
          >
            clustsol@gmail.com
          </a>
          .
        </p>
      </section>
    </LegalLayout>
  );
}
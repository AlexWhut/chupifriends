import { Link } from 'react-router';

type LegalPageKind = 'privacy' | 'terms' | 'contact';

interface LegalPageProps {
  kind: LegalPageKind;
}

const CONTACT_EMAIL = 'whutcontactoes@gmail.com';

const pages: Record<
  LegalPageKind,
  {
    title: string;
    intro: string;
    sections: { title: string; body: string[] }[];
  }
> = {
  privacy: {
    title: 'Politica de privacidad',
    intro:
      'Esta politica explica como ChupiFriends trata la informacion necesaria para operar el sitio y sus partidas.',
    sections: [
      {
        title: 'Informacion que usamos',
        body: [
          'Podemos tratar el nombre de jugador que escribes, identificadores de sesion, codigo de sala, ajustes de partida y datos tecnicos basicos necesarios para que el juego funcione.',
          'Si eliges iniciar sesion con Google, Firebase Authentication puede facilitar datos de cuenta como identificador, nombre visible y correo electronico.',
        ],
      },
      {
        title: 'Uso de Firebase y servicios de Google',
        body: [
          'El sitio usa servicios de Firebase para autenticacion, base de datos y alojamiento. Estos servicios pueden procesar identificadores, cookies o datos tecnicos para seguridad, funcionamiento y prevencion de abuso.',
          'Si se habilitan anuncios de Google AdSense, Google y sus partners pueden usar cookies, identificadores del dispositivo o tecnologias similares para medir anuncios, limitar frecuencia, prevenir fraude y, cuando corresponda, personalizar publicidad segun el consentimiento del usuario.',
        ],
      },
      {
        title: 'Cookies y consentimiento',
        body: [
          'ChupiFriends puede usar almacenamiento local, cookies o tecnologias similares para recordar idioma, mantener sesiones y operar funciones del juego.',
          'Cuando se activen anuncios, los usuarios de regiones donde aplique la normativa de consentimiento deberan poder aceptar o rechazar el uso de cookies publicitarias antes de que se usen para publicidad personalizada.',
        ],
      },
      {
        title: 'Contenido y filtros',
        body: [
          'El juego incluye filtros de intensidad y categorias para controlar que cartas pueden aparecer. Por defecto, el sitio usa una configuracion restringida para bloquear contenido mas sensible.',
          'Los usuarios deben revisar los filtros antes de jugar y usar el sitio de forma responsable.',
        ],
      },
      {
        title: 'Contacto',
        body: [
          `Para consultas de privacidad, solicitudes o dudas sobre el sitio, puedes escribir a ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
  terms: {
    title: 'Terminos de uso',
    intro:
      'Estos terminos regulan el uso de ChupiFriends como juego social de preguntas y retos.',
    sections: [
      {
        title: 'Uso del sitio',
        body: [
          'ChupiFriends se ofrece como entretenimiento. Al usarlo, aceptas hacerlo de forma legal, respetuosa y responsable.',
          'No debes usar el sitio para acosar, intimidar, exponer informacion privada de otras personas o promover actividades ilegales.',
        ],
      },
      {
        title: 'Edad y responsabilidad',
        body: [
          'El sitio no esta dirigido a menores. Si una partida incluye contenido sensible o de adultos, los participantes deben ser mayores de edad segun su jurisdiccion.',
          'Cada grupo es responsable de configurar los filtros adecuados antes de jugar y de respetar los limites de sus participantes.',
        ],
      },
      {
        title: 'Contenido del juego',
        body: [
          'Las cartas pueden variar segun idioma, filtros e intensidad. La configuracion por defecto es restringida, pero los anfitriones pueden modificar filtros bajo su responsabilidad.',
          'ChupiFriends no obliga a realizar ningun reto. Los participantes pueden pasar cualquier carta o detener la partida cuando lo necesiten.',
        ],
      },
      {
        title: 'Disponibilidad',
        body: [
          'El servicio puede cambiar, suspenderse o presentar interrupciones tecnicas. No garantizamos disponibilidad permanente ni que todas las funciones esten libres de errores.',
        ],
      },
      {
        title: 'Contacto',
        body: [`Para preguntas sobre estos terminos, escribe a ${CONTACT_EMAIL}.`],
      },
    ],
  },
  contact: {
    title: 'Contacto',
    intro:
      'Puedes contactar con ChupiFriends para dudas del sitio, privacidad, soporte o solicitudes relacionadas con el contenido.',
    sections: [
      {
        title: 'Correo',
        body: [`Email: ${CONTACT_EMAIL}`],
      },
      {
        title: 'Soporte',
        body: [
          'Incluye en tu mensaje una descripcion clara del problema, la ruta o pantalla donde ocurre y cualquier detalle que ayude a revisarlo.',
          'No envies contrasenas, codigos privados ni informacion sensible que no sea necesaria para resolver tu consulta.',
        ],
      },
      {
        title: 'Privacidad',
        body: [
          'Para solicitudes relacionadas con datos personales, indica el correo o identificador usado en el sitio y el tipo de solicitud que quieres realizar.',
        ],
      },
    ],
  },
};

export function LegalPage({ kind }: LegalPageProps) {
  const page = pages[kind];

  return (
    <div className="relative min-h-dvh overflow-hidden px-4 py-6">
      <div className="absolute inset-0 gradient-mesh" />

      <main className="relative z-10 mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-3xl flex-col">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-800/70 bg-surface-950/70 px-4 py-3 backdrop-blur">
          <Link to="/login" className="text-lg font-display font-black text-gradient-brand">
            ChupiFriends
          </Link>
          <nav className="flex flex-wrap gap-2 text-sm font-semibold">
            <Link className="rounded-lg px-3 py-2 text-surface-300 hover:bg-surface-800 hover:text-surface-50" to="/privacidad">
              Privacidad
            </Link>
            <Link className="rounded-lg px-3 py-2 text-surface-300 hover:bg-surface-800 hover:text-surface-50" to="/terminos">
              Terminos
            </Link>
            <Link className="rounded-lg px-3 py-2 text-surface-300 hover:bg-surface-800 hover:text-surface-50" to="/contacto">
              Contacto
            </Link>
          </nav>
        </header>

        <article className="rounded-2xl border border-surface-800/70 bg-surface-950/80 p-5 shadow-card backdrop-blur md:p-8">
          <p className="mb-2 text-xs font-black uppercase tracking-[0.22em] text-brand-300">
            Informacion legal
          </p>
          <h1 className="text-3xl font-display font-black text-surface-50 md:text-4xl">
            {page.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-surface-300 md:text-base">
            {page.intro}
          </p>

          <div className="mt-8 space-y-7">
            {page.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-surface-50">{section.title}</h2>
                <div className="mt-2 space-y-3">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="text-sm leading-6 text-surface-300">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-8 border-t border-surface-800 pt-5 text-xs leading-5 text-surface-500">
            Ultima actualizacion: 3 de julio de 2026.
          </p>
        </article>
      </main>
    </div>
  );
}

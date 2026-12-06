import Titulo from '@/components/Titulo'
import {
  NOMBRE_EQUIPO,
  CORREO_CONTACTO,
  ULTIMA_ACTUALIZACION,
} from '@/lib/marca'

export const metadata = { title: 'Aviso legal y privacidad' }

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-oro">
        {titulo}
      </h2>
      <div className="space-y-3 leading-relaxed text-azul-300">{children}</div>
    </section>
  )
}

export default function Legal() {
  return (
    <main className="max-w-3xl">
      <Titulo etiqueta="Información legal">Aviso legal y privacidad</Titulo>

      <Bloque titulo="Quién está detrás de esta web">
        <p>
          Esta web es un proyecto sin ánimo de lucro del equipo {NOMBRE_EQUIPO}, que
          informa de su plantilla, resultados, clasificación y estadísticas. Contacto:{' '}
          <a
            href={`mailto:${CORREO_CONTACTO}`}
            className="text-oro hover:text-oro-claro"
          >
            {CORREO_CONTACTO}
          </a>
          .
        </p>
      </Bloque>

      <Bloque titulo="Qué datos se publican">
        <p>
          De los jugadores y del cuerpo técnico se publica, siempre con su permiso: el
          apodo o nombre de pila, la fotografía, las estadísticas deportivas
          (partidos, goles, asistencias, tarjetas), las valoraciones de partido y las
          multas del bote del equipo, estas últimas con el apodo o nombre de pila. De
          la liga se muestran resultados, calendario y clasificación.
        </p>
        <p>
          No se publican los nombres y apellidos de las personas del equipo ni datos
          de jugadores de otros equipos.
        </p>
      </Bloque>

      <Bloque titulo="Qué datos se guardan sin publicarse">
        <p>
          Para gestionar los permisos, la persona responsable conserva en un registro
          interno, que no es público, los datos necesarios para ello: el nombre
          completo, las respuestas al formulario de autorización y, en el caso de los
          menores, la identidad de quien los autorizó y la fecha de nacimiento para
          saber cuándo cumplen 18 años.
        </p>
      </Bloque>

      <Bloque titulo="Base legal y conservación">
        <p>
          Los datos de las personas del equipo se publican con su consentimiento, que
          es voluntario y se pidió de forma individual para cada tipo de dato. No
          autorizar algo no tiene ninguna consecuencia para formar parte del equipo.
          El consentimiento se puede retirar en cualquier momento y los datos se
          conservan mientras la persona forme parte del equipo o hasta que lo retire.
        </p>

        <p>
          La web puede aparecer en los resultados de buscadores. Si retiras tu
          consentimiento, retiraremos tu información de la web y pediremos su
          eliminación de los buscadores, aunque estos pueden tardar en
          actualizarse.
        </p>
      </Bloque>

      <Bloque titulo="Menores de edad">
        <p>
          Cuando una persona es menor de edad, sus datos solo se publican con la
          autorización de su padre, madre o tutor legal y con el conocimiento del
          propio menor. Al cumplir 18 años se le pide su propio consentimiento.
        </p>
      </Bloque>

      <Bloque titulo="Tus derechos">
        <p>
          Puedes pedir el acceso, la rectificación o la supresión de tus datos, o
          retirar tu consentimiento, escribiendo a {CORREO_CONTACTO}. Retiraremos tu
          información de la web lo antes posible. 
        </p>
      </Bloque>

      <Bloque titulo="Visitantes, cookies y servicios de terceros">
        <p>
          Esta web no recoge datos personales de quienes la visitan, no usa cookies
          propias y no utiliza herramientas de analítica ni de publicidad.
        </p>
        <p>
          Para funcionar utiliza servicios de terceros: el alojamiento de la web
          (Netlify) y la base de datos y las imágenes (Supabase). Al visitar la
          página, estos proveedores pueden tratar datos técnicos como la dirección IP.
          Los enlaces a redes sociales y a mapas llevan a sitios externos con sus
          propias políticas de privacidad.
        </p>
      </Bloque>

      <Bloque titulo="Propiedad intelectual">
        <p>
          Los escudos y nombres de otros equipos pertenecen a sus titulares y se
          muestran solo con fines informativos. Si eres titular de algún contenido y
          quieres que se retire, escríbenos.
        </p>
      </Bloque>

      <p className="text-xs text-azul-300">
        Última actualización: {ULTIMA_ACTUALIZACION}.
      </p>
    </main>
  )
}
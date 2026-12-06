# Web para un equipo de fútbol amateur con Next.js y Supabase

## Descripción

Este proyecto consiste en el desarrollo de una aplicación web completa para un equipo de fútbol amateur, con la plantilla, el calendario, los resultados de la liga, la clasificación, las estadísticas de los jugadores y el bote de multas del equipo.

Los datos se gestionan en una base de datos PostgreSQL (Supabase) y la web los muestra automáticamente, de forma que la información se actualiza cada jornada sin necesidad de volver a publicar la aplicación.

El proyecto ha sido desarrollado como proyecto personal de desarrollo web full stack, aplicado a un caso real: el equipo del propio autor.

**Web:** [Pomperos FC](https://pomperos.netlify.app/)

## Objetivo

El objetivo principal es construir una web real, segura y fácil de mantener, que permita al equipo consultar toda su información deportiva y que se pueda actualizar de forma sencilla cada semana.

Para ello se realiza un proceso completo de desarrollo:

- Diseño del modelo de datos en PostgreSQL.
- Configuración de la seguridad de la base de datos (RLS) y del almacenamiento de imágenes.
- Desarrollo del frontend con Next.js, React y TypeScript.
- Cálculo automático de la clasificación y de las estadísticas.
- Diseño visual propio, con animaciones y efectos 3D.
- Adaptación a móvil, tablet y ordenador.
- Protección de datos personales y aviso legal.
- Pruebas, revisión de seguridad y despliegue en Netlify.

## Datos

Los datos se almacenan en Supabase y se organizan en:

- Equipos, campos y temporadas.
- Jugadores y cuerpo técnico (apodo, posición, dorsal y fotografía).
- Partidos de toda la liga (jornada, fecha, hora, campo, resultado y estado).
- Alineaciones, notas y estadísticas de cada partido del equipo.
- Multas del bote y normas del equipo.
- Histórico de temporadas anteriores y ajustes de puntos por sanciones.

Los resultados y el calendario proceden de la competición en la que participa el equipo. Los datos de las personas del equipo se publican únicamente con su consentimiento.

## Funcionalidades

### Inicio
- Portada con los escudos del próximo partido, su fecha y su hora.
- Último resultado y próximo partido del equipo.

### Plantilla
- Carrusel 3D giratorio con jugadores y cuerpo técnico, que se puede arrastrar con inercia.
- Filtros por posición.
- Al pulsar una tarjeta, la foto se expande con sus estadísticas a los lados.

### Calendario y resultados
- Calendario del equipo, con el campo y enlace a Google Maps.
- Resultados de toda la liga por jornada, con selector de jornada.
- En los partidos del equipo, una ventana con la alineación sobre un campo de fútbol 7, las notas, los goles, las asistencias y las tarjetas de cada jugador.

### Clasificación
- Calculada automáticamente a partir de los resultados.
- Soporte para sanciones de puntos y desempate por diferencia de goles y goles a favor.

### Estadísticas
- Podios de goleadores, asistentes, MVPs y porterías a cero, con el resto de jugadores en un desplegable.
- Comparador de dos jugadores: partidos, goles, asistencias, ratios por partido, MVPs, porterías a cero, nota media y tarjetas.

### Bote
- Total del bote y multas puestas.
- Resumen por jugador y multas de la última jornada.
- Normas del equipo con su importe.

## Diseño y experiencia de usuario

- Tema propio en azul oscuro y dorado, definido con variables de Tailwind CSS.
- Animaciones con CSS: aparición escalonada, zoom lento, barras de carga, escalones de los podios y borde neón con dos luces.
- Carrusel 3D con transformaciones CSS, perspectiva y giro con inercia.
- Pantalla de bienvenida y animaciones de carga personalizadas.
- Diseño responsivo adaptado a móvil, tablet y ordenador: menú de hamburguesa, portada y tarjetas con tamaños por dispositivo.
- Accesibilidad básica: etiquetas, navegación con teclado y respeto a la preferencia de menos animaciones.

## Base de datos

Tablas principales: `equipos`, `jugadores`, `cuerpo_tecnico`, `campos`, `temporadas`, `partidos`, `estadisticas`, `alineaciones`, `multas`, `normas`, `historico_temporadas` y `ajustes_puntos`.

Vistas calculadas en SQL:

- `clasificacion`: puntos, partidos, goles y diferencia por equipo y temporada.
- `totales_jugador`: totales de carrera de cada jugador.
- `estadisticas_temporada`: estadísticas por jugador y temporada.

Las imágenes se guardan en un bucket público de Supabase Storage. Los scripts de creación de las tablas no forman parte de este repositorio, ya que se gestionan en Supabase.

## Seguridad y protección de datos

- Seguridad a nivel de fila (RLS) activada en todas las tablas, solo con políticas de lectura, y permisos de escritura revocados a los usuarios anónimos.
- Tablas privadas, sin ninguna política ni permiso de lectura, donde se guardan los nombres reales, que no se publican.
- En las tablas públicas solo hay apodos o nombres de pila, y únicamente datos autorizados por cada persona (o por su tutor legal, en el caso de menores de edad).
- Sin cookies ni herramientas de analítica.
- Cabeceras de seguridad en `next.config.ts` y mensajes de error genéricos en producción.
- Registro de usuarios desactivado en Supabase y verificación en dos pasos en las cuentas de Supabase y Netlify.
- Página de aviso legal y privacidad.
- Este repositorio no contiene datos personales ni claves. El `.gitignore` excluye los archivos CSV, las hojas de cálculo, las copias y los archivos de entorno.

## Actualización de los datos

Los datos se cambian en Supabase, sin volver a publicar la web. Cada jornada se sigue este orden:

1. Resultados de la liga, marcando los partidos como jugados.
2. Alineación y notas del partido del equipo.
3. Estadísticas: altas, goles, asistencias, tarjetas, MVP y portería a cero.
4. Multas de la jornada.
5. Comprobación de la clasificación y de que los goles de los jugadores cuadran con el marcador.

## Tecnologías utilizadas

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19
- TypeScript
- Tailwind CSS v4
- Supabase (PostgreSQL, Row Level Security y Storage)
- SQL (vistas y consultas de mantenimiento)
- react-icons
- CSS 3D, animaciones y `@property`
- Netlify CLI para el despliegue
- Git y GitHub

## Estructura del proyecto

```
web-equipo/
│
├── public/
│   └── escudo del equipo
│
├── src/
│   ├── app/
│   │   ├── layout.tsx            # layout raíz, metadatos y bienvenida
│   │   ├── globals.css           # tema, animaciones y borde neón
│   │   ├── robots.ts
│   │   ├── sitemap.ts
│   │   ├── (inicio)/             # portada, con el menú sobre la imagen
│   │   └── (sitio)/              # resto de páginas, con menú y footer
│   │       ├── plantilla/
│   │       ├── calendario/
│   │       ├── resultados/
│   │       ├── clasificacion/
│   │       ├── estadisticas/     # y comparar/
│   │       ├── bote/
│   │       └── legal/
│   │
│   ├── components/               # menú, footer, carrusel, alineación,
│   │                             # comparador, borde neón, escudos...
│   └── lib/                      # supabase, consultas, datos, marca, errores
│
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
└── README.md
```

## Instalación y ejecución

Requisitos: Node.js 20 o superior y un proyecto de Supabase con las tablas creadas.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Marcosss17/web-equipo-amateur.git
cd web-equipo-amateur
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crear el archivo `.env.local` a partir del ejemplo:

```bash
cp .env.example .env.local
```

En Windows: `copy .env.example .env.local`.

Después, rellenarlo con la dirección y la clave pública de Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_publica
```

No se debe usar nunca la clave `service_role` en este proyecto. Los datos del equipo (nombre, escudo, contacto y dirección pública) se configuran en `src/lib/marca.ts`.

### 4. Ejecutar en local

```bash
npm run dev
```

La web estará disponible en `http://localhost:3000`.

### 5. Comprobar la versión de producción

```bash
npm run build
npm run start
```

## Despliegue

El despliegue se realiza en Netlify con su herramienta de línea de comandos:

```bash
netlify deploy --build            # vista previa
netlify deploy --build --prod     # producción
```

Variables de entorno necesarias en Netlify: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Proyecto

Proyecto personal de desarrollo web full stack, centrado en la creación de una aplicación completa, segura y mantenible, aplicada al ámbito del fútbol amateur.

El proyecto aborda un flujo completo de desarrollo web:

```
Diseño del modelo de datos
        ↓
Seguridad de la base de datos
        ↓
Desarrollo del frontend
        ↓
Cálculo de clasificación y estadísticas
        ↓
Diseño visual y animaciones
        ↓
Adaptación a móvil y tablet
        ↓
Protección de datos y aviso legal
        ↓
Pruebas y revisión de seguridad
        ↓
Despliegue y mantenimiento
```

## Autor

Marcos Aguilar

Proyecto personal · Desarrollo web full stack aplicado al fútbol amateur.
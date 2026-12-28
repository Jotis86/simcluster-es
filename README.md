<p align="center">
  <a href="https://republicadelsimcluster.vercel.app"><img src="public/og.png" alt="República del Simcluster. Coming soon 2027" width="720"></a>
</p>

<h1 align="center">República del Simcluster</h1>

<p align="center">
  El país ficticio de la gente de tech e IA de España en X.<br>
  Pones tu arroba, tus tuits deciden tu cargo y, en 2027, la gente te dará un ministerio.
</p>

<p align="center">
  <a href="https://republicadelsimcluster.vercel.app">Saca tu DNIA</a>
  &nbsp;·&nbsp;
  <a href="https://republicadelsimcluster.vercel.app/mapa">El mapa</a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">Contribuir</a>
  &nbsp;·&nbsp;
  <a href="SECURITY.md">Seguridad y datos</a>
</p>

<p align="center">
  <a href="https://github.com/jorgegarcelan/simcluster-es/actions/workflows/ci.yml"><img src="https://github.com/jorgegarcelan/simcluster-es/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-ffc62e?labelColor=0b5a3c" alt="Licencia MIT"></a>
</p>

Es una broma. No tiene que ver con el Gobierno de España y el DNIA no sirve para identificarse. La idea sale del [DNI open source de @alvarombt](https://x.com/alvarombt/status/2135344853630259272), que ponía «Nacionalidad: Simcluster ES».

## Pruébalo en tu ordenador

Hace falta [Node.js 24](https://nodejs.org). No hacen falta claves, no se gasta dinero y no se toca la lista real: la gente es inventada, y lo que contestan X y OpenAI, también.

```bash
git clone https://github.com/jorgegarcelan/simcluster-es.git
cd simcluster-es
npm ci
npm run dev
```

La página de espera está en [localhost:4175](http://localhost:4175) y el juego, en [localhost:4175/juego](http://localhost:4175/juego). Con `npm test` se pasan las pruebas.

## Qué hay en cada carpeta

Es una sola web hecha con [Next.js](https://nextjs.org), en JavaScript, con dos partes:

- **La página de espera**, que es lo publicado: la lista, el DNIA con tu cargo y el mapa de la gente. [Cómo funciona](lib/espera/README.md).
- **El juego**, «¿Qué ministerio le das?», que llega en 2027: se vota a la gente y sale un Gobierno. Está en `/juego` y en la web publicada todavía da 404. [Cómo funciona](lib/juego/README.md).

```
app/          las páginas y las rutas del servidor
componentes/  lo que se ve en pantalla
lib/          las reglas, los datos y lo que habla con X y con OpenAI
public/       imágenes y vídeo
desarrollo/   la gente inventada y lo que contestan X y OpenAI en local; no se publica
scripts/      herramientas de quien administra la web; no se publican
test/         las pruebas; no se publican
teaser/       el vídeo de 36 segundos, hecho con HyperFrames; no se publica
```

`app/`, `componentes/` y `lib/` se dividen en `espera` y `juego`. Lo que usan las dos, como el mapa y los nombres de las provincias, está en `lib/comun/`.

## Cómo sumarte

No hace falta programar:

- **Ponle un nombre mejor a tu provincia.** Si vives en una y su chiste es flojo, [proponlo](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=provincia.yml).
- **Cuenta qué falla o qué no se entiende**, sobre todo en el móvil. [Abre un aviso](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=fallo.yml).
- **Propón una idea** para el juego de 2027. [Escríbela aquí](https://github.com/jorgegarcelan/simcluster-es/issues/new?template=idea.yml).

Si vas a tocar código, empieza por la [guía para contribuir](CONTRIBUTING.md).

## Licencia

El código es [MIT](LICENSE). Lo que viene de otras personas conserva su licencia:

- **Mapa:** límites provinciales del Instituto Geográfico Nacional (CC BY 4.0), a través de [es-atlas](https://github.com/martgnz/es-atlas) (MIT).
- **Tipografías:** Special Gothic, Chivo Mono y Nothing You Could Do, con la [SIL Open Font License](lib/espera/fuentes/OFL.txt).
- **Música del teaser:** [«Path To Victory»](https://freesound.org/people/UNIVERSFIELD/sounds/704530), de UNIVERSFIELD (CC BY 4.0), recortada.
- **Efectos de sonido del teaser:** de Pixabay, con su [licencia](https://pixabay.com/service/license-summary/). No son MIT ni se pueden redistribuir sueltos, así que no están en el repositorio: [cómo conseguirlos](teaser/README.md).

# El juego

Todavía no está publicado. En producción, `proxy.js` contesta 404 a todo lo que cuelga de `/juego` hasta que `JUEGO` valga `abierto`. En local se abre con `npm run dev`, en <http://localhost:4175/juego>, con gente inventada que va votando. Arriba hay botones para saltar a la noche del 31 y al Gobierno, y para dejar X sin saldo.

## Cómo se juega

1. **Escribes tu arroba** y se hace tu DNIA, con tu foto, tu nombre y tu provincia. Se leen tus últimos tuits y te toca un cargo, como «Director/a General de Despliegues en Viernes», con el motivo y el tuit del que sale. Tú eliges si pone Directora, Director o Director/a. Si el cargo no te convence, hay otras dos propuestas. Lo publicas en X, pegas el enlace y el DNIA queda sellado: ya tienes escaño.
2. **Te sale la cara de alguien** y le das un ministerio. Ves qué le ha dado el resto y pasa a la siguiente persona. Sin registro.
3. **Nominas a quien falte** con su arroba. Entra en la lista con tu voto y puedes decírselo en X.
4. **Cada persona tiene su página**, `/juego/u/arroba`, con su nombramiento para publicarlo. El cargo sale de sus tuits y el ministerio se lo da la gente.
5. **El 31 de diciembre a las 20:00 se cierra.** La fecha se moverá a 2027; está en `CONFIG.cierre`. Los nueve cargos salen de uno en uno durante cinco minutos, la Presidencia la última, y cada persona ve quién la nombró.

## Dónde está cada cosa

| Carpeta | Qué hay |
|---|---|
| `app/(juego)/` | Las direcciones: cada página, las siete funciones de `juego/api/` y `estilos.css` |
| `componentes/juego/` | Lo que se ve, un componente por fichero, y el estado de la página, en `almacen.js` |
| `lib/juego/` | Las reglas, los textos, los dibujos en canvas y los datos. Nada de esto sabe de React |
| `desarrollo/juego.mjs` | La demo de local. La gente inventada está en `gente-del-juego.mjs` |
| `test/juego/` | Las pruebas |

La página no guarda nada calculado. `almacen.js` tiene lo que ha contestado el servidor y lo tuyo, que está en el navegador, y `mira`, en `vista.js`, saca de ahí todo lo demás: a quién le has votado, quién va ganando, si se ha cerrado. Un componente lo lee con `usaJuego()`.

## Enlaces

| Enlace | Qué hace |
|---|---|
| `/juego/u/arroba` | La página de una persona. En X sale con su foto y el cargo para el que va |
| `/juego?a=arroba` | Abre el juego con esa persona |
| `/juego/p/44` | La portada con la imagen de una provincia. `/juego?p=44` la abre en el mapa |
| `/juego/dnia` | El DNIA. Aquí se escribe la arroba y se sella con el tuit |
| `/juego/ideas` | El buzón de ideas para la web |
| `/juego/imagenes` | Solo en local. Vuelve a dibujar las imágenes de los enlaces |

Las direcciones se escriben siempre con `en('/dnia')`, de `config.js`, que les pone `/juego` delante.

## Qué tocar

Si no se dice otra cosa, el fichero está en esta carpeta.

| Quiero cambiar | Fichero |
|---|---|
| Dominio, cuándo se cierra, arrobas del principio, límites, moderación | `config.js` |
| Ministerios y cargos provisionales | `datos.js` |
| Nombres y chistes de las provincias | `lib/comun/provincias.js`, que también usa la página de espera |
| Cómo se reparten los cargos | `recuento.js` |
| La portada | `Portada.jsx`, `Hoy.jsx` y `Mapa.jsx`, en `componentes/juego/` |
| El juego de repartir | `Ronda.jsx`, `Reparto.jsx` y `ronda.js`, en `componentes/juego/`, y `api/votos` |
| El Gobierno y la noche del 31 | `componentes/juego/Gobierno.jsx` y `api/estado` |
| El Congreso | `componentes/juego/Congreso.jsx` |
| La página de cada persona | `componentes/juego/Persona.jsx`; lo que sale en X, en `cabecera.js` |
| Los pasos del DNIA | `Dnia.jsx`, `TuCargo.jsx` y `tramite.js`, en `componentes/juego/` |
| Leer el perfil y los tuits | `api/entrar` y `x.js` |
| Cómo se saca el cargo de los tuits | `cargo.js` |
| Los cargos hechos antes de abrir | `scripts/prepara.mjs` |
| El sello, el tuit y la retirada | `api/padron` y `jura.js` |
| Los tuits que se comparten | `tuits.js` |
| Colores, tipografía y secciones | `app/(juego)/estilos.css`; los colores de las imágenes, en `C` de `dibujo.js` |
| El sello y el DNIA | `dibujo.js` |
| El nombramiento y la foto del Gobierno | `carteles.js` |
| Las imágenes de los enlaces | `laminas.js`, y después se guardan desde `/juego/imagenes` |
| Dónde se guardan los datos | `urna.js` |

Dos cosas de CSS. Las variables van en `body`, no en `:root`. Y `font` no puede ir en la misma regla que `font-stretch`, porque Next.js las une en un `font` que el navegador descarta.

## Las reglas

- Hay un voto por navegador y persona, y se puede cambiar hasta el cierre. Nadie puede votarse.
- Cada cargo es para quien más votos tenga en él. Si alguien gana dos, se queda con uno y el otro pasa a la siguiente persona. Quien no se lleva ministerio se queda con el cargo de sus tuits, o con uno provisional si le han nominado y nunca ha escrito su arroba.
- Mientras se vota, los recuentos son públicos y quién ha votado a quién, no. Al cerrar, cada página enseña quién le dio cada ministerio: con su arroba, si había sellado su DNIA, o «sin dar su nombre».
- **Cualquiera puede escribir cualquier arroba** y ver qué cargo le toca. Eso solo sale en `/juego/u/arroba`: ni da escaño ni aparece en la portada, salvo que alguien le vote.
- **Con el tuit se sabe que la cuenta es tuya.** Tienes escaño, sales en el mapa y puedes cambiar de cargo, prometer algo y proponer nombres para las provincias. Lo que elijas antes se queda en tu navegador y se manda con el tuit.
- Para retirarse también hace falta un tuit, si no se había sellado el DNIA. Quien se retira no puede volver a ser nominado y no se le leen los tuits, aunque puede volver con otro tuit. Se borran su escaño, sus votos y los que le hayan dado.
- El Congreso no tiene tope: hay un escaño por persona.

## De la arroba al cargo

`app/(juego)/juego/api/entrar` pide a X, con la clave de la app, el perfil de esa arroba y sus últimos 10 tuits, sin contar retuits. Son públicos, así que nadie entra con su cuenta. Los tuits no se guardan: van al navegador de quien ha escrito la arroba, firmados, y vuelven para sacar el cargo. En la base de datos quedan la arroba, el nombre, la provincia, la foto y las tres propuestas.

Si no se pueden leer, porque se ha acabado el saldo o porque X falla, la web pide enlaces de hasta tres tuits. `jura.js` los lee gratis con los incrustados de X, comprueba que son de esa arroba y el cargo sale de ellos igual.

`app/(juego)/juego/api/padron` sella el DNIA. El tuit lleva un número que sale de la arroba y del navegador, y `jura.js` comprueba con los incrustados de X, que son gratis, que lo ha escrito esa cuenta y que lo lleva.

El cargo lo escribe GPT-6.1 Terra, de OpenAI, con el encargo que está en `cargo.js`. Ahí se cambia el tono y lo que queda fuera: salud, ideología, religión, familia, dinero y otras personas. Lo que contesta se revisa antes de guardarlo.

| Si pasa esto | Se hace esto |
|---|---|
| No hay clave de OpenAI, o el modelo no contesta | Se buscan temas en los tuits y se da un cargo de una lista de 20 |
| Se acaba el saldo de X, o se llega al gasto máximo que hayas puesto | Se piden los enlaces |
| Desde la misma conexión se pasa de `CONFIG.lectura.conexion` personas en un día | Se piden los enlaces |
| X falla | Se piden los enlaces, y también se puede volver a intentar |
| No hay clave de X | Se piden siempre los enlaces, y la provincia se pregunta. Lo demás funciona igual y X no cuesta nada |
| La cuenta es privada, o no tiene ni tuits ni biografía | Hay DNIA igual, con un cargo de la lista provisional |

**Cuánto cuesta.** X cobra 0,01 $ por perfil y 0,005 $ por tuit leído, así que son unos 0,06 $ por persona. GPT-6.1 Terra añade unos 0,003 $, que es lo que salió en 25 lecturas de prueba con unos diez tuits cortos cada una. Con 300 personas, unos 19 $ en total; con 1.000, unos 63 $. Quien pega los enlaces solo cuesta lo de OpenAI. Los tokens de cada cargo salen en el registro de Vercel. A cada persona se le leen los tuits una sola vez, aunque escriban su arroba varias personas. Cuántos tuits se leen se cambia en `CONFIG.lectura.tuits`, con 5 como mínimo.

**Cuánto se gasta como mucho** se decide en la consola de X: pon un límite de gasto y no actives la recarga automática. Con 20 $ se lee a unas 330 personas. La web no lleva la cuenta: cuando X dice que no queda, pide los enlaces.

En local no se gasta nada: `npm run dev` no deja salir ninguna petición a X ni a OpenAI, y contesta `desarrollo/juego.mjs` con tuits y cargos inventados.

## Los cargos hechos antes de abrir

`npm run juego:prepara` deja listos los cargos de la gente conocida. Así los ven nada más escribir su arroba, y a quien le nominen le sale el suyo en vez de uno provisional. Usa las claves de `.env` y va en tres pasos:

```bash
npm run juego:prepara -- lista una_arroba --gasta 5   # a quién sigue esa cuenta; con --seguidores, quién la sigue
npm run juego:prepara -- lee --gasta 8              # hasta 10 tuits de la última semana de cada persona, y su cargo
npm run juego:prepara -- sube --ya                  # los guarda en la web
```

- **Entre paso y paso se revisa.** El primero deja la gente en `.data/1-gente.txt` y el segundo, los cargos en `.data/2-cargos.txt`. Se borran las líneas que sobren y se cambia lo que haga falta. En el primero también se pueden añadir arrobas a mano, y con eso basta: el paso `lista` es opcional.
- **`--gasta` es lo máximo que se gasta en X**, en dólares. Sin él, y sin `--ya` en el último, solo se explica lo que se haría. `lista` sin `--gasta` cuesta 0,01 $, porque mira cuánta gente es.
- **Cada persona de la lista cuesta 0,01 $** y cada tuit, 0,005 $. Si se corta, se repite la orden y sigue sin volver a pagar.
- **En la lista solo queda quien parece de la comunidad**, por la biografía y la ubicación. El filtro se cambia en `pinta`, en `scripts/prepara.mjs`. Quien ha escrito menos de tres tuits en la semana se queda sin cargo hasta que entre.
- **Con `lee --ya`** salen los cargos de quien ya tenga los tuits en `.data/comunidad.json`, vengan de donde vengan. No hace falta la clave de X.
- **`sube` guarda donde digan las claves de Upstash de `.env`**; sin ellas, en `.data/pais.json`. Nadie sale en el mapa ni en la lista por esto. Quien ya tenía cargo o se ha retirado se queda como está.

Los ficheros de `.data` llevan biografías y algún tuit. Ni Git ni Vercel los suben.

## Contra las trampas

Votar sin registro las facilita. Lo que hay es un voto por navegador y, desde la misma conexión y al día, 12 votos a una misma persona, 2.000 en total y 40 nominaciones. Se cambia en `CONFIG.votos`. En un meetup con mucha gente en la misma wifi, sube `persona`. No se guarda ninguna IP, solo un hash.

## La gente del principio

Con la lista vacía no hay juego. Pon 30 o 40 arrobas en `CONFIG.semillas`, de gente a la que le vaya a hacer gracia. Entran solas en la primera visita.

## Las fotos

Son las del perfil de X. Al leer una arroba se guarda la suya. Las de la gente nominada a la que nadie ha leído las pide `/juego/api/foto` una vez a [unavatar.io](https://unavatar.io), y las guarda 28 días. Gratis da 25 fotos nuevas al día para toda la web. Con `UNAVATAR_KEY` da 50, y después cobra 0,01 $ por foto; `CONFIG.fotos.tope` limita cuántas se piden al día. Sin cupo, las pide el navegador de quien mira, que tiene otras 25. Mientras tanto sale la inicial, o un busto grabado en grande.

A cambio, Unavatar pide un enlace, que está en el pie. La foto se borra cuando alguien se retira y puede tardar un día en desaparecer de la caché. A las arrobas `demo_` no se les pide foto.

## El buzón de ideas

En `/juego/ideas` cualquiera cuenta qué añadiría o qué quitaría, sin empadronarse. No se publica. Las cuentas de `moderacion` que hayan confirmado su arroba lo leen en esa misma página y pueden borrar. La arroba es opcional: si alguien escribe la de otra persona, sale «sin comprobar».

En lo que escribe la gente no se admiten enlaces y hay límites de longitud, pero hace falta alguien que mire. Las cuentas de `moderacion` pueden quitar nombres de provincias desde el mapa y a personas desde su página.

## Abrirlo

1. Pon la fecha nueva en `CONFIG.cierre`, el dominio en `CONFIG.url` y la gente del principio en `CONFIG.semillas`.
2. Conecta una base Redis de Upstash al proyecto desde el Marketplace de Vercel. Añade sola `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
3. Crea `URNA_SAL` con un texto aleatorio. Con ella se calcula el hash de las IP y de las claves de cada navegador. No la cambies después: la gente perdería sus votos y su escaño.
4. Crea una app en [console.x.com](https://console.x.com), compra créditos, pon un límite de gasto y guarda en Vercel su «Bearer Token» como `X_BEARER_TOKEN`. No hace falta configurar OAuth ni direcciones de vuelta.
5. Crea una clave en [platform.openai.com](https://platform.openai.com/api-keys), con saldo en la cuenta, y guárdala en Vercel como `OPENAI_API_KEY`. El modelo está en `CONFIG.lectura`. OpenAI no entrena con lo que se le manda, pero puede retenerlo hasta 30 días para vigilar abusos: son la biografía y los tuits, sin la arroba.
6. Para que salgan todas las fotos, crea una clave en [unavatar.io](https://unavatar.io) y guárdala como `UNAVATAR_KEY`.
7. Pon `JUEGO` a `abierto`. Si además quieres quitar `/juego` de las direcciones, deja `RAIZ` vacío en `config.js` y mueve las carpetas de `app/(juego)/juego/` a `app/(juego)/`, en el sitio de las de la página de espera.

No hay tareas programadas: el Gobierno sale con la primera visita después del cierre. `JURA_DE_PEGA`, `CIERRE`, `ESCRUTINIO` y `URNA_FICHERO` son solo para la demo. No las pongas en Vercel.

## El mapa

`npm run geo` genera `lib/comun/geo.js` a partir de los datos de Escaño Abierto: límites provinciales del Instituto Geográfico Nacional (CC BY 4.0), a través de es-atlas.

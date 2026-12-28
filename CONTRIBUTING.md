# Contribuir

Las instrucciones para arrancar están en el [README](README.md#pruébalo-en-tu-ordenador). Cómo funciona cada parte y qué fichero hay que tocar: [la página de espera](lib/espera/README.md) y [el juego](lib/juego/README.md).

Si el cambio es pequeño, manda la PR directamente. Si añade una función o cambia cómo se juega, abre antes una propuesta para no trabajar en balde.

## Cómo mandar un cambio

1. Haz un fork y crea una rama desde `main`.
2. Haz el cambio, una sola cosa por PR.
3. Pasa `npm test` y `npm run build`. Si arreglas un fallo o añades un comportamiento, añade su prueba.
4. Si se ve en pantalla, míralo en un móvil (375 px) y en un ordenador, y pon capturas del antes y el después.
5. Abre la PR y cuenta qué cambia y cómo lo has comprobado.

Nadie sube nada directamente a `main`. Una PR se fusiona cuando:

1. El check `check` está en verde y la rama está al día con `main`.
2. Todos los comentarios están resueltos: arreglados o contestados con un motivo.
3. @jorgegarcelan la ha aprobado. Si después subes más cambios, hace falta otra aprobación.

Cada PR entra en `main` como un solo commit con su título, y la web se publica sola en ese momento.

Los títulos van en español y dicen qué hace el cambio: «Añade…», «Arregla…», «Quita…».

## Código

- Next.js y React, en JavaScript. Sin dependencias nuevas, salvo que no haya otra forma razonable.
- Las claves solo se usan en el servidor: en las rutas (`route.js`) y en lo que importan de `lib/`. Nada de lo que llega del navegador se da por bueno.
- `'use client'` solo donde haga falta: si un componente no guarda estado ni escucha al navegador, que se quede en el servidor.
- Los estilos van en CSS Modules, al lado de su componente. No juntes `font:` y `font-stretch:` en la misma regla: al compilar se unen y el navegador descarta el resultado.
- Una función que cueste dinero, por OpenAI o por X, necesita un tope por conexión y una prueba de ese tope.
- Si algo falla, se dice. No se inventa un cargo ni se enseña una lista vacía como si no hubiera nadie.
- Los comentarios explican por qué, no qué hace la línea.
- El mapa, los retratos y los nombres de las provincias están en `lib/comun/` y los usan las dos partes. Si los cambias, mira las dos.

## Diseño

Tiene que parecer la web de una presidencia que se toma en serio una broma: bandera, mapa, sellos y papeles oficiales.

- Los colores y las tipografías del juego están en `app/(juego)/estilos.css`; los de la página de espera, en `app/(espera)/estilos.css`. Colores planos y esquinas rectas; sin degradados ni brillos.
- El amarillo es solo para lo que se pulsa, y hay un botón amarillo por pantalla.
- Cada función nueva tiene que cambiar algo que se vea: en tu DNIA, en el mapa o en el Gobierno.
- Los textos son cortos y suenan a persona. El humor está en los nombres y en los cargos, no en explicar el chiste.

## Bromas y personas

Aquí sale gente de verdad, con su arroba y su foto. Las bromas van de costumbres de tecnología y se hacen con cariño.

- Quedan fuera la salud, el cuerpo, la edad, la ideología, la religión, la sexualidad, la familia, el dinero y los malos momentos.
- No supongas el género de nadie: «Director/a General».
- En el código, las pruebas, las capturas y las propuestas, usa gente inventada (`ana`, `demo_lola`). No subas arrobas, tuits ni fotos de otras personas.
- Quien pide salir, sale.

## Si usas un agente

[AGENTS.md](AGENTS.md) tiene las instrucciones para Claude Code, Codex y compañía. Di en la PR qué ha hecho el agente y revisa el cambio antes de mandarlo: lo firmas tú.

# El teaser

El vídeo de 36 segundos que se ve en la página de espera. Está hecho con [HyperFrames](https://github.com/heygen-com/hyperframes): cada escena es un HTML de `compositions/`, y `index.html` las monta en orden.

```bash
cd teaser
npm run sonidos  # la primera vez: copia los efectos de sonido, que no están en el repositorio por su licencia
npm run dev      # vista previa
npm run check    # avisa de errores antes de renderizar
npm run render   # crea el MP4
```

- [SPEC.md](SPEC.md): qué cuenta cada plano, con sus tiempos y colores.
- [STORYLINES.md](STORYLINES.md): las historias que se barajaron.
- [REVIEW.md](REVIEW.md): qué se revisó y de dónde salen la música y los sonidos.

El vídeo final es `renders/simcluster-teaser.mp4`. La página lleva una versión más ligera, `public/teaser.mp4`.

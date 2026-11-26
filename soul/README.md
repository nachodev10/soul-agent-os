# Soul Agent OS

El agente de tu negocio: trabaja en sitios web reales, prepara tus llamadas, persigue facturas y pide permiso antes de actuar.

## Cómo abrirlo

Necesitas Node 24 y pnpm.

```bash
pnpm install
pnpm dev
```

Abre la dirección que muestra la terminal.

## Cómo está armado

Toda la identidad de Soul vive en la carpeta `soul/`:

| Archivo                       | Qué es                                                             |
| ----------------------------- | ------------------------------------------------------------------ |
| `soul/brand.json`             | Nombre, logo en texto y colores de la barra del navegador          |
| `soul/theme.css`              | El tema visual: cielo, tarjetas esmeriladas, tipografías           |
| `soul/fonts/`, `soul/assets/` | Tipografías e íconos                                               |
| `soul/apply.mjs`              | Aplica la marca sobre el código base                               |
| `soul/sync.sh`                | Trae la última versión del código base y vuelve a aplicar la marca |

No edites archivos fuera de `soul/`: cada actualización los reemplaza. Si algo debe cambiar, cámbialo en `soul/` y corre `node soul/apply.mjs`.

## Actualizar

```bash
soul/sync.sh
```

En GitHub, el flujo `Soul sync` lo hace todos los días a las 06:00 UTC y publica el resultado en `main`. Si `apply.mjs` avisa que un punto «ya no coincide», el código base cambió en ese lugar: revisa el archivo que nombra y ajusta `soul/apply.mjs`.

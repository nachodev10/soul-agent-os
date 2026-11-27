<p align="center">
  <img src="soul/assets/logo.png" width="72" alt="" />
</p>

<h1 align="center">Soul Agent OS</h1>

<p align="center">
  <b>El agente de tu negocio.</b><br />
  Cobra facturas, responde reseñas y prepara tus reportes. Corre en tu equipo, con el modelo que elijas, y te pide permiso antes de actuar.
</p>

<p align="center">
  <a href="#instalar">Instalar</a> ·
  <a href="#qué-hace">Qué hace</a> ·
  <a href="#cómo-está-armado">Cómo está armado</a> ·
  <a href="#mantenerlo-al-día">Mantenerlo al día</a>
</p>

---

## Qué hace

Soul es un agente con su propio computador. Hace el trabajo repetitivo de tu negocio y te trae lo delicado listo para aprobar.

|                                  |                                                                                                            |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Pide permiso antes de actuar** | Revisa cada acción contra lo que le pediste y tus reglas. Si no está cubierta, te pregunta.                |
| **Tiene su propio computador**   | Usa un navegador en un computador privado, aparte del tuyo. Puedes mirar lo que hace y tomar el control.   |
| **Tus claves, en la bóveda**     | Guarda contraseñas, códigos y tarjetas cifrados. El agente las usa para iniciar sesión, pero nunca las ve. |
| **Recuerda lo que le dices**     | Ves, editas u olvidas cada nota, junto al mensaje de donde salió.                                          |
| **Vigila por ti**                | Tareas programadas que solo te avisan cuando algo cambia.                                                  |
| **Una sola conversación**        | La app, el navegador, WhatsApp y Telegram muestran la misma conversación.                                  |

Algunos trabajos para delegar: cobrar facturas atrasadas, responder reseñas, armar el reporte semanal, ordenar el papeleo de fin de mes, cotizar con proveedores y pasar a tareas lo que llega por correo y Slack.

## Instalar

### En tu Mac

1. Descarga [**soul-agent-os-arm64.dmg**](https://github.com/nachodev10/soul-agent/releases/latest/download/soul-agent-os-arm64.dmg) desde el [repositorio público](https://github.com/nachodev10/soul-agent).
2. Ábrelo y arrastra **Soul Agent OS** a Aplicaciones.
3. Abre la app. Si macOS muestra un aviso, ve a **Configuración del Sistema → Privacidad y seguridad** y elige **Abrir igualmente**. Solo se pide una vez.
4. Elige su modelo: tu plan de ChatGPT, la clave de tu proveedor de IA o un modelo local como Ollama.

Necesitas macOS 14 o posterior, en un Mac con chip de Apple, y unos 20 GB libres. El instalador pesa unos 500 MB; la primera vez que lo abres, descarga su computador privado, de unos 1,7 GB.

### En un servidor

Para que trabaje todo el día, aunque apagues tu computador. Necesitas Docker con Compose y unos 8 GB de memoria.

```bash
git clone https://github.com/nachodev10/soul-agent-os.git
cd soul-agent-os/deployment/self-host
sh setup.sh
docker compose up -d --build --wait
```

`setup.sh` crea las claves privadas del servidor en `.env` sin mostrarlas.

### Para desarrollar

Necesitas Node 24 o posterior, pnpm y Docker.

```bash
pnpm install
pnpm dev
```

Abre la dirección que muestra la terminal.

## Preguntas frecuentes

**¿Cuánto cuesta?** Soul es gratis. Pagas solo el modelo de IA que uses, directo a tu proveedor. Un modelo local no tiene costo por consulta.

**¿Dónde quedan mis datos?** En el computador o servidor donde corre Soul. Tu proveedor de IA recibe lo que hace falta para cada tarea. Cuando conectas apps como Gmail o Slack, esos datos pasan por el servicio que las conecta.

**¿Funciona con el computador cerrado?** En el Mac trabaja mientras la app está abierta o en la barra de menú. Para que trabaje siempre, instálalo en un servidor.

## Cómo está armado

Todo lo propio de Soul vive en la carpeta [`soul/`](soul). El resto del repositorio es el código base, que se actualiza solo.

| Archivo                                                    | Qué es                                                                |
| ---------------------------------------------------------- | --------------------------------------------------------------------- |
| [`soul/brand.json`](soul/brand.json)                       | Nombre, logo en texto, colores y repositorio                          |
| [`soul/theme.css`](soul/theme.css)                         | El tema visual: cielo, tarjetas esmeriladas y tipografías             |
| [`soul/standalone.css`](soul/standalone.css)               | El mismo estilo para las páginas sueltas (inicio de sesión, conexión) |
| [`soul/fonts/`](soul/fonts), [`soul/assets/`](soul/assets) | Tipografías e íconos                                                  |
| [`soul/apply.mjs`](soul/apply.mjs)                         | Aplica la marca sobre el código base                                  |
| [`soul/sync.sh`](soul/sync.sh)                             | Trae la última versión del código base y vuelve a aplicar la marca    |
| [`soul/build-mac.sh`](soul/build-mac.sh)                   | Arma la app de Mac y su instalador `.dmg`                             |
| [`soul/build-windows.mjs`](soul/build-windows.mjs)         | Arma el instalador de Windows (corre en GitHub)                       |
| [`soul/publish.sh`](soul/publish.sh)                       | Publica la web y el instalador en el repositorio público              |
| [`soul/site/`](soul/site)                                  | La página web de Soul                                                 |

**Regla de oro:** no edites archivos fuera de `soul/`. Cada actualización los reemplaza. Si algo debe cambiar, cámbialo en `soul/` y corre:

```bash
node soul/apply.mjs
```

## Perfil del negocio

Soul guarda los datos de tu negocio en una página propia, la segunda del menú izquierdo: nombre y descripción, datos legales, ubicación, contacto, horarios y políticas, y hasta 30 fotos (JPEG, PNG o WebP, de hasta 10 MB cada una). Tú los editas y guardas. Si alguien más cambió el perfil mientras editabas, Soul te avisa y te deja recargar.

Con «Ask Soul to fill it in», el agente revisa tu web, tu ficha pública en el mapa y tus redes, y propone cambios. Cada cambio del agente, en campos o fotos, te pide aprobación. La tarjeta resume el cambio propuesto y marca los campos que escribiste tú. Después de aprobar, ves los valores completos en la página del negocio. Los datos legales que propone deben citar la página de donde salen. Nada de una página web llega a la memoria del agente sin tu aprobación. Al guardar, Soul deja una nota corta en su memoria (`about/business`), sin el número de identificación fiscal ni el representante legal.

El código vive en [`soul/features/business-profile/`](soul/features/business-profile): `shared.ts`, `server.ts`, `agent.ts`, `page.tsx`, `page.css`, `SKILL.md`, `hooks.mjs` y sus pruebas. `soul/apply.mjs` copia esos archivos a `src/` y `tests/`, y `hooks.mjs` inserta una línea en cada archivo del código base que debe conocerlos: `src/server/composition.ts`, `src/runtime/tools.ts`, `src/server/action-presentation.ts`, `src/web/lib/navigation.ts`, `src/web/app.tsx` y `src/web/main.tsx`. Cada línea se ubica con un ancla, un texto del archivo original.

Si una actualización mueve un ancla, `node soul/apply.mjs` termina con error y nombra el archivo, `soul/sync.sh` deja todo como estaba y GitHub te avisa por correo. Abre ese archivo, busca dónde quedó el texto y corrige el ancla en `soul/features/business-profile/hooks.mjs`. Luego corre `node soul/apply.mjs`.

## Mantenerlo al día

**El código y la web:** el flujo [Soul sync](../../actions/workflows/soul-sync.yml) corre todos los días a las 06:00 UTC. Trae la última versión del código base, aplica la marca y publica el resultado en `main`. Para correrlo a mano:

```bash
soul/sync.sh
```

Si un día la actualización cambia algo justo donde va la marca, la sincronización se detiene, deja todo como estaba y GitHub te avisa por correo con el archivo que hay que revisar.

**La app de Mac:** no se actualiza sola. Cuando haya una versión nueva, arma el instalador y publícalo:

```bash
INSTALL=0 soul/build-mac.sh
RELEASE=1 soul/publish.sh
```

Sin `INSTALL=0`, `build-mac.sh` también instala la versión nueva en tu Mac.

**La app de Windows:** se arma en GitHub con el flujo [Soul Windows](../../actions/workflows/soul-windows.yml), que también corre con cada cambio en ese flujo o en `soul/build-windows.mjs`. Descarga el instalador oficial `nod-Setup-x64.exe`, se detiene si su firma no es válida o no es de n8n GmbH, y lo abre con 7-Zip. Adentro, `resources\app` es la app (una carpeta, sin `app.asar`), `resources\engine` es el motor y el ícono va dentro de `nod.exe`. El flujo reemplaza esos archivos por los de Soul, cambia el ícono y el nombre de `nod.exe`, arma `soul-agent-os-setup-x64.exe` y lo prueba: lo instala, lo abre 20 segundos y lo desinstala. Todavía no publica el instalador.

## La web y el repositorio público

La web está en español, inglés y portugués. Vive en [`soul/site/`](soul/site) y se publica en el repositorio público [nachodev10/soul-agent](https://github.com/nachodev10/soul-agent), que la sirve en **https://nachodev10.github.io/soul-agent/**. Ese repositorio solo tiene la web, su README en los tres idiomas, la licencia y los instaladores. El código queda privado aquí.

| Archivo                                                                                                                      | Qué es                                                     |
| ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [`soul/site/i18n/es.json`](soul/site/i18n/es.json), [`en.json`](soul/site/i18n/en.json), [`pt.json`](soul/site/i18n/pt.json) | Todos los textos, uno por idioma                           |
| [`soul/site/src/head.tpl`](soul/site/src/head.tpl), [`body.tpl`](soul/site/src/body.tpl)                                     | La plantilla de la página. Los textos van como `{{clave}}` |
| [`soul/site/src/styles.css`](soul/site/src/styles.css), [`main.js`](soul/site/src/main.js)                                   | El diseño y las animaciones                                |
| [`soul/site/build.mjs`](soul/site/build.mjs)                                                                                 | Genera una página por idioma en `soul/site/dist/`          |
| [`soul/site/build.test.mjs`](soul/site/build.test.mjs)                                                                       | Las pruebas de la web                                      |

**Cómo funciona el idioma:** cada idioma tiene su propia página: `/` en español, `/en/` y `/pt/`. La primera vez que alguien entra a la portada, se abre en el idioma de su navegador. Si elige otro con el selector, la web lo recuerda. Los buscadores ven las tres versiones y saben cuál es cuál.

**Para cambiar un texto:** edítalo en los tres archivos de `i18n/`. Si agregas una clave a un idioma y no a los otros, las pruebas fallan y te dicen cuál falta.

**Para agregar un idioma:** copia `es.json` con el código del idioma nuevo (por ejemplo `fr.json`), tradúcelo y agrega el código a `languages` en `build.mjs`.

**Para probar y ver la web en tu computador:**

```bash
node --test soul/site/build.test.mjs
node soul/site/build.mjs
python3 -m http.server 4320 -d soul/site/dist
```

Abre http://localhost:4320. Las pruebas revisan que los tres idiomas tengan los mismos textos, que ninguno quede sin traducir, que todos los enlaces e imágenes existan, que la redirección por idioma funcione y que la página esté bien armada. También corren en GitHub con cada cambio en `soul/site/`.

**Lovable:** la web también está publicada en Lovable, en **https://soul-agent-os.lovable.app**, proyecto [Soul Agent OS](https://lovable.dev/projects/e20c6783-1dd6-46e7-897f-1347adc1f3fc). Ese servidor no reconoce las direcciones cortas `/en/` y `/pt/`, así que esa versión usa `/en/index.html` y `/pt/index.html` como direcciones oficiales. Para generarla:

```bash
SOUL_SITE_URL=https://soul-agent-os.lovable.app/ SOUL_CLEAN_URLS=0 node soul/site/build.mjs
```

Después, sube a Lovable los archivos que cambiaron en `soul/site/dist/` y pídele a su agente que los reemplace tal cual. Si alguien abre `/en/` o `/pt/` y el servidor le entrega la portada, la portada lo envía sola a la página del idioma correcto.

**Para publicar:**

```bash
soul/publish.sh
```

`publish.sh` corre las pruebas antes de publicar. Si alguna falla, no publica nada.

## Licencia

Código abierto bajo la licencia Apache 2.0. Ver [LICENSE](LICENSE), [NOTICE](NOTICE) y [MODIFICATIONS.md](MODIFICATIONS.md).

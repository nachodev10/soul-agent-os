// Diccionario de la traducción al español, por archivo de upstream.
// Ver hooks.mjs para el formato de cada par.

const verbs = `const spanishVerbs: Record<string, string> = {
  Accept: 'Aceptar',
  Add: 'Añadir',
  Approve: 'Aprobar',
  Archive: 'Archivar',
  Book: 'Reservar',
  Buy: 'Comprar',
  Cancel: 'Cancelar',
  Change: 'Cambiar',
  Comment: 'Comentar',
  Continue: 'Continuar',
  Create: 'Crear',
  Decline: 'Rechazar',
  Delete: 'Eliminar',
  Download: 'Descargar',
  Edit: 'Editar',
  Forward: 'Reenviar',
  Invite: 'Invitar',
  Mark: 'Marcar',
  Merge: 'Fusionar',
  Move: 'Mover',
  Open: 'Abrir',
  Order: 'Pedir',
  Pause: 'Pausar',
  Pay: 'Pagar',
  Post: 'Publicar',
  Publish: 'Publicar',
  Remove: 'Quitar',
  Reply: 'Responder',
  Run: 'Ejecutar',
  Save: 'Guardar',
  Schedule: 'Programar',
  Send: 'Enviar',
  Share: 'Compartir',
  Submit: 'Enviar',
  Trash: 'Eliminar',
  Update: 'Actualizar',
  Upload: 'Subir',
  Use: 'Usar',
};

function spanishVerb(verb: string) {
  return Object.hasOwn(spanishVerbs, verb) ? spanishVerbs[verb]! : verb;
}

`;

const profileLabels = `const spanishLabels: Record<string, string> = {
  'Mostly work': 'Sobre todo trabajo',
  'Mostly personal life': 'Sobre todo vida personal',
  'Both': 'Ambos',
  'I run my own business': 'Tengo mi propio negocio',
  'Freelance or consulting': 'Freelance o consultoría',
  'Agency': 'Agencia',
  'Engineering': 'Ingeniería',
  'Product or design': 'Producto o diseño',
  'Sales, marketing or ops': 'Ventas, marketing u operaciones',
  'Manager or executive': 'Gerencia o dirección',
  'Student': 'Estudiante',
  'Not working right now': 'Sin trabajo por ahora',
  'For me': 'Para mí',
  'For my clients': 'Para mis clientes',
  'Just me': 'Solo yo',
  '101–1,000': '101–1.000',
  'More than 1,000': 'Más de 1.000',
  'Stay on top of email and Slack': 'Estar al día con el correo y Slack',
  'Manage my calendar': 'Gestionar mi calendario',
  'Prep my meetings and day': 'Preparar mis reuniones y mi día',
  'Handle bookings and errands online': 'Hacer reservas y trámites en línea',
  'Research things for me': 'Investigar cosas por mí',
  'Take care of recurring tasks': 'Encargarse de tareas recurrentes',
};

function spanishLabel(text: string) {
  return Object.hasOwn(spanishLabels, text) ? spanishLabels[text]! : text;
}

`;

export const spanish = {
  // Navegación
  'src/web/lib/navigation.ts': [
    ["label: 'Scheduled'", "label: 'Programadas'"],
    ["label: 'Channels'", "label: 'Canales'"],
    ["label: 'Usage'", "label: 'Uso'"],
    ["label: 'Vault'", "label: 'Bóveda'"],
  ],
  'src/shared/app-pages.json': [
    ['"/tasks": "Scheduled"', '"/tasks": "Programadas"'],
    ['"/channels": "Channels"', '"/channels": "Canales"'],
    ['"/usage": "Usage"', '"/usage": "Uso"'],
    ['"/vault": "Vault"', '"/vault": "Bóveda"'],
  ],
  'src/web/components/sidebar.tsx': [
    ["'More than 99 unread messages'", "'Más de 99 mensajes sin leer'"],
    ['`${unreadCount} or more unread messages`', '`${unreadCount} o más mensajes sin leer`'],
    ["'Checking unread messages'", "'Revisando mensajes sin leer'"],
    [
      "`${unreadCount} unread ${unreadCount === 1 ? 'message' : 'messages'}`",
      "`${unreadCount} ${unreadCount === 1 ? 'mensaje sin leer' : 'mensajes sin leer'}`",
    ],
    ["'waiting for you'", "'esperándote'"],
    ["'Soul is working'", "'Soul está trabajando'"],
    ["'Switch to light theme'", "'Cambiar a tema claro'"],
    ["'Switch to dark theme'", "'Cambiar a tema oscuro'"],
    ["'Light theme' : 'Dark theme'", "'Tema claro' : 'Tema oscuro'"],
    ['aria-label="Sidebar"', 'aria-label="Barra lateral"'],
    ['aria-label="Main navigation"', 'aria-label="Navegación principal"'],
    ['aria-label="Navigation menu"', 'aria-label="Menú de navegación"'],
    ['aria-label="Sections"', 'aria-label="Secciones"'],
    ['<span>Settings</span>', '<span>Ajustes</span>'],
    ['content="Settings"', 'content="Ajustes"'],
    ['aria-label="Settings"', 'aria-label="Ajustes"'],
    ['<span className="nav-label">Settings</span>', '<span className="nav-label">Ajustes</span>'],
  ],

  // Aprobaciones
  'src/web/components/action-card.tsx': [
    [
      'type Answer = (approved: boolean',
      `${verbs}type Answer = (approved: boolean`,
      'spanishVerbs',
    ],
    [
      'Only the start is shown. The rest is included too.',
      'Solo se muestra el inicio. El resto también se incluye.',
    ],
    ["'This can no longer be answered here.'", "'Esto ya no se puede responder aquí.'"],
    [
      "'Your answer could not be sent. Try again.'",
      "'No se pudo enviar tu respuesta. Inténtalo de nuevo.'",
    ],
    ["'Sending…'", "'Enviando…'"],
    ["'Working…'", "'Trabajando…'"],
    ["? 'Sent'", "? 'Enviado'"],
    [": 'Done'", ": 'Hecho'"],
    ["? 'Cancelled'", "? 'Cancelado'"],
    ["'Not run'", "'No se ejecutó'"],
    ["'Expired'", "'Vencido'"],
    ['May have run', 'Puede que se haya ejecutado'],
    [
      "{app || 'The app'} didn’t confirm it, and Soul won’t retry it. Check {app || 'the app'}{' '}\n        before trying again.",
      "{app || 'La app'} no lo confirmó y Soul no lo reintentará. Revisa {app || 'la app'} antes de\n        volver a intentarlo.",
    ],
    ["? 'No' : 'Cancel')", "? 'No' : 'Cancelar')"],
    ["'Skip this step', 'Stop the task'", "'Omitir este paso', 'Detener la tarea'"],
    ["'Stopping…'", "'Deteniendo…'"],
    ['aria-label="Your answer"', 'aria-label="Tu respuesta"'],
    ["? 'Task stopped'", "? 'Tarea detenida'"],
    [
      "const verb = approval.title.split(' ')[0] || 'Approve';\n",
      "const verb = approval.title.split(' ')[0] || 'Approve';\n  const verbLabel = spanishVerb(verb);\n",
      'const verbLabel',
    ],
    ['onClick={() => void answer(true, verb)}', 'onClick={() => void answer(true, verbLabel)}'],
    [
      '              {verb}\n            </Button>',
      '              {verbLabel}\n            </Button>',
    ],
    [
      '/^(delete|remove|trash)\\b/i.test(verb)',
      '/^(delete|remove|trash|eliminar|quitar)\\b/i.test(verb)',
    ],
    ["sends={verb === 'Send'}", "sends={verb === 'Send' || verb === 'Enviar'}"],
    [
      'label="Waiting for a security code" title="Card security code"',
      'label="Esperando un código de seguridad" title="Código de seguridad de la tarjeta"',
    ],
    [
      'Send the 3- or 4-digit code from your card by itself in the message box.',
      'Envía solo el código de 3 o 4 dígitos de tu tarjeta en el cuadro de mensaje.',
    ],
  ],
  'src/server/action-presentation.ts': [
    ["'Continue in the browser'", "'Continuar en el navegador'"],
    ["'Use a saved sign-in'", "'Usar un inicio de sesión guardado'"],
    ["'Change spending limits'", "'Cambiar los límites de gasto'"],
    ["'Send a bug report to the Soul team'", "'Enviar un reporte de error al equipo de Soul'"],
    ["'Change the model'", "'Cambiar el modelo'"],
    ["'Change Soul settings'", "'Cambiar los ajustes de Soul'"],
    ["'Pause a schedule'", "'Pausar una tarea programada'"],
    ["'Create a schedule'", "'Crear una tarea programada'"],
    ["'Change a schedule'", "'Cambiar una tarea programada'"],
    ["'Change memory'", "'Cambiar la memoria'"],
    ["'Change your rules'", "'Cambiar tus reglas'"],
    ["'Change a Soul setting'", "'Cambiar un ajuste de Soul'"],
    ["'Delete an email permanently'", "'Eliminar un correo para siempre'"],
    ["'Delete an unsent draft permanently'", "'Eliminar un borrador sin enviar para siempre'"],
  ],

  // Onboarding
  'src/web/pages/onboarding/frame.tsx': [
    ["welcome: 'Welcome to Soul'", "welcome: 'Te damos la bienvenida a Soul'"],
    ["about: 'About you'", "about: 'Sobre ti'"],
    ["email: 'Connect your email'", "email: 'Conecta tu correo'"],
    ["brain: 'Connect an AI provider'", "brain: 'Conecta un proveedor de IA'"],
    ["notifications: 'Notifications'", "notifications: 'Notificaciones'"],
    ["privacy: 'Help improve Soul'", "privacy: 'Ayuda a mejorar Soul'"],
    ["join: 'Stay up to date'", "join: 'Mantente al día'"],
    [
      '`Step ${index + 1} of ${progressSteps.length}`',
      '`Paso ${index + 1} de ${progressSteps.length}`',
    ],
    ['aria-label="Report bug"', 'aria-label="Reportar un error"'],
    [
      '<span className="ob-header-label">Report bug</span>',
      '<span className="ob-header-label">Reportar un error</span>',
    ],
  ],
  'src/web/pages/onboarding/index.tsx': [
    ['title="Getting ready…"', 'title="Preparando todo…"'],
    ['title="Setup needs another try."', 'title="La configuración necesita otro intento."'],
    ['description="Your progress is saved."', 'description="Tu progreso está guardado."'],
    [
      "'Connect an AI provider' : 'Connect Gmail'",
      "'Conecta un proveedor de IA' : 'Conecta Gmail'",
    ],
    ['onClick={retry}>\n            Try again', 'onClick={retry}>\n            Intentar de nuevo'],
    ["'Start chatting'", "'Empezar a conversar'"],
  ],
  'src/web/pages/onboarding/motion.tsx': [
    ["'Soul is typing'", "'Soul está escribiendo'"],
    ["backLabel = 'Back'", "backLabel = 'Atrás'"],
    ["skipLabel = 'Skip for now'", "skipLabel = 'Omitir por ahora'"],
    ["nextLabel = 'Continue'", "nextLabel = 'Continuar'"],
  ],
  'src/web/pages/onboarding/steps/welcome.tsx': [
    ["title: 'Gets tasks done'", "title: 'Completa tareas'"],
    [
      "'Soul uses your apps and its own browser to complete tasks.'",
      "'Soul usa tus apps y su propio navegador para completar tareas.'",
    ],
    ["title: 'Works proactively'", "title: 'Trabaja por iniciativa propia'"],
    [
      "`Turn on automatic preparation in ${appPages['/settings/notifications']} to get useful work from app changes, within a monthly allowance.`",
      "`Activa la preparación automática en ${appPages['/settings/notifications']} para recibir trabajo útil a partir de cambios en tus apps, dentro de un límite mensual.`",
    ],
    [
      "`Runs on your ${local ? 'computer' : 'server'}`",
      "`Corre en tu ${local ? 'computador' : 'servidor'}`",
    ],
    [
      "'Soul works in a private workspace. Sign in with your AI provider or use your own key.'",
      "'Soul trabaja en un espacio privado. Inicia sesión con tu proveedor de IA o usa tu propia clave.'",
    ],
    ["title: 'Keeps you in control'", "title: 'Tú tienes el control'"],
    [
      "'Soul asks you before taking potentially dangerous actions.'",
      "'Soul te pregunta antes de hacer algo que podría ser riesgoso.'",
    ],
    ["actionLabel = 'Get started'", "actionLabel = 'Comenzar'"],
    [
      'An assistant that takes work off your plate.',
      'Un asistente que te quita trabajo de encima.',
    ],
    [
      'Please keep usage data on so the Soul team can see where I get stuck.',
      'Mantén activos los datos de uso para que el equipo de Soul vea dónde me trabo.',
    ],
    ['Terms of Use', 'Términos de uso'],
    ['Privacy policy', 'Política de privacidad'],
  ],
  'src/web/pages/onboarding/steps/about.tsx': [
    // Las opciones se guardan en inglés en la memoria del agente; solo se traduce lo que se muestra.
    ['function label(list:', `${profileLabels}function label(list:`, 'spanishLabels'],
    [
      'return list.find((item) => item.id === id)?.label;',
      'const found = list.find((item) => item.id === id)?.label;\n  return found && spanishLabel(found);',
    ],
    ['{option.label}', '{spanishLabel(option.label)}'],
    ["'Where would you like my help?'", "'¿Con qué quieres que te ayude?'"],
    ["'What do you do?'", "'¿A qué te dedicas?'"],
    ["'Who is it for?'", "'¿Para quién es?'"],
    ["'How big is your company?'", "'¿De qué tamaño es tu empresa?'"],
    ["'What would you like to take off your plate?'", "'¿Qué te gustaría delegarme?'"],
    ['Clear something else', 'Borrar otra cosa'],
    ['Something else', 'Otra cosa'],
    ['aria-label="Edit answer"', 'aria-label="Editar respuesta"'],
    [
      'Tell me a bit about yourself so I can help from day one.',
      'Cuéntame un poco de ti para ayudarte desde el primer día.',
    ],
    [
      "' I also share your answers with the Soul team to improve Soul. You can turn that off in Settings.'",
      "' También comparto tus respuestas con el equipo de Soul para mejorar Soul. Puedes desactivarlo en Ajustes.'",
    ],
    ["' Pick as many as you like.'", "' Elige todas las que quieras.'"],
    ["?? 'Skipped'", "?? 'Omitido'"],
    ["'Retry sharing' : 'Not now'", "'Reintentar el envío' : 'Ahora no'"],
    ["'Continue without retrying' : 'Continue'", "'Continuar sin reintentar' : 'Continuar'"],
  ],
  'src/web/pages/onboarding/steps/connection-preview.tsx': [
    [
      "'I’m here to take things off your plate. Connect your email and I’ll look through your recent messages to suggest a few tasks I can handle for you.'",
      "'Estoy aquí para quitarte trabajo de encima. Conecta tu correo y revisaré tus mensajes recientes para sugerirte algunas tareas que puedo hacer por ti.'",
    ],
    ["'Connect via Composio'", "'Conectar con Composio'"],
    [
      "'Google or Microsoft will ask you to allow Composio, the service Soul uses to connect your apps.'",
      "'Google o Microsoft te pedirá permitir Composio, el servicio que Soul usa para conectar tus apps.'",
    ],
  ],
  'src/web/pages/onboarding/steps/personal-connection.tsx': [
    [
      "'Couldn’t check your app connections.'",
      "'No se pudieron revisar las conexiones de tus apps.'",
    ],
    [
      "`${kind === 'email' ? 'Email' : 'Calendar'} connections aren’t available right now.`",
      "`Las conexiones de ${kind === 'email' ? 'correo' : 'calendario'} no están disponibles ahora.`",
    ],
    ["'Unavailable right now'", "'No disponible ahora'"],
    ['                      Manage\n', '                      Gestionar\n'],
    [
      "`${reconnect ? 'Reconnect' : 'Connect'} ${name}${reconnect ? '' : ' via Composio'}`",
      "`${reconnect ? 'Reconectar' : 'Conectar'} ${name}${reconnect ? '' : ' con Composio'}`",
    ],
    ["'Try again'", "'Intentar de nuevo'"],
    ["'Reconnect'\n", "'Reconectar'\n"],
    ['Disconnection wasn’t confirmed.', 'No se confirmó la desconexión.'],
    [
      "'Checking…' : 'Retry disconnection'",
      "'Revisando…'\n                        : 'Reintentar la desconexión'",
    ],
    [
      'void reload()}>\n              Try again',
      'void reload()}>\n              Intentar de nuevo',
    ],
    [
      'skipLabel={`Continue without ${kind}`}',
      "skipLabel={`Continuar sin ${kind === 'email' ? 'correo' : 'calendario'}`}",
    ],
  ],
  'src/web/pages/onboarding/steps/brain.tsx': [
    ["'Your own server'", "'Tu propio servidor'"],
    [
      "'Sign in with your ChatGPT Plus or Pro plan, no extra cost'",
      "'Inicia sesión con tu plan ChatGPT Plus o Pro, sin costo extra'",
    ],
    ["'Enter the server address first.'", "'Primero escribe la dirección del servidor.'"],
    ["'Fill in every field first.'", "'Primero completa todos los campos.'"],
    ["'Paste your API key first.'", "'Primero pega tu clave de API.'"],
    [
      "'The connection couldn’t be completed. Try again.'",
      "'No se pudo completar la conexión. Inténtalo de nuevo.'",
    ],
    [
      "{checking ? (saved ? 'Saving' : 'Connecting') : saved ? 'Save key' : 'Connect'}",
      "{checking ? (saved ? 'Guardando' : 'Conectando') : saved ? 'Guardar clave' : 'Conectar'}",
    ],
    ['Finish signing in, then come back here.', 'Termina de iniciar sesión y vuelve aquí.'],
    ['        Cancel\n      </Button>', '        Cancelar\n      </Button>'],
    ['Sign-in page didn’t open?', '¿No se abrió la página para iniciar sesión?'],
    ['              Open it again\n', '              Ábrela de nuevo\n'],
    [
      'or paste the address your browser ended up on.',
      'o pega la dirección en la que quedó tu navegador.',
    ],
    ['placeholder="Paste the address here"', 'placeholder="Pega la dirección aquí"'],
    ['aria-label="Sign-in address"', 'aria-label="Dirección de inicio de sesión"'],
    [
      '              Finish\n            </Button>',
      '              Terminar\n            </Button>',
    ],
    ['        API key\n      </label>', '        Clave de API\n      </label>'],
    [
      'API key <span className="ob-brain-optional">optional</span>',
      'Clave de API <span className="ob-brain-optional">opcional</span>',
    ],
    ['        Server address\n', '        Dirección del servidor\n'],
    [
      "'Ollama, LM Studio, vLLM or any OpenAI-compatible server.'",
      "'Ollama, LM Studio, vLLM o cualquier servidor compatible con OpenAI.'",
    ],
    [
      "'The address of your Bifrost gateway. I use its public price list to track spending.'",
      "'La dirección de tu gateway de Bifrost. Uso su lista pública de precios para seguir el gasto.'",
    ],
    [
      'This model also decides when I ask before acting. Small models can get that wrong.',
      'Este modelo también decide cuándo pregunto antes de actuar. Los modelos pequeños pueden\n        equivocarse.',
    ],
    [
      "'Sign in with ChatGPT' : 'Sign in to OpenRouter'",
      "'Iniciar sesión con ChatGPT' : 'Iniciar sesión en OpenRouter'",
    ],
    ["'Uses your ChatGPT Plus or Pro plan.'", "'Usa tu plan ChatGPT Plus o Pro.'"],
    [
      "'Creates a key for me and uses your OpenRouter credits.'",
      "'Crea una clave para mí y usa tus créditos de OpenRouter.'",
    ],
    ['          Use an API key instead\n', '          Usar una clave de API\n'],
    [
      "{saved ? 'Key saved for ' : 'Connected to '}",
      "{saved ? 'Clave guardada para ' : 'Conectado a '}",
    ],
    [
      "'Load the models for this account to continue.'",
      "'Carga los modelos de esta cuenta para continuar.'",
    ],
    ["'Choose the model I should use.'", "'Elige el modelo que debo usar.'"],
    [
      "'No supported models are available for this account.'",
      "'Esta cuenta no tiene modelos compatibles.'",
    ],
    ["'Choose another model or continue with this one.'", "'Elige otro modelo o sigue con este.'"],
    [
      "'I’ll check the connection in the background. You can continue.'",
      "'Revisaré la conexión en segundo plano. Puedes continuar.'",
    ],
    [
      "'I’ll use this model for every reply. You can change it any time.'",
      "'Usaré este modelo para cada respuesta. Puedes cambiarlo cuando quieras.'",
    ],
    ["{choosing ? 'Model' : 'Using'}", "{choosing ? 'Modelo' : 'Usando'}"],
    [
      '<span className="model-option-recommended">Recommended</span>',
      '<span className="model-option-recommended">Recomendado</span>',
    ],
    ['          Load models\n', '          Cargar modelos\n'],
    ["'Change server'", "'Cambiar servidor'"],
    ["'Use another API key'", "'Usar otra clave de API'"],
    ["'Use another account'", "'Usar otra cuenta'"],
    [
      "'This model could not complete its last request.'",
      "'Este modelo no pudo completar su última solicitud.'",
    ],
    ['<summary>Provider details</summary>', '<summary>Detalles del proveedor</summary>'],
    ['        Use a different provider\n', '        Usar otro proveedor\n'],
    ['"Search providers"', '"Buscar proveedores"'],
    ['aria-label="AI providers"', 'aria-label="Proveedores de IA"'],
    ["? 'Key saved'", "? 'Clave guardada'"],
    ["'Connected'", "'Conectado'"],
    ['No providers match this search.', 'Ningún proveedor coincide con la búsqueda.'],
    [
      '<span className="ob-brain-provider-name">More providers</span>',
      '<span className="ob-brain-provider-name">Más proveedores</span>',
    ],
    [
      'I work with most AI providers. Which one do you want me to use? You can change it later.',
      'Trabajo con la mayoría de los proveedores de IA. ¿Cuál quieres que use? Puedes cambiarlo\n            después.',
    ],
    ["'Trying again…' : 'Try again'", "'Reintentando…' : 'Intentar de nuevo'"],
    ['<p className="ob-brain-wait">Loading…</p>', '<p className="ob-brain-wait">Cargando…</p>'],
    [
      "'Add the connection again to keep using it.'",
      "'Vuelve a añadir la conexión para seguir usándola.'",
    ],
    ["'Sign in again to keep using it.'", "'Vuelve a iniciar sesión para seguir usándola.'"],
    ['aria-label="All providers"', 'aria-label="Todos los proveedores"'],
    ["'Keep current' : 'Back'", "'Mantener el actual' : 'Atrás'"],
  ],
  'src/web/pages/onboarding/steps/notifications.tsx': [
    [
      "'Your morning brief is ready: 3 calls today, the first at 9:30 with Maya.'",
      "'Tu resumen de la mañana está listo: 3 llamadas hoy, la primera a las 9:30 con Maya.'",
    ],
    ['<span>now</span>', '<span>ahora</span>'],
    [
      'I keep working when you step away, on longer tasks and the jobs you schedule. Can I let\n            you know when something’s ready?',
      'Sigo trabajando cuando te alejas, en tareas largas y en las que programas. ¿Te aviso\n            cuando algo esté listo?',
    ],
    ['            Continue\n', '            Continuar\n'],
    ['Not now', 'Ahora no'],
    [
      "{choice.retry ? 'Try again' : 'Turn on notifications'}",
      "{choice.retry ? 'Intentar de nuevo' : 'Activar notificaciones'}",
    ],
    [
      "{choice.on ? 'Notifications are on.' : 'No sound.'}",
      "{choice.on ? 'Las notificaciones están activadas.' : 'Sin sonido.'}",
    ],
    [
      "{choice.tab && ' Keep this tab open.'} Change it anytime in Settings.",
      "{choice.tab && ' Mantén esta pestaña abierta.'} Puedes cambiarlo cuando quieras en\n            Ajustes.",
    ],
  ],
  'src/web/pages/onboarding/steps/privacy.tsx': [
    [
      'Will you help the Soul team make me better?',
      '¿Me ayudas a que el equipo de Soul me mejore?',
    ],
    [
      'I can send our conversations, including what I read and do, to the Soul team at n8n so\n            they can see where I go wrong. I remove the personal details I can recognize first. Kept\n            14 days, never used to train AI.',
      'Puedo enviar nuestras conversaciones, incluido lo que leo y hago, al equipo de Soul en\n            n8n para que vean dónde me equivoco. Antes quito los datos personales que reconozco. Se\n            guardan 14 días y nunca se usan para entrenar IA.',
    ],
    [
      "{traces ? 'I also share' : 'I share'} basic usage data, including your About you choices\n            and the screens you open, but never your messages or screen recordings. You can turn it\n            off in Settings.",
      "{traces ? 'También comparto' : 'Comparto'} datos básicos de uso, incluidas tus\n            respuestas de Sobre ti y las pantallas que abres, pero nunca tus mensajes ni grabaciones\n            de pantalla. Puedes desactivarlo en Ajustes.",
    ],
    ['Not now', 'Ahora no'],
    ['Share traces', 'Compartir registros'],
    ["?? 'Continue'", "?? 'Continuar'"],
  ],
  'src/web/pages/onboarding/steps/join.tsx': [
    ["'Enter a valid email address.'", "'Escribe un correo válido.'"],
    ["'Tick the box to sign up for updates.'", "'Marca la casilla para recibir novedades.'"],
    [
      '<strong>Stay up to date.</strong> Leave your email for updates about Soul and other\n                n8n products.',
      '<strong>Mantente al día.</strong> Deja tu correo para recibir novedades de Soul y\n                otros productos de n8n.',
    ],
    [
      'Join the Soul community on Discord or the forum.',
      'Únete a la comunidad de Soul en Discord o en el foro.',
    ],
    [
      'Use Report bug at the top of the chat for problems, ideas and feature requests.',
      'Usa Reportar un error, arriba en el chat, para problemas, ideas y pedidos de funciones.',
    ],
    ['              Email address\n', '              Correo electrónico\n'],
    ['placeholder="you@example.com"', 'placeholder="tu@ejemplo.com"'],
    ['Privacy policy', 'Política de privacidad'],
    ['                    Try again\n', '                    Intentar de nuevo\n'],
    [
      'Unsubscribe via the link in every email. Unlink your email from usage data at\n          privacy@n8n.io.',
      'Date de baja con el enlace de cada correo. Para desvincular tu correo de los datos de uso,\n          escribe a privacy@n8n.io.',
    ],
    [
      'Chat with the Soul team and community on Discord',
      'Conversa con el equipo y la comunidad de Soul en Discord',
    ],
    [
      'Share ideas and help shape Soul on the forum',
      'Comparte ideas y ayuda a dar forma a Soul en el foro',
    ],
    ["'Continue to chat'", "'Continuar al chat'"],
    ["?? 'Continue'", "?? 'Continuar'"],
  ],
  'src/web/pages/onboarding/steps/desktop-preferences.tsx': [
    [
      "'Soul couldn’t finish setup. Try again.'",
      "'Soul no pudo terminar la configuración. Inténtalo de nuevo.'",
    ],
    ['              Try again\n', '              Intentar de nuevo\n'],
  ],
  // Tests de upstream que comprueban los textos traducidos
  'tests/approvals.test.ts': [
    ['assert.match(html, /Not run/);', 'assert.match(html, /No se ejecutó/);'],
    ['assert.doesNotMatch(html, />Expired</);', 'assert.doesNotMatch(html, />Vencido</);'],
    ['assert.match(expired, /Expired/);', 'assert.match(expired, /Vencido/);'],
    [
      'assert.match(uncertain, /May have run/);',
      'assert.match(uncertain, /Puede que se haya ejecutado/);',
    ],
    [
      'assert.doesNotMatch(uncertain, /Not run/);',
      'assert.doesNotMatch(uncertain, /No se ejecutó/);',
    ],
    ['assert.match(result.action, /^Delete\\b/);', 'assert.match(result.action, /^Eliminar\\b/);'],
  ],
  'tests/approvals-application-cases.ts': [
    [
      'assert.match(confirmation, /pause a schedule/i);',
      'assert.match(confirmation, /pausar una tarea programada/i);',
    ],
    ['assert.match(html, /Not run/);', 'assert.match(html, /No se ejecutó/);'],
  ],
  'tests/browser.test.ts': [
    [
      "assert.equal(document.querySelector('h1').textContent.trim(), 'Scheduled');",
      "assert.equal(document.querySelector('h1').textContent.trim(), 'Programadas');",
    ],
  ],
  'tests/channels.test.ts': [
    ["channelReply('See [Usage](/usage).'", "channelReply('See [Uso](/usage).'"],
    [
      '/Usage: https:\\/\\/nod\\.n8n\\.io\\/docs\\/open\\/#\\/usage/',
      '/Uso: https:\\/\\/nod\\.n8n\\.io\\/docs\\/open\\/#\\/usage/',
    ],
  ],
  'tests/vault.test.ts': [
    ["button('Try again')", "button('Intentar de nuevo')"],
    ["button('Not now')", "button('Ahora no')"],
    ["button('Continue')", "button('Continuar')"],
    ["'Step 5 of 5'", "'Paso 5 de 5'"],
  ],
};

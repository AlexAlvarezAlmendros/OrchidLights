/**
 * i18n, the infrastructure: one dictionary per language, Spanish as the
 * source of truth (the app is written in it), English as the first
 * translation. Coverage is incremental by design -- the chrome first, the
 * deep editors as they come up -- and a missing key falls back to Spanish,
 * never to a bare identifier: an operator mid-show reads words, not keys.
 *
 * The plan's decision 3: infrastructure plus es/en; the other nine languages
 * of the reference are content, not code.
 */

export type Lang = 'es' | 'en'

const KEY = 'orchid.lang'

export function currentLang(): Lang {
  const stored = localStorage.getItem(KEY)
  return stored === 'en' ? 'en' : 'es'
}

export function setLang(lang: Lang): void {
  localStorage.setItem(KEY, lang)
}

/** Spanish is the key itself: the app's own strings are the dictionary. */
const EN: Record<string, string> = {
  Consola: 'Console',
  Directo: 'Live',
  Montaje: 'Build',
  'Mostrar la barra lateral': 'Show the sidebar',
  'Plegar la barra lateral': 'Collapse the sidebar',
  Funciones: 'Functions',
  Patch: 'Patch',
  Mesa: 'Desk',
  Planta: 'Plan',
  Escenario: 'Stage',
  Mover: 'Move',
  Girar: 'Rotate',
  Quitar: 'Remove',
  Colocar: 'Place',
  'Añadir…': 'Add…',
  'Mover el elemento elegido (G)': 'Move the chosen element (G)',
  'Girar el elemento elegido (R)': 'Rotate the chosen element (R)',
  'Quitar del escenario (Supr) — la fixture sigue en el patch':
    'Remove from the stage (Del) — the fixture stays in the patch',
  'Fixture que añadir al escenario': 'Fixture to add to the stage',
  'Clic en un elemento para elegirlo; Ctrl+Z deshace · Ctrl: imán · F: encuadrar':
    'Click an element to choose it; Ctrl+Z undoes · Ctrl: snap · F: frame',
  'moviendo (R: girar)': 'moving (R: rotate)',
  'girando (G: mover)': 'rotating (G: move)',
  'Toca una lámpara para elegirla; en el suelo, apuntan todas las móviles':
    'Tap a lamp to choose it; tap the floor to aim every mover',
  Listo: 'Done',
  Editar: 'Edit',
  Remoto: 'Remote',
  'Acceso desde la red': 'Network access',
  'Código QR de acceso': 'Access QR code',
  'El motor no responde': 'The engine is not answering',
  'El motor escucha en toda la red, pero este equipo no tiene ninguna dirección de red ahora mismo.':
    'The engine listens on the whole network, but this machine has no network address right now.',
  'El motor solo escucha en este equipo': 'The engine only listens on this machine',
  'Para abrirlo a los móviles de la red, arranca el daemon con':
    'To open it to the phones on the network, start the daemon with',
  Conectados: 'Connected',
  'Nadie más está conectado ahora mismo.': 'Nobody else is connected right now.',
  'desde las': 'since',
  'con llave': 'with the key',
  Desconectar: 'Disconnect',
  'Copiar URL': 'Copy URL',
  Copiada: 'Copied',
  Claro: 'Light',
  Gris: 'Grey',
  Oscuro: 'Dark',
  Pase: 'Show',
  Ajustes: 'Settings',
  Idioma: 'Language',
  Escala: 'Scale',
  Tema: 'Theme',
  'Acerca de': 'About',
  Deshacer: 'Undo',
  Rehacer: 'Redo',
  Guardar: 'Save',
  Nuevo: 'New',
  'Abrir…': 'Open…',
  'Guardar como…': 'Save as…',
  'Importar de otro proyecto…': 'Import from another project…',
  Recientes: 'Recent',
  Abrir: 'Open',
  'Salir del kiosko': 'Leave kiosk',
  // The kiosk, closed from operator mode
  Kiosko: 'Kiosk',
  'Modo kiosko': 'Kiosk mode',
  'Pantalla completa, solo la consola y un PIN para salir':
    'Fullscreen, the console alone, and a PIN to leave',
  'Pantalla completa y solo la consola. Para salir hará falta este PIN; vacío, sale cualquiera.':
    'Fullscreen and the console alone. Leaving will take this PIN; left empty, anybody can leave.',
  'PIN para salir': 'PIN to leave',
  Entrar: 'Enter',
  Salir: 'Leave',
  'No se pudo entrar en el kiosko': 'Could not enter the kiosk',
  'Ese PIN no abre este kiosko': 'That PIN does not open this kiosk',
  // Paired devices (remote screen)
  Dispositivos: 'Devices',
  'Los dispositivos se emparejan desde el equipo de la mesa, con su llave maestra.':
    "Devices are paired from the desk's own machine, with its master key.",
  Operar: 'Operate',
  Diseñar: 'Design',
  'Llave maestra': 'Master key',
  'Sin llave': 'No key',
  'El motor solo escucha en este equipo: el móvil no llegará hasta arrancarlo con':
    'The engine only listens on this machine: the phone will not reach it until it is started with',
  'Su llave:': 'Its key:',
  'Esta llave solo se enseña ahora: escanéala desde el móvil antes de cerrar.':
    'This key is shown only now: scan it from the phone before closing.',
  Hecho: 'Done',
  Nombre: 'Name',
  'Truss izquierdo': 'Left truss',
  Rol: 'Role',
  Emparejar: 'Pair',
  'Operar: la consola y la mesa simple, bajo la máscara. No edita nada.':
    'Operate: the console and the simple desk, under the mask. Edits nothing.',
  'Diseñar: toda la mesa salvo el disco, el apagado, la máscara y los dispositivos.':
    'Design: the whole desk except the disk, shutdown, the mask and the devices.',
  'El motor solo escucha en este equipo: arráncalo con --listen-all para que lleguen los móviles.':
    'The engine only listens on this machine: start it with --listen-all so phones can reach it.',
  'Ningún dispositivo emparejado todavía.': 'No devices paired yet.',
  'visto a las': 'seen at',
  'sin estrenar': 'never used',
  conectado: 'connected',
  'Rol de': 'Role of',
  '¿Revocar?': 'Revoke?',
  Revocar: 'Revoke',
  'La URL no lleva llave: empareja el móvil abajo para darle la suya.':
    'The URL carries no key: pair the phone below to give it its own.',
  Asistente: 'Assistant',
  Anthropic: 'Anthropic',
  'Compatible con OpenAI': 'OpenAI-compatible',
  listo: 'ready',
  'sin clave': 'no key',
  'Se configura desde el equipo de la mesa, con su llave maestra.':
    "It is set up from the desk's own machine, with its master key.",
  Proveedor: 'Provider',
  Clave: 'Key',
  Guardada: 'Stored',
  'Ninguna (un modelo local no la pide)': 'None (a local model asks for none)',
  'Pega aquí la clave': 'Paste the key here',
  Modelo: 'Model',
  'Dirección del servicio': 'Service address',
  'Peticiones por dispositivo y día': 'Requests per device per day',
  'Cuenta para los móviles emparejados; la mesa misma no tiene tope. 0 es sin tope.':
    'Counts for paired phones; the desk itself has no cap. 0 is no cap.',
  Probar: 'Test',
  'Quitar la clave': 'Remove the key',
  Funciona: 'Works',
  modelos: 'models',
  'No funciona': 'Does not work',
  Hoy: 'Today',
  peticiones: 'requests',
  'tokens de entrada': 'input tokens',
  'de salida': 'output',
  Adjuntar: 'Attach',
  Aplicar: 'Apply',
  'Configura el proveedor y la clave en Ajustes para empezar.':
    'Set the provider and the key in Settings to start.',
  'Cuéntale qué hay en la sala y qué quieres: fotos del espacio, el plano, qué foco va en cada sitio. Monta el proyecto aquí delante; los cambios se deshacen con Deshacer, arriba. Guardar es tuyo.':
    'Tell it what is in the room and what you want: photos of the space, the plan, which lamp goes where. It builds the project here in front of you; changes are undone with Undo, at the top. Saving is yours.',
  'El asistente no está configurado en esta mesa. Se hace desde su equipo, con la llave maestra.':
    "The assistant is not set up on this desk. That is done from the desk's machine, with its master key.",
  Ensayar: 'Rehearse',
  'Entradas y salidas': 'Inputs and outputs',
  Enviar: 'Send',
  Error: 'Error',
  'Este proveedor no lee PDF: exporta el plano como imagen.':
    'This provider does not read PDF: export the plan as an image.',
  'Leer el DMX': 'Read the DMX',
  Librería: 'Library',
  'Mapa del universo': 'Universe map',
  Mensaje: 'Message',
  Mirar: 'Look',
  'Mirar el proyecto': 'Look at the project',
  'Nueva conversación': 'New conversation',
  'Otro proveedor o modelo: conversación nueva.': 'Another provider or model: new conversation.',
  'Parado.': 'Stopped.',
  Parar: 'Stop',
  'Probar con luz': 'Test with light',
  'Qué quieres montar o cambiar…': 'What do you want to build or change…',
  Razonamiento: 'Reasoning',
  'trabajando…': 'working…',
  /* A task handed to the assistant from where the work is. */
  opcional: 'optional',
  'Lo que ha hecho': 'What it did',
  'Se deshace con Deshacer, de una vez.': 'Undo takes it back in one step.',
  Cerrar: 'Close',
  Cancelar: 'Cancel',
  Hacerlo: 'Do it',
  'Probar otra vez': 'Try again',
}

export function t(text: string): string {
  if (currentLang() === 'es') return text
  return EN[text] ?? text
}

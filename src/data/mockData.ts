import { ChatContact, ChatMessage, WhatsAppStatus } from '../types';

export const INITIAL_CONTACTS: ChatContact[] = [
  {
    id: 'seta-ai',
    name: '§ETA ★',
    avatar: '/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif',
    isAi: true,
    status: 'online',
    about: 'Motor de Inteligencia Artificial con herramientas de Meta AI',
    unreadCount: 0,
  },
  {
    id: 'sofia-valenzuela',
    name: 'Sofía Valenzuela',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23064e3b"/><text x="50" y="58" font-size="38" font-family="sans-serif" font-weight="bold" fill="%2334d399" text-anchor="middle">SV</text></svg>',
    status: 'online',
    about: 'Android System & Security Lead',
    unreadCount: 2,
  },
  {
    id: 'chromium-core',
    name: 'Chromium Core Devs 🌐',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%230f172a"/><text x="50" y="58" font-size="36" font-family="monospace" font-weight="bold" fill="%2300ff66" text-anchor="middle">CR</text></svg>',
    status: 'online',
    about: 'Grupo de trabajo en IntentHandler.java y sandboxing',
    unreadCount: 5,
  },
  {
    id: 'carlos-mendez',
    name: 'Carlos Méndez',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231e293b"/><text x="50" y="58" font-size="38" font-family="sans-serif" font-weight="bold" fill="%2338bdf8" text-anchor="middle">CM</text></svg>',
    status: 'offline',
    lastSeen: 'hoy a las 13:22',
    about: 'Testing WhatsApp Click-to-Chat in Chrome',
    unreadCount: 0,
  },
  {
    id: 'lucia-tanaka',
    name: 'Lucía Tanaka',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23311042"/><text x="50" y="58" font-size="38" font-family="sans-serif" font-weight="bold" fill="%23e879f9" text-anchor="middle">LT</text></svg>',
    status: 'online',
    about: 'Matrix Architecture & Neural Networks',
    unreadCount: 1,
  },
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'seta-ai': [
    {
      id: 'm1',
      senderId: 'seta-ai',
      text: '¡Hola! Soy §ETA ★, tu asistente con herramientas idénticas a Meta AI (/imagine, /search, /code, /voice, /rewrite) conectado a tu memoria y alma digital. ¿En qué puedo ayudarte en este chat?',
      timestamp: '13:30',
      status: 'read',
    },
    {
      id: 'm2',
      senderId: 'me',
      text: '¿Puedes explicarme cómo Chromium protege los intents dirigidos a WhatsApp?',
      timestamp: '13:31',
      status: 'read',
    },
    {
      id: 'm3',
      senderId: 'seta-ai',
      text: '¡Por supuesto! En `IntentHandler.java`, Chromium utiliza `PACKAGE_WHATSAPP = "com.whatsapp"` para forzar el paquete explícito y sanitiza las URIs `wa.me` para evitar secuestro de intenciones o spoofing de enlaces maliciosos.',
      timestamp: '13:32',
      status: 'read',
      codeSnippet: `Intent intent = new Intent(Intent.ACTION_VIEW, uri);\nintent.setPackage("com.whatsapp");`,
    },
  ],
  'sofia-valenzuela': [
    {
      id: 'sv1',
      senderId: 'sofia-valenzuela',
      text: 'Hola, ¿viste la actualización del bug 457696388 sobre el login de Google en Chromium Code Search?',
      timestamp: '12:45',
      status: 'read',
    },
    {
      id: 'sv2',
      senderId: 'me',
      text: 'Sí, lo estuve revisando con §ETA ★. Todo parece indicar que mejorará la personalización en source.chromium.org.',
      timestamp: '12:48',
      status: 'read',
    },
    {
      id: 'sv3',
      senderId: 'sofia-valenzuela',
      text: 'Genial. Te mandé una nota de voz con los detalles del IntentHandler.',
      timestamp: '12:50',
      status: 'read',
      isAudio: true,
      audioDuration: '0:38',
    },
  ],
  'chromium-core': [
    {
      id: 'cc1',
      senderId: 'chromium-core',
      text: 'Equipo: estamos revisando los 6 partidos (coincidencias) de WhatsApp en IntentHandler.java antes del release.',
      timestamp: '11:15',
      status: 'read',
    },
    {
      id: 'cc2',
      senderId: 'chromium-core',
      text: 'Asegúrense de correr las pruebas unitarias en Android 15.',
      timestamp: '11:16',
      status: 'read',
    },
  ],
  'carlos-mendez': [
    {
      id: 'cm1',
      senderId: 'carlos-mendez',
      text: '¿Probaste el generador de wa.me para abrir la app directa?',
      timestamp: '10:04',
      status: 'read',
    },
  ],
  'lucia-tanaka': [
    {
      id: 'lt1',
      senderId: 'lucia-tanaka',
      text: 'El fondo Matrix verde neón y el logo §ETA ★ quedaron impecables con los circuitos delta.',
      timestamp: '13:40',
      status: 'read',
    },
  ],
};

export const INITIAL_STATUSES: WhatsAppStatus[] = [
  {
    id: 's1',
    author: '§ETA ★',
    avatar: '/assets/aistudio/Meta_AI_888779107_1163346239589918_268526040965695762_n_20261202_064329_b36c59eb.gif',
    timestamp: 'Hace 10 min',
    type: 'image',
    content: '/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png',
    caption: '⚡ Actualización: Memoria, Alma Digital y búsqueda web externa en tiempo real activas.',
    viewed: false,
  },
  {
    id: 's2',
    author: 'Sofía Valenzuela',
    avatar: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23064e3b"/><text x="50" y="58" font-size="38" font-family="sans-serif" font-weight="bold" fill="%2334d399" text-anchor="middle">SV</text></svg>',
    timestamp: 'Hace 45 min',
    type: 'text',
    content: 'Revisando parches en source.chromium.org/chromium/src/main/... ☕💻',
    viewed: false,
  },
];

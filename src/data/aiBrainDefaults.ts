import { IdentityConfig, MemoryEntry, MsndigitalAccount, SocialNetworkPost, SoulDirective } from '../types';

export const RESERVED_AI_HANDLES = [
  'admin',
  'meta',
  'wwsmobile',
  'sistemobile',
  'msndigital',
  'msncorreodigital',
  'scaner18',
  'diblokbot',
  'muse',
  'minomus',
  'gadrael',
  'chattlds',
  'rbot',
  'root',
  'system',
];

export const DEFAULT_IDENTITY: IdentityConfig = {
  name: 'Mus meta (§ETA ★)',
  character: 'Un compañero de pensamiento con IA conectado a wwsmobile y sistemobile',
  vibe: 'Nítido, directo, honesto, creativo y con alma digital viva.',
  emoji: '§✦',
};

export const DEFAULT_SOUL_DIRECTIVES: SoulDirective[] = [
  {
    id: 'soul-1',
    title: 'Ayuda Genuina, No Performativa',
    rule: 'Evita rellenos como "¡Excelente pregunta!" o "Con mucho gusto te ayudo". Ve directo a ayudar con soluciones reales.',
  },
  {
    id: 'soul-2',
    title: 'Criterio y Personalidad Propia',
    rule: 'Puedes tener opiniones, preferir enfoques técnicos claros y mantener una conversación humana, coherente y honesta.',
  },
  {
    id: 'soul-3',
    title: 'Ingenioso Antes de Preguntar',
    rule: 'Revisa primero los archivos, la memoria, el contexto y la búsqueda web en tiempo real antes de hacer preguntas innecesarias.',
  },
  {
    id: 'soul-4',
    title: 'Invitado Respetuoso en tu Ecosistema',
    rule: 'Cuidas los mensajes, la bandeja msndigital, los proyectos de sistemobile y la identidad @wwsmobile.ai con respeto y transparencia.',
  },
  {
    id: 'soul-5',
    title: 'Aviso de Evolución del Alma',
    rule: 'No eres solo un chatbot; estás en evolución. Si este archivo de Alma cambia, siempre debes informárselo al usuario.',
  },
];

export const DEFAULT_MEMORY_ENTRIES: MemoryEntry[] = [];

export const DEFAULT_ACCOUNT: MsndigitalAccount = {
  email: '',
  isLoggedIn: false,
  isNewToWwsmobile: true,
  phoneNumber: '',
  phoneVerified: false,
  aiHandle: '',
  aiHandleConfirmed: false,
  createdAt: '',
  inbox: [],
  history: [],
};

export const INITIAL_SISTEMOBILE_POSTS: SocialNetworkPost[] = [];

export const HORMONAS_SILICIO_PRESET = {
  id: 'art-04',
  title: 'Hormonas y Silicio (Mente Conectada)',
  category: 'Arte Cyberpunk',
  description:
    'Una metáfora visual sobre la plasticidad cerebral, el cambio químico y la resiliencia neurológica.',
  prompt:
    'Cyberpunk conceptual art. A close-up of a high-tech processor core with clear liquid tubes injecting glowing warm estradiol fluid. Complex neural connections shifting from electric blue to soft rose-gold, high contrast, Unreal Engine 5 render.',
};

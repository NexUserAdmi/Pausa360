// Contenido de la página del piloto.
//
// CÓMO ACTIVAR UNA PAUSA
//  1. Copia el .mp3 a la carpeta public/audio/
//  2. Escribe su nombre en el campo "archivo" de la pausa (ej. archivo: 'cuello-1min.mp3')
//  3. Opcional: "enlace" para un video (ej. YouTube "no listado")
//
// La página solo ofrece los tiempos que tienen audio. Si para un estado solo hay una opción,
// no pregunta cuánto tiempo tienes y lleva directo a esa pausa.

export type Estado = 'tenso' | 'agotado' | 'saturado' | 'desconcentrado';
export type Minutos = 1 | 3 | 5;

export interface Pausa {
  id: string;
  titulo: string;
  minutos: number;
  archivo?: string;
  enlace?: string;
  sos?: boolean; // la Pausa SOS usa la guía interactiva de la página
}

export const DURACIONES: Minutos[] = [1, 3, 5];

export const disponible = (p?: Pausa): boolean => !!p && (!!p.sos || !!p.archivo || !!p.enlace);

export const ESTADOS: { id: Estado; texto: string; ayuda: string }[] = [
  { id: 'tenso', texto: 'Tenso', ayuda: 'Cuerpo cargado' },
  { id: 'agotado', texto: 'Agotado', ayuda: 'Sin energía' },
  { id: 'saturado', texto: 'Saturado', ayuda: 'Mente a mil' },
  { id: 'desconcentrado', texto: 'Desconcentrado', ayuda: 'Me cuesta enfocarme' },
];

// ---- Pausas por zona de tensión (1 y 3 min). Aún sin audio: agrega "archivo" cuando los tengas. ----
export const CUELLO_1: Pausa = { id: 'cuello-1', archivo: 'cuello-1min.mp3', titulo: 'Cuello y hombros · 1 min', minutos: 1 };
export const CUELLO_3: Pausa = { id: 'cuello-3', archivo: 'cuello-3min.mp3', titulo: 'Cuello y hombros · 3 min', minutos: 3 };
export const ESPALDA_1: Pausa = { id: 'espalda-1', archivo: 'espalda-1min.mp3', titulo: 'Espalda baja · 1 min', minutos: 1 };
export const ESPALDA_3: Pausa = { id: 'espalda-3', archivo: 'espalda-3min.mp3', titulo: 'Espalda baja · 3 min', minutos: 3 };
export const PIERNAS_1: Pausa = { id: 'piernas-1', archivo: 'piernas-1min.mp3', titulo: 'Piernas · 1 min', minutos: 1 };
export const PIERNAS_3: Pausa = { id: 'piernas-3', archivo: 'piernas-3min.mp3', titulo: 'Piernas · 3 min', minutos: 3 };
export const VISTA_1: Pausa = { id: 'vista-1', archivo: 'vista-1min.mp3', titulo: 'Vista · 1 min', minutos: 1 };
export const VISTA_3: Pausa = { id: 'vista-3', archivo: 'vista-3min.mp3', titulo: 'Vista · 3 min', minutos: 3 };

// ---- Pausa SOS, pausa de 5 minutos y audios de bienestar emocional ----
export const SOS: Pausa = { id: 'sos', titulo: 'Pausa SOS', minutos: 1, sos: true };
const cinco = (id: string): Pausa => ({ id, titulo: 'Pausa de 5 minutos', minutos: 5 });

export const RESPIRACION: Pausa = { id: 'emo-respiracion', titulo: 'Respiración guiada', minutos: 3, archivo: 'Respiracion_guiada.mp3' };
export const RECLAMO: Pausa = { id: 'emo-reclamo', titulo: 'Transición después de un reclamo', minutos: 2, archivo: 'Transicion_despues_de_un_reclamo.mp3' };
export const EMERGENCIA: Pausa = { id: 'emo-emergencia', titulo: 'Reinicio después de una emergencia', minutos: 2, archivo: 'Reinicio_despues_de_una_emergencia.mp3' };

export const EMOCIONALES: Pausa[] = [RECLAMO, RESPIRACION, EMERGENCIA];

// ---- Qué pausa se sugiere según cómo te sientes y cuánto tiempo tienes ----
export const RUTA: Record<Estado, Partial<Record<Minutos, Pausa>>> = {
  tenso: { 1: CUELLO_1, 3: ESPALDA_3, 5: cinco('tenso-5') },
  agotado: { 1: PIERNAS_1, 3: PIERNAS_3, 5: cinco('agotado-5') },
  saturado: { 1: SOS, 3: RESPIRACION, 5: cinco('saturado-5') },
  desconcentrado: { 1: VISTA_1, 3: VISTA_3, 5: cinco('desconcentrado-5') },
};

// ---- Lista completa ("Ver todas las pausas") ----
export const TODAS: { titulo: string; pausas: Pausa[] }[] = [
  { titulo: 'Pausa SOS', pausas: [SOS] },
  { titulo: 'Cuello y hombros', pausas: [CUELLO_1, CUELLO_3] },
  { titulo: 'Espalda baja', pausas: [ESPALDA_1, ESPALDA_3] },
  { titulo: 'Piernas', pausas: [PIERNAS_1, PIERNAS_3] },
  { titulo: 'Vista', pausas: [VISTA_1, VISTA_3] },
  { titulo: 'Pausa de 5 minutos', pausas: [cinco('lista-5')] },
  { titulo: 'Bienestar emocional (audio, sin mirar el celular)', pausas: [RESPIRACION, RECLAMO, EMERGENCIA] },
];

// ---- Retos: cambia SEMANA_ACTUAL a 2 cuando empiece la segunda semana del piloto ----
export const SEMANA_ACTUAL = 1;
export const RETOS: { semana: number; titulo: string; texto: string; metaDiaria?: number }[] = [
  { semana: 1, titulo: 'Dos pausas al día', metaDiaria: 2, texto: 'Haz una pausa a media mañana y otra a media tarde. Elige el tiempo que tengas y cuéntanos cómo te sientes al terminar.' },
  { semana: 2, titulo: 'Descanso para la vista', texto: 'Cada dos horas frente a la pantalla, haz un descanso corto para la vista.' },
];

// Contenido de la página del piloto. Para activar un audio:
//  1. Copia el .mp3 a la carpeta public/audio/
//  2. Escribe su nombre en "archivo" (ej. archivo: 'cuello-1min.mp3')
//  3. Opcional: "enlace" para un video (ej. YouTube "no listado")

export interface Pausa {
  id: string;
  titulo: string;
  minutos: number;
  archivo?: string;
  enlace?: string;
}

export interface Zona {
  id: string;
  nombre: string;
  pausas: Pausa[];
}

const zona = (id: string, nombre: string): Zona => ({
  id, nombre,
  pausas: [
    { id: id + '-1', titulo: nombre + ' · 1 min', minutos: 1, archivo: id + '-1min.mp3' },
    { id: id + '-3', titulo: nombre + ' · 3 min', minutos: 3 },
  ],
});

export const ZONAS: Zona[] = [
  zona('cuello', 'Cuello y hombros'),
  zona('espalda', 'Espalda baja'),
  zona('piernas', 'Piernas'),
  zona('vista', 'Vista'),
];

export const PAUSA_COMPLETA: Pausa = { id: 'completa-5', titulo: 'Pausa completa · 5 min', minutos: 5 };

export const EMOCIONALES: Pausa[] = [
  { id: 'emo-reclamo', titulo: 'Transición después de un reclamo', minutos: 2, archivo: 'Transicion_despues_de_un_reclamo.mp3' },
  { id: 'emo-respiracion', titulo: 'Respiración guiada', minutos: 3, archivo: 'Respiracion_guiada.mp3' },
  { id: 'emo-emergencia', titulo: 'Reinicio después de una emergencia', minutos: 2, archivo: 'Reinicio_despues_de_una_emergencia.mp3' },
];

export const RETOS = [
  { semana: 1, titulo: 'Dos pausas al día', texto: 'Haz una pausa de 3 minutos a media mañana y otra a media tarde. Después de cada una, anota cómo te sientes en "Mi progreso".' },
  { semana: 2, titulo: 'Descanso para la vista', texto: 'Cada dos horas frente a la pantalla, haz la pausa de vista de 1 minuto. Anota cómo te sientes al final del día.' },
];

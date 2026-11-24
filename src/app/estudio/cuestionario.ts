// Lógica pura del cuestionario interactivo (sin DOM), para probarla con vitest.
export { mover } from "./tarjetas";

export type EstadoOpcion = "libre" | "correcta" | "incorrecta" | "atenuada";

// Antes de responder todo está libre; después se marca la correcta siempre y, si falló, también la elegida.
export function estadoOpcion(indice: number, elegida: number | null, correcta: number): EstadoOpcion {
  if (elegida === null) return "libre";
  if (indice === correcta) return "correcta";
  if (indice === elegida) return "incorrecta";
  return "atenuada";
}

export function aciertos(respuestas: (number | null)[], preguntas: { correcta: number }[]): number {
  return preguntas.filter((p, i) => respuestas[i] === p.correcta).length;
}

export function todasRespondidas(respuestas: (number | null)[]): boolean {
  return respuestas.length > 0 && respuestas.every((r) => r !== null);
}

// 1–4 o a–d eligen una opción; cualquier otra tecla no.
export function opcionDeTecla(tecla: string, total: number): number | null {
  const k = tecla.toLowerCase();
  const i = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-z]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
  return i >= 0 && i < total ? i : null;
}

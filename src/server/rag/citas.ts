import type { PreguntaLlm, TarjetaLlm } from "@/server/llm/schemas";
import type { FuenteCtx } from "./context";

// Regla 4: toda cita devuelta corresponde a una fuente que realmente se entregó al modelo.
export type FuenteCitada = { fuenteId: string; nombreArchivo: string };
type Salidas = { resumen: { texto: string }; quiz: { preguntas: PreguntaLlm[] }; flashcards: { tarjetas: TarjetaLlm[] } };

const unicas = (ids: string[], porId: Map<string, FuenteCtx>): FuenteCitada[] =>
  [...new Set(ids)].map((id) => ({ fuenteId: id, nombreArchivo: porId.get(id)!.nombreArchivo }));

// `[S1]`, `[S1, S2]`; `[S1][S2]` son dos grupos.
const GRUPO = /\s*\[(S\d+(?:\s*,\s*S\d+)*)\]/g;

// null = no quedó nada válido (el servicio responde 502).
export function citarGeneracion<T extends keyof Salidas>(
  tipo: T,
  salida: Salidas[T],
  fuentes: FuenteCtx[],
  cantidad: number,
): { contenido: unknown; fuentesCitadas: FuenteCitada[] } | null {
  const porEtiqueta = new Map(fuentes.map((f) => [f.etiqueta, f]));
  const porId = new Map(fuentes.map((f) => [f.fuenteId, f]));

  if (tipo === "resumen") {
    const citadas: string[] = [];
    // Deja en el texto solo las etiquetas entregadas; un grupo sin ninguna válida desaparece.
    const texto = (salida as Salidas["resumen"]).texto.replace(GRUPO, (todo, grupo: string) => {
      const validas = grupo.split(",").map((s) => s.trim()).filter((e) => porEtiqueta.has(e));
      citadas.push(...validas.map((e) => porEtiqueta.get(e)!.fuenteId));
      return validas.length ? `${todo.match(/^\s*/)![0]}[${validas.join(", ")}]` : "";
    });
    return { contenido: { texto }, fuentesCitadas: unicas(citadas, porId) };
  }

  const clave = tipo === "quiz" ? "preguntas" : "tarjetas";
  const items = ((salida as Record<string, { fuente: string }[]>)[clave] ?? [])
    .filter((it) => porEtiqueta.has(it.fuente))
    .slice(0, cantidad)
    .map(({ fuente, ...resto }) => ({ ...resto, fuenteId: porEtiqueta.get(fuente)!.fuenteId }));
  if (!items.length) return null;
  return { contenido: { [clave]: items }, fuentesCitadas: unicas(items.map((i) => i.fuenteId), porId) };
}

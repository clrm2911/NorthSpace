import { describe, expect, it } from "vitest";
import { citarGeneracion } from "./citas";

const fuentes = [
  { etiqueta: "S1", fuenteId: "id-1", nombreArchivo: "uno.pdf" },
  { etiqueta: "S2", fuenteId: "id-2", nombreArchivo: "dos.txt" },
];
const p = (fuente: string, pregunta = "¿?") => ({ pregunta, opciones: ["a", "b", "c", "d"], correcta: 1, explicacion: "e", fuente });
const t = (fuente: string) => ({ frente: "f", reverso: "r", fuente });

describe("citarGeneracion: quiz y flashcards", () => {
  it("traduce la etiqueta a fuenteId y arma fuentesCitadas únicas en orden de aparición", () => {
    expect(citarGeneracion("quiz", { preguntas: [p("S2", "x"), p("S1", "y"), p("S2", "z")] }, fuentes, 10)).toEqual({
      contenido: {
        preguntas: [
          { pregunta: "x", opciones: ["a", "b", "c", "d"], correcta: 1, explicacion: "e", fuenteId: "id-2" },
          { pregunta: "y", opciones: ["a", "b", "c", "d"], correcta: 1, explicacion: "e", fuenteId: "id-1" },
          { pregunta: "z", opciones: ["a", "b", "c", "d"], correcta: 1, explicacion: "e", fuenteId: "id-2" },
        ],
      },
      fuentesCitadas: [
        { fuenteId: "id-2", nombreArchivo: "dos.txt" },
        { fuenteId: "id-1", nombreArchivo: "uno.pdf" },
      ],
    });
  });

  it("descarta ítems con etiqueta que no se entregó y recorta a la cantidad pedida", () => {
    const r = citarGeneracion("flashcards", { tarjetas: [t("S9"), t("S1"), t("S2"), t("S1")] }, fuentes, 2);
    expect(r?.contenido).toEqual({
      tarjetas: [
        { frente: "f", reverso: "r", fuenteId: "id-1" },
        { frente: "f", reverso: "r", fuenteId: "id-2" },
      ],
    });
    expect(r?.fuentesCitadas.map((f) => f.fuenteId)).toEqual(["id-1", "id-2"]);
  });

  it("si no queda ningún ítem válido → null (el servicio responde 502)", () => {
    expect(citarGeneracion("quiz", { preguntas: [p("S7")] }, fuentes, 5)).toBeNull();
  });
});

describe("citarGeneracion: resumen", () => {
  const resumen = (texto: string) => citarGeneracion("resumen", { texto }, fuentes, 0);

  it("fuentesCitadas = etiquetas [Sn] presentes en el texto, únicas", () => {
    const r = resumen("Idea A [S2]. Idea B [S1]. Idea C [S2].");
    expect(r?.contenido).toEqual({ texto: "Idea A [S2]. Idea B [S1]. Idea C [S2]." });
    expect(r?.fuentesCitadas.map((f) => f.fuenteId)).toEqual(["id-2", "id-1"]);
  });

  it("entiende citas agrupadas [S1, S2] y [S1][S2]", () => {
    expect(resumen("A [S1, S2].")?.fuentesCitadas).toHaveLength(2);
    expect(resumen("A [S2][S1].")?.fuentesCitadas.map((f) => f.fuenteId)).toEqual(["id-2", "id-1"]);
  });

  it("quita del texto las etiquetas que no se entregaron (toda cita mostrada debe existir)", () => {
    expect(resumen("A [S9]. B [S1, S9].")).toEqual({ contenido: { texto: "A. B [S1]." }, fuentesCitadas: [{ fuenteId: "id-1", nombreArchivo: "uno.pdf" }] });
  });

  it("sin citas: se acepta con fuentesCitadas vacías", () => {
    expect(resumen("Texto sin citas.")).toEqual({ contenido: { texto: "Texto sin citas." }, fuentesCitadas: [] });
  });
});

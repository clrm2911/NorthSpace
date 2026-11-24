import { describe, expect, it } from "vitest";
import { aciertos, estadoOpcion, opcionDeTecla, todasRespondidas } from "./cuestionario";

describe("estadoOpcion", () => {
  it("antes de responder todas las opciones están libres", () => {
    expect([0, 1, 2, 3].map((i) => estadoOpcion(i, null, 1))).toEqual(["libre", "libre", "libre", "libre"]);
  });

  it("si acierta, su opción es correcta y las demás quedan atenuadas", () => {
    expect([0, 1, 2, 3].map((i) => estadoOpcion(i, 1, 1))).toEqual(["atenuada", "correcta", "atenuada", "atenuada"]);
  });

  it("si falla, su opción es incorrecta y además se revela la correcta", () => {
    expect([0, 1, 2, 3].map((i) => estadoOpcion(i, 3, 1))).toEqual(["atenuada", "correcta", "atenuada", "incorrecta"]);
  });
});

describe("aciertos", () => {
  const preguntas = [{ correcta: 0 }, { correcta: 2 }, { correcta: 1 }];

  it("cuenta solo las respuestas iguales a la correcta", () => {
    expect(aciertos([0, 1, 1], preguntas)).toBe(2);
  });

  it("las preguntas sin responder no suman", () => {
    expect(aciertos([null, 2, null], preguntas)).toBe(1);
  });
});

describe("todasRespondidas", () => {
  it("es verdadero solo cuando no queda ninguna sin responder", () => {
    expect(todasRespondidas([0, 2, 1])).toBe(true);
    expect(todasRespondidas([0, null, 1])).toBe(false);
    expect(todasRespondidas([])).toBe(false);
  });
});

describe("opcionDeTecla", () => {
  it("acepta 1–4 y a–d (también en mayúscula)", () => {
    expect(["1", "2", "3", "4"].map((k) => opcionDeTecla(k, 4))).toEqual([0, 1, 2, 3]);
    expect(["a", "b", "C", "D"].map((k) => opcionDeTecla(k, 4))).toEqual([0, 1, 2, 3]);
  });

  it("ignora otras teclas y las que pasan del número de opciones", () => {
    expect(opcionDeTecla("5", 4)).toBeNull();
    expect(opcionDeTecla("e", 4)).toBeNull();
    expect(opcionDeTecla("c", 2)).toBeNull();
    expect(opcionDeTecla("Enter", 4)).toBeNull();
  });
});

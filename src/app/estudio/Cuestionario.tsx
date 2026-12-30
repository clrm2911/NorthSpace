"use client";

import { useEffect, useEffectEvent, useState } from "react";
import type { FuenteRef, Generacion } from "./exportar";
import { aciertos, estadoOpcion, mover, opcionDeTecla, todasRespondidas } from "./cuestionario";
import { nombreFuente } from "./tarjetas";

type Props = { generacion: Generacion; titulo: string; fuentes: FuenteRef[]; onClose: () => void };

const LETRAS = "abcd";

// Cuestionario interactivo: una pregunta a la vez; al elegir se revela la correcta (y la elegida si falló).
// Teclas: 1–4 o a–d eligen, flechas navegan, Esc cierra. Las respuestas no se guardan al cerrar.
export default function Cuestionario({ generacion, titulo, fuentes, onClose }: Props) {
  const preguntas = generacion.contenido.preguntas ?? [];
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState<(number | null)[]>(() => preguntas.map(() => null));
  const pregunta = preguntas[indice];
  const elegida = respuestas[indice] ?? null;
  const terminado = todasRespondidas(respuestas);

  function ir(paso: 1 | -1) {
    setIndice((i) => mover(i, preguntas.length, paso));
  }

  function elegir(opcion: number) {
    if (elegida !== null) return;
    setRespuestas((r) => r.map((valor, i) => (i === indice ? opcion : valor)));
  }

  function reiniciar() {
    setRespuestas(preguntas.map(() => null));
    setIndice(0);
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return; // atajos como Ctrl+C no responden
    if (event.key === "Escape") return onClose();
    if (event.key === "ArrowRight") return ir(1);
    if (event.key === "ArrowLeft") return ir(-1);
    const opcion = pregunta ? opcionDeTecla(event.key, pregunta.opciones.length) : null;
    if (opcion !== null) elegir(opcion);
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="auth-card flashcards-modal quiz-modal" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Cerrar" onClick={onClose}>×</button>
        <span className="welcome-kicker">PRÁCTICA</span>
        <h2>{titulo}</h2>

        {pregunta ? (
          <>
            <div className="quiz-card">
              <strong className="quiz-question">{pregunta.pregunta}</strong>
              <div className="quiz-options">
                {pregunta.opciones.map((opcion, i) => {
                  const estado = estadoOpcion(i, elegida, pregunta.correcta);
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`quiz-option ${estado}`}
                      onClick={() => elegir(i)}
                      disabled={elegida !== null}
                      aria-label={`Opción ${LETRAS[i]}: ${opcion}${estado === "correcta" ? " (correcta)" : estado === "incorrecta" ? " (tu respuesta, incorrecta)" : ""}`}
                    >
                      <span className="quiz-letter">{LETRAS[i]}</span>
                      <span>{opcion}</span>
                      {estado === "correcta" && <span className="quiz-mark">✓</span>}
                      {estado === "incorrecta" && <span className="quiz-mark">✗</span>}
                    </button>
                  );
                })}
              </div>
              {elegida !== null && (
                <div className={`quiz-feedback ${elegida === pregunta.correcta ? "ok" : "fail"}`}>
                  <strong>{elegida === pregunta.correcta ? "¡Correcto!" : "Incorrecto"}</strong>
                  <p>{pregunta.explicacion}</p>
                  <small>Fuente: {nombreFuente(fuentes, pregunta.fuenteId)}</small>
                </div>
              )}
            </div>

            <div className="flashcard-nav">
              <button type="button" onClick={() => ir(-1)} disabled={indice === 0} aria-label="Pregunta anterior">◀</button>
              <span>{indice + 1} de {preguntas.length}</span>
              <button type="button" onClick={() => ir(1)} disabled={indice === preguntas.length - 1} aria-label="Pregunta siguiente">▶</button>
            </div>

            {terminado && (
              <div className="quiz-result">
                <span>Obtuviste <strong>{aciertos(respuestas, preguntas)} de {preguntas.length}</strong></span>
                <button type="button" onClick={reiniciar}>Intentar de nuevo</button>
              </div>
            )}
          </>
        ) : (
          <p className="flashcards-empty">Este material no tiene preguntas.</p>
        )}
      </section>
    </div>
  );
}

import type { Segmento } from "./chunk";
import type { TipoArchivo } from "./tipo";

async function extraerPdf(bytes: Uint8Array): Promise<Segmento[]> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: bytes });
  try {
    const { pages } = await parser.getText();
    return pages.map((p) => ({ texto: p.text, metadata: { pagina: p.num } }));
  } finally {
    await parser.destroy();
  }
}

// Texto por segmento (una página en PDF; todo el archivo en TXT).
export async function extraerTexto(tipo: TipoArchivo, bytes: Uint8Array): Promise<Segmento[]> {
  switch (tipo) {
    case "txt":
      return [{ texto: new TextDecoder("utf-8").decode(bytes) }]; // quita el BOM si lo hay
    case "pdf":
      return extraerPdf(bytes);
    default:
      // shortcut: DOCX (mammoth) y PPTX (jszip) son el recorte #1 de docs/04; añadirlos aquí si sobra tiempo.
      throw new Error(`Extracción de ${tipo} no implementada`);
  }
}

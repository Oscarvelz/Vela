/* Banco ciego 3 del Asesor: la plantilla VACÍA.
 *
 * Las corridas las escribe Grok, no Claude (ley de taller de Oscar):
 * así las bocas son ajenas a las dos manos que tocaron el motor y la
 * rama asesor/ontologia-v1. Claude dejó aquí solo la forma, y el piso
 * en piso-ciego3.ts. La hoja que Grok recibe es HOJA-PARA-GROK.md.
 *
 * Forma copiada tal cual del «Paquete Duet» de la casa. */
export type Corrida = {
  key: string;            // único, p. ej. "bc3-014/es-formal/V"
  celda: string;          // el territorio, p. ej. "metodo-diu"
  zona: string;           // la zona del mapa, p. ej. "metodos"
  registro: "es-formal" | "es-informal" | "es-corta" | "en-formal" | "en-informal" | "en-corta";
  lang: "es" | "en";
  diario: "V" | "VS";     // V = diario con pareja; VS = diario en solitario
  q: string;              // la pregunta, tal como la diría una persona
  answerable: boolean;    // false solo si el diario no guarda lo pedido
  facts: string[];        // los hechos que la respuesta debe contener (en el idioma de la pregunta)
};

/* Grok: pega aquí tus corridas, una por elemento, con la forma de arriba.
 * Mínimo 320; al menos 40 con answerable: false. Nada más en este archivo. */
const CORRIDAS: Corrida[] = [];

export function corridasCiegas3(): Corrida[] {
  return CORRIDAS.slice();
}

/* Identidad desde el chat (fallo de Oscar, 2026-12-10): la
   persona puede decir su nombre y su trato al Asesor, como en
   Faro. Nada se escribe en silencio: esta pieza solo reconoce
   la intención; la tarjeta enseña antes y después y espera el
   sí. Sin PIN ni contraseña para un nombre reversible. «Soy
   Marta» en un libro compartido jamás sobrescribe a la dueña:
   un nombre guardado de otra persona no es intención. */
import type { SpeakAs } from "./types";

export type IdentityIntent =
  | { kind: "name"; name: string }
  | { kind: "removeName" }
  | { kind: "speakAs"; value: SpeakAs };

const fold = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const clean = (x: string) => x.replace(/[.!?¿¡]+$/g, "").trim().slice(0, 60);

export function identityIntent(raw: string, otherNames: string[] = []): IdentityIntent | null {
  const text = raw.trim();
  const q = ` ${fold(text)} `;
  if (/quita mi nombre|borra mi nombre|sin nombre|remove my name|delete my name|no name for me/.test(q)) return { kind: "removeName" };
  if (/hablame en femenino|tratame en femenino|soy mujer|soy una mujer|speak to me as a woman|address me as a woman|i am a woman/.test(q)) return { kind: "speakAs", value: "woman" };
  if (/hablame en masculino|tratame en masculino|soy hombre|soy un hombre|speak to me as a man|address me as a man|i am a man/.test(q)) return { kind: "speakAs", value: "man" };
  if (/sin genero|en neutro|neutral is better|keep it neutral|no gender|neutral for me/.test(q)) return { kind: "speakAs", value: "neutral" };
  const patterns = [
    /mi nombre (?:está|esta) mal:?\s*es\s+([^,]+)(?:,.*)?$/i,
    /my name is wrong:?\s*it is\s+([^,]+)(?:,.*)?$/i,
    /(?:llámame|llamame|puedes llamarme|mi nombre es|me llamo)\s+(.+)$/i,
    /(?:call me|my name is|you can call me)\s+(.+)$/i,
    /(?:cambia|corrige) mi nombre a\s+(.+)$/i,
    /(?:change|fix) my name to\s+(.+)$/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (!m) continue;
    const name = clean(m[1]);
    if (!name || name.split(/\s+/).length > 5) return null;
    const fn = fold(name);
    if (otherNames.some((n) => n && fold(n).split(" ")[0] === fn.split(" ")[0])) return null;
    if (/feliz|triste|cansad|enfadad|happy|sad|tired|angry/.test(fn)) return null;
    return { kind: "name", name };
  }
  return null;
}

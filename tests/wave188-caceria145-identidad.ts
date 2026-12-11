/* wave188 — identidad desde el chat: intención, vecinos y recarga. */
import { identityIntent } from "../src/lib/vela/advisor-identity";
import { journalFromUnknown } from "../src/lib/vela/store";
import { P } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const others=["Marta Inventada","Rosa Ficticia"];
check("llamame",JSON.stringify(identityIntent("Llámame Alba Inventada.",others))===JSON.stringify({kind:"name",name:"Alba Inventada"}));
check("call me",(identityIntent("Call me Alba Invented.",others) as any)?.name==="Alba Invented");
check("mal es",(identityIntent("Mi nombre está mal: es Alba, no Yo.",others) as any)?.name==="Alba");
check("wrong",(identityIntent("My name is wrong: it is Alba, not Yo.",others) as any)?.name==="Alba");
check("femenino",(identityIntent("Háblame en femenino.",others) as any)?.value==="woman");
check("woman",(identityIntent("Speak to me as a woman.",others) as any)?.value==="woman");
check("neutro",(identityIntent("Mejor sin género.",others) as any)?.value==="neutral");
check("quita",identityIntent("Quita mi nombre.",others)?.kind==="removeName");
check("soy Marta no escribe",identityIntent("Soy Marta.",others)===null);
check("mi nombre es Marta no roba",identityIntent("Mi nombre es Marta.",others)===null);
check("feliz no",identityIntent("Soy feliz hoy.",others)===null);
check("espejo no",identityIntent("¿Quién eres tú?",others)===null);
/* Recarga completa: nombre y trato sobreviven la puerta de carga. */
const J=structuredClone(P); J.profile.displayName="Alba Inventada"; (J.profile as any).speakAs="woman";
const back=journalFromUnknown(JSON.parse(JSON.stringify(J)),"es");
check("recarga nombre",back.profile?.displayName==="Alba Inventada",back.profile?.displayName);
check("recarga trato",back.profile?.speakAs==="woman",String(back.profile?.speakAs));
console.log(`wave188-caceria145-identidad: ${breaks}/${total}`);

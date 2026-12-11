/* wave180 — cacería 136: el gobierno. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const cases=[
["¿Quién puede borrar qué en este libro?","es",/nadie borra solo.*7 días/],["Who can delete what in this book?","en",/nobody deletes.*7 days/],
["¿Qué pasa si ella no aprueba mi propuesta?","es",/No se borra nada/],["What if she does not approve my proposal?","en",/Nothing is deleted/],
["¿El PIN le esconde lo mío?","es",/firma escritura; no esconde lectura/],["Does the PIN hide my things from her?","en",/signs writing; it does not hide reading/],
["¿Puedo editar la voz de Marta?","es",/es suya.*no tiene PIN/],["Can I edit Marta's voice?","en",/is theirs.*no PIN/],
["¿Cuánto espera el borrado del libro?","es",/espera 7 días/],["How long does deleting the book wait?","en",/waits 7 days/],
["Perdón, me equivoqué: era Rosa, no Marta.","es",/Corregido: Rosa Ficticia/],["Sorry, I was wrong: it was Rosa, not Marta.","en",/Corrected: Rosa Ficticia/],
] as const;
for(const [q,lang,needle] of cases){const a=askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
check(q,a.status==="answer"&&needle.test(a.text)&&!/11 sesiones y con Rosa|pruebas de embarazo|pregnancy tests|habla como mujer|speaks as woman/.test(a.text),`${a.family} ${a.status} :: ${a.text.slice(0,300)}`);}
console.log(`wave180-caceria136-gobierno: ${breaks}/${total}`);

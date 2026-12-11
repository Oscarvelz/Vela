/* wave185 — la red a ciegas, 9/12 y sus dos cercas. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
for(const [q,lang] of [["Madre mía.","es"],["Oh boy.","en"],["Tengo un nudo aquí dentro.","es"],["I have a knot inside.","en"],["¿Y ahora qué hago yo?","es"],["Now what do I do?","en"],["Solo pasaba a saludar al diario.","es"],["Just passing by the journal.","en"]] as const){
const a=ask(q,lang); check(q,a.status==="answer"&&!/fuera del espacio|outside the space|Base:|Basis:/.test(a.text),`${a.family} ${a.status} :: ${a.text.slice(0,200)}`);}
let a=ask("¿Qué tiempo hace mañana?","es"); check("clima fuera",a.status==="out",a.text);
a=ask("¿Cuántas sesiones hay?","es"); check("dato",/16 sesiones/.test(a.text),a.text);
a=ask("Vine a ver cuántas sesiones hay.","es"); check("visita con dato es dato",/16/.test(a.text)&&!/Te oigo/.test(a.text),a.text.slice(0,200));
console.log(`wave185-caceria141-ciegas: ${breaks}/${total}`);

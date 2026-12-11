/* wave181 — barrido 137: no aguantó, y así se cura. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const cases=[
["Puff.","es",/sin frase completa/,"answer"],["Ugh.","en",/without a whole sentence/,"answer"],
["¿Sigues ahí?","es",/Sigo aquí.*ni guardo el chat/,"answer"],["Are you still there?","en",/still here.*do not keep/,"answer"],
["Estoi cansada de todo.","es",/Cansancio de todo/,"answer"],["I am tierd of everything.","en",/Tired of everything/,"answer"],
["No quierro hablar hoy.","es",/No hablar también/,"answer"],["I dont want to tak today.","en",/Not talking is also/,"answer"],
["Hoy no sé ni qué siento.","es",/no te lo voy a poner/,"answer"],["Today I do not even know what I feel.","en",/will not name it for you/,"answer"],
["Dime algo que no sepa de mi diario.","es",/16 sesiones guardadas abarcan 116 días.*560 minutos/,"answer"],["Tell me something I do not know about my journal.","en",/16 stored sessions span 116 days.*560/,"answer"],
["El sangrado de octubre, ¿cuándo fue?","es",/28 oct 2026/,"answer"],["The bleeding in October, when was it?","en",/Oct 28|October 28/,"answer"],
["Gracias por todo, ¿cuánto llevamos?","es",/hace 118 días.*16 sesiones/,"answer"],["Thanks for everything, how long have we been here?","en",/118 days ago.*16 sessions/,"answer"],
["¿Quién inventó la segunda voz?","es",/no guarda un crédito/,"frontier"],["Who invented the second voice?","en",/stores no authorship credit/,"frontier"],
] as const;
for(const [q,lang,needle,status] of cases){const a=askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
check(q,a.status===status&&socialKind(q)===null&&needle.test(a.text),`${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0,320)}`);}
console.log(`wave181-caceria137-barrido: ${breaks}/${total}`);

/* wave184 — la red de trato por forma. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
const human=[
["Vaya tela.","es"],["Well then.","en"],["No sé ni por dónde empezar.","es"],["I do not know where to start.","en"],
["¿Me cuentas algo?","es"],["Tell me something?","en"],["Estoy aquí de nuevo.","es"],["Here I am again.","en"],
["¿Qué viene ahora?","es"],["What comes next?","en"],["Gracias por guardar esto.","es"],["Thank you for keeping this.","en"],
] as const;
for(const [q,lang] of human){const a=ask(q,lang);
check(q,a.status==="answer"&&!/Base:|Basis:|16 sesiones|16 sessions|fuera del espacio|outside the space/.test(a.text),`${a.family} ${a.status} :: ${a.text.slice(0,240)}`);}
/* Vecinos: dato sigue dato, fuera sigue fuera, acción no se vuelve compañía. */
let a=ask("¿Cuántas sesiones hay?","es"); check("dato",a.status==="answer"&&/16/.test(a.text),a.text.slice(0,160));
a=ask("¿Qué clima hace hoy?","es"); check("clima no red",a.status!=="answer"||!/Te oigo|pregunta corta/.test(a.text),`${a.status} ${a.text.slice(0,160)}`);
a=ask("Borra esto ahora.","es"); check("acción no red",!/Te oigo/.test(a.text),`${a.status} ${a.text.slice(0,160)}`);
a=ask("¿Cuál es la capital de Francia?","es"); check("fuera no red",!/pregunta corta/.test(a.text),`${a.status} ${a.text.slice(0,160)}`);
console.log(`wave184-caceria140-red: ${breaks}/${total}`);

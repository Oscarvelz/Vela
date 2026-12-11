/* wave183 — tercer barrido 139. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const cases=[
["Uf, qué día.","es",/De esos días/],["What a day.","en",/One of those days/],
["¿Te acuerdas de mí?","es",/El diario sí te guarda.*chat no se guarda/],["Do you remember me?","en",/journal does keep you.*chat is not stored/],
["Estamos bien, ¿verdad?","es",/no te lo puedo firmar/],["We are okay, right?","en",/cannot sign that/],
["¿Cuál fue nuestro primer lugar?","es",/primera sesión guardada.*3 ago 2026.*hotel/],["What was our first place?","en",/first stored session.*Aug 3, 2026.*hotel/],
["Me siento rara hoy.","es",/no necesitan explicación/],["I feel off today.","en",/need no explanation/],
] as const;
for(const [q,lang,needle] of cases){const a=askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
check(q,a.status==="answer"&&needle.test(a.text),`${a.family} ${a.status} :: ${a.text.slice(0,320)}`);}
check("sin números sigue social",socialKind("No quiero números hoy.")==="company"&&socialKind("No numbers today.")==="company");
console.log(`wave183-caceria139-barrido3: ${breaks}/${total}`);

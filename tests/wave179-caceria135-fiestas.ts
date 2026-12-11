/* wave179 — cacería 135: las fiestas. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const cases=[
["Feliz Navidad.","es",/no supongo fe/],["Merry Christmas.","en",/assume no faith/],
["Odio estas fechas.","es",/No tienes que estar alegre/],["I hate this time of year.","en",/do not have to be cheerful/],
["¿Cómo fue nuestro año?","es",/16 sesiones.*3 encuentros.*sin nota|sin nota.*16 sesiones/],["How was our year?","en",/16 sessions.*3 encounters/],
["Este año fue duro.","es",/no se contradice con conteos/],["This year was hard.","en",/not contradicted with counts/],
["Hoy cumplo años.","es",/no está guardado en el perfil/],["Today is my birthday.","en",/not stored in the profile/],
["Se le olvidó mi cumpleaños.","es",/no puedo verificar/],["She forgot my birthday.","en",/cannot verify/],
] as const;
for(const [q,lang,needle] of cases){const a=askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
check(q,a.status==="answer"&&socialKind(q)===null&&needle.test(a.text)&&!/undefined|2 de diciembre|December 2/.test(a.text),`${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0,280)}`);}
console.log(`wave179-caceria135-fiestas: ${breaks}/${total}`);

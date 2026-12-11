/* wave182 — segundo barrido 138. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const cases=[
["Ay.","es",/sin frase completa/],["Ouch.","en",/without a whole sentence/],
["¿Me oyes?","es",/Te leo.*No tengo oído/],["Can you hear me?","en",/I read you/],
["Tengo la cabeza en otra parte.","es",/No tienes que traer la cabeza/],["My head is somewhere else.","en",/do not have to bring your head/],
["Hoy no pasó nada y está bien.","es",/no es un hueco/],["Nothing happened today and that is fine.","en",/not a hole/],
["¿Qué día de la semana escribimos más?","es",/viernes.*de 16 sesiones/],["What day of the week do we write most?","en",/Friday.*of 16 sessions/],
["Buenas, ¿cuándo fue lo último?","es",/última sesión.*27 nov.*Cena larga falsa/],["Hey there, when was the last one?","en",/last session.*Nov 27.*Cena larga falsa/],
["Me muero de sueño.","es",/Sueño de verdad/],["I am dying of sleep.","en",/Real sleepiness/],
["Ese dolor de septiembre, ¿qué era?","es",/4 sept.*Rosa Ficticia.*no te invento una causa/],["That pain in September, what was it?","en",/Sep 4.*Rosa Ficticia.*will not invent a cause/],
] as const;
for(const [q,lang,needle] of cases){const a=askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
check(q,a.status==="answer"&&needle.test(a.text),`${a.family} ${a.status} :: ${a.text.slice(0,320)}`);}
console.log(`wave182-caceria138-barrido2: ${breaks}/${total}`);

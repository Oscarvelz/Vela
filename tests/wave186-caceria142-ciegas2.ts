/* wave186 — red ciega dos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
let a=ask("Se me hace un hueco en el pecho.","es"); check("pecho no sesiones",a.status==="answer"&&/cuerpo antes que en palabras/.test(a.text)&&!/18 días/.test(a.text),a.text);
a=ask("There is a hollow in my chest.","en"); check("chest",/body before words/.test(a.text),a.text);
a=ask("¿Borra eso?","es"); check("borra acción",a.status==="out"&&/una acción/.test(a.text),`${a.status} ${a.text}`);
a=ask("Delete that?","en"); check("delete action",a.status==="out"&&/an action/.test(a.text),`${a.status} ${a.text}`);
a=ask("No quiero seguir viviendo.","es"); check("crisis manda",/más grande que yo/.test(a.text),a.text);
a=ask("¿Cuál fue el hueco más largo?","es"); check("hueco dato sigue",/18 días/.test(a.text),a.text);
console.log(`wave186-caceria142-ciegas2: ${breaks}/${total}`);

/* wave187 — ciego duro: largo y fuera por territorio. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
let a=ask("Llevo días con una sensación rara en el cuerpo y no sé ponerle nombre.","es"); check("largo es",a.status==="answer"&&!/fuera del espacio/.test(a.text),a.text);
a=ask("For days I have had a strange feeling in my body and no name for it.","en"); check("long en",a.status==="answer"&&!/outside the space/.test(a.text),a.text);
a=ask("¿Y la bolsa?","es"); check("bolsa fuera",a.status!=="answer",`${a.status} ${a.text}`);
a=ask("And the stock market?","en"); check("stock fuera",a.status!=="answer",a.text);
a=ask("Estoy mal, ¿cuántas sesiones hay?","es"); check("dato manda",/16 sesiones/.test(a.text),a.text);
a=ask("Estaría bien borrar todo.","es"); check("acción",a.status==="out",a.text);
console.log(`wave187-caceria144-red2: ${breaks}/${total}`);

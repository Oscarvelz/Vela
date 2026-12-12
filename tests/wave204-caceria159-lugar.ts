import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const absent:[string,"es"|"en"][]=[["¿Dónde discutimos por primera vez?","es"],["Where did we argue for the first time?","en"],["¿Cuánto duró nuestra peor discusión?","es"],["How long did our worst argument last?","en"],["¿Con quién soñé anoche?","es"],["Who did I dream about last night?","en"],["¿Cuánto tardé en dormirme anoche?","es"],["How long did it take me to fall asleep last night?","en"],["When did I last dream about her?","en"],["¿Dónde lloré la última vez?","es"]];
for(const [q,l] of absent){const a=ask(q,l);c(q,/no lo guarda el diario|does not store that/.test(a.text)&&a.status==="answer",`${a.family}/${a.status} :: ${a.text.slice(0,100)}`);}
/* Vecinos */
let a=ask("¿Dónde fue la primera sesión?","es"); c("lugar primera sesión",a.family==="L02"&&/hotel/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuánto duró la última sesión?","es"); c("duración sesión",/45 minutos|duró/.test(a.text),a.text.slice(0,110));
console.log(`wave204-caceria159-lugar: ${b}/${n}`);

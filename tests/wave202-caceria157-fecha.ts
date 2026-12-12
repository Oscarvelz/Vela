import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const absent:[string,"es"|"en"][]=[["¿Cuándo fue la última vez que lloré?","es"],["When was the last time I cried?","en"],["¿Cuándo soñé con ella por última vez?","es"],["¿Qué día fui más feliz?","es"],["What day was I happiest?","en"],["¿Cuál fue mi mejor noche?","es"],["What was my best night?","en"],["¿Cuándo la extrañé más?","es"],["¿Qué día discutimos peor?","es"],["What day did we argue worst?","en"]];
for(const [q,l] of absent){const a=ask(q,l);c(q,/no lo guarda el diario|does not store that|no dial|ningún dial/.test(a.text)&&a.status==="answer",`${a.family}/${a.status} :: ${a.text.slice(0,110)}`);}
/* Vecinos: la última sesión y la mejor sesión siguen */
let a=ask("¿Cuándo fue la última sesión?","es"); c("última sesión",a.family==="L02"&&/27 nov 2026/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuál fue la mejor sesión?","es"); c("mejor sesión",a.family==="L05"||/nota/.test(a.text),`${a.family} :: ${a.text.slice(0,110)}`);
console.log(`wave202-caceria157-fecha: ${b}/${n}`);

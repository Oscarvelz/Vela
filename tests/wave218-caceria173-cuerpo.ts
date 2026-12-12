import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("How many times was I wiped out after?","en"); c("wiped out",/3/.test(a.text)&&/fatigue/.test(a.text),a.text.slice(0,120));
a=ask("¿Alguna vez me dolió al coger?","es"); c("dolió alguna vez",/Sí/.test(a.text)&&/dolor aparece en 2/.test(a.text),a.text.slice(0,130));
a=ask("Did it ever hurt when we fucked?","en"); c("ever hurt",/Yes/.test(a.text)&&/pain appears in 2/.test(a.text),a.text.slice(0,130));
a=ask("¿Cuándo me dolió la última vez?","es"); c("dolió última",/16 oct 2026/.test(a.text)&&/Rosa Ficticia/.test(a.text),a.text.slice(0,130));
a=ask("When did it hurt last?","en"); c("hurt last",/Oct 16, 2026/.test(a.text),a.text.slice(0,130));
a=ask("¿Ella alguna vez sangró?","es"); c("sangró",/No/.test(a.text)&&/sangrado/.test(a.text),a.text.slice(0,130));
a=ask("Did she ever bleed?","en"); c("bleed",/No/.test(a.text)&&/bleeding/.test(a.text),a.text.slice(0,130));
/* Firmes de la acta */
a=ask("¿Cuántas veces no se me paró?","es"); c("ausencia firme",/ningún dial cuenta eso/.test(a.text),a.text.slice(0,100));
a=ask("¿Y con dolor cuántas?","es"); c("con dolor firme",/2 sesiones con el problema dolor/.test(a.text),a.text.slice(0,100));
console.log(`wave218-caceria173-cuerpo: ${b}/${n}`);

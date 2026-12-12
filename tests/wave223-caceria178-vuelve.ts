import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Qué historia volvió este mes?","es"); c("este mes",/17 nov 2026/.test(a.text)&&/17 ago 2026/.test(a.text),a.text.slice(0,170));
a=ask("What story came back this month?","en"); c("this month",/Nov 17, 2026/.test(a.text),a.text.slice(0,150));
a=ask("¿Qué se recuerda hoy?","es"); c("recuerda hoy",/Hoy no hay ninguna Historia/.test(a.text),a.text.slice(0,120));
a=ask("What is remembered today?","en"); c("remembered",/no Story/.test(a.text),a.text.slice(0,120));
a=ask("¿Algo cumple meses por estos días?","es"); c("cumple meses",a.family==="L15",a.text.slice(0,150));
a=ask("Is anything hitting months these days?","en"); c("hitting months",a.family==="L15",a.text.slice(0,150));
a=ask("¿Lo de agosto volvió a aparecer?","es"); c("agosto volvió",/Sí: lo de agosto volvió/.test(a.text)&&/17 nov 2026/.test(a.text),a.text.slice(0,160));
a=ask("Did the August one come back?","en"); c("august back",/came back/.test(a.text),a.text.slice(0,150));
a=ask("¿Qué recuerdos me trae la app?","es"); c("recuerdos app",a.family==="L15",a.text.slice(0,120));
a=ask("What memories does the app bring me?","en"); c("memories app",a.family==="L15",a.text.slice(0,120));
a=ask("Did anything resurface lately?","en"); c("lately ventana",/names no exact window/.test(a.text),a.text.slice(0,130));
/* El reparo de la 165: el eco de la exclusión sin repetir */
a=ask("¿Con quién fue la que no fue con Marta ni con Rosa?","es"); c("eco exclusión",/Ana Archivada \(1\)/.test(a.text)&&!/ni con Marta ni con Rosa ni con/.test(a.text),a.text.slice(0,150));
console.log(`wave223-caceria178-vuelve: ${b}/${n}`);

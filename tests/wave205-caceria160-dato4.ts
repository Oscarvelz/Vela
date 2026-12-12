import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
/* Derivar los datos del piso */
const wd=(d:string)=>new Date(d+"T12:00:00Z").getUTCDay();
const fri=P.sessions.filter(x=>wd(x.date)===5).length;
const away=P.sessions.filter(x=>x.place!=="home").length;
let a=ask("¿Qué día de la semana cae más?","es"); c("día que cae más",/viernes/.test(a.text)&&new RegExp(String(fri)).test(a.text),a.text.slice(0,120));
a=ask("What weekday falls most often?","en"); c("weekday mode",/friday/.test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas fueron en viernes?","es"); c("viernes cuenta",new RegExp(`Fueron ${fri} en viernes`).test(a.text),a.text.slice(0,120));
a=ask("How many were on Fridays?","en"); c("fridays count",new RegExp(`${fri} on fridays`).test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas veces dormimos fuera de casa?","es"); c("fuera de casa",new RegExp(`Fueron ${away} veces.*fuera de casa`).test(a.text),a.text.slice(0,120));
a=ask("How many times did we sleep away from home?","en"); c("away from home",new RegExp(`${away} times.*away from home`).test(a.text),a.text.slice(0,120));
a=ask("¿En qué meses fueron los encuentros?","es"); c("encuentros meses",/octubre 2026 \(1\)/.test(a.text)&&/noviembre 2026 \(2\)/.test(a.text),a.text.slice(0,140));
a=ask("In what months were the encounters?","en"); c("encounters months",/October 2026 \(1\)/.test(a.text)&&/November 2026 \(2\)/.test(a.text),a.text.slice(0,140));
/* Vecinos */
a=ask("¿Cuántas veces nos quedamos en casa?","es"); c("en casa sigue",/Fueron 8 veces en home/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuándo fue el último encuentro?","es"); c("último encuentro",a.family==="L07"&&a.status==="answer",a.text.slice(0,110));
console.log(`wave205-caceria160-dato4: ${b}/${n} (viernes=${fri}, fuera=${away})`);

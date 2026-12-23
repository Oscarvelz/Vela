import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
/* Ley corregida de «en casa» (Oscar, paquete 2 de la casa, 2026-12-22):
   en casa = Bedroom, Living room, Shower y Hotel, más un lugar guardado
   llamado casa u home; fuera de casa = el resto de los lugares guardados.
   Esta prueba fijaba la ley anterior (casa = el lugar «home», el hotel
   fuera); la rama asesor/ontologia-v1 mueve la expectativa a la ley
   nueva, derivada del piso. Lo demás de la prueba no se toca. */
const HOME_LAW=new Set(["bedroom","living room","shower","hotel","casa","home"]);
const homeLaw=(ss:{place:string}[])=>ss.filter(x=>HOME_LAW.has((x.place??"").trim().toLowerCase())).length;
const awayLaw=(ss:{place:string}[])=>ss.filter(x=>(x.place??"").trim()!==""&&!HOME_LAW.has(x.place.trim().toLowerCase())).length;
/* Derivar los datos del piso */
const wd=(d:string)=>new Date(d+"T12:00:00Z").getUTCDay();
const fri=P.sessions.filter(x=>wd(x.date)===5).length;
const away=awayLaw(P.sessions);
let a=ask("¿Qué día de la semana cae más?","es"); c("día que cae más",/viernes/.test(a.text)&&new RegExp(String(fri)).test(a.text),a.text.slice(0,120));
a=ask("What weekday falls most often?","en"); c("weekday mode",/Friday/.test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas fueron en viernes?","es"); c("viernes cuenta",new RegExp(`Fueron ${fri} en viernes`).test(a.text),a.text.slice(0,120));
a=ask("How many were on Fridays?","en"); c("fridays count",new RegExp(`${fri} on Fridays`).test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas veces dormimos fuera de casa?","es"); c("fuera de casa",new RegExp(`Fueron ${away} veces.*fuera de casa`).test(a.text),a.text.slice(0,120));
a=ask("How many times did we sleep away from home?","en"); c("away from home",new RegExp(`${away} times.*away from home`).test(a.text),a.text.slice(0,120));
a=ask("¿En qué meses fueron los encuentros?","es"); c("encuentros meses",/octubre 2026 \(1\)/.test(a.text)&&/noviembre 2026 \(2\)/.test(a.text),a.text.slice(0,140));
a=ask("In what months were the encounters?","en"); c("encounters months",/October 2026 \(1\)/.test(a.text)&&/November 2026 \(2\)/.test(a.text),a.text.slice(0,140));
/* Vecinos */
a=ask("¿Cuántas veces nos quedamos en casa?","es"); c("en casa sigue",new RegExp(`Fueron ${homeLaw(P.sessions)} veces en casa`).test(a.text),a.text.slice(0,110));
a=ask("¿Cuándo fue el último encuentro?","es"); c("último encuentro",a.family==="L07"&&a.status==="answer",a.text.slice(0,110));
console.log(`wave205-caceria160-dato4: ${b}/${n} (viernes=${fri}, fuera=${away})`);

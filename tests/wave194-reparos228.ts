import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const a=ask("When did I last write?","en"); c("last named",/last writing is from/.test(a.text)&&!/wrote 2 texts/.test(a.text),a.text);
const m=ask("Which month had the most sessions?","en"); c("November",/November 2026/.test(m.text),m.text);
console.log(`wave194-reparos228: ${b}/${n}`);

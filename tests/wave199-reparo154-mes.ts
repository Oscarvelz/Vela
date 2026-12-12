import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const a=ask("How many times did I write in November?","en"); c("November capital",/In November/.test(a.text),a.text.slice(0,140));
console.log(a.text.slice(0,160));
console.log(`wave199-reparo154-mes: ${b}/${n}`);

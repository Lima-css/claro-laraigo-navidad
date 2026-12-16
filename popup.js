const $ = id => document.getElementById(id);
const effects = [
 ["snow","❄","Nieve","Copos suaves en pixel art","#daf2ff","#1976a5"],
 ["lights","✦","Luces de colores","Guirnaldas intermitentes","#fff1c6","#ae5900"],
 ["ornaments","❖","Adornos colgantes","Esferas en el inicio de sesión","#ffe1eb","#bf1538"],
 ["fireworks","✴","Fuegos artificiales","Haz clic en un espacio vacío","#e7e2ff","#6940b7"]
];
const defaults={enabled:true};
for(const [id,icon,name,hint,bg,color] of effects){
 defaults[id]=true;
 $("effects").insertAdjacentHTML("beforeend",'<label><em aria-hidden="true" style="background:'+bg+';color:'+color+'">'+icon+'</em><span>'+name+'<small>'+hint+'</small></span><input type="checkbox" id="'+id+'"></label>');
}
for(let j=0;j<12;j++){
 const bulb=document.createElement("i");
 bulb.style.cssText='left:'+(16+j*24)+'px;top:'+(17+23*Math.sqrt(1-((j-5.5)/6.5)**2))+'px;color:'+["#ffdd65","#60ffd3","#ff94cc","#fff"][j%4]+';animation-delay:-'+j*.41+'s';
 $("wire").append(bulb);
}
const now=new Date(), year=now.getFullYear(), today=Date.UTC(year,now.getMonth(),now.getDate());
const days=(Date.UTC(year+Number(today>Date.UTC(year,11,25)),11,25)-today)/86400000;
$("count").textContent=days===0?"¡Hoy es Navidad!":days===1?"¡Mañana es Navidad!":"Faltan "+days+" días para Navidad";
function show(p){
 for(const key in defaults) $(key).checked=p[key];
 for(const [id] of effects) $(id).disabled=!p.enabled;
 $("wire").hidden=!p.enabled||!p.lights;
}
async function save(p){
 const status=document.querySelector("footer");
 try{await chrome.storage.sync.set(p);status.textContent="Cambios guardados"}
 catch{status.textContent="No se pudieron guardar los cambios"}
 show(await chrome.storage.sync.get(defaults));
}
chrome.storage.sync.get(defaults,show);
document.addEventListener("change",e=>save({[e.target.id]:e.target.checked}));
document.querySelector("button").onclick=()=>save({...defaults,enabled:$("enabled").checked});

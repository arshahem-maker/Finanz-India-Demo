import { readFile, writeFile } from "node:fs/promises";
import { resolve, relative, isAbsolute, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = resolve(process.argv[2] || ".");
const path = relative(root, dir);
if (!(path.startsWith(".." + sep) || isAbsolute(path))) {
  throw Error("Choose an existing private evidence directory outside the repository");
}
const states = JSON.parse(
  await readFile(new URL("../docs/radar/parity.json", import.meta.url), "utf8"),
);
const seen = new Set();
const images = [];
for (const state of states) {
  if (!/^[a-z0-9-]+$/.test(state.key) || seen.has(state.key))
    throw Error("Invalid or duplicate key");
  seen.add(state.key);
  for (const side of ["reference", "build", "diff"]) {
    const file = state.key + "." + side + ".png";
    try {
      await readFile(resolve(dir, file));
      images.push(file);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }
}
const data = JSON.stringify({ states, images }).replaceAll("<", "\\u003c");
await writeFile(
  resolve(dir, "index.html"),
  `<!doctype html><meta charset="utf-8">
<title>Radar comparison</title><style>
body{font:16px system-ui;background:#10150f;color:white;margin:2rem}select,button,input{font:inherit;margin:8px}
main{display:flex;gap:12px;flex-wrap:wrap}figure{margin:0}img{width:390px;display:block}
#overlay{position:relative;width:390px}#overlay img+img{position:absolute;inset:0}
</style><h1>Radar comparison</h1><label>State<select></select></label>
<p id="info"></p><main></main><label>Build overlay<input type="range" min="0" max="100" value="50"></label>
<div id="overlay"></div><script>
const {states,images}=${data};
const select=document.querySelector("select"), main=document.querySelector("main"),
slider=document.querySelector("input"), overlay=document.querySelector("#overlay");
for(const state of states) select.add(new Option(state.key,state.key));
function draw(){
 const state=states[select.selectedIndex];
 document.querySelector("#info").textContent=state.route+" · "+state.observation+" · "+state.status;
 main.replaceChildren();overlay.replaceChildren();
 for(const side of ["reference","build","diff"]){
   const file=state.key+"."+side+".png", box=document.createElement("figure");
   main.append(box);box.textContent=side;
   if(!images.includes(file)){box.append(" — missing");continue}
   const img=new Image();img.src=file;img.alt=file;box.append(img);
   if(side!=="diff")overlay.append(img.cloneNode());
 }
 slider.disabled=overlay.childElementCount!==2;
 if(slider.disabled)overlay.replaceChildren();
 else slider.oninput();
}
slider.oninput=()=>{if(overlay.lastChild)overlay.lastChild.style.opacity=slider.value/100};
select.onchange=draw;draw();
</script>`,
);

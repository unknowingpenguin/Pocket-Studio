(() => {
const $=id=>document.getElementById(id);
const defaults={
 "index.html":`<!doctype html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>My website</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>hello, world! ♡</h1>\n  <p>your website starts here.</p>\n  <button id="hello">click me</button>\n  <script src="script.js"><\/script>\n</body>\n</html>`,
 "style.css":`body {\n  font-family: system-ui, sans-serif;\n  background: #fff0f7;\n  color: #75435d;\n  text-align: center;\n  padding: 3rem 1rem;\n}\nh1 { color: #d66b9d; }\nbutton {\n  background: #e9a5c4;\n  border: 0;\n  border-radius: 8px;\n  padding: 10px 16px;\n}`,
 "script.js":`document.querySelector("#hello")?.addEventListener("click", () => {\n  console.log("hello from Pocket Studio!");\n  alert("it works! ♡");\n});`
};
let project={name:"My first website",files:{...defaults},assets:{}},active="index.html",dirty=false,cm=null;
const storageKey="pocket-studio-project-v1";
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(project));$("saveState").textContent="● Saved";dirty=false}catch(e){$("saveState").textContent="Storage full";}}
function load(){try{const p=JSON.parse(localStorage.getItem(storageKey));if(p?.files)project=p;}catch(e){}}
function esc(s){return s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));}
function renderFiles(){ $("fileList").innerHTML="";Object.keys(project.files).forEach(n=>{let b=document.createElement("div");b.className="file"+(n===active?" active":"");b.innerHTML=`<span>${n.endsWith(".html")?"◇":n.endsWith(".css")?"▧":n.endsWith(".js")?"⌘":"▤"}</span><span>${esc(n)}</span>`;b.onclick=()=>openFile(n);$("fileList").append(b)});Object.keys(project.assets).forEach(n=>{let b=document.createElement("div");b.className="file";b.innerHTML=`<span>▧</span><span>${esc(n)}</span><small>asset</small>`;$("fileList").append(b)});}
function renderTabs(){$("tabs").innerHTML="";Object.keys(project.files).forEach(n=>{let b=document.createElement("button");b.className="tab"+(n===active?" active":"");b.textContent=n;b.onclick=()=>openFile(n);$("tabs").append(b)});}
function modeFor(n){return n.endsWith(".html")?"htmlmixed":n.endsWith(".css")?"css":n.endsWith(".js")?"javascript":"text";}
function setupEditor(){const ta=$("editor");if(window.CodeMirror){cm=CodeMirror.fromTextArea(ta,{lineNumbers:true,mode:modeFor(active),theme:"default",indentUnit:2,tabSize:2,lineWrapping:false});cm.on("change",()=>changed());}else{ta.addEventListener("input",changed)}}
function getValue(){return cm?cm.getValue():$("editor").value}
function setValue(v){if(cm){cm.setOption("mode",modeFor(active));cm.setValue(v)}else $("editor").value=v;highlight();}
function openFile(n){if(!project.files[n])return;active=n;$("fileLabel").textContent=n;if(cm){cm.setOption("mode",modeFor(n));cm.setValue(project.files[n]);}else $("editor").value=project.files[n];renderFiles();renderTabs();highlight();}
function changed(){project.files[active]=getValue();dirty=true;$("saveState").textContent="● Unsaved";highlight();scheduleSave();if(active==="index.html"||active==="style.css"||active==="script.js")schedulePreview();}
let saveTimer,previewTimer;function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(persist,450)}function schedulePreview(){clearTimeout(previewTimer);previewTimer=setTimeout(runPreview,600)}
function highlight(){if(!cm){$("highlight").textContent=getValue();}}
function runPreview(){const html=project.files["index.html"]||"<h1>No index.html</h1>";const css=project.files["style.css"]||"";const js=project.files["script.js"]||"";const assetMap={};Object.entries(project.assets).forEach(([n,v])=>assetMap[n]=v);let doc=html;
for(const [name,data] of Object.entries(assetMap)){const safe=name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");doc=doc.replace(new RegExp(safe,"g"),data);}
if(!/<head[\s>]/i.test(doc))doc=doc.replace(/<html[^>]*>/i,m=>m+"<head></head>");
const style=`<style>${css.replace(/<\/style/gi,"<\\/style")}</style>`;
doc=doc.replace(/<\/head>/i,style+"</head>");if(!doc.includes("</head>"))doc=style+doc;
const bridge=`<script>(function(){const send=(type,args)=>parent.postMessage({pocketStudio:true,type,args:args.map(x=>{try{return typeof x==="object"?JSON.stringify(x):String(x)}catch(e){return String(x)}})},'*');['log','warn','error','info'].forEach(k=>{const old=console[k];console[k]=(...a)=>{send(k,a);old.apply(console,a)}});window.addEventListener('error',e=>send('error',[e.message+' at '+e.lineno]));})();<\/script>`;
const script=`<script>${js.replace(/<\/script/gi,"<\\/script")}<\/script>`;
doc=doc.replace(/<\/body>/i,bridge+script+"</body>");if(!doc.includes("</body>"))doc+=bridge+script;
$("preview").srcdoc=doc;}
window.addEventListener("message",e=>{if(!e.data?.pocketStudio)return;let line=document.createElement("div");line.className=e.data.type==="error"?"error":"";line.textContent="["+e.data.type+"] "+e.data.args.join(" ");$("consoleOutput").append(line);$("consoleOutput").scrollTop=$("consoleOutput").scrollHeight;});
function showModal(title,placeholder,cb){$("modalTitle").textContent=title;$("modalInput").value="";$("modalInput").placeholder=placeholder;$("modal").classList.remove("hidden");$("modalInput").focus();$("modalOK").onclick=()=>{let v=$("modalInput").value.trim();if(v){cb(v);$("modal").classList.add("hidden")}}}
$("modalCancel").onclick=()=>$("modal").classList.add("hidden");
$("newFileBtn").onclick=()=>showModal("Create a file","example.html",n=>{if(!/\.[a-z0-9]+$/i.test(n))n+=".html";if(project.files[n])return alert("That file already exists.");project.files[n]="";openFile(n);persist()});
$("newProjectBtn").onclick=()=>showModal("New project name","My website",n=>{project={name:n,files:{...defaults},assets:{}};active="index.html";openFile(active);persist();runPreview()});
$("saveBtn").onclick=persist;$("runBtn").onclick=runPreview;$("refreshBtn").onclick=runPreview;$("clearConsoleBtn").onclick=()=>$("consoleOutput").textContent="Console cleared.";
$("findBtn").onclick=()=>{let q=prompt("Find text:");if(!q)return;let i=getValue().indexOf(q);if(i<0)alert("Not found.");else if(cm){cm.focus();cm.setCursor(cm.posFromIndex(i));cm.setSelection(cm.posFromIndex(i),cm.posFromIndex(i+q.length));}else{$("editor").focus();$("editor").setSelectionRange(i,i+q.length)}};
$("indentBtn").onclick=()=>{if(cm){let s=cm.getSelection();cm.replaceSelection(s.split("\n").map(x=>"  "+x).join("\n"))}else{$("editor").setRangeText("  ",$("editor").selectionStart,$("editor").selectionEnd,"end");changed()}};
$("menuBtn").onclick=()=>$("workspace").classList.toggle("show-files");
$("previewOnlyBtn").onclick=()=>$("editPreview").classList.toggle("show-preview");
document.querySelectorAll(".mobile-nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".mobile-nav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("editPreview").classList.toggle("show-preview",b.dataset.view==="preview");$("workspace").classList.toggle("show-files",b.dataset.view==="files");});
$("moreBtn").onclick=()=>{let choice=prompt("Pocket Studio\n1 = Add images/assets\n2 = Export project ZIP\n3 = Import project ZIP\n4 = Change theme (coming soon)");if(choice==="1")$("assetInput").click();if(choice==="2")exportZip();if(choice==="3")$("zipInput").click()};
$("assetInput").onchange=async e=>{for(const f of e.target.files){const data=await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});project.assets[f.name]=data;}renderFiles();persist();alert("Assets added. Reference them by filename in your HTML/CSS.");};
async function exportZip(){if(!window.JSZip)return alert("ZIP library needs internet access.");const z=new JSZip();Object.entries(project.files).forEach(([n,v])=>z.file(n,v));for(const [n,v] of Object.entries(project.assets)){const blob=await (await fetch(v)).blob();z.file("assets/"+n,blob)}const blob=await z.generateAsync({type:"blob"});download(blob,(project.name||"website")+".zip");}
function download(blob,name){let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
$("exportZipBtn").onclick=exportZip;$("importZipBtn").onclick=()=>$("zipInput").click();
$("zipInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(!window.JSZip)return alert("ZIP import needs internet access.");try{const z=await JSZip.loadAsync(f);let next={};for(const [n,obj] of Object.entries(z.files)){if(!obj.dir&&!n.startsWith("__MACOSX/")&&!n.includes("/"))next[n]=await obj.async("string");}if(!next["index.html"])throw Error("ZIP needs an index.html at its top level.");project.files=next;project.assets={};active="index.html";openFile(active);persist();runPreview();alert("Project imported!")}catch(err){alert("Could not import ZIP: "+err.message)}e.target.value="";};
$("editor").addEventListener("input",()=>{if(!cm)changed()});$("editor").addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();document.execCommand("insertText",false,"  ")}});
load();renderFiles();renderTabs();if(window.CodeMirror){setupEditor();openFile(active)}else{$("editor").value=project.files[active];}runPreview();setInterval(()=>{if(dirty)persist()},5000);
})();
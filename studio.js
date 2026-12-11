"use strict";
const $ = id => document.getElementById(id);
const packages = [
 ["Pixel Starter",15000,"Basic logo and simple brand sheet"],
 ["Social Spark",10000,"Five social media graphics in agreed formats"],
 ["Launch Kit",15000,"One flyer, three social graphics and visual direction"],
 ["Brand Essentials",25000,"Logo, palette, type guidance and brand sheet"],
 ["Monthly Momentum",30000,"Up to twelve static social designs per month"]
];
const services = [
 ["Logo Design and Brand Identity","For startups defining a visual identity.",0,"1–2 weeks"],
 ["Social Media Design","For creators and shops planning a campaign.",1,"3–5 working days"],
 ["Promotional Design","For event organizers introducing a launch.",2,"1–2 weeks"],
 ["Print-Ready Materials","For businesses needing business cards, flyers or brochures.",null,"3–7 working days"],
 ["Presentation Design","For teams preparing branded slides and pitch decks.",null,"1–2 weeks"],
 ["Monthly Design Support","For brands with a regular content calendar.",4,"monthly schedule"]
];
const projects = [
 {title:"Rupa Editions",category:"Branding",image:"rupa.webp",alt:"Rupa Editions logo, business cards and editorial stationery in olive and plum",description:"A serif identity for a fictional independent publisher, explored across a cover and business cards."},
 {title:"Citrus Club",category:"Social Media",image:"citrus.webp",alt:"Citrus Club social campaign with orange graphics and a phone mockup",description:"A sample campaign exploring bold citrus graphics across square posts and a mobile screen."},
 {title:"Form Festival",category:"Promotional Design",image:"form.webp",alt:"Lilac and violet Form Festival poster and printed event flyers",description:"A fictional design festival identity adapted for a poster and coordinating flyers."},
 {title:"Pixelora Studio leaflet",category:"Print Materials",image:"leaflet-a.webp",alt:"Pixelora Studio’s original purple trifold leaflet",description:"Our team’s trifold introduction to Pixelora Studio and its design services.",original:true},
 {title:"Tide Studio",category:"Presentations",image:"tide.webp",alt:"Tide Studio pitch deck with teal presentation slides",description:"An ocean-inspired presentation concept showing a cover and supporting slides for a fictional studio."}
];
const stages=["Brief Received","In Progress","Review","Completed"];
const defaults=()=>({cart:packages.map(()=>0),enabled:packages.map(()=>true),projects:[],session:""});
let state=defaults(), storageOK=true;
try {
 const saved=JSON.parse(localStorage.getItem("pixelora-v1"));
 if(saved && Array.isArray(saved.projects)){
 state.projects=saved.projects.filter(p=>p && typeof p.email==="string" && p.brief && Array.isArray(p.feedback) && stages.includes(p.status));
 state.cart=packages.map((_,i)=>Number.isInteger(saved.cart?.[i])?Math.max(0,Math.min(99,saved.cart[i])):0);
 state.enabled=packages.map((_,i)=>saved.enabled?.[i]!==false);
 state.session=typeof saved.session==="string"?saved.session:"";
 }
} catch { /* A fresh session also works with storage disabled. */ }
function save(){try{localStorage.setItem("pixelora-v1",JSON.stringify(state));storageOK=true}catch{storageOK=false;notify("Browser storage unavailable. Changes last for this visit only.")}}
function node(tag,value,cls){const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n}
function btn(text,action){const b=node("button",text);b.type="button";b.onclick=action;return b}
function notify(msg){$("toast").textContent=msg;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$("toast").textContent="",3500)}
function panel(title){$("modalTitle").textContent=title;$("panel").replaceChildren();if(!$("modal").open)$("modal").showModal();return $("panel")}
$("close").onclick=()=>$("modal").close();
$("menu").onclick=()=>{$("menu").setAttribute("aria-expanded",$("nav").classList.toggle("open"))};
$("nav").onclick=()=>{$("nav").classList.remove("open");$("menu").setAttribute("aria-expanded","false")};
const money=n=>"LKR "+n.toLocaleString("en-US");
const total=()=>packages.reduce((s,p,i)=>s+p[1]*state.cart[i],0);
function cartSummary(){return packages.flatMap((p,i)=>state.cart[i]?[p[0]+" × "+state.cart[i]]:[]).join(", ")}
function update(){const count=state.cart.reduce((a,b)=>a+b,0);$("bag").textContent="Project bag · "+count;$("estimate").textContent=count?cartSummary()+" · Indicative total "+money(total()):"Custom enquiry · price by quotation";$("account").textContent=state.session?"Dashboard":"Account"}
function add(i){if(!state.enabled[i])return;state.cart[i]=Math.min(99,state.cart[i]+1);save();update();showBag()}
function showBag(){const box=panel("Your project bag");packages.forEach(([name,price],i)=>{if(!state.cart[i])return;const r=node("article");r.append(node("b",name+" · "+money(price)),node("p","Quantity "+state.cart[i]),btn("Decrease",()=>change(-1)),btn("Increase",()=>change(1)),btn("Remove",()=>change(-99)));function change(delta){state.cart[i]=Math.max(0,Math.min(99,state.cart[i]+delta));save();update();showBag()}box.append(r)});box.append(node("p",total()?"Indicative total · "+money(total()):"Your bag is empty. Choose a package or request a custom quotation."),btn("Continue to project brief",()=>{$("modal").close();location.hash="brief";$("fullName").focus()}))}
$("bag").onclick=showBag;
function portfolioImage(project, fullSize) {
 const image = document.createElement("img");
 image.src = "assets/" + project.image;
 image.alt = project.alt;
 image.className = fullSize ? "project-image full" : "project-image";
 image.loading = fullSize ? "eager" : "lazy";
 image.decoding = "async";
 return image;
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const cardObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
 let order = 0;
 for (const entry of entries) {
  if (!entry.isIntersecting) continue;
  const card = entry.target;
  card.style.setProperty("--delay", Math.min(order++, 3) * 55 + "ms");
  card.classList.remove("awaiting-view");
  cardObserver.unobserve(card);
 }
}, {threshold: 0.05}) : null;

let selectedCategory = "All";
let filterTimer;
function selectCategory(category) {
 if (category === selectedCategory) return;
 selectedCategory = category;
 const grid = $("gallery");
 for (const control of $("filters").children) {
  control.setAttribute("aria-pressed", control.textContent === category);
 }
 clearTimeout(filterTimer);
 if (reducedMotion.matches) {
  gallery(category);
  return;
 }
 grid.classList.add("changing");
 grid.inert = true;
 filterTimer = setTimeout(() => gallery(category), 125);
}

function gallery(filter = "All") {
 const filters = $("filters");
 const grid = $("gallery");
 if (!filters.childElementCount) {
  for (const category of ["All", ...new Set(projects.map(project => project.category))]) {
   const button = btn(category, () => selectCategory(category));
   button.setAttribute("aria-pressed", category === filter);
   filters.append(button);
  }
 }
 cardObserver?.disconnect();
 grid.replaceChildren();
 grid.classList.remove("changing");
 grid.inert = false;
 for (const project of projects) {
  if (filter !== "All" && filter !== project.category) continue;
  const credit = project.original ? "Original studio work" : "AI-generated concept";
  const card = btn("", () => previewProject(project));
  card.className = "tile";
  const frame = node("span", undefined, "project-frame");
  frame.append(portfolioImage(project, false), node("span", project.description, "project-overlay"));
  card.setAttribute("aria-haspopup", "dialog");
  card.append(frame, node("b", project.title + " ↗"), node("small", project.category + " · " + credit));
  grid.append(card);
  if (cardObserver && !reducedMotion.matches) {
   card.classList.add("awaiting-view");
   cardObserver.observe(card);
  }
 }
}
function catalog(){const list=$("prices");list.replaceChildren();packages.forEach(([name,price,desc],i)=>{const r=node("div",undefined,"row"),d=node("div");d.append(node("h3",name),node("p",desc));const b=btn(state.enabled[i]?"Choose package +":"Unavailable",()=>add(i));b.disabled=!state.enabled[i];r.append(d,node("strong",money(price)),b);list.append(r)});$("package").replaceChildren(new Option("Custom / use project bag",""));packages.forEach((p,i)=>{if(state.enabled[i])$("package").add(new Option(p[0],i))})}
services.forEach(([name,audience,i,time])=>{const d=node("details");d.append(node("summary",name),node("p",audience+" "+(i===null?"Deliverables and price by quotation.":packages[i][2]+" · indicative "+money(packages[i][1])+".")),node("p","Indicative delivery: "+time+". Usually two revision rounds."),btn("Request this service →",()=>{$("service").value=name;location.hash="brief";$("fullName").focus()}));$("serviceList").append(d)});
function field(parent,id,label,type,options,required=false){const wrap=node("label",label+(required?" *":"")),input=node(options?"select":type==="textarea"?"textarea":"input");input.id=id;input.name=id;input.required=required;if(options)options.forEach(v=>input.add(new Option(v,v)));else if(type!=="textarea")input.type=type;if(!options)input.maxLength=type==="textarea"?2500:300;wrap.append(input);parent.append(wrap);return input}
const specs=[["fullName","Full name","text",null,true],["email","Email","email",null,true],["phone","Contact number","tel"],["business","Business or organization","text"],["service","Service type","",["",...services.map(s=>s[0])],true],["package","Package selection","",[]],["purpose","Project purpose","textarea",null,true],["audience","Target audience","text"],["style","Preferred style","text"],["colors","Preferred colors","text"],["platform","Dimensions or platform","text"],["content","Required text or content","textarea"],["deadline","Preferred deadline","date"],["budget","Budget range (LKR)","text"],["reference","Reference link","url"],["notes","Additional notes","textarea"]];
specs.forEach(s=>field($("fields"),...s));
$("package").onchange=e=>{if(e.target.value!==""){add(Number(e.target.value));e.target.value=""}};
$("briefForm").onreset=e=>{if(e.isTrusted&&!confirm("Clear the brief fields? Your bag will be kept."))e.preventDefault()};
$("briefForm").onsubmit=e=>{e.preventDefault();const brief=Object.fromEntries(new FormData(e.target));const email=brief.email.trim().toLowerCase();if(!brief.fullName.trim()||!brief.purpose.trim()){notify("Enter a name and project purpose.");return}const project={id:"PX-"+Date.now().toString(36).toUpperCase(),email,brief,status:stages[0],selection:cartSummary()||"Custom quotation",total:total(),feedback:[]};state.projects.unshift(project);state.cart.fill(0);save();update();for(const el of e.target.elements){if(el.tagName==="SELECT")el.selectedIndex=0;else if(el.type==="checkbox")el.checked=false;else if(el.tagName==="INPUT"||el.tagName==="TEXTAREA")el.value=""}const box=panel("Demo brief saved locally");box.append(node("p",project.id+" · "+(storageOK?"Saved in this browser.":"Available for this visit only.")+" Use the same email in the demo account to track it."),btn("View project",()=>{state.session=email;save();update();dashboard()}))};
function account(register=false){const box=panel(register?"Register a demo profile":"Demo sign in");box.append(node("p","Use a sample email and a made-up password. This simulates a session. Passwords are discarded and identities are not verified."));const f=node("form");box.append(f);const email=field(f,"demoEmail","Demo email","email",null,true),pw=field(f,"demoPass","Demo password (6+ characters)","password",null,true);pw.minLength=6;pw.autocomplete="new-password";const confirmPw=register?field(f,"repeatPass","Confirm password","password",null,true):null;f.append(btn("Show / hide password",()=>{pw.type=pw.type==="password"?"text":"password";if(confirmPw)confirmPw.type=pw.type}),node("button",register?"Create demo profile":"Enter demo dashboard"));box.append(btn(register?"Use sign in":"Register demo profile",()=>account(!register)));f.onsubmit=e=>{e.preventDefault();if(confirmPw&&pw.value!==confirmPw.value){confirmPw.setCustomValidity("Passwords must match.");confirmPw.reportValidity();confirmPw.setCustomValidity("");return}state.session=email.value.trim().toLowerCase();save();update();dashboard()}}
function dashboard(){const box=panel("Customer dashboard");box.append(node("p","Welcome, "+state.session+" · browser-local demo"));const items=state.projects.filter(p=>p.email===state.session);if(!items.length)box.append(node("p","Your enquiry history is empty. Start a project to see its progress here."));items.forEach(p=>{const a=node("article"),timeline=node("ol",undefined,"stages");stages.forEach(s=>{const li=node("li",s);if(s===p.status)li.setAttribute("aria-current","step");timeline.append(li)});a.append(node("h3",p.id+" · "+p.brief.service),node("p",p.selection+" · "+(p.total?money(p.total):"Quote pending")),node("p",p.brief.purpose),timeline,node("p","Next: "+(stages[stages.indexOf(p.status)+1]||"Project complete")));const detail=node("details");detail.append(node("summary","Full project brief"));specs.filter(s=>p.brief[s[0]]&&s[0]!=="package").forEach(s=>detail.append(node("p",s[1]+": "+p.brief[s[0]])));a.append(detail);p.feedback.forEach(x=>a.append(node("p",x)));const f=node("form"),kind=field(f,"kind"+p.id,"Feedback type","",["Preview notes","Revision request","Approval"]),note=field(f,"note"+p.id,"Consolidated feedback","textarea",null,true);f.append(node("button","Save feedback"));f.onsubmit=e=>{e.preventDefault();p.feedback.push(kind.value+": "+note.value);save();dashboard()};a.append(f);box.append(a)});box.append(btn("Log out",()=>{state.session="";save();update();$("modal").close()}))}
$("account").onclick=()=>state.session?dashboard():account();
$("admin").onclick=function admin(){const box=panel("Studio admin demo");box.append(node("p","Local simulation. Anyone using this browser can view its sample projects. Live roles require server-side authentication and authorization."));const customers=[...new Set(state.projects.map(p=>p.email))];box.append(node("h3","Customers · "+customers.length),node("p",customers.join(", ")||"No demo customers yet."),node("h3","Enquiries and projects · "+state.projects.length));state.projects.forEach(p=>{const a=node("article");a.append(node("b",p.id+" · "+p.brief.fullName),node("p",p.brief.purpose+" · "+p.selection));const select=field(a,"status"+p.id,"Project status","",stages);select.value=p.status;select.onchange=()=>{p.status=select.value;save()};box.append(a)});box.append(node("h3","Package availability"));packages.forEach(([name],i)=>{const l=node("label",undefined,"check"),c=node("input");c.type="checkbox";c.checked=state.enabled[i];c.onchange=()=>{state.enabled[i]=c.checked;if(!c.checked)state.cart[i]=0;save();catalog();update()};l.append(c,name);box.append(l)})};
gallery();catalog();update();

// Animate section headings once on entry. Content stays visible without JS.
if ("IntersectionObserver" in window && !reducedMotion.matches) {
 const sections = new IntersectionObserver(entries => {
  for (const entry of entries) {
   if (!entry.isIntersecting) continue;
   entry.target.classList.add("section-entered");
   sections.unobserve(entry.target);
  }
 }, {threshold: 0});
 document.querySelectorAll("main > section[id], .footer-invite").forEach(section => sections.observe(section));
}

$("copyrightYear").textContent = new Date().getFullYear();
for (const [name] of services) {
 $("footerServices").append(node("li", name));
}
function previewProject(project) {
 const visible = projects.filter(item => selectedCategory === "All" || item.category === selectedCategory);
 let index = visible.indexOf(project);
 const box = panel(project.title);
 const art = portfolioImage(project, true);
 const credit = node("small");
 const description = node("p");
 const original = node("a", "View original leaflet ↗");
 original.href = "assets/leaflet-a.jpg";
 const controls = node("div", undefined, "preview-controls");
 const position = node("span");
 position.setAttribute("aria-live", "polite");
 const previous = btn("← Previous", () => show(-1));
 const next = btn("Next →", () => show(1));
 previous.disabled = next.disabled = visible.length === 1;
 controls.append(previous, position, next);
 box.append(art, controls, credit, description, original);
 function show(step) {
  index = (index + step + visible.length) % visible.length;
  const item = visible[index];
  $("modalTitle").textContent = item.title;
  art.src = "assets/" + item.image;
  art.alt = item.alt;
  original.hidden = !item.original;
  credit.textContent = item.original ? "Original studio work" : "AI-generated concept";
  description.textContent = item.description;
  position.textContent = (index + 1) + " / " + visible.length;
 }
 function arrows(event) {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
   event.preventDefault();
   show(event.key === "ArrowLeft" ? -1 : 1);
  }
 }
 $("modal").addEventListener("keydown", arrows);
 $("modal").addEventListener("close", () => $("modal").removeEventListener("keydown", arrows), {once:true});
 show(0);
}

const header = document.querySelector("header");
const navigationLinks = [...$("nav").querySelectorAll("a")];
let headerFrame = 0;
function syncHeader() {
 headerFrame = 0;
 header.classList.toggle("scrolled", scrollY > 10);
 const current = [...document.querySelectorAll("main > section[id]")].reverse()
  .find(section => section.getBoundingClientRect().top <= header.offsetHeight + 60);
 for (const link of navigationLinks) {
  if (current && link.hash === "#" + current.id) link.setAttribute("aria-current","location");
  else link.removeAttribute("aria-current");
 }
}
addEventListener("scroll", () => { if (!headerFrame) headerFrame = requestAnimationFrame(syncHeader); }, {passive:true});
syncHeader();
header.addEventListener("keydown", event => {
 if (event.key === "Escape" && $("nav").classList.contains("open")) {
  $("menu").click();
  $("menu").focus();
 }
});
const artwork = document.querySelector(".hero-art");
const finePointer = matchMedia("(hover:hover) and (pointer:fine)");
artwork.addEventListener("pointermove", event => {
 if (!finePointer.matches || reducedMotion.matches || event.pointerType === "touch") return;
 const bounds = artwork.getBoundingClientRect();
 artwork.style.setProperty("--shift", ((event.clientX - bounds.left) / bounds.width - .5) * 12 + "px");
});
artwork.addEventListener("pointerleave", () => artwork.style.removeProperty("--shift"));
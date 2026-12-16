/* ============================================================
   GAME ENGINE — shared by every chapter. You don't need to edit this
   to add chapters. Chapter content lives in chapters/*.js.

   Step types a chapter can use:
     story  {t:"story", h:"Heading", body:"<p>HTML text</p>"}
     mcq    {t:"mcq", q:"Question", o:["opt A","opt B",...], a:0, why:"Explanation"}   (a = index of right option)
     tf     {t:"tf", q:"Statement", a:true|false, why:"Explanation"}
     match  {t:"match", h:"Heading", pairs:[["left","right"], ...]}                 (3–6 pairs works best)
     order  {t:"order", h:"Heading", items:["first","second",...]}                   (write them in the CORRECT order)
   ============================================================ */
(function(){
const RANKS=[[0,"Newcomer"],[.15,"Explorer"],[.4,"Scholar"],[.65,"Chronicler"],[.9,"Champion"]];
const $=s=>document.querySelector(s);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const starStr=(n,of=3)=>"★".repeat(n)+`<span class="off">${"★".repeat(Math.max(0,of-n))}</span>`;

/* ---------- saved progress (per device, per chapter) ---------- */
const keyFor=id=>"wakeTheSun:"+id;
function load(id){let s={stars:{},best:0,levels:0};try{const v=JSON.parse(localStorage.getItem(keyFor(id))||"null");if(v)Object.assign(s,v);}catch(e){}return s;}
function store(id,s){try{localStorage.setItem(keyFor(id),JSON.stringify(s));}catch(e){}}
// one-time carry-over from the first single-page version
try{const old=localStorage.getItem("wakeTheSun_v1");if(old&&!localStorage.getItem(keyFor("ss7-ch07"))){localStorage.setItem(keyFor("ss7-ch07"),old);}}catch(e){}

function drawSun(frac,smile){
  let svg="";
  for(let i=0;i<12;i++){const lit=frac*12>=i+1-1e-9;svg+=`<rect x="-4" y="-47" width="8" height="16" rx="4" transform="rotate(${i*30})" fill="${lit?'var(--sun)':'var(--line)'}"/>`;}
  svg+=`<circle r="24" fill="${frac>0?'var(--sun)':'var(--line)'}" opacity="${0.35+frac*0.65}"/>`;
  svg+=`<circle r="24" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>`;
  svg+=`<circle cx="-8" cy="-4" r="2.5" fill="var(--ink)"/><circle cx="8" cy="-4" r="2.5" fill="var(--ink)"/>`;
  svg+=smile?`<path d="M-9 7 Q0 15 9 7" stroke="var(--ink)" stroke-width="2.5" fill="none" stroke-linecap="round"/>`:`<path d="M-7 9 L7 9" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>`;
  $("#sun").innerHTML=svg;
}
function setStats(got,max){
  $("#starCount").textContent=got;$("#starMax").textContent=max||"?";
  const f=max?got/max:0;$("#rank").textContent=RANKS.filter(r=>f>=r[0]).pop()[1];
}

/* ============ LIBRARY (index.html) ============ */
function library(){
  const app=$("#app");
  if(typeof CATALOG==="undefined"||!CATALOG.length){app.innerHTML=`<p class="empty">No chapters yet. Add one in chapters/catalog.js.</p>`;drawSun(0);setStats(0,0);return;}
  let got=0,max=0,cleared=0,levels=0;
  const subjects=[...new Set(CATALOG.map(c=>c.subject||"Other"))];
  let html=`<p class="intro">Do one camp a day, then a quick showdown round. Little and often beats one long cram.</p>`;
  subjects.forEach(sub=>{
    const list=CATALOG.filter(c=>(c.subject||"Other")===sub).sort((a,b)=>(a.number||0)-(b.number||0));
    html+=`<h2 class="subject">${esc(sub)}<small>${list.length} chapter${list.length>1?"s":""}</small></h2><div class="trail">`;
    list.forEach(c=>{
      const s=load(c.id),st=Object.values(s.stars).reduce((a,b)=>a+b,0),mx=(s.levels||0)*3;
      got+=st;max+=mx;levels+=s.levels||0;cleared+=Object.keys(s.stars).length;
      const done=s.levels&&Object.keys(s.stars).length>=s.levels;
      html+=`<a class="camp ${done?'done':''}" href="chapter.html?ch=${encodeURIComponent(c.id)}"><span class="num">${c.number??"•"}</span><span class="txt"><h3>${esc(c.title)}</h3><small>${esc(c.tagline||"")}</small></span><span class="stars">${mx?`${st}/${mx} ★`:`<span class="off">New</span>`}</span></a>`;
    });
    html+=`</div>`;
  });
  html+=`<p class="foot">Progress is saved on this device only.</p>`;
  app.innerHTML=html;
  drawSun(levels?cleared/levels:0,levels&&cleared>=levels);setStats(got,max);
}

/* ============ CHAPTER (chapter.html?ch=ID) ============ */
let CH,META,SAVE,G;
window.registerChapter=function(data){CH=data;};

function chapter(){
  const id=new URLSearchParams(location.search).get("ch");
  META=(typeof CATALOG!=="undefined"?CATALOG:[]).find(c=>c.id===id);
  if(!META)return fail(`No chapter with id "${esc(id||"")}" in chapters/catalog.js.`);
  const sc=document.createElement("script");
  sc.src="chapters/"+META.file;
  sc.onload=()=>{
    if(!CH)return fail(`chapters/${esc(META.file)} loaded, but it didn't call registerChapter({...}).`);
    if(CH.id!==META.id)return fail(`The id inside chapters/${esc(META.file)} is "${esc(CH.id)}" but catalog.js says "${esc(META.id)}". Make them the same.`);
    SAVE=load(CH.id);SAVE.levels=CH.levels.length;store(CH.id,SAVE);
    document.title=(META.number?`Ch ${META.number} · `:"")+META.title;
    $("#chTitle").textContent=META.title;
    $("#chSub").textContent=[META.subject,META.number&&("Chapter "+META.number)].filter(Boolean).join(" · ");
    home();
  };
  sc.onerror=()=>fail(`Couldn't load chapters/${esc(META.file)}. Check the file name in catalog.js matches exactly (capital letters matter on GitHub).`);
  document.body.appendChild(sc);
}
function fail(msg){drawSun(0);setStats(0,0);$("#chTitle").textContent="Chapter not found";$("#app").innerHTML=`<div class="err">${msg}</div><p><a href="index.html">← All chapters</a></p>`;}

function header(){
  const done=CH.levels.filter(l=>SAVE.stars[l.id]).length;
  drawSun(done/CH.levels.length,done===CH.levels.length);
  setStats(Object.values(SAVE.stars).reduce((a,b)=>a+b,0),CH.levels.length*3);
}
function persist(){store(CH.id,SAVE);}

function home(){
  header();
  const app=$("#app"),n=CH.levels.length,done=CH.levels.filter(l=>SAVE.stars[l.id]).length;
  const sd=CH.showdown||{};
  app.innerHTML=`<div class="top"><a class="back" href="index.html" style="text-decoration:none">← All chapters</a></div>
  <p class="intro">${done===n?"You lit the whole sun! Replay any camp for missing stars, or try the showdown.":`${n} camps in this chapter. Go in order, or start anywhere.`}</p>
  <div class="trail">${CH.levels.map((l,i)=>`<button class="camp ${SAVE.stars[l.id]?'done':''}" data-l="${i}"><span class="num">${i+1}</span><span class="txt"><h3>${esc(l.title)}</h3><small>${esc(l.sub||"")}</small></span><span class="stars">${starStr(SAVE.stars[l.id]||0)}</span></button>`).join("")}
  ${tfPool().length?`<button class="camp special" id="goShow"><span class="num">⚡</span><span class="txt"><h3>${esc(sd.title||"Lightning Round")}</h3><small>${esc(sd.desc||"60-second true/false blitz on the whole chapter.")} Best: ${SAVE.best}</small></span></button>`:""}
  ${CH.exam&&CH.exam.length?`<button class="camp special" id="goExam"><span class="num">✎</span><span class="txt"><h3>Exam Corner</h3><small>Likely exam questions. Recall the points, then check the model answer.</small></span></button>`:""}
  </div>
  <p class="foot">Progress is saved on this device only. <button class="linkbtn" id="reset">Reset this chapter</button></p>`;
  app.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>play(+b.dataset.l));
  if($("#goShow"))$("#goShow").onclick=showdown;
  if($("#goExam"))$("#goExam").onclick=exam;
  $("#reset").onclick=e=>{const b=e.target;if(b.dataset.c){SAVE={stars:{},best:0,levels:n};persist();home();}else{b.dataset.c=1;b.textContent="Tap again to confirm reset";}};
  window.scrollTo(0,0);
}

/* ---------- level runner ---------- */
function play(i){G={lvl:CH.levels[i],i,idx:0,xp:0,got:0,max:0};step();}
function topBar(){const n=G.lvl.steps.length;return `<div class="top"><button class="back" id="bk">← Camps</button><div class="bar"><i style="width:${G.idx/n*100}%"></i></div><span class="xp">${G.xp} XP</span></div>`;}
function nextBtn(dis){return `<button class="next" id="nx" ${dis?"disabled":""}>${G.idx===G.lvl.steps.length-1?"Finish camp":"Next →"}</button>`;}
function wire(){$("#bk").onclick=home;$("#nx").onclick=()=>{G.idx++;G.idx>=G.lvl.steps.length?finish():step();};}
function addXP(){$(".xp").textContent=G.xp+" XP";$("#nx").disabled=false;}
const STEP={story,mcq,tf,match,order};
function step(){const s=G.lvl.steps[G.idx];(STEP[s.t]||unknown)(s);window.scrollTo(0,0);}
function unknown(s){$("#app").innerHTML=topBar()+`<div class="card err">Unknown step type "${esc(s.t)}". Use story, mcq, tf, match or order.${nextBtn()}</div>`;wire();}

function story(s){$("#app").innerHTML=topBar()+`<div class="card story"><div class="kind">Story</div><h2>${s.h}</h2>${s.body}${nextBtn()}</div>`;wire();}

function choice(kind,q,buttons,isRight,why){
  $("#app").innerHTML=topBar()+`<div class="card"><div class="kind">${kind}</div><h2>${q}</h2>${buttons}<div id="fb"></div>${nextBtn(true)}</div>`;wire();
  $("#app").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    const ok=isRight(b);G.max+=10;if(ok){G.got+=10;G.xp+=10;}
    $("#app").querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(isRight(x))x.classList.add("right");});
    if(!ok)b.classList.add("wrong");
    $("#fb").innerHTML=`<div class="why"><b>${ok?"Correct! +10":"Not quite."}</b> ${why||""}</div>`;addXP();
  });
}
function mcq(s){const ord=shuffle(s.o.map((o,i)=>i));choice("Question",s.q,`<div class="opts">${ord.map(i=>`<button class="opt" data-i="${i}">${esc(s.o[i])}</button>`).join("")}</div>`,b=>+b.dataset.i===s.a,s.why);}
function tf(s){choice("True or false?",s.q,`<div class="tfrow"><button class="opt" data-v="1">True</button><button class="opt" data-v="0">False</button></div>`,b=>(b.dataset.v==="1")===s.a,s.why);}

function award(pts,miss,msg){const lost=Math.min(pts,miss*3);G.max+=pts;G.got+=pts-lost;G.xp+=pts-lost;$("#fb").innerHTML=`<div class="why"><b>${msg} +${pts-lost} XP</b> ${miss?`(${miss} wrong ${miss>1?"tries":"try"})`:"Perfect, no mistakes."}</div>`;addXP();}
function shake(el){el.classList.remove("shake");void el.offsetWidth;el.classList.add("shake");}

function match(s){
  const L=shuffle(s.pairs.map((p,i)=>i)),R=shuffle(s.pairs.map((p,i)=>i));let sel=null,left=s.pairs.length,miss=0;
  $("#app").innerHTML=topBar()+`<div class="card"><div class="kind">Match it</div><h2>${s.h}</h2><p class="hint">Tap one on the left, then its partner on the right.</p><div class="match"><div class="col">${L.map(i=>`<button class="tile l" data-i="${i}">${esc(s.pairs[i][0])}</button>`).join("")}</div><div class="col">${R.map(i=>`<button class="tile r" data-i="${i}">${esc(s.pairs[i][1])}</button>`).join("")}</div></div><div id="fb"></div>${nextBtn(true)}</div>`;wire();
  $("#app").querySelectorAll(".tile.l").forEach(b=>b.onclick=()=>{if(b.disabled)return;$("#app").querySelectorAll(".tile.l").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");sel=b;});
  $("#app").querySelectorAll(".tile.r").forEach(b=>b.onclick=()=>{
    if(!sel||b.disabled)return;
    if(sel.dataset.i===b.dataset.i){[sel,b].forEach(x=>{x.classList.remove("sel");x.classList.add("ok");x.disabled=true;});sel=null;if(--left===0)award(s.pairs.length*5,miss,"All matched!");}
    else{miss++;shake(b);shake(sel);}
  });
}
function order(s){
  const pool=shuffle(s.items.map((t,i)=>i));let nextI=0,miss=0;
  $("#app").innerHTML=topBar()+`<div class="card order"><div class="kind">Put in order</div><h2>${s.h}</h2><p class="hint">Tap what comes first, then what comes next.</p><div class="picked" id="pk"></div><div class="pool">${pool.map(i=>`<button class="tile" data-i="${i}">${esc(s.items[i])}</button>`).join("")}</div><div id="fb"></div>${nextBtn(true)}</div>`;wire();
  $("#app").querySelectorAll(".pool .tile").forEach(b=>b.onclick=()=>{
    if(+b.dataset.i===nextI){const d=document.createElement("div");d.textContent=s.items[nextI];$("#pk").appendChild(d);b.remove();if(++nextI===s.items.length)award(s.items.length*5,miss,"Sequence complete!");}
    else{miss++;shake(b);}
  });
}
function finish(){
  const pct=G.max?G.got/G.max:1,st=pct>=.9?3:pct>=.7?2:1;
  SAVE.stars[G.lvl.id]=Math.max(SAVE.stars[G.lvl.id]||0,st);persist();header();
  const nxt=CH.levels[G.i+1],hasSd=tfPool().length;
  const msg=st===3?"Brilliant! You know this camp inside out.":st===2?"Good work. Replay once more for the third star.":"Camp cleared. Replay it tomorrow and watch the stars go up.";
  $("#app").innerHTML=`<div class="top"><button class="back" id="bk">← Camps</button><div class="bar"><i style="width:100%"></i></div><span class="xp">${G.xp} XP</span></div>
  <div class="card result"><div class="kind">Camp cleared</div><h2>${esc(G.lvl.title)}</h2><div class="big">${starStr(st)}</div><p>${Math.round(pct*100)}% correct · ${G.xp} XP</p><p>${msg}</p>
  <button class="next" id="nx">${nxt?`Next camp: ${esc(nxt.title)} →`:hasSd?`Try the ${esc((CH.showdown||{}).title||"Lightning Round")} →`:"Back to camps"}</button>
  <button class="next" id="again" style="background:var(--ground);color:var(--ink);border:2px solid var(--line)">Replay this camp</button></div>`;
  $("#bk").onclick=home;$("#nx").onclick=()=>nxt?play(G.i+1):hasSd?showdown():home();$("#again").onclick=()=>play(G.i);
  window.scrollTo(0,0);
}

/* ---------- showdown ---------- */
function tfPool(){return CH.levels.flatMap(l=>l.steps.filter(s=>s.t==="tf")).concat((CH.showdown&&CH.showdown.extra)||[]);}
function showdown(){
  const pool=shuffle(tfPool()),title=(CH.showdown||{}).title||"Lightning Round";let t=60,score=0,k=0,timer;
  $("#app").innerHTML=`<div class="top"><button class="back" id="bk">← Camps</button><span class="xp">Best: ${SAVE.best}</span></div>
  <div class="card"><div class="kind">${esc(title)}</div><div class="timer" id="tm">60</div><h2 id="sq" style="min-height:3.6em;text-align:center"></h2><div class="tfrow"><button class="opt" id="tT">True</button><button class="opt" id="tF">False</button></div><p class="hint" style="text-align:center;margin-top:12px">Score: <b id="sc">0</b> · Wrong answers cost 3 seconds</p></div>`;
  $("#bk").onclick=()=>{clearInterval(timer);home();};
  const show=()=>{$("#sq").textContent=pool[k%pool.length].q;};
  const ans=v=>{if(t<=0)return;const ok=pool[k%pool.length].a===v;if(ok)score++;else t=Math.max(0,t-3);
    const b=v?$("#tT"):$("#tF");b.classList.add(ok?"right":"wrong");setTimeout(()=>b.classList.remove("right","wrong"),220);$("#sc").textContent=score;k++;show();};
  $("#tT").onclick=()=>ans(true);$("#tF").onclick=()=>ans(false);show();
  timer=setInterval(()=>{t--;$("#tm").textContent=Math.max(t,0);$("#tm").classList.toggle("low",t<=10);if(t<=0){clearInterval(timer);end();}},1000);
  function end(){const rec=score>SAVE.best;if(rec){SAVE.best=score;persist();}
    $("#app").querySelector(".card").innerHTML=`<div class="result"><div class="kind">Time's up</div><h2>${score} correct</h2><p>${rec?"New best score!":"Your best is "+SAVE.best+". One more round?"}</p><button class="next" id="rp">Play again</button></div>`;
    $("#rp").onclick=showdown;}
  window.scrollTo(0,0);
}

/* ---------- exam corner ---------- */
function exam(){
  $("#app").innerHTML=`<div class="top"><button class="back" id="bk">← Camps</button></div>
  <div class="tipbox"><h3>How to score full marks</h3><ol><li>Count the marks: 3 marks = at least 3 clear points.</li><li>Start with the key term or a one-line definition.</li><li>Add one name, date or example per point. Examiners look for these.</li><li>Underline the keywords.</li></ol></div>
  <p class="hint">Open a question. Say or write your answer first, tick the points you remembered, then read the model answer.</p>
  ${CH.exam.map((e,i)=>`<details class="card qa"><summary><span class="m">${esc(e.m)}</span><span>${esc(e.q)}</span></summary>
    <ul class="pts">${e.pts.map((p,j)=>`<li><label><input type="checkbox" id="x${i}_${j}"> <span>${esc(p)}</span></label></li>`).join("")}</ul>
    <div class="model"><b>Model answer:</b> ${esc(e.model)}</div></details>`).join("")}`;
  $("#bk").onclick=home;window.scrollTo(0,0);
}

window.Quest={library,chapter};
})();

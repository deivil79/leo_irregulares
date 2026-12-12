"use strict";
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const KEY = "leo-irregular-quest-v1";
  const DAY_ID = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const TODAY = () => DAY_ID(new Date());
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const shuffle = a => [...a].sort(() => Math.random() - .5);
  const getStats = id => state.stats[id] || {right:0,wrong:0,streak:0,due:0};
  const isMastered = v => getStats(v.id).streak >= 3;
  const isWrong = v => { const s=getStats(v.id); return s.wrong>0 && s.streak<2; };
  const isDue = v => {const s=getStats(v.id); return (s.right+s.wrong)>0 && s.due<=Date.now();};
  const partExists = v => v.part!=="-" && !v.part.startsWith("(");
  const norm = s => String(s || "").trim().toLowerCase().replace(/\s+/g," ").replace(/[’‘]/g,"'");
  const correct = (input, expected) => {
    const n=norm(input), parts=expected.replace(/[()]/g,"").split("/").map(norm);
    return !!n && (n===norm(expected) || parts.includes(n));
  };
  const unique = arr => [...new Set(arr)];
  function load() {try {return JSON.parse(localStorage.getItem(KEY))||{};} catch {return {};}}
  const saved = load();
  const state = {
    stats: saved.stats && typeof saved.stats==="object" ? saved.stats : {},
    favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
    history: Array.isArray(saved.history) ? saved.history : [],
    days: Array.isArray(saved.days) ? saved.days : [],
    dark: !!saved.dark,
    exam: saved.exam && saved.exam.status==="active" ? saved.exam : null
  };
  function persist() { try {localStorage.setItem(KEY,JSON.stringify(state));} catch(e) {console.warn("No se pudo guardar el progreso",e);} }
  let block="all", view="inicio", deckMode="all", flash=[], flashIndex=0, flashShown=false, flashAnswered=0;
  let practice=[], practiceIndex=0, practiceAnswered=false, practiceCorrect=0, practiceWrong=0;
  let examSize=10, testResult=null, toastHandle;
  const pool = () => block==="all" ? VERBS : VERBS.filter(v=>v.block===block);
  function verbalLabel(v) {return v.base.startsWith("Lie (") ? (v.base.includes("bed")?"Lie (tumbarse)":"Lie (mentir)") : v.base;}
  function record(v,yes) {
    const s={...getStats(v.id)};
    s.right=(s.right||0)+(yes?1:0); s.wrong=(s.wrong||0)+(yes?0:1);
    s.streak=yes?Math.min(50,(s.streak||0)+1):0;
    s.due=yes ? Date.now()+[0,864e5,3*864e5,7*864e5,14*864e5][Math.min(4,s.streak)] : Date.now();
    s.last=Date.now();
    state.stats[v.id]=s;
    if(!state.days.includes(TODAY())) state.days.push(TODAY());
    persist();
    updateDashboard();
  }
  function practicedCount(){return VERBS.filter(v=>{const s=getStats(v.id);return s.right+s.wrong>0;}).length;}
  function streakDays(){
    const dates=new Set(state.days);
    let cursor = new Date();
    // Se puede mantener la racha de ayer antes de practicar hoy.
    if(!dates.has(DAY_ID(cursor))) cursor.setDate(cursor.getDate()-1);
    let n=0;
    while(dates.has(DAY_ID(cursor))){n++;cursor.setDate(cursor.getDate()-1);}
    return n;
  }
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastHandle);toastHandle=setTimeout(()=>t.classList.remove("show"),2400);}
  function viewTo(next) {
    if(!["inicio","tarjetas","practica","examen","lista"].includes(next)) next="inicio";
    view=next;
    $$(".view").forEach(s=>s.classList.toggle("active",s.id==="view-"+next));
    $$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===next));
    if(location.hash!=="#"+next) history.replaceState(null,"","#"+next);
    if(next==="inicio") updateDashboard();
    if(next==="tarjetas") {if(!flash.length) newFlash(); else renderFlash();}
    if(next==="practica"){if(!practice.length) newPractice(); else renderPractice();}
    if(next==="examen") renderExam();
    if(next==="lista") renderTable();
    window.scrollTo({top:0,behavior:"instant"});
  }
  function updateDashboard() {
    const mastered=VERBS.filter(isMastered).length, due=VERBS.filter(isDue).length;
    const practiced=practicedCount(), errors=VERBS.filter(isWrong).length;
    $("#stats-grid").innerHTML=[
      ["📚",VERBS.length,"Verbos de la lista"],
      ["✅",mastered,"Dominados (3 aciertos)"],
      ["🧠",practiced,"Ya practicados"],
      ["🔁",errors,"Pendientes por errores"]
    ].map(([icon,num,label])=>`<div class="stat"><span class="stat-icon">${icon}</span><span class="stat-copy"><strong>${num}</strong><small>${label}</small></span></div>`).join("");
    $("#streak-chip").textContent=`🔥 ${streakDays()} día${streakDays()===1?"":"s"}`;
    $("#mission-content").innerHTML=`<div class="mission-card"><span class="number">${due || Math.max(0,Math.min(10,VERBS.length-practiced))}</span><div><strong>${due?"¡Te esperan verbos para repasar!":"Aprende 10 verbos nuevos"}</strong><small>${due?"Repasa primero los que necesitan atención.":"Poco a poco irás acumulando avances."}</small></div><button class="button button-primary" data-go="tarjetas">${due?"Repasar":"Empezar"} →</button></div>`;
    $("#block-progress").innerHTML=BLOCKS.map(b=>{
      const list=VERBS.filter(v=>v.block===b),m=list.filter(isMastered).length;
      return `<div class="block-row"><strong>Bloque ${esc(b)}</strong><div class="mini-meter"><span style="width:${100*m/list.length}%"></span></div><small>${m}/${list.length}</small></div>`;
    }).join("");
  }
  function setBlock(b){
    block=b; $("#block-select").value=b;
    newFlash(); newPractice(); testResult=null;
    updateDashboard();
    if(view==="examen" && !state.exam) renderExam();
    if(view==="lista") renderTable();
    toast(b==="all"?"Todos los bloques seleccionados":"Estudiando el bloque "+b);
  }
  function cardsForMode(){
    const verbs=pool();
    if(deckMode==="due") return verbs.filter(isDue);
    if(deckMode==="wrong") return verbs.filter(isWrong);
    return [...verbs];
  }
  function newFlash(random=false){
    flash=cardsForMode();if(random)flash=shuffle(flash);
    flashIndex=0;flashShown=false;flashAnswered=0;
    if(view==="tarjetas")renderFlash();
  }
  function renderFlash(){
    const space=$("#flash-space"), actions=$("#flash-actions");
    $$(".pill-option").forEach(b=>b.classList.toggle("active",b.dataset.deck===deckMode));
    const total=flash.length;
    $("#flash-count").textContent=total? `Tarjeta ${Math.min(flashIndex+1,total)} de ${total}`:"No hay tarjetas en este filtro";
    $("#flash-meter").style.width=(total?Math.min(100,flashIndex/total*100):0)+"%";
    $("#flash-side-stats").innerHTML=`<div class="small-row"><span>Bloque seleccionado</span><b>${block==="all"?"Todos":esc(block)}</b></div><div class="small-row"><span>Tarjetas</span><b>${total}</b></div><div class="small-row"><span>Evaluadas ahora</span><b>${flashAnswered}</b></div>`;
    if(!total){space.innerHTML=`<div class="empty">🎉<strong>¡Nada pendiente aquí!</strong>Prueba el filtro «Todas» o elige otro bloque.</div>`;actions.innerHTML=`<button class="button button-primary" data-deck="all">Ver todas las tarjetas</button>`;return;}
    if(flashIndex>=total){space.innerHTML=`<div class="empty">🏅<strong>¡Ronda completada!</strong>Has llegado al final de las tarjetas. Un descanso también ayuda a aprender.</div>`;actions.innerHTML=`<button class="button button-primary" id="flash-restart">Otra ronda ↻</button><button class="button button-outline" data-go="practica">Practicar ✎</button>`;$("#flash-meter").style.width="100%";return;}
    const v=flash[flashIndex];
    const fav=state.favorites.includes(v.id);
    space.innerHTML=`<div class="flash-card ${flashShown?"is-revealed":""}" role="button" tabindex="0" aria-label="Tarjeta. Pulsa para ${flashShown?"ocultar":"mostrar"} respuesta" id="study-card">
      <span class="card-kicker">Bloque ${esc(v.block)} · ${flashShown?"LAS FORMAS":"INFINITIVO"}</span>
      <span class="card-word">${esc(verbalLabel(v))}</span>
      <span class="card-meaning">${esc(v.meaning)}</span>
      ${flashShown?`<span class="card-answer"><span class="answer-tile"><small>Past simple</small><b>${esc(v.past)}</b></span><span class="answer-tile"><small>Past participle</small><b>${esc(v.part)}</b></span></span>`:`<span class="flip-hint">Toca para descubrir el pasado y el participio ↻</span>`}
    </div>`;
    actions.innerHTML=flashShown?
      `<button class="button button-bad" data-flash-grade="bad">↺ Repasar</button><button class="button button-good" data-flash-grade="good">✓ Lo sabía</button><button class="tiny-btn ${fav?"on":""}" data-favorite="${v.id}" aria-label="Marcar favorito">${fav?"★":"☆"}</button><button class="tiny-btn" id="listen-word" title="Pronunciar las formas en inglés">🔊 Escuchar</button>`:
      `<button class="button button-primary" id="show-answer">Mostrar respuesta</button><button class="tiny-btn ${fav?"on":""}" data-favorite="${v.id}" aria-label="Marcar favorito">${fav?"★":"☆"}</button><button class="tiny-btn" id="listen-word" title="Pronunciar el infinitivo en inglés">🔊</button>`;
  }
  function flipFlash(){if(flashIndex>=flash.length)return;flashShown=!flashShown;renderFlash();}
  function gradeFlash(good){
    if(!flashShown) return;
    const v=flash[flashIndex];
    record(v,good);
    flashAnswered++;
    if(!good && !flash.slice(flashIndex+1).some(x=>x.id===v.id)) flash.push(v);
    flashIndex++;flashShown=false;renderFlash();
    if(good)toast("¡Bien hecho! ⭐");else toast("¡Buen intento! Volverá a salir 💪");
  }
  function newPractice(){
    let candidates=pool();
    if($("#practice-hard")?.checked){const wrong=candidates.filter(isWrong);if(wrong.length)candidates=wrong;}
    practice=shuffle(candidates).slice(0,Math.min(10,candidates.length));
    practiceIndex=0;practiceCorrect=0;practiceWrong=0;practiceAnswered=false;
    if(view==="practica")renderPractice();
  }
  function renderPractice(){
    $("#practice-count").textContent=`Pregunta ${Math.min(practiceIndex+1,practice.length||1)} de ${practice.length}`;
    $("#practice-meter").style.width=(practice.length?practiceIndex/practice.length*100:0)+"%";
    $("#practice-side-stats").innerHTML=`<div class="small-row"><span>Respuestas correctas</span><b>${practiceCorrect}</b></div><div class="small-row"><span>A mejorar</span><b>${practiceWrong}</b></div><div class="small-row"><span>Bloque</span><b>${block==="all"?"Todos":esc(block)}</b></div>`;
    const space=$("#practice-space");
    if(!practice.length){space.innerHTML=`<div class="empty">📚<strong>No hay verbos disponibles</strong>Elige un bloque que contenga verbos.</div>`;return;}
    if(practiceIndex>=practice.length){
      $("#practice-meter").style.width="100%";
      space.innerHTML=`<div class="empty">🎊<strong>¡Buen entrenamiento!</strong>${practiceCorrect} correctos y ${practiceWrong} por repasar. ¡Cada intento cuenta!<br><button class="button button-primary" id="practice-restart">Otra ronda ↻</button></div>`;
      return;
    }
    const v=practice[practiceIndex], part=partExists(v);
    space.innerHTML=`<div class="card-kicker">ESCRIBE LAS FORMAS EN INGLÉS</div><div class="quiz-word">${esc(verbalLabel(v))}</div><div class="quiz-meaning">${esc(v.meaning)} · Bloque ${esc(v.block)}</div>
      <form class="quiz-form" id="practice-form" autocomplete="off">
        <div class="form-grid">
          <label class="field">PAST SIMPLE<input id="answer-past" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" required placeholder="Escribe el pasado…" ${practiceAnswered?"disabled":""}></label>
          ${part?`<label class="field">PAST PARTICIPLE<input id="answer-part" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" required placeholder="Escribe el participio…" ${practiceAnswered?"disabled":""}></label>`:`<div class="field"><span>PAST PARTICIPLE</span><div class="feedback" style="margin:0">Este modal no tiene participio propio en la tabla.</div></div>`}
        </div><button type="submit" class="button button-primary button-full" id="check-practice">Comprobar respuesta →</button>
      </form><div id="practice-feedback" aria-live="polite"></div>`;
    $("#answer-past").focus({preventScroll:true});
  }
  function checkPractice(e){
    e.preventDefault();
    if(practiceAnswered)return;
    const v=practice[practiceIndex], part=partExists(v);
    const p=$("#answer-past").value,pp=part?$("#answer-part").value:"";
    const pgood=correct(p,v.past),ppgood=!part || correct(pp,v.part), good=pgood&&ppgood;
    record(v,good);
    if(good)practiceCorrect++;else {practiceWrong++;if(practice.length<30 && !practice.slice(practiceIndex+1).some(x=>x.id===v.id)) practice.push(v);}
    practiceAnswered=true;
    $$("#practice-form input").forEach(i=>i.disabled=true);
    $("#check-practice").style.display="none";
    $("#practice-feedback").innerHTML=`<div class="feedback ${good?"good":"bad"}"><strong>${good?"🎉 ¡Correcto! Muy bien.":"💪 Casi. Revisa las formas:"}</strong>
      <p><b>Past:</b> ${esc(v.past)} ${pgood?"✓":"✗"} · <b>Participle:</b> ${esc(v.part)} ${ppgood?"✓":"✗"}</p>
      ${v.base==="Be"?"<p>Recuerda: was y were dependen del sujeto.</p>":""}
      ${v.base.startsWith("Lie")?"<p>Ojo: «lie» (tumbarse) y «lie» (mentir) se conjugan de manera diferente.</p>":""}
    </div><button class="button button-primary button-full" id="practice-next" style="margin-top:14px">${practiceIndex+1>=practice.length?"Ver resumen":"Siguiente verbo →"}</button>`;
    $("#practice-count").textContent=`Pregunta ${practiceIndex+1} de ${practice.length}`;
    $("#practice-side-stats").innerHTML=`<div class="small-row"><span>Respuestas correctas</span><b>${practiceCorrect}</b></div><div class="small-row"><span>A mejorar</span><b>${practiceWrong}</b></div>`;
  }
  function createChoices(v,kind){
    const val=v[kind], distractors=shuffle(unique(VERBS.filter(o=>o.id!==v.id && (kind!=="part" || partExists(o))).map(o=>o[kind]).filter(s=>s!==val && !s.startsWith("(") && s!=="-")));
    return shuffle([val,...distractors.slice(0,3)]);
  }
  function startExam(){
    const list=shuffle(pool()).slice(0,Math.min(examSize,pool().length));
    if(!list.length){toast("Selecciona un bloque con verbos.");return;}
    const qs=list.map(v=>{
      const kind=partExists(v) && Math.random()>.5?"part":"past";
      return {id:v.id,kind,options:createChoices(v,kind)};
    });
    state.exam={status:"active",questions:qs,answers:{},index:0,started:Date.now(),deadline:Date.now()+qs.length*30000,block};
    testResult=null;persist();renderExam();toast("¡Suerte, Leo! 🍀");
  }
  function examAnswer(index){
    const e=state.exam;if(!e || e.answers[e.index]!==undefined)return;
    e.answers[e.index]=index;persist();renderExam();
  }
  function examNext(){
    const e=state.exam;if(!e)return;
    if(e.index+1>=e.questions.length)finishExam();
    else {e.index++;persist();renderExam();}
  }
  function finishExam(){
    const e=state.exam;
    if(!e)return;
    const reviewed=e.questions.map((q,i)=>{
      const v=VERBS[q.id],expected=v[q.kind],choice=q.options[e.answers[i]],good=choice===expected;
      record(v,good);
      return {v,kind:q.kind,choice,expected,good};
    });
    const good=reviewed.filter(x=>x.good).length,score=Math.round(good/reviewed.length*100);
    const result={date:Date.now(),good,total:reviewed.length,score,items:reviewed.map(x=>({id:x.v.id,kind:x.kind,choice:x.choice,expected:x.expected,good:x.good}))};
    state.history.unshift({date:result.date,good,total:result.total,score});
    state.history=state.history.slice(0,25);state.exam=null;testResult=result;persist();renderExam();updateDashboard();
  }
  function tickExam(){
    const e=state.exam;if(!e)return;
    const left=Math.max(0,e.deadline-Date.now());
    if(left<=0){finishExam();return;}
    const el=$("#exam-clock");
    if(el){el.textContent=formatTime(left);el.classList.toggle("low",left<60000);}
  }
  const formatTime=t=>[Math.floor(t/60000),Math.floor(t%60000/1000)].map(n=>String(n).padStart(2,"0")).join(":");
  function renderExam(){
    const space=$("#exam-space"), e=state.exam;
    if(testResult){
      const r=testResult;
      space.innerHTML=`<div class="setup-card"><div class="eyebrow dark">RETO TERMINADO</div><h2>${r.score>=80?"¡Excelente trabajo! 🏆":r.score>=50?"¡Vas por buen camino! 💫":"¡A seguir aprendiendo! 🌱"}</h2><div class="result-ring" style="--pct:${r.score}%"><div><strong>${(r.score/10).toFixed(1)}</strong><small>sobre 10</small></div></div><p>Has acertado <b>${r.good} de ${r.total}</b> preguntas. Aquí tienes tu corrección:</p><button class="button button-primary" id="exam-restart">Nuevo desafío ↻</button></div>
        <div class="review-list">${r.items.map((a,i)=>`<div class="review-item"><strong>${a.good?"✅":"❌"} ${i+1}. ${esc(verbalLabel(VERBS[a.id]))} — ${a.kind==="past"?"Past simple":"Past participle"}</strong><small>Tu respuesta: ${esc(a.choice??"Sin responder")} · Solución: ${esc(a.expected)}</small></div>`).join("")}</div>`;
    } else if(!e){
      space.innerHTML=`<div class="setup-card"><div class="setup-art">🏆</div><h2>¿Preparado para el desafío?</h2><p>Elige cuántas preguntas quieres responder. Habrá una mezcla de pasado y participio del bloque seleccionado.</p><div class="size-choices"><button class="size-choice ${examSize===10?"selected":""}" data-size="10">10 preguntas</button><button class="size-choice ${examSize===20?"selected":""}" data-size="20">20 preguntas</button></div><p style="font-size:12px">Disponibles: ${pool().length} verbos del bloque ${block==="all"?"completo":esc(block)}. Si eliges más preguntas que verbos, se usarán todos sin repetir.</p><button class="button button-primary" id="exam-start">Comenzar examen →</button></div>`;
    } else {
      const q=e.questions[e.index],v=VERBS[q.id],selected=e.answers[e.index],answered=selected!==undefined,expected=v[q.kind];
      space.innerHTML=`<div class="exam-hud"><span class="subtle">Pregunta ${e.index+1} de ${e.questions.length}</span><span id="exam-clock" class="exam-clock">00:00</span></div><div class="meter"><div style="width:${(e.index)/e.questions.length*100}%"></div></div>
        <div class="card-kicker">¿CUÁL ES EL ${q.kind==="past"?"PAST SIMPLE":"PAST PARTICIPLE"}?</div><div class="quiz-word">${esc(verbalLabel(v))}</div><div class="quiz-meaning">${esc(v.meaning)} · Bloque ${esc(v.block)}</div>
        <div class="option-grid">${q.options.map((o,i)=>`<button class="answer-choice ${answered?(o===expected?"correct":i===selected?"incorrect":""):""} ${i===selected?"selected":""}" data-choice="${i}" ${answered?"disabled":""}>${"ABCD"[i]}. ${esc(o)}</button>`).join("")}</div>
        ${answered?`<div class="feedback ${q.options[selected]===expected?"good":"bad"}"><strong>${q.options[selected]===expected?"✅ ¡Respuesta correcta!":"❌ Esta vez no, pero ya lo sabes."}</strong><p>${esc(v.base)} · ${esc(v.past)} · ${esc(v.part)}</p></div><button class="button button-primary button-full" style="margin-top:16px" id="exam-next">${e.index+1===e.questions.length?"Terminar y corregir":"Siguiente pregunta →"}</button>`:`<p class="subtle" style="margin-top:20px">Elige una respuesta. No se puede cambiar después.</p>`}
      `;
      tickExam();
    }
    $("#exam-history").innerHTML=state.history.length? `<h3>Últimos intentos</h3>${state.history.slice(0,5).map(x=>`<div class="small-row"><span>${new Date(x.date).toLocaleDateString("es-ES")}</span><b>${x.good}/${x.total} · ${(x.score/10).toFixed(1)}</b></div>`).join("")}`:"<p>Aún no has hecho ningún examen. ¡El primero está esperando!</p>";
  }
  function renderTable(){
    const q=norm($("#list-search").value), favorites=$("#list-favorites").checked;
    const arr=pool().filter(v=>(!favorites || state.favorites.includes(v.id)) && (!q || norm([v.base,v.past,v.part,v.meaning,v.block].join(" ")).includes(q)));
    $("#verbs-table").innerHTML=arr.map(v=>`<tr><td>${esc(verbalLabel(v))}</td><td>${esc(v.past)}</td><td>${esc(v.part)}</td><td>${esc(v.meaning)}</td><td><span class="block-tag">${esc(v.block)}</span></td><td><button class="favorite-btn ${state.favorites.includes(v.id)?"on":""}" aria-label="Favorito: ${esc(verbalLabel(v))}" data-favorite="${v.id}">${state.favorites.includes(v.id)?"★":"☆"}</button></td></tr>`).join("");
    $("#list-total").textContent=`Mostrando ${arr.length} de ${pool().length} verbos`;
    if(!arr.length)$("#verbs-table").innerHTML='<tr><td colspan="6" class="empty">No se han encontrado verbos con esos filtros.</td></tr>';
  }
  function toggleFavorite(id) {
    id=Number(id);const pos=state.favorites.indexOf(id);
    if(pos<0){state.favorites.push(id);toast("Añadido a tus favoritos ⭐");}else{state.favorites.splice(pos,1);toast("Quitado de favoritos");}
    persist();if(view==="lista")renderTable();if(view==="tarjetas")renderFlash();
  }
  function pronounce(){
    if(!("speechSynthesis" in window)){toast("Este navegador no dispone de voz.");return;}
    const v=flash[flashIndex];if(!v)return;
    const txt=flashShown?[verbalLabel(v),v.past,v.part].filter(s=>s!=="-"&&!s.startsWith("(")).join(". "):verbalLabel(v);
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang="en-GB";u.rate=.78;
    speechSynthesis.speak(u);
  }
  document.addEventListener("click",ev=>{
    const t=ev.target.closest("button, #study-card");if(!t)return;
    if(t.dataset.view){viewTo(t.dataset.view);return;}
    if(t.dataset.go){viewTo(t.dataset.go);return;}
    if(t.dataset.deck){deckMode=t.dataset.deck;newFlash();return;}
    if(t.dataset.flashGrade){gradeFlash(t.dataset.flashGrade==="good");return;}
    if(t.dataset.favorite!==undefined){toggleFavorite(t.dataset.favorite);return;}
    if(t.dataset.size){examSize=Number(t.dataset.size);renderExam();return;}
    if(t.dataset.choice!==undefined){examAnswer(Number(t.dataset.choice));return;}
    if(t.id==="study-card" || t.id==="show-answer"){flipFlash();return;}
    if(t.id==="flash-shuffle"){newFlash(true);toast("Tarjetas mezcladas 🔀");return;}
    if(t.id==="flash-restart"){newFlash(true);return;}
    if(t.id==="listen-word"){pronounce();return;}
    if(t.id==="practice-next"){practiceIndex++;practiceAnswered=false;renderPractice();return;}
    if(t.id==="practice-restart"){newPractice();return;}
    if(t.id==="exam-start"){startExam();return;}
    if(t.id==="exam-next"){examNext();return;}
    if(t.id==="exam-restart"){testResult=null;renderExam();return;}
    if(t.id==="list-print"){window.print();return;}
    if(t.id==="theme-toggle"){state.dark=!state.dark;document.documentElement.dataset.theme=state.dark?"dark":"light";t.textContent=state.dark?"☀":"☾";persist();return;}
  });
  document.addEventListener("keydown",ev=>{
    if(ev.target.id==="study-card" && (ev.key===" "||ev.key==="Enter")){ev.preventDefault();flipFlash();}
  });
  document.addEventListener("submit",e=>{if(e.target.id==="practice-form")checkPractice(e);});
  $("#block-select").addEventListener("change",e=>setBlock(e.target.value));
  $("#practice-hard").addEventListener("change",newPractice);
  $("#list-search").addEventListener("input",renderTable);
  $("#list-favorites").addEventListener("change",renderTable);
  window.addEventListener("hashchange",()=>viewTo(location.hash.slice(1)));
  function init(){
    BLOCKS.forEach(b=>{$("#block-select").insertAdjacentHTML("beforeend",`<option value="${esc(b)}">Bloque ${esc(b)} (${VERBS.filter(v=>v.block===b).length})</option>`);});
    document.documentElement.dataset.theme=state.dark?"dark":"light";
    $("#theme-toggle").textContent=state.dark?"☀":"☾";
    updateDashboard();setInterval(tickExam,1000);
    viewTo(location.hash.slice(1)||"inicio");
    if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
  }
  init();
})();
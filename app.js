const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const today = () => new Date().toISOString().slice(0,10);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now()+Math.random().toString(16).slice(2));
const phrases = ["أقوى طالبة!","يا بطلة!","شطووورة!","فخورة فيك مرة!","يا عسل يا منجزة!","مبدعة كالعادة!","Engineering Queen!","You did it, girl!","إنجاز يفتح النفس!","خطوة عظيمة يا قمر!","يا سلام على الهمة!","تستاهلين كل الفخر!","نجمة اليوم بلا منازع!","هذا هو الإبداع!","واو، كم أنتِ رائعة!","كل مرة تبهرين نفسك!","يا ملكة الإنجاز!","همة عالية وقلب قوي!","أبدعتِ وأتقنتِ!","أنتِ قدّها وأكثر!","إنجازك يلمع!","يا صاحبة العزيمة!","فصل جديد من النجاح!","كم أنتِ ملهمة!","رفعتِ سقف التحدي!","فخورة بهذه الخطوة!","تقدمك يستحق التصفيق!","أنتِ تصنعين الفرق!","استمري يا مبدعة!","يومك مليء بالنجاحات!"];
let state = JSON.parse(localStorage.getItem('academicEra') || 'null') || {subjects:[],tasks:[],exams:[],projects:[],diary:{},points:0,lastPhrase:-1,settings:{sound:'chime',volume:45,mute:false}};
state.diary ||= {}; state.goals ||= []; state.dreams ||= []; state.artworks ||= []; state.settings ||= {sound:'chime',volume:45,mute:false};
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = today();
function save(){localStorage.setItem('academicEra',JSON.stringify(state));render();}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function dateLabel(d){if(!d)return '';return new Date(d+'T12:00:00').toLocaleDateString('ar',{day:'numeric',month:'short',year:'numeric'});}
function subjectName(id){return state.subjects.find(x=>x.id===id)?.name||'';}

function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function renderCalendar(){
 const label=calendarMonth.toLocaleDateString('ar',{month:'long',year:'numeric'});
 $('#monthLabel').textContent=label;
 const first=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1);
 const start=new Date(first);start.setDate(1-first.getDay());
 const count=Math.ceil((first.getDay()+new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,0).getDate())/7)*7;
 const todayKey=today();let html='';
 for(let i=0;i<count;i++){
  const d=new Date(start);d.setDate(start.getDate()+i);const key=localISO(d);
  const diary=!!state.diary[key],task=state.tasks.some(t=>t.date===key),event=state.exams.some(x=>x.date===key)||state.projects.some(x=>x.due===key);
  const dots=(diary?'<i></i>':'')+(task?'<i class="task"></i>':'')+(event?'<i class="event"></i>':'');
  const cls=['calendar-day',d.getMonth()!==calendarMonth.getMonth()?'other-month':'',key===todayKey?'today':'',key===selectedDate?'selected':''].filter(Boolean).join(' ');
  html+=`<button type="button" class="${cls}" data-calendar-date="${key}"><span class="day-number">${d.getDate()}</span><span class="day-dots">${dots}</span></button>`;
 }
 $('#calendarGrid').innerHTML=html;
 loadDiary(selectedDate);
}
function loadDiary(date){
 const entry=state.diary[date]||{};
 $('#diaryDate').value=date;$('#diaryTitle').value=entry.title||'';$('#diaryNote').value=entry.note||'';$('#diaryGratitude').value=entry.gratitude||'';
 $('#selectedDateLabel').textContent=new Date(date+'T12:00:00').toLocaleDateString('ar',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 $('#diarySaved').textContent=entry.updated?'آخر حفظ: '+new Date(entry.updated).toLocaleTimeString('ar',{hour:'2-digit',minute:'2-digit'}):'تُحفظ مذكرتك على هذا الجهاز فقط.';
}

function render(){
 renderCalendar();
 $('#pointsPill').textContent=`✦ ${state.points} نقطة`;
 const weekStart=new Date();weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7));weekStart.setHours(0,0,0,0);
 const daily=state.tasks.filter(t=>t.date===today()), weekly=state.tasks.filter(t=>new Date(t.date+'T12:00:00')>=weekStart);
 const doneDaily=daily.filter(t=>t.done).length,doneWeekly=weekly.filter(t=>t.done).length;
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 $('#dailyPercent').textContent=pct(doneDaily,daily.length)+'%';$('#dailyBar').style.width=pct(doneDaily,daily.length)+'%';$('#dailyCount').textContent=`${doneDaily} من ${daily.length} مهام`;
 $('#weeklyPercent').textContent=pct(doneWeekly,weekly.length)+'%';$('#weeklyBar').style.width=pct(doneWeekly,weekly.length)+'%';$('#weeklyCount').textContent=`${doneWeekly} من ${weekly.length} مهام`;
 const taskHTML=t=>`<div class="item-card ${t.done?'done':''}"><input class="check" type="checkbox" data-complete="${t.id}" ${t.done?'checked':''}><div class="item-main"><strong>${esc(t.title)}</strong><small>${dateLabel(t.date)} ${t.subjectId?' · '+esc(subjectName(t.subjectId)):''}</small></div><div class="item-actions"><button class="mini-btn" data-edit-task="${t.id}">✎</button><button class="mini-btn" data-delete-task="${t.id}">×</button></div></div>`;
 $('#todayTasks').innerHTML=daily.length?daily.map(taskHTML).join(''):'لا توجد مهام اليوم بعد. أضيفي أول مهمة وابدئي ✨';
 $('#subjectsList').innerHTML=state.subjects.length?state.subjects.map(s=>`<article class="item-card"><div class="item-main"><strong>📚 ${esc(s.name)}</strong><div class="subject-meta"><span>${s.chapters} أبواب</span><span>${s.pages} صفحة</span><span>${s.days} أيام</span></div><small>خطة موزعة: ${s.plan?.length||0} جلسة</small></div><div class="item-actions"><button class="mini-btn" data-delete-subject="${s.id}">حذف</button></div></article>`).join(''):'<div class="empty-state">لم تضيفي مواد بعد 💜</div>';
 $('#taskSubject').innerHTML='<option value="">بدون مادة</option>'+state.subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
 $('#tasksList').innerHTML=state.tasks.length?state.tasks.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(taskHTML).join(''):'<div class="empty-state">أضيفي مهامك الدراسية لتظهر هنا 🎀</div>';
 $('#examsList').innerHTML=state.exams.length?state.exams.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<div class="item-card"><div class="exam-date">${new Date(e.date+'T12:00:00').getDate()}<small>${new Date(e.date+'T12:00:00').toLocaleDateString('ar',{month:'short'})}</small></div><div class="item-main"><strong>${esc(e.title)}</strong><small>${dateLabel(e.date)} ${e.time?' · '+e.time:''} ${e.subject?' · '+esc(e.subject):''}</small></div><button class="mini-btn" data-delete-exam="${e.id}">×</button></div>`).join(''):'<div class="empty-state">لا توجد اختبارات مسجلة حتى الآن 🌷</div>';
 $('#projectsList').innerHTML=state.projects.length?state.projects.map(p=>`<div class="item-card"><div class="item-main"><strong>🎀 ${esc(p.title)}</strong><small>التسليم: ${dateLabel(p.due)} · ${esc(p.status)}</small>${p.notes?`<small>${esc(p.notes)}</small>`:''}</div><div class="item-actions"><button class="mini-btn" data-toggle-project="${p.id}">${p.status==='مكتمل'?'إعادة فتح':'إنجاز'}</button><button class="mini-btn" data-delete-project="${p.id}">×</button></div></div>`).join(''):'<div class="empty-state">مساحة مشاريعك بانتظار أول فكرة ✨</div>';
 renderExtra();
}
function celebrate(){
 let idx;do{idx=Math.floor(Math.random()*phrases.length)}while(idx===state.lastPhrase);state.lastPhrase=idx;$('#dailyQuote').textContent=phrases[idx];
 const emojis=['💜','🎀','⭐','♡','🌸','✨','🤍'];for(let i=0;i<24;i++){const el=document.createElement('span');el.className='floaty';el.textContent=emojis[Math.floor(Math.random()*emojis.length)];el.style.left=Math.random()*100+'%';el.style.animationDelay=Math.random()*.55+'s';$('#celebration').append(el);setTimeout(()=>el.remove(),2400)}
 playSound();
 const gifts=['🎁','🌷','🧁','💐','⭐'];const gift=document.createElement('div');gift.className='gift-pop';gift.innerHTML=`<span>${gifts[Math.floor(Math.random()*gifts.length)]}</span><strong>هدية صغيرة لكِ!</strong><small>كل خطوة تستحق الاحتفال ♡</small>`;document.body.append(gift);setTimeout(()=>gift.remove(),2800);
}
let audioCtx;
function playSound(){if(state.settings.mute||!state.settings.volume)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();const notes=state.settings.sound==='pop'?[440,660,880]:state.settings.sound==='sparkle'?[880,1175,1480]:[660,880,1046];notes.forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=state.settings.sound==='pop'?'sine':'triangle';o.frequency.value=f;g.gain.setValueAtTime(state.settings.volume/100*.07,audioCtx.currentTime+i*.12);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+i*.12+.28);o.connect(g);g.connect(audioCtx.destination);o.start(audioCtx.currentTime+i*.12);o.stop(audioCtx.currentTime+i*.12+.3)})}catch(e){}}
function switchTab(tab){$$('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+tab));window.scrollTo({top:0,behavior:'smooth'});}
$$('.tab').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
const bunnyMessages=['هل نأخذ خطوة صغيرة معًا؟ أنا بجانبكِ! 🐰💜','تذكّري أن الراحة جزء من النجاح، لا تنسي شرب الماء. 🌷','أنا أؤمن بكِ، حتى في الأيام البطيئة. ♡','يا لها من بطلة! لنرتب أفكارنا بهدوء. 🎀','أحلامكِ جميلة، وكل محاولة تقرّبكِ منها. ✨'];let bunnyMessageIndex=0;$('#mascotCompanion').addEventListener('click',()=>{bunnyMessageIndex=(bunnyMessageIndex+1)%bunnyMessages.length;$('#mascotLine').textContent=bunnyMessages[bunnyMessageIndex];const art=$('#mascotCompanion');art.classList.remove('bunny-cheer');void art.offsetWidth;art.classList.add('bunny-cheer');});
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.goto)));
$('#subjectForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),days=Math.max(1,+f.get('days')),pages=Math.max(0,+f.get('pages')),chapters=Math.max(0,+f.get('chapters'));const s={id:uid(),name:f.get('name').trim(),days,pages,chapters,examDate:f.get('examDate'),plan:[]};for(let i=0;i<days;i++){const d=new Date();d.setDate(d.getDate()+i);const date=d.toISOString().slice(0,10);const pagePart=pages?Math.ceil(pages/days):0;const chapterPart=chapters?Math.ceil(chapters/days):0;s.plan.push({day:i+1,pages:pagePart,chapters:chapterPart,date});const detail=[pagePart?`${pagePart} صفحة`:null,chapterPart?`${chapterPart} باب`:null].filter(Boolean).join(' و ');state.tasks.push({id:uid(),title:`مذاكرة ${s.name}${detail?' — '+detail:''}`,date,subjectId:s.id,kind:'study',done:false})}state.subjects.push(s);if(s.examDate){state.exams.push({id:uid(),title:'اختبار '+s.name,date:s.examDate,time:'',subject:s.name})}save();e.target.reset();e.target.elements.days.value=7;});
$('#addTaskBtn').onclick=()=>{ $('#taskFormCard').hidden=false;$('#taskForm').reset();$('#taskForm').elements.id.value='';$('#taskForm').elements.date.value=today();$('#taskFormTitle').textContent='إضافة مهمة';};
$('#cancelTask').onclick=()=>$('#taskFormCard').hidden=true;
$('#taskForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),id=f.get('id');const obj={id:id||uid(),title:f.get('title').trim(),date:f.get('date'),subjectId:f.get('subjectId'),kind:f.get('kind'),done:false};if(id){const old=state.tasks.find(t=>t.id===id);obj.done=old?.done||false;state.tasks=state.tasks.map(t=>t.id===id?obj:t)}else state.tasks.push(obj);save();$('#taskFormCard').hidden=true;});
$('#examForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);state.exams.push({id:uid(),title:f.get('title'),date:f.get('date'),time:f.get('time'),subject:f.get('subject')});save();e.target.reset();e.target.elements.date.value=selectedDate;});
$('#diaryForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),date=f.get('date');const entry={title:f.get('title').trim(),note:f.get('note').trim(),gratitude:f.get('gratitude').trim(),updated:Date.now()};if(!entry.title&&!entry.note&&!entry.gratitude)delete state.diary[date];else state.diary[date]=entry;localStorage.setItem('academicEra',JSON.stringify(state));render();$('#diarySaved').textContent='♡ تم حفظ صفحة يومك بنجاح';});
$('#prevMonth').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()-1);renderCalendar()};
$('#nextMonth').onclick=()=>{calendarMonth.setMonth(calendarMonth.getMonth()+1);renderCalendar()};
$('#calendarGrid').addEventListener('click',e=>{const b=e.target.closest('[data-calendar-date]');if(!b)return;selectedDate=b.dataset.calendarDate;calendarMonth=new Date(Number(selectedDate.slice(0,4)),Number(selectedDate.slice(5,7))-1,1);$('#examForm').elements.date.value=selectedDate;renderCalendar();});
$('#examForm').elements.date.value=selectedDate;
$('#projectForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);state.projects.push({id:uid(),title:f.get('title'),due:f.get('due'),status:f.get('status'),notes:f.get('notes')});save();e.target.reset();});
document.addEventListener('change',e=>{const id=e.target.dataset.complete;if(id){const t=state.tasks.find(t=>t.id===id);if(t&&!t.done){t.done=true;state.points+=10;celebrate();}else if(t){t.done=false;state.points=Math.max(0,state.points-10)}save();}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.deleteTask){state.tasks=state.tasks.filter(t=>t.id!==d.deleteTask);save()}
 if(d.editTask){const t=state.tasks.find(t=>t.id===d.editTask);if(t){$('#taskFormCard').hidden=false;$('#taskFormTitle').textContent='تعديل المهمة';Object.entries(t).forEach(([k,v])=>{if($('#taskForm').elements[k])$('#taskForm').elements[k].value=v??''});switchTab('study');$('#taskFormCard').scrollIntoView({behavior:'smooth'})}}
 if(d.deleteSubject){state.subjects=state.subjects.filter(s=>s.id!==d.deleteSubject);state.tasks=state.tasks.map(t=>t.subjectId===d.deleteSubject?{...t,subjectId:''}:t);save()}
 if(d.deleteExam){state.exams=state.exams.filter(x=>x.id!==d.deleteExam);save()}
 if(d.deleteProject){state.projects=state.projects.filter(x=>x.id!==d.deleteProject);save()}
 if(d.toggleProject){const p=state.projects.find(x=>x.id===d.toggleProject);if(p){p.status=p.status==='مكتمل'?'قيد العمل':'مكتمل';if(p.status==='مكتمل'){state.points+=20;celebrate()}save()}}
});
$('#settingsBtn').onclick=()=>{$('#settingsModal').hidden=false;loadSettings()};
$('#closeSettings').onclick=()=>$('#settingsModal').hidden=true;
$('#settingsModal').addEventListener('click',e=>{if(e.target.id==='settingsModal')e.currentTarget.hidden=true});
function loadSettings(){$('#soundType').value=state.settings.sound;$('#volume').value=state.settings.volume;$('#volumeValue').textContent=state.settings.volume+'%';$('#muteSound').checked=state.settings.mute}
function updateSettings(){state.settings.sound=$('#soundType').value;state.settings.volume=+$('#volume').value;state.settings.mute=$('#muteSound').checked;$('#volumeValue').textContent=state.settings.volume+'%';localStorage.setItem('academicEra',JSON.stringify(state))}
['soundType','volume','muteSound'].forEach(id=>$('#'+id).addEventListener('input',updateSettings));
$('#testSound').onclick=()=>{updateSettings();playSound()};
let remaining=25*60, interval=null, breakMode=false, timerPaused=false, timerHasStarted=false;
function showTimer(){const h=Math.floor(remaining/3600),m=Math.floor((remaining%3600)/60),s=remaining%60;$('#timerDisplay').textContent=(h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function clearTimer(){if(interval)clearInterval(interval);interval=null}
function runTimer(){if(interval||remaining<=0)return;timerPaused=false;timerHasStarted=true;$('#timerStart').textContent='الجلسة تعمل';$('#timerHint').textContent='أنتِ في مساحة تركيزك، خذي وقتك الجميل. ♡';interval=setInterval(()=>{if(remaining>0){remaining--;showTimer()}if(remaining<=0){clearTimer();timerPaused=false;timerHasStarted=false;$('#timerStart').textContent='ابدئي من جديد';$('#timerHint').textContent='انتهت الجلسة! أحسنتِ، خذي نفسًا لطيفًا. 🌷';celebrate()}},1000)}
function chosenDuration(){const h=Math.max(0,Math.min(99,Number($('#timerHours').value)||0)),m=Math.max(0,Math.min(59,Number($('#timerMinutes').value)||0));return h*3600+m*60}
$('#timerStart').onclick=()=>{if(!timerHasStarted&&remaining<=0)remaining=chosenDuration()||25*60;runTimer()};
$('#timerPause').onclick=()=>{if(interval){clearTimer();timerPaused=true;$('#timerHint').textContent='توقفت الجلسة مؤقتًا. خذي وقتك، لا يوجد أي استعجال. ♡';$('#timerStart').textContent='متوقفة مؤقتًا'}};
$('#timerResume').onclick=()=>{if(timerPaused){runTimer()}else if(!interval&&timerHasStarted)runTimer()};
$('#timerStop').onclick=()=>{clearTimer();timerPaused=false;timerHasStarted=false;remaining=0;showTimer();$('#timerStart').textContent='ابدئي';$('#timerHint').textContent='أنهيتِ الجلسة. أحسنتِ على الوقت الذي منحتيه لنفسك!'};
$('#timerReset').onclick=()=>{clearTimer();timerPaused=false;timerHasStarted=false;remaining=chosenDuration()||25*60;showTimer();$('#timerStart').textContent='ابدئي';$('#timerHint').textContent='أُعيد ضبط المؤقت. يمكنكِ البدء متى أحببتِ. ♡'};
$('#timerApply').onclick=()=>{clearTimer();timerPaused=false;timerHasStarted=false;breakMode=false;const total=chosenDuration();remaining=total||25*60;$('#timerMode').textContent='راحة 5 د';showTimer();$('#timerStart').textContent='ابدئي';$('#timerHint').textContent=`تم ضبط جلسة ${Math.floor(remaining/3600)?Math.floor(remaining/3600)+' ساعة و ':''}${Math.floor((remaining%3600)/60)} دقيقة. بالتوفيق يا جميلة!`};
$('#timerMode').onclick=()=>{clearTimer();timerPaused=false;timerHasStarted=false;breakMode=!breakMode;remaining=breakMode?5*60:(chosenDuration()||25*60);$('#timerMode').textContent=breakMode?'جلسة تركيز':'راحة 5 د';showTimer();$('#timerStart').textContent='ابدئي'};

function streakCount(){const doneDates=new Set(state.tasks.filter(t=>t.done).map(t=>t.date));let d=new Date();let key=localISO(d);if(!doneDates.has(key)){d.setDate(d.getDate()-1);key=localISO(d);if(!doneDates.has(key))return 0}let count=0;while(doneDates.has(localISO(d))){count++;d.setDate(d.getDate()-1)}return count}
function renderExtra(){
 const day=today(),week=new Date();week.setDate(week.getDate()-((week.getDay()+6)%7));const weekKey=localISO(week);
 const goalHTML=g=>`<div class="item-card goal-item ${g.done?'done':''}"><input class="check" type="checkbox" data-goal-check="${g.id}" ${g.done?'checked':''}><div class="item-main"><strong>${esc(g.title)}</strong><small>${g.period==='daily'?'هدف يومي':'هدف أسبوعي'}</small></div><button class="mini-btn" data-goal-delete="${g.id}">×</button></div>`;
 $('#dailyGoals').innerHTML=state.goals.filter(g=>g.period==='daily'&&g.date===day).map(goalHTML).join('')||'<div class="empty-state">هدف صغير واحد يكفي لبداية جميلة 🌱</div>';
 $('#weeklyGoals').innerHTML=state.goals.filter(g=>g.period==='weekly'&&g.date===weekKey).map(goalHTML).join('')||'<div class="empty-state">اختاري أمنية لهذا الأسبوع ✨</div>';
 $('#dreamList').innerHTML=state.dreams.map(d=>`<div class="dream-item"><span>💜</span><div class="item-main"><strong>${esc(d.title)}</strong>${d.note?`<small>${esc(d.note)}</small>`:''}</div><button class="mini-btn" data-dream-delete="${d.id}">×</button></div>`).join('')||'<div class="empty-state">أمنياتك تنتظر أن تكتبيها هنا 🌙</div>';
 $('#savedArt').innerHTML=state.artworks.map(a=>`<div class="saved-art-item"><strong>${esc(a.title||'مساحة إبداعية')}</strong><small>${dateLabel(a.date)}</small>${a.image?`<img src="${a.image}" alt="رسم محفوظ">`:''}${a.note?`<p>${esc(a.note)}</p>`:''}<button class="mini-btn" type="button" data-art-delete="${a.id}">حذف الصفحة</button></div>`).join('')||'<div class="empty-state">مكتبتك تنتظر أول صفحة ترسمينها 🌷</div>';const artCount=$('#artCount');if(artCount)artCount.textContent=state.artworks.length+' صفحات';
 $('#streakLine').textContent=`♡ سلسلة الإنجاز: ${streakCount()} ${streakCount()===1?'يوم':'أيام'}`;
 const nextDream=state.dreams.find(d=>d.title);$('#dreamReminder').textContent=nextDream?`تذكّري حلمك: ${nextDream.title} — خطوة صغيرة اليوم تقرّبكِ منه.`:'أضيفي أمنية تحبينها، وسنذكّركِ بها بلطف كل يوم ♡';
 const lines=['أنتِ لا تحتاجين أن تكوني مثالية، فقط كوني لطيفة مع نفسكِ. 🌷','خطوة صغيرة اليوم تصنع حكاية جميلة غدًا. ♡','أنا أؤمن بكِ، حتى في الأيام الهادئة. 🎀','تذكري أن الراحة جزء من الرحلة أيضًا. 🧸','أحلامكِ تستحق المحاولة، خذيها واحدة تلو الأخرى. ✨'];$('#mascotLine').textContent=lines[new Date().getDate()%lines.length];
}
$('#goalForm').elements.date.value=today();
$('#goalForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),period=f.get('period'),date=f.get('date')||(period==='daily'?today():localISO((()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d})()));state.goals.push({id:uid(),title:f.get('title').trim(),period,date,done:false});save();e.target.reset();$('#goalForm').elements.date.value=today()});
$('#dreamForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);state.dreams.push({id:uid(),title:f.get('title').trim(),note:f.get('note').trim()});save();e.target.reset()});
document.addEventListener('change',e=>{const id=e.target.dataset.goalCheck;if(id){const g=state.goals.find(x=>x.id===id);if(g&&!g.done){g.done=true;state.points+=5;celebrate()}else if(g){g.done=false;state.points=Math.max(0,state.points-5)}save()}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.goalDelete){state.goals=state.goals.filter(g=>g.id!==d.goalDelete);save()}if(d.dreamDelete){state.dreams=state.dreams.filter(x=>x.id!==d.dreamDelete);save()}if(d.artDelete){state.artworks=state.artworks.filter(x=>x.id!==d.artDelete);save()}});
$('#chatShortcut').onclick=$('#askChatGPT').onclick=()=>window.open('https://chatgpt.com/','_blank','noopener');

// Creative canvas: touch and mouse drawing, local compressed snapshots and optional images.
const canvas=$('#drawingCanvas'),ctx=canvas.getContext('2d');let drawing=false,artImageData='',undoStack=[];function rememberCanvas(){try{undoStack.push(canvas.toDataURL('image/png'));if(undoStack.length>20)undoStack.shift()}catch(e){}}
$('#undoCanvas').onclick=()=>{const previous=undoStack.pop();if(!previous)return;const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)};img.src=previous};
function resizeCanvas(){const w=canvas.clientWidth||600,h=260,ratio=Math.min(window.devicePixelRatio||1,2);const old=canvas.toDataURL();canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#fffdfb';ctx.fillRect(0,0,w,h);ctx.lineCap='round';ctx.lineJoin='round';if(old&&old!=='data:,'){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,w,h);img.src=old}}
function point(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
canvas.addEventListener('pointerdown',e=>{rememberCanvas();drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y)});
canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=point(e);ctx.strokeStyle=$('#drawColor').value;ctx.lineWidth=+$('#drawSize').value;ctx.lineTo(p.x,p.y);ctx.stroke()});
['pointerup','pointercancel','pointerleave'].forEach(ev=>canvas.addEventListener(ev,()=>drawing=false));
$('#newArt').onclick=()=>{if($('#canvasNote').value.trim()||$('#artTitle').value.trim()||artImageData){if(!confirm('هل تريدين بدء صفحة جديدة؟ احفظي الصفحة الحالية أولًا إن أردتِ الاحتفاظ بها.'))return;}ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fffefa';ctx.fillRect(0,0,canvas.width,canvas.height);$('#canvasNote').value='';$('#artTitle').value='';artImageData='';$('#imagePreview').innerHTML='';undoStack=[]};
$('#clearCanvas').onclick=()=>{rememberCanvas();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fffdfb';ctx.fillRect(0,0,canvas.width,canvas.height);artImageData='';$('#imagePreview').innerHTML=''};
$('#artImage').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const max=900,scale=Math.min(1,max/img.width,max/img.height),w=img.width*scale,h=img.height*scale;const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);artImageData=c.toDataURL('image/jpeg',.68);$('#imagePreview').innerHTML=`<img src="${artImageData}" alt="صورة مضافة">`};img.src=reader.result};reader.readAsDataURL(file)});
$('#saveArt').onclick=()=>{const snap=document.createElement('canvas');snap.width=canvas.width;snap.height=canvas.height;const sctx=snap.getContext('2d');sctx.fillStyle='#fffefa';sctx.fillRect(0,0,snap.width,snap.height);sctx.drawImage(canvas,0,0);if(artImageData){const img=new Image();img.onload=()=>{const maxW=Math.min(220,snap.width*.32),scale=Math.min(1,maxW/img.width,160/img.height),w=img.width*scale,h=img.height*scale;sctx.drawImage(img,snap.width-w-24,24,w,h);finishSave()};img.src=artImageData}else finishSave();function finishSave(){let image=snap.toDataURL('image/jpeg',.62);state.artworks.unshift({id:uid(),title:$('#artTitle').value.trim()||'مساحة إبداعية',date:today(),note:$('#canvasNote').value.trim(),image});if(state.artworks.length>8)state.artworks.length=8;try{save();$('#canvasNote').value='';$('#artTitle').value='';$('#imagePreview').innerHTML='';artImageData='';$('#diarySaved')?.textContent}catch(err){alert('المساحة ممتلئة قليلًا. احذفي بعض الصور القديمة ثم حاولي مجددًا.')}}};
$('#downloadArt').onclick=()=>{const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='academic-era-doodle.png';a.click()};
$$('[data-studio-tool]').forEach(btn=>btn.addEventListener('click',()=>{$$('[data-studio-tool]').forEach(x=>x.classList.toggle('active',x===btn));const mode=btn.dataset.studioTool;if(mode==='write')$('#canvasNote').focus();else if(mode==='image')$('#artImage').click();else $('#drawingCanvas').scrollIntoView({behavior:'smooth',block:'center'})}));
resizeCanvas();window.addEventListener('resize',resizeCanvas);
if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
render();showTimer();$('#dailyQuote').textContent='ابدئي بما تستطيعين، والباقي سيأتي خطوة بخطوة. ♡';

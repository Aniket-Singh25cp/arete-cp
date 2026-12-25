const sheet='https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet'
const watched='https://www.youtube.com/watch?v='
const javaDone=j=>state.java?.includes(j.cp)
const firstJava=()=>javaData.find(j=>!javaDone(j))||javaData.at(-1)
const javaOpen=j=>javaDone(j)||j.i<=firstJava().i
const cpOpen=l=>completed(l)||l.id<=firstCP().id
function firstCP(){return lessons.find(l=>!completed(l))||lessons.at(-1)}
const lockIcon=()=>'<svg class="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/></svg>'
const lockRow=title=>'<div class="lessonrow locked">'+lockIcon()+'<span>'+esc(title)+'</span><small>Locked</small></div>'
function switcher(resources=false){
 return '<div class="modebar tracks">'+['DSA · Java','CP · C++'].map((label,i)=>'<button data-do="track:'+i+'" aria-pressed="'+(!!i===(state.track==="cp"))+'">'+label+'</button>').join('')+'</div>'
}
function videoLink(id,title){return [watched+id,title,'CirclePlay']}
function links(entries){
 return '<div class="reading">'+entries.map(([u,t,i])=>link(u,ico(i||'FileText',18)+'<span>'+esc(t)+'</span>'+ico('ExternalLink',15))).join('')+'</div>'
}
function extraCP(l){
 const choices={1:['lHJcLLsre70','Luv · C++ basics'],2:['M0tgJaQAo60','Luv · Constraints and complexity'],3:['GU7DpgHINWQ','Errichto · Binary search'],4:['7mx2BasNK0w','Luv · Sets and multisets'],5:['gUxpKm0btH0','Luv · Subset generation'],7:['YBSt1jYwVfU','Errichto · Dynamic programming'],9:['nZe7P674xZo','Luv · Prefix sums'],21:['J63JPxqmyzg','Luv · Binary exponentiation']}
 const [id,title]=choices[l.ch]||videos[l.ch]
 let primary=l.video||videos[l.ch][0]
 let list=primary!==id?[videoLink(id,title)]:[]
 if(l.ch===3 && primary!=='GU7DpgHINWQ' && !['binary-search','3-4','bounds','3-5','peak'].includes(l.uid))list=[videoLink('HGk_ypEuS24','Striver · Sorting review')].filter(a=>!a[0].endsWith(primary))
 if(l.ch===1)list.push(videoLink('xAeiXy8-9Y8','Errichto · Starting competitive programming'))
 if(l.ch>1)list.push(['https://cp-algorithms.com/','CP Algorithms · Reference index'])
 return links(list)
}
function javaReading(j){
 let l=lessonById.get(j.cp),url=j.doc.includes('-')?'https://dev.java/learn/'+j.doc+'/':'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/'+(j.doc.startsWith('lang.')?j.doc.replace('.','/'):'util/'+j.doc)+'.html'
 let list=[videoLink(j.video,'Watch · '+j.title),[url,'Java reference · '+j.doc.replaceAll('-',' ')],[sheet,'Striver’s A2Z DSA sheet']]
 if(l.video&&l.video!==j.video)list.splice(1,0,videoLink(l.video,'Further study · '+l.videoTitle))
 return links(list)
}
function javaRow(j){
 if(!javaOpen(j))return lockRow(j.title)
 return '<div class="lessonrow '+(javaDone(j)?'finished':'next')+'"><a href="#java/'+j.cp+'"><span class="node">'+ico(javaDone(j)?'Check':'Play',14)+'</span><span class="ltitle">'+esc(j.title)+'</span>'+ico('ChevronRight',16)+'</a></div>'
}
function javaRoad(){
 let j=firstJava(),count=javaData.filter(javaDone).length
 main.innerHTML=`<div class="wrap"><section class="hero"><div class="intro"><div class="eyebrow">${ico('BookOpen',17)} Java DSA / Lesson ${number(j.i+1)}</div><h1>${esc(j.title)}</h1><p>${modulesJava[j.group]} · ${count} of ${javaData.length} complete</p><a class="primary start" href="#java/${j.cp}">${ico('Play',16,'fill')}${javaDone(j)?'Review':count?'Continue':'Start lesson'}</a></div></section>
 <div class="dashboard"><div class="course"><div class="between courseHeading"><h2>Learning roadmap</h2>${switcher()}</div><p class="guide">Based on Striver’s A2Z sequence. Complete each lesson to unlock the next.</p>
 ${modulesJava.map((name,i)=>{
 let group=javaData.filter(t=>t.group===i)
 return '<details class="chapter card" '+(i===j.group?'open':'')+'><summary class="chhead"><span class="chicon">'+(javaOpen(group[0])?number(i+1):lockIcon())+'</span><span class="chname"><strong>'+name+'</strong></span><span class="chcount">'+group.filter(javaDone).length+' / '+group.length+'</span>'+ico('ChevronDown',17)+'</summary><div class="rows">'+group.map(javaRow).join('')+'</div></details>'
 }).join('')}</div>${sidebar()}</div></div>`
}
function blocked(isJava){
 let j=firstJava(),l=firstCP()
 main.innerHTML='<div class="wrap directory"><section class="card empty">'+lockIcon()+'<h2>Complete the earlier lessons first</h2><p>Continue with '+esc(isJava?j.title:l.title)+'.</p><a class="primary" href="'+(isJava?'#java/'+j.cp:lessonUrl(l))+'">Continue learning</a></section></div>'
}
function javaLesson(j){
 if(!javaOpen(j))return blocked(true)
 let l=lessonById.get(j.cp),p=problems[j.task],next=javaData[j.i+1],done=javaDone(j)
 main.innerHTML=`<div class="wrap detail"><div class="crumb"><a href="#roadmap">Java DSA</a> / ${modulesJava[j.group]}</div><h1>${esc(j.title)}</h1>
 <div class="jgrid"><section class="card panel"><small>Lesson ${j.i+1} of ${javaData.length}</small>
 ${j.i?'<div><a class="textlink prior" href="#java/'+javaData[j.i-1].cp+'">← '+esc(javaData[j.i-1].title)+'</a></div>':''}<p>${esc(j.why)}</p>
 <div class="between"><h3>Trace the program</h3><button class="textlink" id="copyJava">Copy Java</button></div><pre>${esc(j.code)}</pre>
 <form id="predict"><label for="prediction">What does the program print?</label><div class="inline"><input id="prediction" autocomplete="off" required><button class="secondary">Check</button></div><p role="status" id="feedback"></p></form>
 <details><summary>Reveal output</summary><code>${esc(j.answer)}</code></details>
 <h3>Try it yourself</h3><p>${esc(j.exercise)}</p>${link('https://www.programiz.com/java-programming/online-compiler/','Open Java compiler ↗','textlink')}
 <h3>Practice in Java</h3>${link(p.url,esc(p.name)+' · '+p.site+' ↗','textlink')}
 <div><button class="secondary" data-do="solved:${p.key}" id="jSolve">${state.solved.includes(p.key)?'Solved ✓':'Mark solved'}</button></div>
 <div class="completebar">${done?'Completed ✓':'<button class="primary" id="finishJ">Mark complete</button>'}${done&&next&&javaOpen(next)?'<a class="secondary" href="#java/'+next.cp+'">Next lesson</a>':''}</div></section>
 <aside><section class="card panel"><h3>Watch and read</h3>${javaReading(j)}</section><section class="card panel"><h3>Use it in C++</h3><p>${esc(l.title)}</p>${cpOpen(l)?'<a class="textlink" href="'+lessonUrl(l)+'">Open CP lesson →</a>':'<small>Unlock in CP · Lesson '+(l.id+1)+'</small>'}</section>
 <section class="card panel"><h3>My notes</h3><textarea id="jn" aria-label="Java notes" placeholder="Save a trace or an edge case…">${esc(state.notes['java-'+j.cp])}</textarea></section></aside></div></div>`
 $('#jn').oninput=e=>{state.notes['java-'+j.cp]=e.target.value;save()}
 $('#copyJava').onclick=async()=>{try{await navigator.clipboard.writeText(j.code);toast('Java copied')}catch{toast('Select the program to copy it.')}}
 $('#predict').onsubmit=e=>{e.preventDefault();let ok=$('#prediction').value.trim()===j.answer;$('#feedback').textContent=ok?'Correct. Try the variation below.':'Trace each change and try again.';if(ok)study()}
 if(!done)$('#finishJ').onclick=()=>{(state.java??=[]).push(j.cp);study();location.hash=javaData.every(javaDone)?'#roadmap':'#java/'+firstJava().cp}
}
function libraryView(){
 let java=state.track!=='cp',list=java?javaData:lessons,open=java?javaOpen:cpOpen
 main.innerHTML='<div class="wrap directory"><div class="between courseHeading"><h1>Resources</h1>'+switcher(true)+'</div><p>Choose a topic for its videos, reading and problems. Locked topics open as you progress.</p><label class="searchbox">'+ico('Search')+'<input id="topics" type="search" placeholder="Search this track…"></label><div id="topicList"></div></div>'
 let draw=()=>{let q=$('#topics').value.toLowerCase(),shown=list.filter(t=>java?(t.title+' '+modulesJava[t.group]).toLowerCase().includes(q):matchLesson(t,q)),cur=java?firstJava():firstCP()
 $('#topicList').innerHTML='<div class="card list">'+([...shown].sort((a,b)=>Number(b===cur)-Number(a===cur)).map(t=>!open(t)?lockRow(t.title):'<details name="resourceTopic" class="resource" '+(t===cur||q&&shown.length===1?'open':'')+'><summary>'+ico('BookOpen')+'<span>'+esc(t.title)+'<small>'+esc(java?modulesJava[t.group]:chapters[t.ch])+'</small></span>'+ico('ChevronDown')+'</summary>'+(java?javaReading(t):reading(t)+extraCP(t))+links((java?[t.task]:t.tasks).map(k=>[problems[k].url,problems[k].site+' · '+problems[k].name,'CodeXml']))+'<a class="textlink" href="'+(java?'#java/'+t.cp:lessonUrl(t))+'">Open lesson →</a></details>').join('')||'<p class="panel">No topics match.</p>')+'</div>'}
 $('#topics').oninput=draw;draw()
}
function judgeResult(x){
 const history=Array.isArray(x.history)?x.history.slice(-7):[]
 const rows=history.map(h=>'<div class="between"><span>'+esc(h.date)+'</span><b>'+Number(h.total)+' solved</b></div>').join('')
 return '<strong>'+Number(x.total)+' solved'+(x.rating!=null?' · Rating '+Number(x.rating):'')+'</strong><br>'+Number(x.matches)+' matches in this sync · '+esc(new Date(x.time).toLocaleString())+
 (rows?'<details><summary>Recent sync history</summary>'+rows+'</details>':'')
}
const services={cf:'Codeforces',lc:'LeetCode'}
function syncSummary(){
 return '<section class="card syncbox"><h3>Judge profiles</h3>'+Object.entries(services).map(([id,name])=>{
 let x=state.judges?.[id];return '<div class="between">'+name+'<strong>'+(x?Number(x.total)+' solved':'—')+'</strong></div>'
 }).join('')+'<button class="textlink" data-do="sync">Sync profiles →</button></section>'
}
function syncDialog(){
 showDialog('Judge profiles','<p>Enter public handles. Refresh to merge accepted problems into Practice. Your handles and last results stay in this browser.</p>'+Object.entries(services).map(([id,name])=>{
 let x=state.judges?.[id]
 return `<form class="judge" id="${id}"><label for="h${id}">${name}</label><div class="inline"><input id="h${id}" value="${esc(x?.handle)}" placeholder="Public username" maxlength="40" required><button class="primary">${x?'Refresh':'Sync'}</button></div>
 <small>${id==='cf'?'Distinct accepted problems in up to 5,000 recent submissions.':'Lifetime total. Only the latest 20 public accepts can match lessons.'}</small>
 ${x?'<div class="snapshot">'+judgeResult(x)+'<button type="button" class="textlink">Disconnect</button></div>':''}
 <p role="status"></p></form>`
 }).join('')+'<small>Disconnecting keeps problems already marked solved. Importing solves does not unlock lessons or change streaks.</small>')
 for(let id of Object.keys(services)){
  const form=$('#'+id),input=$('#h'+id),button=form.querySelector('.primary'),msg=form.querySelector('p')
  const remove=form.querySelector('.textlink')
  if(remove)remove.onclick=()=>{if(button.disabled)return;delete state.judges[id];save();refreshSummary();syncDialog()}
  form.onsubmit=async e=>{
   e.preventDefault()
   let handle=input.value.trim()
   if(!/^[a-zA-Z0-9_.-]{1,40}$/.test(handle)){msg.textContent='Check the username.';return}
   msg.textContent='Reading public submissions…';button.disabled=input.disabled=true;if(remove)remove.disabled=true
   try{
    let r=await fetch('/api/profile?site='+id+'&handle='+encodeURIComponent(handle)),x=await r.json()
    if(!form.isConnected||!modal.open)return
    if(!r.ok||!Array.isArray(x.keys)){msg.textContent=x.error||'Profile unavailable.';return}
    let matches=[...new Set(x.keys.filter(k=>Object.hasOwn(problems,k)&&problems[k].site===services[id]))]
    state.solved=[...new Set([...state.solved,...matches])]
    state.judges??={}
    let prior=state.judges[id],date=dateKey()
    let history=prior?.handle===x.handle&&Array.isArray(prior.history)?prior.history.filter(h=>h.date!==date).slice(-29):[]
    history.push({date,total:x.total})
    state.judges[id]={history,handle:x.handle,total:x.total,rating:x.rating,matches:matches.length,time:Date.now()}
    save();refreshSummary()
    let box=form.querySelector('.snapshot')||document.createElement('div')
    box.className='snapshot';box.innerHTML=judgeResult(state.judges[id])
    msg.before(box);msg.textContent='Updated. Close to return to your studies.'
    button.textContent='Refresh'
    let disconnect=document.createElement('button');disconnect.type='button';disconnect.className='textlink';disconnect.textContent='Disconnect';disconnect.onclick=()=>{if(button.disabled)return;delete state.judges[id];save();refreshSummary();syncDialog()};box.append(document.createElement('br'),disconnect)
   }catch{msg.textContent='Sync unavailable. Your previous results are unchanged.'}
   finally{button.disabled=input.disabled=false;if(remove)remove.disabled=false}
  }
 }
}
function refreshSummary(){
 if(page==='roadmap')$('.sidebar').outerHTML=sidebar()
 if(page==='practice'||page==='saved')results()
 if(page==='java'&&$('#jSolve'))$('#jSolve').textContent=state.solved.includes(item.task)?'Solved ✓':'Mark solved'
 if(page==='lesson')$('.workspace article .list').innerHTML=item.tasks.map(k=>taskRow(problems[k])).join('')
 if(page==='problem'){let b=$('[data-do="markProblem"]');if(b&&state.solved.includes(item.key)){b.classList.add('checked');b.textContent='Solved'}}
}

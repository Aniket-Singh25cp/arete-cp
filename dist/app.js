'use strict'
const $=q=>document.querySelector(q), main=$('#main'), modal=$('#dialog')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>')
const ico=(name,size=19,cls='')=>'<svg aria-hidden="true" class="icon '+cls+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
const button=(label,act,txt,cls='plain')=>`<button class="${cls}" data-do="${act}" title="${esc(label)}" aria-label="${esc(label)}">${txt}</button>`
const link=(url,html,cls='')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${html}</a>`
const chapters=['','C++ fundamentals','Time complexity','Sorting and searching','Data structures','Complete search','Greedy algorithms','Dynamic programming','Amortized analysis','Range queries','Bit manipulation','Graph basics','Graph traversal','Shortest paths','Tree algorithms','Spanning trees','Directed graphs','Strong connectivity','Tree queries','Paths and circuits','Flows and cuts','Number theory','Combinatorics','Matrices','Probability','Game theory','String algorithms','Square root algorithms','Advanced segment trees','Geometry','Sweep line algorithms']
const symbols='CodeXml Clock ListOrdered Layers3 Search Zap Boxes Timer ScanLine Binary Network Waypoints Route TreePine GitBranch Workflow Link2 TreePine Route Network Sigma Calculator LayoutGrid Dices Swords Braces Calculator GitBranch Shapes ScanLine'.split(' ')
const parts=['Basic techniques','Graph algorithms','Advanced topics']
const videos=[null,['vLnPwxZdW4Y','C++ for beginners'],['-Eiw_-v__Vo','Big O examples'],['8hly31xKli0','Algorithms and data structures'],['Bm7Msg2Osu4','Vectors, sets and maps in C++'],['v0PJhk-CJBg','Backtracking and N-Queens'],['ARvQcqJ_-NY','The greedy method'],['oBt53YbR9Kk','Dynamic programming'],['0s6mAXjRoec','Sliding windows and two pointers'],['ZBHKZF5w4YU','Segment trees and range minimum'],['uiuPAn-73RA','Bit manipulation'],...Array(10).fill(['09_LlHjoEiY','Graph theory with William Fiset']),['w6Jw2fsoNn4','Number theory and math'],['w6Jw2fsoNn4','Number theory and math'],['yQW7mn6T_uo','Matrix exponentiation'],['3v9w79NhsfI','Random variables'],['1PwLtZoMYgI','Game theory and Nim'],['AXjmTQ8LEoI','Trie data structures'],['BJhzd_VG61k','Square root decomposition and Mo’s algorithm'],['ZBHKZF5w4YU','Segment tree review'],['B2AJoQSZf4M','Convex hull algorithms'],['B2AJoQSZf4M','Convex hull algorithms']]
videos[15]=['4ZlRH0eK-qQ','Prim’s and Kruskal’s algorithms']
videos[18]=['WTtuOj6FXE8','Binary lifting']
videos[20]=['LdOnanfc5TM','Maximum flow and Ford–Fulkerson']
const allTasks=[...new Set(lessons.flatMap(l=>l.tasks))].map(id=>problems[id])
const byChapter=chapters.map((_,ch)=>lessons.filter(l=>l.ch===ch))
const chapterOf=n=>Math.floor((n-1)/10)
let state={complete:[],solved:[],saved:[],days:[],drafts:{},quiz:{},notes:{},dark:false,last:null}
const storageKey='arete-study-v1'
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey)))}catch{}
state.track??=state.last||state.complete.length?'cp':'java'
let tid
function toast(s){clearTimeout(tid);$('#toast').textContent=s;$('#toast').classList.add('show');tid=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{toast('Browser storage is unavailable. Export a backup from your profile.')}}
function toggle(a,id){let i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);return i<0}
function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function active(d){return state.days.includes(dateKey(d))}
function study(){if(!active())state.days.push(dateKey());save()}
function shift(d,n){let a=new Date(d);a.setDate(d.getDate()+n);return a}
function streak(){let n=0,d=new Date();if(!active())d=shift(d,-1);while(active(d)){n++;d=shift(d,-1)}return n}
const completed=l=>state.complete.includes(l.uid), findLesson=uid=>lessons.find(l=>l.uid===uid)
function current(){return firstCP()}
const bk=(key,caption='')=>button(state.saved.includes(key)?'Remove bookmark':'Bookmark '+caption,'save:'+key,ico('Bookmark',18),'plain bookmark '+(state.saved.includes(key)?'kept':''))
let part=chapterOf(current().ch),expanded=new Set([current().ch]), page='',item, calMonth,editor,worker,busy=false,timer,job=0,filterChapter='',query='',statusFilter='',backTo='#roadmap'
function header(){
 document.documentElement.classList.toggle('dark',state.dark)
 let nav=[['roadmap','Map','Roadmap'],['practice','CodeXml','Practice'],['resources','LibraryBig','Resources'],['saved','Bookmark','Saved']]
 $('#header').innerHTML=`<div class="wrap bar"><a href="#roadmap" class="brand"><img src="mark.svg" alt="" width="35" height="32">Arete CP</a><nav>${nav.map(([id,icon,name])=>`<a ${(page===id||['java','lesson'].includes(page)&&id==='roadmap'||page==='problem'&&id==='practice')?'aria-current="page"':''} href="#${id}">${ico(icon,18)}${name}</a>`).join('')}</nav><div class="actions">${button('Search lessons and problems (Ctrl K)','search',ico('Search',21))}${button(state.dark?'Light mode':'Dark mode','theme',ico(state.dark?'Sun':'Moon',20))}<span class="sep"></span>${button('Study profile and backup','profile','<span class="avatar"></span>','profile')}</div></div>`
}
const lessonUrl=l=>'#lesson/'+l.uid
const number=n=>String(n).padStart(2,'0')
function week(){
 let now=new Date(),monday=shift(now,-((now.getDay()+6)%7))
 return Array.from('MTWTFSS',(letter,i)=>{let d=shift(monday,i),yes=active(d);return `<div class="day ${yes?'done':''} ${dateKey(d)===dateKey()?'today':''}" title="${d.toDateString()} · ${yes?'Studied':'No activity'}"><span>${letter}</span><div>${yes?ico('Check',16):''}</div></div>`}).join('')
}
function sidebar(){
 let n=streak(),pct=+(100*(state.complete.length+javaData.filter(javaDone).length)/(lessons.length+javaData.length)).toFixed(1)
 return `<aside class="sidebar">
 <section class="card streak"><div class="between"><h3>Study streak</h3>${button('View study calendar','calendar',ico('CalendarDays',19))}</div>
 <div class="flame"><img src="fire.svg" width="34" alt=""><strong>${n}</strong> ${n===1?'day':'days'}</div>
 <div class="week">${week()}</div></section>
 <section class="card progress"><div class="between"><h3>Overall progress</h3><b>${pct}%</b></div>
 <div class="meter"><span style="width:${pct}%"></span></div>
 ${[['BookOpen','CP lessons',state.complete.length,lessons.length],['Layers','Java DSA',javaData.filter(javaDone).length,javaData.length],['CodeXml','Problems solved',state.solved.length,allTasks.length]].map(([i,s,a,b])=>`<div class="stat">${ico(i,18)}${s}<span><strong>${a}</strong> / ${b}</span></div>`).join('')}</section>
 ${syncSummary()}${link('https://cses.fi/book/book.pdf#page=14',`<div class="cover">${ico('BookOpen',24)}</div><div><strong>CP Handbook</strong><small>Antti Laaksonen · PDF</small></div>${ico('ExternalLink',17)}`,'card handbook')}</aside>`
}
function roadmap(){
 if(state.track!=="cp")return javaRoad()
 let l=current()
 main.innerHTML=`<div class="wrap"><section class="hero"><div class="intro"><div class="eyebrow">${ico('BookOpen',17)} Chapter ${number(l.ch)} <span>/</span> Lesson ${number(l.num)}</div>
 <h1>${esc(l.title)}</h1><p>${l.id===0?'Learn the structure of a C++ program and print your first output.':esc(chapters[l.ch])+(l.page?' · Handbook page '+l.page:' · DSA foundations')}</p>
 <a href="${lessonUrl(l)}" class="primary start">${ico('Play',16,'fill')}${completed(l)?'Review lesson':l.uid===state.last?'Resume lesson':'Start lesson'}</a></div></section>
 <div class="dashboard"><div class="course"><div class="between courseHeading"><h2>Learning roadmap</h2>${switcher()}<div id="fold"></div></div><p class="guide">Complete each CP lesson to unlock the next. Practice stays open for revision.</p><div id="parts"></div><div id="chapters"></div></div>${sidebar()}</div></div>`
 drawChapters()
}
function drawChapters(){
 let openAll=expanded.size===0
 $('#fold').innerHTML=button(openAll?'Expand all':'Collapse all','fold',ico(openAll?'ChevronsUpDown':'ChevronsDownUp',16)+(openAll?'Expand all':'Collapse all'),'plain textbutton')
 $('#parts').innerHTML=parts.map((s,i)=>`<button class="tab ${part===i?'active':''}" aria-pressed="${part===i}" data-do="part:${i}">${s}</button>`).join('')
 $('#chapters').innerHTML=chapters.map((name,ch)=>{
 if(chapterOf(ch)!==part||!routeCh(ch).length)return ''
 let ls=routeCh(ch),open=expanded.has(ch),count=ls.filter(completed).length
 return `<section class="card chapter"><button class="chhead" data-do="chapter:${ch}" aria-expanded="${open}"><span class="chicon">${ico(symbols[ch-1],23)}</span>
 <span class="chname"><small>Chapter ${number(ch)}</small><strong>${name}</strong></span><span class="chcount">${count} / ${ls.length} lessons</span>${ico(open?'ChevronUp':'ChevronDown',20)}</button>
 ${open?groupLessons(ls,ch):''}</section>`
 }).join('')
}
function lessonRow(l,compact=false){
 if(!cpOpen(l))return lockRow(l.title)
 let done=completed(l),next=current()===l&&!done
 return `<div class="lessonrow ${compact?'solo':''} ${next?'next':''} ${done?'finished':''}"><a href="${lessonUrl(l)}"><span class="node">${done?ico('Check',14):next?ico('Play',11,'fill'):''}</span><span class="ltitle">${esc(l.title)}${!compact&&!dsaMode&&l.dsa&&l.supplement?'<span class="dsatag">DSA</span>':''}${compact?'<small>'+chapters[l.ch]+'</small>':''}</span><small class="duration">${ico('Clock',14)}${l.mins} min</small></a>${bk(l.uid,l.title)}</div>`
}
function taskRow(p){
 let done=state.solved.includes(p.key)
 return `<div class="taskrow">${button(done?'Mark unsolved':'Mark solved','solved:'+p.key,ico(done?'CircleCheck':'Circle',20),'plain solved '+(done?'checked':''))}<a class="taskmain" href="#problem/${p.key}"><strong>${esc(p.name)}</strong><small>${p.site}${codeLabel(p)?' · '+codeLabel(p):''} · ${esc(lessons[p.lessons[0]].title)}</small></a>${link(p.url,ico('ExternalLink',18)+'<span class="sr">Open on '+p.site+'</span>','plain')}${bk('p'+p.key,p.name)}</div>`
}
function reading(l){
 let [id,name]=l.video?[l.video,l.videoTitle]:videos[l.ch]
 return `<div class="reading">${[[l.url,l.resource,'FileText'],['https://www.youtube.com/watch?v='+id,name+' · YouTube','CirclePlay'],...(l.page?[['https://cses.fi/book/book.pdf#page='+(Number(l.page)+10),'Handbook §'+l.sec+' · Page '+l.page,'BookOpen']]:[])].map(([u,s,i])=>link(u,ico(i,19)+'<span>'+esc(s)+'</span>'+ico('ExternalLink',15))).join('')}</div>`
}
function directory(){
 const practice=page==='practice',saved=page==='saved'
 main.innerHTML=`<div class="wrap directory"><div class="between"><h1>${practice?'Practice problems':saved?'Saved':'Learning resources'}</h1>${!practice&&!saved?link('https://cses.fi/book/book.pdf#page=14',ico('BookOpen')+'Handbook','secondary'):''}</div><p>${practice?'Write and test C++ here. Submit on the original judge, then mark the problem solved.':saved?'Your bookmarked lessons and problems.':'Find explanations, video lessons and pages from the handbook.'}</p>
 <div class="filters"><label class="searchbox">${ico('Search',19)}<input id="filter" aria-label="Search" type="search" placeholder="Search ${practice?'problems':saved?'bookmarks':'topics'}…" value="${esc(query)}"></label><label class="select"><select aria-label="Chapter" id="chapterFilter"><option value="">All chapters</option>${chapters.map((s,c)=>c?`<option value="${c}" ${filterChapter==c?'selected':''}>${number(c)} · ${s}</option>`:'').join('')}</select>${ico('ChevronDown',16)}</label>
 ${practice?practiceFilters()+'<label class="select"><select aria-label="Status" id="status"><option value="">All problems</option><option value="open">Unsolved</option><option value="done">Solved</option></select>'+ico('ChevronDown',16)+'</label>':''}</div><div id="results"></div></div>`
 $('#filter').oninput=e=>{query=e.target.value;results()}
 $('#chapterFilter').onchange=e=>{filterChapter=e.target.value;results()}
 if(practice){$('#platform').onchange=e=>{platform=e.target.value;results()};$('#status').value=statusFilter;$('#status').onchange=e=>{statusFilter=e.target.value;results()}}
 results()
}
const matches=(s,q)=>s.toLowerCase().includes(q.trim().toLowerCase())
function matchLesson(l,q){if(q.trim().toLowerCase()==="dsa")return l.dsa;return matches([l.title,chapters[l.ch],l.sec,l.resource,l.why,l.dsa?'DSA':'',l.uid,l.keywords,l.videoTitle].join(' '),q)}
function matchProblem(p,q){return matches(p.name+' '+p.site+' '+p.key.replace('/',''),q)||p.lessons.some(i=>matches(lessons[i].title,q))}
function results(){
 let practice=page==='practice',saved=page==='saved',chapterMatch=l=>!filterChapter||l.ch==filterChapter
 let list=practice?[]:lessons.filter(l=>(!saved||state.saved.includes(l.uid))&&chapterMatch(l)&&matchLesson(l,query))
 let tasks=practice||saved?allTasks.filter(p=>(!saved||state.saved.includes('p'+p.key))&&p.lessons.some(i=>chapterMatch(lessons[i]))&&(!platform||p.site===platform)&&matchProblem(p,query)&&(!statusFilter||(state.solved.includes(p.key)===(statusFilter==='done')))):[]
 let html=''
 if(list.length)html+=`<div class="sectionlabel">${list.length} ${list.length===1?'lesson':'lessons'}</div><div class="card list">${list.map(l=>saved?lessonRow(l,true):`<details class="resource"><summary>${ico('BookOpen',18)}<span>${esc(l.title)}<small>${chapters[l.ch]}${l.sec?' · §'+l.sec:' · DSA foundations'}</small></span>${ico('ChevronDown',18)}</summary>${reading(l)}<a class="textlink" href="${lessonUrl(l)}">Open lesson</a></details>`).join('')}</div>`
 if(tasks.length)html+=`<div class="sectionlabel">${tasks.length} ${tasks.length===1?'problem':'problems'}</div><div class="card list">${tasks.map(taskRow).join('')}</div>`
 $('#results').innerHTML=html||`<div class="empty card">${ico(saved?'Bookmark':'Search',28)}<h3>${saved&&!state.saved.length?'No bookmarks yet':'No matches'}</h3><p>${saved&&!state.saved.length?'Use the bookmark icon beside a lesson or problem to save it here.':'Try a different topic or clear your filters.'}</p>${saved&&!state.saved.length?'<a class="primary" href="#roadmap">Explore roadmap</a>':button('Clear filters','clear','Clear filters','secondary')}</div>`
}
const template='#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    // Write your solution here.\n    \n    return 0;\n}\n'
function editorBox(obj,key){
 const draft=state.drafts[key]??{}
 return `<section class="ide" id="ide">${page==='lesson'&&exerciseFor(item)?`<div class="modes"><button data-do="example" aria-pressed="${key===item.uid}">Example</button><button data-do="exercise" aria-pressed="${key!==item.uid}">Exercise</button></div>${key!==item.uid?'<div class="brief">'+fmt(item.challenge)+'<details><summary>Show hint</summary>'+esc(obj.hint)+'</details></div>':''}`:''}<div class="tools"><strong>${ico('FileCode2',17)} main.cpp</strong><span>C++17</span><div class="grow"></div>${button('Reset code and input','reset',ico('RotateCcw',16))}${button('Copy code','copy',ico('Copy',16))}${button('Download .cpp','download',ico('Download',16))}${button('Toggle full screen editor','expand',ico('Maximize2',16))}</div>
 <div id="editor"></div>
 <div class="runbar"><span id="runstate" role="status">Runs in your browser</span><button id="run" class="primary" data-do="run">${ico('Play',14,'fill')}Run code</button></div>
 <div class="console"><label>Input<textarea spellcheck="false" aria-label="Standard input" id="stdin" placeholder="No input required">${esc(draft.input??obj.input)}</textarea></label><div>Output<pre tabindex="0" id="stdout" aria-live="polite">Run your code to see output.</pre></div></div>
 ${obj.output!==''?`<details class="expected"><summary>${ico('ChevronRight',15)}Sample output</summary><pre>${esc(obj.output)}</pre></details>`:''}</section>`
}
let sourceKey,model
function changeMode(test){
 if(busy)stop()
 if($('.full'))full()
 editor?.destroy()
 editor=null
 let obj=test?{...item,...exerciseFor(item)}:item,key=test?'exercise'+item.uid:item.uid
 $('#ide').outerHTML=editorBox(obj,key)
 mountEditor(obj,key)
 $('#ide').scrollIntoView({block:'center'})
}
async function mountEditor(obj,key){
 sourceKey=key;model=obj
 let el=$('#editor')
 let code=state.drafts[key]?.code??obj.code??template
 let persist=()=>{state.drafts[key]={input:$('#stdin').value,code};save();if(!busy){$('#runstate').textContent='Draft saved';$('#stdout').textContent='Run your code to see output.';$('#stdout').className=''}}
 $('#stdin').oninput=persist
 try{
 if(!window.createEditor)await import('./editor.js')
 if(!el.isConnected)return
 editor=window.createEditor(el,code,s=>{code=s;persist()},()=>{if(!busy)run()})
 }catch{
 if(!el.isConnected)return
 el.innerHTML='<textarea aria-label="C++ source code" class="fallback" spellcheck="false"></textarea>'
 let t=el.firstChild;t.value=code;t.oninput=()=>{code=t.value;persist()}
 editor={state:{doc:{toString:()=>t.value}},destroy(){}}
 }
}
function stop(close=true){
 clearTimeout(timer);busy=false;job++
 if(close){worker?.terminate();worker=null}
 if($('#run'))$('#run').innerHTML=ico('Play',14,'fill')+'Run code'
}
function run(){
 if(busy){stop();$('#runstate').textContent='Stopped';return}
 if(!editor)return
 let code=editor.state.doc.toString(),input=$('#stdin').value,serial=++job,out=$('#stdout'),status=$('#runstate')
 if(!code.trim()){status.textContent='Enter code first';return}
 busy=true;$('#run').innerHTML=ico('Square',13,'fill')+'Stop'
 status.textContent=worker?'Compiling C++17…':'Loading compiler · 28 MB'
 out.textContent='';out.className=''
 function fail(msg){if(serial!==job)return;stop();status.textContent='Run interrupted';out.textContent=msg;out.className='error'}
 try{
 worker??=new Worker('runner.js')
 worker.onmessage=({data:r})=>{
 if(serial!==job)return
 if(r.status){status.textContent=r.status;if(r.status.startsWith('Compiling')){clearTimeout(timer);timer=setTimeout(()=>fail('Time limit reached. Check your loops and input.'),22000)}return}
 stop(!r.ok&&r.exit===undefined)
 out.textContent=r.text|| (r.ok?'(no output)':'Program exited with code '+r.exit)
 let same=input.trim()===model.input.trim()&&model.output!=='',match=r.text.trim().replace(/[ \t]+\n/g,'\n')===model.output.trim().replace(/[ \t]+\n/g,'\n')
 if(code!==editor.state.doc.toString()||input!==$('#stdin').value){status.textContent='Draft changed · run again';return}
 status.textContent=r.ok?(same?match?'Sample matched':'Output differs from sample':'Run complete'):r.exit==null?'Compiler error':'Exit code '+r.exit
 if(!r.ok)out.className='error'
 else{study();if(same&&match)out.className='success'}
 }
 worker.onerror=()=>fail('Compiler unavailable. Reload the page or try another browser.')
 timer=setTimeout(()=>fail('The compiler took too long to load. Try again on a faster connection.'),95000)
 worker.postMessage({code,input})
 }catch(e){fail(e.message)}
}
function quiz(l){
 let a=state.quiz[l.uid]
 let order=[[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]][l.id%5]
 return `<h3>Quick check</h3><p>${fmt(l.question)}</p>${order.map((i,k)=>`<button class="answer ${a===i?i?'incorrect':'correct':''}" data-do="answer:${i}" aria-pressed="${a===i}"><b>${'ABC'[k]}</b><span>${fmt(l.answers[i])}</span></button>`).join('')}${a!=null?`<p class="reason" role="status"><strong>${a===0?'Correct.':'Try again.'}</strong> ${fmt(l.reason)}</p>`:''}`
}
function lesson(l){
 if(!cpOpen(l))return blocked(false)
 const java=javaData.find(j=>j.cp===l.uid)
 if(!trail.length){state.last=l.uid;save();part=chapterOf(current().ch);expanded=new Set([current().ch])}
 let route=dsaMode&&l.dsa?dsaLessons:lessons,idx=route.indexOf(l),next=route[idx+1],prev=route[idx-1]
 main.innerHTML=`<div class="wrap detail"><div class="crumb"><a href="#roadmap">${ico('ChevronLeft',17)}Roadmap</a><span>/</span> ${chapters[l.ch]}</div>
 <div class="between"><h1>${esc(l.title)}</h1>${bk(l.uid,l.title)}</div>
 <div class="meta">Chapter ${number(l.ch)} · Lesson ${number(l.num)} <span>·</span> ${l.mins} min read <span>·</span> ${studyMeta(l)}</div>
 ${returnLink()}<div class="workspace"><article><p class="lead">${fmt(l.why)}</p>${prerequisites(l)}${java?'<a class="textlink" href="#java/'+java.cp+'">Java DSA · '+esc(java.title)+' →</a>':''}
 <h3>Step by step</h3><ol>${l.steps.map(s=>'<li>'+fmt(s)+'</li>').join('')}</ol>
 <div class="callout"><h4>${ico('ListChecks',18)}Worked example</h4><p>${fmt(l.trace)}</p></div>
 ${playground(l)}<div class="tip"><strong>Watch for this</strong><p>${fmt(l.pitfall)}</p></div>
 <section class="exercise"><h3>Try it yourself</h3><p>${fmt(l.challenge)}</p><button class="textlink" data-do="${exerciseFor(l)?'exercise':'focusCode'}">${ico('CodeXml',17)}${exerciseFor(l)?'Open exercise':'Edit example'}</button></section>
 <section id="quiz">${quiz(l)}</section>
 <h3>Practice problems</h3><div class="card list">${l.tasks.map(t=>taskRow(problems[t])).join('')}</div>
 <h3>Further study</h3>${reading(l)}${extraCP(l)}
 <details class="notes"><summary>${ico('NotebookPen',18)}My notes ${ico('ChevronDown',16)}</summary><textarea aria-label="Lesson notes" placeholder="Write your approach or a mistake to revisit…">${esc(state.notes[l.uid])}</textarea><small>Saved in this browser</small></details>
 <div class="completebar">${button(completed(l)?'Undo completion':'Mark complete','complete',ico(completed(l)?'CircleCheck':'Check',17)+(completed(l)?'Completed':'Mark complete'),completed(l)?'secondary checked':'primary')}
 ${next&&cpOpen(next)?`<a class="secondary" href="${lessonUrl(next)}">${dsaMode&&l.dsa?'Next DSA lesson':'Next lesson'}</a>`:'<a class="secondary" href="#roadmap">Roadmap</a>'}</div>
 ${prev?`<a href="${lessonUrl(prev)}" class="previous">Previous · ${esc(prev.title)}</a>`:''}
 </article><div class="sticky">${editorBox(l,l.uid)}</div></div></div>`
 $('.notes textarea').oninput=e=>{state.notes[l.uid]=e.target.value;save()}
 startLab();mountEditor(l,l.uid)
}
function problem(p){
 let solved=state.solved.includes(p.key),key='p'+p.key
 main.innerHTML=`<div class="wrap detail"><div class="crumb"><a href="${esc(backTo)}">${ico('ChevronLeft',17)}${backTo.startsWith('#lesson')?'Lesson':backTo==='#saved'?'Saved':'Practice'}</a><span>/</span> ${p.site} ${codeLabel(p)}</div>
 <div class="between"><h1>${esc(p.name)}</h1>${bk(key,p.name)}</div><div class="workspace problem">
 <article>${p.site==='LeetCode'?'<p class="adapted">Practice version · Read standard input here. On LeetCode, use the provided function signature.</p>':''}<p class="lead">${esc(p.prompt||prompts[p.key]||'Read the official statement for constraints and input format, then try the sample in the editor.')}</p>
 ${link(p.url,'Open on '+p.site+ico('ExternalLink',17),'primary')}
 ${p.input?`<h3>Sample input</h3><pre class="sample">${esc(p.input)}</pre><h3>Sample output</h3><pre class="sample">${esc(p.output)}</pre>`:''}
 <p class="subtle">A sample run compares text only. Other valid answers may differ. Submit to ${p.site} for the full tests.</p>
 ${button(solved?'Mark unsolved':'Mark solved','markProblem',ico(solved?'CircleCheck':'Circle',18)+(solved?'Solved':'Mark solved'),'secondary '+(solved?'checked':''))}
 <h3>Related lessons</h3><div class="card list">${p.lessons.map(i=>lessonRow(lessons[i],true)).join('')}</div></article>
 <div class="sticky">${editorBox(p,key)}</div></div></div>`
 mountEditor(p,key)
}
function showDialog(title,body){
 modal.innerHTML=`<div class="between dialogtop"><h2>${title}</h2>${button('Close','close',ico('X'))}</div>${body}`
 if(!modal.open)modal.showModal()
}
function search(){
 showDialog('Search','<label class="searchbox">'+ico('Search')+'<input autofocus type="search" id="q" placeholder="Search lessons and problems…" aria-label="Search"></label><div id="hits"></div>')
 const field=$('#q')
 field.focus()
 field.oninput=()=>{
 let s=field.value,results=javaData.filter(j=>matches(j.title,s)).slice(0,s?4:2).map(j=>['#java/'+j.cp,j.title,javaOpen(j)?'Java DSA':'Java DSA · Locked','BookOpen']).concat(lessons.filter(l=>matchLesson(l,s)).slice(0,7).map(l=>[lessonUrl(l),l.title,chapters[l.ch]+(cpOpen(l)?'':' · Locked'),'BookOpen'])).concat(allTasks.filter(p=>matchProblem(p,s)).slice(0,6).map(p=>['#problem/'+p.key,p.name,p.site,'CodeXml']))
 $('#hits').innerHTML=results.map(([url,t,sub,i])=>`<a href="${url}">${ico(i,18)}<span>${esc(t)}<small>${esc(sub)}</small></span></a>`).join('')||'<p>No results found.</p>'
 }
 field.onkeydown=e=>{if(e.key==='Enter')$('#hits a')?.click()}
 field.oninput()
}
function calendar(offset=0){
 let now=new Date()
 if(!offset)calMonth=new Date(now.getFullYear(),now.getMonth(),1)
 else calMonth.setMonth(calMonth.getMonth()+offset)
 let start=(calMonth.getDay()+6)%7,total=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,0).getDate()
 let days=Array.from({length:total},(_,i)=>{let d=shift(calMonth,i);return `<div class="day ${active(d)?'done':''} ${dateKey(d)===dateKey()?'today':''}"><div>${i+1}</div></div>`}).join('')
 showDialog('Study streak',`<p>${streak()} ${streak()===1?'day':'days'} in your current streak · ${state.days.length} study ${state.days.length===1?'day':'days'} in total</p><div class="between month">${button('Previous month','month:-1',ico('ChevronLeft'))}<strong>${calMonth.toLocaleDateString('en',{year:'numeric',month:'long'})}</strong>${button('Next month','month:1',ico('ChevronRight'))}</div><div class="week calendar">${Array.from('MTWTFSS',s=>'<span>'+s+'</span>').join('')}${'<span></span>'.repeat(start)}${days}</div><p class="subtle">Complete a lesson, answer a check correctly, run code successfully or mark a problem solved to count today. Your streak uses local calendar days.</p>`)
}
function profile(){
 showDialog('Study profile',`<button class="secondary" data-do="sync">Sync LeetCode and Codeforces</button><p>Progress, code drafts, bookmarks and notes are stored in this browser. Save a backup before switching devices or clearing your browser.</p><div class="profilebuttons"><button class="primary" data-do="export">${ico('Download',17)}Export backup</button><button class="secondary" data-do="import">${ico('Upload',17)}Import backup</button></div><input type="file" accept="application/json" hidden id="file"><p class="subtle">Arete CP follows the July 2018 edition of the Competitive Programmer’s Handbook by Antti Laaksonen. CP examples use C++17 and run locally with Clang WebAssembly. The first run downloads about 28 MB.</p>`)
 $('#file').onchange=async e=>{
 try{
 let v=JSON.parse(await e.target.files[0].text())
 if(v.version!==1)throw Error()
 let t=v.data
 for(let k of ['complete','solved','saved','days'])if(!Array.isArray(t[k])||!t[k].every(x=>typeof x==='string'))throw Error()
 if(!t.complete.every(findLesson)||!t.solved.every(x=>Object.hasOwn(problems,x))||!t.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)))throw Error()
 for(let k of ['drafts','notes','quiz'])if(!t[k]||typeof t[k]!=='object')throw Error()
 if(!Object.values(t.notes).every(s=>typeof s==='string'))throw Error()
 if(!Object.values(t.drafts).every(x=>typeof x.input==='string'&&typeof x.code==='string'))throw Error()
 if(t.java!==undefined&&(!Array.isArray(t.java)||!t.java.every(k=>javaData.some(j=>j.cp===k))))throw Error()
 t.track??='cp'
 if(confirm('Replace the current study data with this backup?')){state=t;save();modal.close();part=chapterOf(current().ch);expanded=new Set([current().ch]);render();toast('Backup restored')}
 }catch{toast('Choose a valid Arete CP backup.');modal.close()}
 }
}
function download(content,name,type='text/plain'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function full(){let el=$('#ide');let on=el.classList.toggle('full');document.body.classList.toggle('fixed',on);el.querySelector('[data-do=expand]').innerHTML=ico(on?'Minimize2':'Maximize2',16);editor?.requestMeasure?.()}
document.addEventListener('click',async e=>{
 let target=e.target.closest('[data-do]'),anchor=e.target.closest('a')
 if(anchor&&modal.open)modal.close()
 if(anchor&&anchor.getAttribute('href')?.startsWith('#')){
  if(anchor.hasAttribute('data-review'))trail.push(item.uid)
  else if(anchor.hasAttribute('data-return'))trail.pop()
  else trail=[]
  if(anchor.getAttribute('href')==='#roadmap'&&page==='roadmap')window.scrollTo(0,0)
 }
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
 if(!target)return
 let [act,key]=target.dataset.do.split(':')
 switch(act){
 case 'sync':syncDialog();break
 case 'track':state.track=key==='1'?'cp':'java';save();if(page==='resources')libraryView();else{part=chapterOf(current().ch);expanded=new Set([current().ch]);roadmap()}break
 case 'mode':showMode(key==='1');break
 case 'part':part=Number(key);expanded=new Set([chapterSet()[0]]);drawChapters();break
 case 'chapter':if(!expanded.delete(+key))expanded.add(+key);drawChapters();break
 case 'fold':expanded=expanded.size?new Set():new Set(chapterSet());drawChapters();break
 case 'theme':state.dark=!state.dark;save();header();break
 case 'save':{
 let on=toggle(state.saved,key);save()
 document.querySelectorAll('[data-do="save:'+key+'"]').forEach(b=>{b.classList.toggle('kept',on);b.title=on?'Remove bookmark':'Bookmark';b.setAttribute('aria-label',b.title)})
 if(page==='saved')results()
 toast(on?'Bookmark saved':'Bookmark removed');break}
 case 'calendar':calendar();break
 case 'month':calendar(Number(key));break
 case 'search':search();break
 case 'clear':filterChapter=query=statusFilter=platform='';directory();break
 case 'close':modal.close();break
 case 'profile':profile();break
 case 'export':download(JSON.stringify({version:1,data:state}),'arete-'+dateKey()+'.json','application/json');break
 case 'import':$('#file').click();break
 case 'answer':state.quiz[item.uid]=Number(key);if(key==='0')study();else save();$('#quiz').innerHTML=quiz(item);break
 case 'complete':{
 if(completed(item)&&lessons.slice(item.id+1).some(completed)){toast('Undo later lessons first.');break}
 let on=toggle(state.complete,item.uid)
 if(on)study();else save()
 const bar=target.parentElement
 target.className=on?'secondary checked':'primary';target.innerHTML=ico(on?'CircleCheck':'Check',17)+(on?'Completed':'Mark complete')
 part=chapterOf(current().ch);expanded=new Set([current().ch])
 const following=lessons[item.id+1]
 if(following){const a=bar.querySelector('a');a.href=on?lessonUrl(firstCP()):'#roadmap';a.textContent=on?'Next lesson':'Roadmap'}
 target.title=on?'Undo completion':'Mark complete';target.setAttribute('aria-label',target.title);toast(on?'Lesson completed':'Completion undone');break}
 case 'solved':case 'markProblem':{
 let on=toggle(state.solved,key||item.key)
 if(on)study();else save()
 if(page==='practice'||page==='saved')results()
 else if(page==='java')target.textContent=on?'Solved ✓':'Mark solved'
 else if(act==='markProblem'){target.classList.toggle('checked',on);target.innerHTML=ico(on?'CircleCheck':'Circle',18)+(on?'Solved':'Mark solved')}
 else target.closest('.taskrow').outerHTML=taskRow(problems[key])
 target.title=on?'Mark unsolved':'Mark solved';target.setAttribute('aria-label',target.title)
 toast(on?'Marked solved':'Marked unsolved');break}
 case 'run':run();break
 case 'example':case 'exercise':changeMode(act==='exercise');break
 case 'focusCode':$('#ide').scrollIntoView({block:'center'});editor?.focus?.();break
 case 'copy':try{await navigator.clipboard.writeText(editor.state.doc.toString());toast('Code copied')}catch{toast('Select the code and press Ctrl+C to copy')}break
 case 'download':if(editor)download(editor.state.doc.toString(),'main.cpp');break
 case 'expand':full();break
 case 'reset':if(confirm('Restore the original code and sample input?')){stop();if($('.full'))full();editor?.destroy();delete state.drafts[sourceKey];save();$('#ide').outerHTML=editorBox(model,sourceKey);mountEditor(model,sourceKey)}break
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&$('.full'))full()
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
})
function render(){
 let [name,...path]=location.hash.slice(1).split('/'),key=path.join('/')
 if(busy)stop()
 editor?.destroy();editor=null;document.body.classList.remove('fixed')
 if(modal.open)modal.close()
 if(name==='problem'&&page!=='problem')backTo=page==='lesson'?lessonUrl(item):page==='saved'?'#saved':'#practice'
 if(name!==page&&name!=='problem'&&!(page==='problem'&&backTo==='#'+name)){query=filterChapter=statusFilter=platform=''}
 item=name==='java'?javaData.find(j=>j.cp===key):name==='lesson'?findLesson(key):name==='problem'&&Object.hasOwn(problems,key)?problems[key]:null
 if(name!=='lesson')trail=[]
 if(name==='lesson'&&item&&!item.dsa&&!trail.length)dsaMode=false
 if(name==='lesson'&&item&&trail.includes(item.uid))trail=trail.slice(0,trail.indexOf(item.uid))
 page=item||['practice','resources','saved'].includes(name)?name:'roadmap'
 if(page==='java'||page==='lesson'){state.track=page==='java'?'java':'cp';save()}
 header()
 if(page==='java')javaLesson(item)
 else if(page==='resources')libraryView()
 else if(page==='lesson')lesson(item)
 else if(page==='problem')problem(item)
 else if(page==='roadmap')roadmap()
 else directory()
 document.title=(item?.title||item?.name||page.charAt(0).toUpperCase()+page.slice(1))+' · Arete CP'
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',render)
window.addEventListener('storage',e=>{if(e.key===storageKey&&e.newValue){state=JSON.parse(e.newValue);if(page==='roadmap')roadmap()}})
let day=dateKey()
setInterval(()=>{if(day!==dateKey()){day=dateKey();if(page==='roadmap')roadmap()}},30000)
render()

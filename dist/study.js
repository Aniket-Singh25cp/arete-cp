'use strict'
const dsaLessons=lessons.filter(l=>l.dsa)
const lessonById=new Map(lessons.map(l=>[l.uid,l]))
const sites=[...new Set(Object.values(problems).map(p=>p.site))].sort()
const oldExercises=new Map(exercises.map((x,i)=>['1-'+(i+1),x]))
const extraExercises={
 'types':['','5 12.5','Set wins to 4 before the increment. Multiply the updated value by 2.5.'],
 'logic':['90','DISTINCTION','Check the valid range first, then the higher cutoff before the lower one.'],
 'cases':['4 5\n0 7\n-3 2','9\n7\n-1','Use while (cin >> a >> b) so the loop stops if a pair cannot be read.'],
 'indexing':['2 4','65 92','Convert both positions to indices. Save the first score before overwriting it.'],
 'traversal':['-7 -2 -8 -1 -5','-8 -1','Start both the smallest and largest values at a[0].'],
 'characters':['cp4A12','2','Check whether c lies between lowercase a and z, inclusive. Increment the counter once per match.'],
 'factorial':['8 7','1 2 6 3 1 6 0 0','Begin the loop at 1 and print the current residue inside it.'],
 'macros':['','25 25','Remove the macro and write a function with a parameter of type ll.'],
 'series':['4','16 16','The ith positive odd number is 2*i - 1 when i starts at 1.'],
 'remainder':['22 5','3','Add the two values and take the remainder modulo 24.'],
 'negative':['2 -50','0','Start with (hour + change) % 24 and fix a negative result.'],
 'mod-ops':['17 9 5','1','After reducing both operands use (a*b % m + a - b + m) % m.'],
 'precision':['5 6 6','5.67','Divide by 3.0 and use fixed with setprecision(2).'],
 'functions':['5 9 6','6','Subtract the largest and smallest values from the total.'],
 'gcd':['42 56','3/4','Divide the original numerator and denominator by the last nonzero remainder.'],
 'division':['4 2 6','2','Start a count at zero. Increment it each time the modular equation holds.'],
 'binary-search':['7','3','Increase only the successful index by 1. Keep −1 for a failed search.'],
 'digits':['4404','3','Before removing the last digit, compare its remainder modulo 10 with 4.'],
 'lines':['2\nred fox\n  blue','1\n2','Use a fresh counter for each line and inspect each character.']
}
function exerciseFor(l){
 let v=extraExercises[l.uid]
 return v?{input:v[0],output:v[1],hint:v[2]}:oldExercises.get(l.uid)
}
let dsaMode=false,platform='',trail=[]
const routeList=()=>dsaMode?dsaLessons:lessons
const routeCh=ch=>byChapter[ch].filter(l=>!dsaMode||l.dsa)
const chapterSet=()=>chapters.map((_,i)=>i).filter(i=>chapterOf(i)===part&&routeCh(i).length)
const stageNames={
 '1-1':'First programs','remainder':'Arithmetic and control flow','indexing':'Arrays and strings','negative':'Working with numbers','functions':'Functions and shortcuts','1-8':'Math for contests',
 '3-1':'Sorting basics','recursion':'Divide and conquer','pairs':'Ordering records','binary-search':'Binary search',
 'references':'Memory and references','nodes':'Linked lists','4-2':'Sets and hashing','stack':'Stacks and queues','heap':'Heaps and priorities',
 '21-1':'Primes and factors','21-2':'Modular arithmetic','21-3':'Equations and representations'
}
function groupLessons(ls,ch){
 let groups=[]
 for(let l of ls){
  if(!groups.length||stageNames[l.uid])groups.push({label:stageNames[l.uid],items:[]})
  groups.at(-1).items.push(l)
 }
 if(groups.length<2||ls.length<9)return '<div class="rows">'+ls.map(l=>lessonRow(l)).join('')+'</div>'
 return groups.map(g=>'<div class="stage"><strong>'+esc(g.label||chapters[ch])+'</strong><span>'+g.items.filter(completed).length+' / '+g.items.length+'</span></div><div class="rows">'+g.items.map(l=>lessonRow(l)).join('')+'</div>').join('')
}
function modeControls(){
 return '<div class="modebar" aria-label="Roadmap view">'+['All lessons','DSA only'].map((v,i)=>'<button data-do="mode:'+i+'" aria-pressed="'+(Boolean(i)===dsaMode)+'">'+v+'</button>').join('')+'</div>'
}
function showMode(on){
 dsaMode=on
 let ch=chapterSet().find(c=>expanded.has(c))??(chapterOf(current().ch)===part?current().ch:chapterSet()[0])
 expanded=new Set([ch])
 roadmap()
}
function prerequisites(l){
 let list=l.needs.map(k=>lessonById.get(k))
 if(!list.length)return ''
 let left=list.filter(a=>!completed(a))
 return '<section class="before card"><div class="between"><strong>'+ico('ListChecks',18)+'Prerequisites</strong><small>'+(left.length?list.length-left.length+' / '+list.length+' complete':'All complete')+'</small></div><div class="prelinks">'+list.map(x=>'<a class="'+(completed(x)?'read':'')+'" data-review href="'+lessonUrl(x)+'">'+ico(completed(x)?'CircleCheck':'BookOpen',15)+esc(x.title)+'</a>').join('')+'</div></section>'
}
function returnLink(){
 let back=lessonById.get(trail.at(-1))
 return back?'<a data-return class="return" href="'+lessonUrl(back)+'">'+ico('Undo2',16)+'Return to '+esc(back.title)+'</a>':''
}
function codeLabel(p){
 if(p.site==='LeetCode'||p.site==='HackerRank')return ''
 if(p.site==='CodeChef')return p.key.slice(3)
 if(p.site==='AtCoder')return p.key.slice(3).replace('_',' ').toUpperCase()
 return p.key.replace('/','')
}
function practiceFilters(){
 return '<label class="select"><select aria-label="Platform" id="platform"><option value="">All platforms</option>'+sites.map(s=>'<option '+(s===platform?'selected':'')+'>'+s+'</option>').join('')+'</select>'+ico('ChevronDown',16)+'</label>'
}
function studyMeta(l){
 return l.page?link('https://cses.fi/book/book.pdf#page='+(Number(l.page)+10),'Handbook p. '+l.page+ico('ExternalLink',14)):'DSA foundations'
}
const labIds=['remainder','negative','mod-ops','factorial','gcd','division','21-2','fermat','inverse','crt','1-6']
function playground(l){
 if(!labIds.includes(l.uid))return ''
 const init=({'negative':[-17,9,5],'division':[4,2,6],'inverse':[4,3,7],'remainder':[17,9,5],'21-2':[3,5,7]})[l.uid]||[17,9,5]
 let op=({'negative':'%','remainder':'%','division':'÷','inverse':'÷','21-2':'^','fermat':'^','1-6':'×','factorial':'×'})[l.uid]||'+'
 return '<section class="lab card"><h3>'+ico('Calculator',19)+'Modulo lab</h3><div class="labset">'+['a','b','Modulus m'].map((label,i)=>'<label>'+label+'<input id="val'+i+'" type="number" step="1" value="'+init[i]+'"></label>').join('')+'</div><div class="ops">'+['%','+','−','×','÷','^'].map((s,i)=>'<button type="button" aria-label="'+['Remainder','Addition','Subtraction','Multiplication','Division','Power'][i]+'" data-op="'+s+'" aria-pressed="'+(op===s)+'">'+s+'</button>').join('')+'</div><div class="labanswer" aria-live="polite"></div></section>'
}
function startLab(){
 let lab=$('.lab')
 if(!lab)return
 const out=$('.labanswer')
 function update(){
  let symbol=lab.querySelector('[aria-pressed=true]').dataset.op
  let [a,b,m]=Array.from(lab.querySelectorAll('input'),x=>x.valueAsNumber)
  $('#val1').disabled=symbol==='%'
  if(!Number.isInteger(m)||m<1||m>10000){out.textContent='Choose an integer modulus from 1 to 10,000.';return}
  if(![a,...(symbol==='%'?[]:[b])].every(v=>Number.isInteger(v)&&Math.abs(v)<=1000000)){out.textContent='Use whole numbers between −1,000,000 and 1,000,000.';return}
  const mod=x=>((x%m)+m)%m
  let x=mod(a),y=mod(b),title,lines=[]
  const par=n=>n<0?'('+n+')':n
  if(symbol==='%'){
   let r=a%m
   title=a+' mod '+m+' = '+x
   lines.push(a+' = '+Math.trunc(a/m)+' × '+m+' + '+par(r)+'. C++ gives '+r+' for '+a+' % '+m+'.')
   lines.push(r<0?'Add '+m+' once to get '+x+'.':'The remainder is already between 0 and '+(m-1)+'.')
  }else if(symbol==='÷'){
   if(m===1){out.textContent='Choose a modulus of at least 2 to explore modular inverses.';return}
   let values=[],inv
   for(let i=0;i<m;i++){if(mod(y*i)===x)values.push(i);if(mod(y*i)===1)inv=i}
   title=b+' × x ≡ '+a+' (mod '+m+')'
   let g=m,z=y
   while(z)[g,z]=[z,g%z]
   lines.push('gcd('+b+', '+m+') = '+g+'.')
   if(inv!==undefined)lines.push('The inverse is '+inv+' because '+y+' × '+inv+' leaves 1. Multiply '+x+' by '+inv+' and reduce to get x = '+values[0]+'.')
   else if(!values.length)lines.push('No solution. '+g+' does not divide '+a+'.')
   else lines.push('No inverse exists. '+values.length+' solutions in one cycle: '+values.slice(0,8).join(', ')+(values.length>8?'…':'')+'.')
  }else if(symbol==='^'){
   if(b<0){out.textContent='Use a nonnegative exponent for this example.';return}
   let res=1%m,k=b,base=x,parts=[]
   while(k>0){
    if(k%2){res=res*base%m;parts.push(base)}
    base=base*base%m;k=Math.floor(k/2)
   }
   title=par(a)+' raised to '+b+' mod '+m+' = '+res
   lines.push('Reduce the base to '+x+'. Keep the exponent '+b+' unchanged.')
   lines.push(b?'Repeated squaring gives these selected factors: '+parts.join(' × ')+'. Reduce after each product.':'An exponent of zero uses the empty product, 1, reduced modulo '+m+'.')
  }else{
   let t=symbol==='+'?x+y:symbol==='−'?x-y:x*y
   title='('+par(a)+' '+symbol+' '+par(b)+') mod '+m+' = '+mod(t)
   lines.push('Reduce each value first. '+a+' becomes '+x+' and '+b+' becomes '+y+'.')
   lines.push(x+' '+symbol+' '+y+' = '+t+'. '+(t<0?'Add '+m+' to get '+mod(t)+'.':'The remainder after division by '+m+' is '+mod(t)+'.'))
  }
  out.innerHTML='<strong>'+esc(title)+'</strong>'+lines.map(s=>'<p>'+esc(s)+'</p>').join('')
 }
 lab.oninput=update
 lab.onclick=e=>{let b=e.target.closest('[data-op]');if(!b)return;lab.querySelectorAll('[data-op]').forEach(x=>x.setAttribute('aria-pressed',x===b));update()}
 update()
}


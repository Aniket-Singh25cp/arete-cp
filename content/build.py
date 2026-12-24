from pathlib import Path
import json,re,collections
root=Path(__file__).resolve().parent
dist=root.parent/'dist'
read=lambda name:json.loads((root/(name+'.json')).read_text())
old,ex=(dist/'course.js').read_text().split(', problems=')
original=json.loads(old[len('const lessons='):])
problems=json.loads(ex)
requires={r[0]:r[1:] for r in [s.split() for s in (root/'requirements.txt').read_text().splitlines() if s.strip()]}
courses={x['uid']:x for x in original}
for group in ['dsa','dsa2','more','mine']:
 for x in read(group):
  num=x.pop('key')
  assert num not in courses
  x['uid']=num
  x['ch']=int((x.get('before') or x.get('after')).split('-')[0])
  x['mins']=max(3,round(1.5+(len(str(x['steps']))+len(x['trace'])+len(x['why']))/470+len(x['code'])/155))
  if group=='mine':
   for field in ('steps','answers','why','question','trace','pitfall','reason','challenge'):
    value=x[field]
    x[field]=value.replace('@','\x60') if type(value)==str else [v.replace('@','\x60') for v in value]
  x['supplement']=True
  courses[num]=x
def ordered():
 for uid,prereqs in requires.items():
  l=courses[uid]
  assert all(key in added for key in prereqs),(uid,prereqs)
  added.add(uid)
  l['needs']=prereqs
  l['dsa']=l['ch'] in range(2,21) or uid in ['indexing','traversal','characters','1-5','sieve','26-1','26-2','26-3','26-4','periods','z-search','27-1','27-2','27-3','28-1','28-2','28-3','28-4','30-1','30-2','30-3']
  if uid in ['ranges','lambda','pairs','logs','space']: l['dsa']=True
  yield l
added=set()
assert courses.keys()==requires.keys(),courses.keys()^requires.keys()
lessons=list(ordered())
assert [l['ch'] for l in lessons]==sorted(l['ch'] for l in lessons)
links=read('dsatasks')|read('dsa2tasks')|read('moretasks')
for line in (root/'practice.txt').read_text().splitlines():
 k,name,inp,out,prompt=line.replace(r'\n','\n').split('|')
 p=links[k]=dict(name=name,input=inp,output=out,prompt=prompt)
 if k.startswith('cc-'):p.update(site='CodeChef',url='https://www.codechef.com/problems/'+k[3:])
 elif k.startswith('at-'):p.update(site='AtCoder',url='https://atcoder.jp/contests/'+k[3:].split('_')[0]+'/tasks/'+k[3:])
 elif '/' in k:p.update(site='Codeforces',url='https://codeforces.com/problemset/problem/'+k)
 elif k.isnumeric():p.update(site='CSES',url='https://cses.fi/problemset/task/'+k)
for k,p in links.items():
 if 'site' not in p:p.update(site='LeetCode',url='https://leetcode.com/problems/'+k+'/')
 assert k not in problems
 p.update(key=k)
 problems[k]=p
for p in problems.values():p['lessons']=[]
for uid,extra in {'1-2':'cc-FLOW001','1-4':'cc-INTEST','1-5':'236/A','1-6':'at-abc275_b','2-4':'maximum-subarray','3-1':'339/A','3-2':'sort-an-array','3-3':'230/A','4-2':'236/A','4-3':'two-sum','4-5':'427/A','grid-indexing':'263/A','7-1':'coin-change','8-2':'279/B','12-1':'number-of-islands','grid-bfs':'number-of-islands','21-1':'cc-FLOW016','21-2':'at-abc156_d','21-3':'at-abc186_e','22-1':'at-abc156_d'}.items():
 l=courses[uid]
 l['tasks']=list(dict.fromkeys(l['tasks']+extra.split()))
courses['21-2']['title']='Fast modular exponentiation'
courses['ranges'].update(url='https://www.learncpp.com/cpp-tutorial/range-based-for-loops-for-each/',resource='Range-based for loops · LearnCpp')
courses['lambda'].update(url=courses['3-3']['url'],resource=courses['3-3']['resource'])
courses['1-6']['title']='Working with large numbers and overflow'
courses['1-6']['steps'].append('The second output line keeps only the remainder modulo 1,000,000,007. The next lesson shows how to use that operation throughout a calculation.')
for k,target in {'1-3':'remainder','1-4':'logic','1-5':'characters','1-6':'precision','3-2':'merge','3-3':'lambda','3-4':'binary-search','3-5':'bounds','4-1':'vectors','4-3':'frequency','4-5':'deque','4-6':'heap','5-1':'recursion-tree','5-3':'undo','6-1':'greedy-proof','8-3':'mono-stack','8-4':'mono-deque','10-4':'bitsets','11-2':'build-graph','12-2':'grid-bfs','14-1':'root-tree','15-2':'dsu-basics','20-1':'residual'}.items():
 for f in ['video','videoTitle']:courses[k][f]=courses[target][f]
for k,(v,t) in {'21-2':('K8mJ27S72v0','Binary exponentiation by squaring'),'21-3':('vsA2YOrfmjs','Extended Euclid and integer equations'),'9-1':('nZe7P674xZo','One- and two-dimensional prefix sums'),'9-2':('nZe7P674xZo','One- and two-dimensional prefix sums'),'7-3':('oBt53YbR9Kk','Dynamic programming foundations')}.items():courses[k].update(video=v,videoTitle=t)
for line in (root/'videos.txt').read_text().splitlines():
 uid,video,title=line.split(' ',2)
 courses[uid].update(video=video,videoTitle=title)
courses['1-3']['title']='Rounding up with integer division'
courses['1-3']['steps'].append('For nonnegative n, `(n + 4) / 5` gives the same result if the addition fits. An exact multiple gets four extra units, too few to enter another group. Any remainder from 1 to 4 reaches the next group. For example, 11 becomes 15 and needs three cars. For a positive capacity k, `n / k + (n % k != 0)` avoids addition overflow.')
courses['logic']['challenge']='Print DISTINCTION for valid scores of 90 or higher. Keep the other outcomes unchanged. Try 89, 90 and 101.'
courses['1-6']['challenge']='Compute n! modulo 1,000,000,007 for n from 0 to one million. The factorial n! means the product of all integers from 1 through n. Start at 1 and reduce after each multiplication.'
courses['series']['challenge']='Add the first n odd integers using a loop. Print the sum and n squared on the same line to compare them.'
courses['factorial']['challenge']='Print the factorial modulo m at every step from 1 through n, separated by spaces. Try 8! modulo 7. Why does it stay zero after the seventh step?'
courses['7-7']['videoTitle']='Extension after Chapter 10 · Counting tilings with bitmasks'
courses['mod-ops']['steps'][2]='For long long values r and s already reduced to [0,m), compute `(r + s) % m`, `(r - s + m) % m` and `(r * s) % m`. Always reduce again after the operation.'
for k in ['negative','1-6','mod-ops','factorial','precision','division','remainder','1-3']:
 courses[k]['keywords']='working with numbers'
counts=collections.Counter()
for index,l in enumerate(lessons):
 counts[l['ch']]+=1
 l.update(id=index,num=counts[l['ch']])
 for t in l['tasks']:problems[str(t)]['lessons'].append(index)
 assert len(l['answers'])==3 and l['code'] and l['tasks'] and l['url'].startswith('https://'),l
 if l.get('video') or l.get('supplement'):assert re.fullmatch('[a-zA-Z0-9_-]{11}',l['video']),l['video']
for k,p in problems.items():
 assert p['lessons'] and p['input'] and p['output'] and p['url'].startswith('https://'),(k,p)
print(len(lessons),sum(l['dsa'] for l in lessons),len(problems),collections.Counter(p['site'] for p in problems.values()))
dump=lambda data: json.dumps(data,ensure_ascii=False,separators=(',',':'))
(dist/'catalog.js').write_text('const lessons='+dump(lessons)+', problems='+dump(problems)+'\n')


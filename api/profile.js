async function json(url,options={}){
 const r=await fetch(url,{...options,signal:AbortSignal.timeout(8500)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
module.exports=async(req,res)=>{
 const {site,handle}=req.query
 if(req.method!=='GET'||!['cf','lc'].includes(site)||typeof handle!=='string'||!(/^[a-zA-Z0-9_.-]{1,40}$/).test(handle))return res.status(400).json({error:'Enter a valid public handle.'})
 try{
  let data
  if(site==='cf'){
   const call=async s=>{
    const x=await json('https://codeforces.com/api/user.'+s)
    if(x.status!=='OK') throw Error(/not found|not exist|invalid/i.test(x.comment)?'missing':'retry')
    return x.result
   }
   const [u]=await call('info?handles='+handle)
   if(!u)throw Error('missing')
   await new Promise(r=>setTimeout(r,2100))
   const rows=await call('status?handle='+handle+'&from=1&count=5000')
   const keys=[...new Set(rows.filter(x=>x.verdict==='OK'&&x.problem.contestId).map(x=>x.problem.contestId+'/'+x.problem.index))]
   data={handle:u.handle,total:keys.length,rating:u.rating??null,keys,partial:rows.length===5000}
  }else{
   const result=await json('https://leetcode.com/graphql/',{method:'POST',headers:{'Content-Type':'application/json','Referer':'https://leetcode.com/'},body:JSON.stringify({query:'query Progress($username:String!){ matchedUser(username:$username){ username submitStatsGlobal { acSubmissionNum { difficulty count } } } recentAcSubmissionList(username:$username,limit:20){ titleSlug } }',variables:{username:handle}})})
   const u=result.data?.matchedUser
   if(!u)throw Error(result.errors?'retry':'missing')
   const total=u.submitStatsGlobal.acSubmissionNum.find(x=>x.difficulty==='All').count
   data={handle:u.username,total,keys:(result.data.recentAcSubmissionList||[]).map(x=>x.titleSlug),partial:true}
  }
  res.setHeader('Cache-Control','public, max-age=60, s-maxage=300')
  return res.status(200).json(data)
 }catch(e){
  return res.status(e.message==='missing'?404:502).json({error:e.message==='missing'?'Public profile not found. Check the handle.':'Could not read the public profile. Check the handle or try again later.'})
 }
}

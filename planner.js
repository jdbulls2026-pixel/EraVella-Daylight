function plan(tasks, minutes) {
  const ranked = tasks.filter(t=>!t.done).map(t=>{
    const urgent=/\b(urgent|urgente|asap|today|hoy|p0|critical|crítico|blocker)\b/i.test(t.title+' '+(t.tags||''))
    const match=t.title.match(/\b([1-9]\d{0,2})\s*(?:m|min|minutos?|minutes?)\b/i)
    const duration=match?Number(match[1]):15
    return {...t,urgent,duration}
  }).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||a.duration-b.duration)
  const now=[],later=[]
  for(const t of ranked){
    if(t.duration<=minutes){
      now.push(t)
      minutes-=t.duration
    }else later.push(t)
  }
  return {now,later,minutes}
}
if(typeof module!=='undefined')module.exports=plan

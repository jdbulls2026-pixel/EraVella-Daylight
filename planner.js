// Rank by priority, then use as much of the remaining time as possible.
// Each time slot holds the best set that ends at exactly that minute.
function plan(tasks, minutes) {
  const ranked = tasks.filter(t=>!t.done).map(t=>{
    const urgent=/\b(urgent|urgente|asap|today|hoy|p0|critical|crítico|blocker)\b/i.test(t.title+' '+(t.tags||''))
    const match=t.title.match(/\b([1-9]\d{0,2})\s*(?:m|min|minutos?|minutes?)\b/i)
    const duration=match?Number(match[1]):15
    return {...t,urgent,duration}
  }).sort((a,b)=>Number(b.urgent)-Number(a.urgent)||a.duration-b.duration)
  const slots=[{now:[],urgent:0,used:0}]
  const better=(a,b)=>!b || a.urgent>b.urgent || (a.urgent===b.urgent &&
    (a.used>b.used || (a.used===b.used && a.now.length>b.now.length)))
  let best=slots[0]
  for(const task of ranked){
    for(let end=minutes;end>=task.duration;end--){
      const prev=slots[end-task.duration]
      if(!prev)continue
      const next={now:prev.now.concat(task),urgent:prev.urgent+Number(task.urgent),used:end}
      if(better(next,slots[end]))slots[end]=next
      if(better(next,best))best=next
    }
  }
  return {now:best.now,later:ranked.filter(t=>!best.now.includes(t)),minutes:minutes-best.used}
}
if(typeof module!=='undefined')module.exports=plan

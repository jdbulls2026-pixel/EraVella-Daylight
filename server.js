const http=require('node:http')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const plan=require('./planner')
const page=fs.readFileSync(__dirname+'/index.html')
async function snapshot(repo, gateway, get=fetch) {
  if(!/^[\w-]+\/[\w.-]+$/.test(repo)||/^\.+$/.test(repo.split('/')[1]))throw Error('Invalid repository')
  const url=new URL(gateway)
  if(url.origin!=='http://sprite.internal'||!url.pathname.startsWith('/v1/gateway/')||url.search||url.hash)throw Error('Expected the Sprites 2 gateway')
  async function read(path){
    const response=await get(gateway.replace(/\/$/,'')+'/repos/'+repo+path,{redirect:'error',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error('Gateway status '+response.status)
    return response.json()
  }
  const meta=await read('')
  if(meta.private!==false||meta.visibility!=='public'||meta.full_name.toLowerCase()!==repo.toLowerCase())throw Error('Public repositories only')
  const issues=await read('/issues?state=open&per_page=30')
  const tasks=issues.filter(i=>!i.pull_request&&i.state==='open').slice(0,12).map(i=>({
    id:'gh'+i.number,title:i.title.slice(0,180),tags:i.labels.map(l=>l.name).join(' '),number:i.number
  }))
  return {repo,tasks,order:plan(tasks,60).now.map(t=>t.id),at:new Date().toISOString()}
}
async function start(){
  let data=null
  if(process.env.PUBLIC_REPO){
    const found=JSON.parse(execFileSync('sprite-env',['connectors','find',process.env.DAYLIGHT_CONNECTOR || 'github'],{encoding:'utf8',timeout:10000}))
    if(found.match!=='connected')throw Error('Connect GitHub first')
    data=await snapshot(process.env.PUBLIC_REPO,found.connector.gateway_base_url)
    console.log('Gateway verified',data.repo,data.tasks.length,'issues',data.order.length,'in first hour')
  }
  http.createServer((req,res)=>{
    const api=req.url==='/issues.json'
    if(!api&&req.url!=='/'){res.writeHead(404);return res.end()}
    res.writeHead(200,{'Content-Type':api?'application/json':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"})
    res.end(api?JSON.stringify(data):page)
  }).listen(Number(process.env.PORT||8080),'0.0.0.0')
}
module.exports=snapshot
if(require.main===module)start()

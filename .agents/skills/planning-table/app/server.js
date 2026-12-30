// The planning table: a page on this Mac only. It reads what the team writes and changes nothing in it.
// node server.js --plan <folder with team.json> [--session <id>] [--agents <folder>] [--style space|ember|paper|terminal] [--port 4817]
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os')
const opt=n=>{const i=process.argv.indexOf('--'+n);return i<0?'':process.argv[i+1]||''},stop=m=>{console.error(m);process.exit(1)}
const D=path.resolve(opt('plan')||stop('Say which plan folder to follow: --plan <folder>')),SES=opt('session')||process.env.CLAUDE_CODE_SESSION_ID||''
let team;try{team=JSON.parse(fs.readFileSync(path.join(D,'team.json'),'utf8'))}catch(e){stop(`Can't read ${path.join(D,'team.json')}: ${e.message}`)}
{const R=team.roles||[],ids=new Set(R.map(r=>r.id)),bad=[]
 if(R.length<2||R.length>6)bad.push('roles: 2 to 6, the reviewer comes on top');if(ids.size!==R.length||[...ids].some(i=>!/^[a-z][a-z0-9-]*$/.test(i)||i==='critic'||i==='all'))bad.push('roles: every id is different, small letters only, and not "critic" or "all"');if(new Set(R.map(r=>r.name)).size!==R.length||R.some(r=>!r.name))bad.push('roles: every name is different')
 if(!team.docs?.length||team.docs.length>8)bad.push('docs: 1 to 8');for(const d of team.docs||[]){if(!/^\d\d-[\w-]+\.md$/.test(d.file||''))bad.push(`docs: "${d.file}" should look like 01-product.md`);if(!ids.has(d.owner))bad.push(`docs: nobody has the id "${d.owner}"`)}
 if(new Set((team.docs||[]).map(d=>d.file?.slice(0,2))).size!==team.docs?.length)bad.push('docs: every number is different');for(const r of R)if(!team.docs?.some(d=>d.owner===r.id))bad.push(`docs: ${r.name} has no document`);if(!(team.rounds>=1&&team.rounds<=4))bad.push('rounds: 1 to 4')
 for(const r of[...R,team.reviewer||{}])if(r.color&&!/^#[0-9a-f]{6}$/i.test(r.color))bad.push(`color: "${r.color}" should look like #6fb4ff`);if(R.some(r=>r.name===(team.reviewer?.name||'Critic')))bad.push('reviewer: needs another name than the roles')
 if(bad.length)stop('team.json needs a change:\n- '+bad.join('\n- '))}
const look=require('./pages.js')({'3d':'index.html',flat:'flat.html'},opt('style')||team.style,stop)
const ROOT=path.join(os.homedir(),'.claude/projects'),SINCE=Date.parse(team.started||'')||0
// the folder with this session's agents. It appears with the first agent, so it is looked for again each time
const agentsDir=()=>{if(opt('agents'))return opt('agents');if(!/^[\w-]+$/.test(SES))return'';try{for(const p of fs.readdirSync(ROOT)){const d=path.join(ROOT,p,SES,'subagents');if(fs.existsSync(d))return d}}catch{}return''}
const A=new Map(),PLAN=team.docs.map(d=>d.file).sort(),DOC=/^(\d\d-[\w-]+|review-\d+|answers-[\w-]+)\.md$/,cut=(s,n=150)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s}
// labels are "draft: UX designer", "revise: UX designer" and "review: round 1"
const role=l=>/^review: round \d+$/.test(l||'')?'critic':team.roles.find(r=>l==='draft: '+r.name||l==='revise: '+r.name)?.id
const reads=x=>x.includes(D)&&/\*(\.md)?(\s|$|;)/.test(x)?PLAN:[...new Set([...x.matchAll(/(\d\d-[\w-]+|review-\d+|answers-[\w-]+)\.md/g)].map(m=>m[0]))]
function tool(c){const i=c.input||{},f=i.file_path?path.basename(i.file_path):'',d=DOC.test(f)?f:''
 if(c.name==='Read')return{k:/\.(png|jpe?g|webp)$/i.test(f)?'look':'read',t:/\.(png|jpe?g|webp)$/i.test(f)?`Looking at ${f}`:`Reading ${f}`,d}
 if(c.name==='Write'||c.name==='Edit')return{k:'write',t:`${c.name==='Write'?'Writing':'Changing'} ${f}`,d}
 if(c.name==='Bash'){const x=String(i.command||''),m=reads(x),w=/(>|tee |writeFile|write_text|sed -i|open\([^)]*['"]w)/.test(x)&&m.length;return{k:w?'write':'run',t:cut(i.description||(m.length?`Going through ${m.length>1?m.length+' documents':m[0]}`:'Checking facts'),90),d:m[0]||'',ds:m}}
 if(/^Web/.test(c.name))return{k:'run',t:'Looking something up on the web',d:''};if(/StructuredOutput|SubagentHandback/.test(c.name))return{k:'hand',t:'Handing in the result',d:''};return{k:'run',t:`Using ${c.name.replace(/^mcp__/,'').replace(/__/g,' ')}`,d:''}}
function follow(a){let s;try{s=fs.statSync(a.file).size}catch{return}if(s<=a.at)return;const fd=fs.openSync(a.file,'r'),b=Buffer.alloc(s-a.at);fs.readSync(fd,b,0,b.length,a.at);fs.closeSync(fd);const end=b.lastIndexOf(10);if(end<0)return;a.at+=end+1
 for(const l of b.subarray(0,end).toString().split('\n')){let e;try{e=JSON.parse(l)}catch{continue}const t=Date.parse(e.timestamp)||0;if(e.type==='user'&&t>=a.start-9e4)a.last=Math.max(a.last,t);if(e.type!=='assistant')continue;a.last=t;const m=e.message||{};if(m.usage)a.tok.set(m.id,m.usage.output_tokens||0)
  for(const c of Array.isArray(m.content)?m.content:[]){if(c.type==='tool_use')a.acts.push({at:t,...tool(c)});else if(c.type==='text'&&c.text.trim())a.acts.push({at:t,k:'say',t:cut(c.text,220),d:''})}}}
const json=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{}},born=f=>{try{return fs.statSync(f).birthtimeMs}catch{return Date.now()}}
const add=(id,label,file,start)=>{const r=role(label);if(r&&!A.has(id)&&start>=SINCE-5000)A.set(id,{id,label,role:r,file,at:0,acts:[],tok:new Map(),last:start,start})}
function find(){const T=agentsDir();if(!T)return;let L=[];try{L=fs.readdirSync(T)}catch{return}
 // ordinary agents
 for(const f of L)if(/^agent-.+\.meta\.json$/.test(f)){const id=f.slice(6,-10),p=path.join(T,f);if(A.get(id)?.done)continue;const m=json(p);if(!m)continue;add(id,m.description,path.join(T,`agent-${id}.jsonl`),born(p));const a=A.get(id);if(a&&m.finished)a.done=true}
 // agents of a workflow
 let W=[];try{W=fs.readdirSync(path.join(T,'workflows')).filter(d=>/^wf_/.test(d))}catch{}
 for(const w of W){const R=path.join(T,'workflows',w);let J=[];try{J=fs.readFileSync(path.join(R,'journal.jsonl'),'utf8').trim().split('\n')}catch{}for(const x of J){let j;try{j=JSON.parse(x)}catch{continue}if(j.type==='started'){add(j.agentId,j.label,path.join(R,`agent-${j.agentId}.jsonl`),born(path.join(R,`agent-${j.agentId}.meta.json`)));continue}const a=A.get(j.agentId);if(a&&j.type!=='launched'){a.done=true;a.result=j.result??a.result;if(/fail|error/i.test(j.type)||j.result===null)a.failed=true}}}}
function state(){find();const L=[...A.values()].sort((a,b)=>a.start-b.start);L.forEach(follow);let docs=[];try{docs=fs.readdirSync(D).filter(f=>DOC.test(f)).sort().map(f=>{const x=fs.readFileSync(path.join(D,f),'utf8');return{f,at:fs.statSync(path.join(D,f)).mtimeMs,words:x.split(/\s+/).filter(Boolean).length}})}catch{}
 const judge=a=>{if(a.role!=='critic'||!a.done)return null;const r=a.result?.issues?a.result:json(path.join(D,`review-${a.label.match(/\d+/)[0]}.json`));return r?{ready:!!r.ready,verdict:cut(r.verdict,1800),issues:(r.issues||[]).map(i=>({id:i.id,owner:i.owner,severity:i.severity,where:cut(i.where,140),problem:cut(i.problem,400),fix:cut(i.fix,400)}))}:{ready:false,verdict:'No verdict that can be read.',issues:[]}}
 return{plan:PLAN,now:Date.now(),agents:L.map(a=>({id:a.id,label:a.label,role:a.role,start:a.start,last:a.last,done:!!a.done,failed:!!a.failed,tokens:[...a.tok.values()].reduce((x,y)=>x+y,0),acts:a.acts.slice(-60),result:judge(a)})),docs}}
const send=(r,c,t,b)=>{r.writeHead(c,{'content-type':t,'cache-control':'no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'"});r.end(b)}
let used=Date.now();const srv=http.createServer((q,r)=>{if(!/^(127\.0\.0\.1|localhost):\d+$/.test(q.headers.host||''))return send(r,403,'text/plain','no');used=Date.now();const u=new URL(q.url,'http://x'),p=u.pathname;try{
 const file=look(u);if(file)return send(r,200,...file);if(p==='/state')return send(r,200,'application/json',JSON.stringify(state()));if(p==='/team')return send(r,200,'application/json',JSON.stringify({title:team.title||'',demo:!!team.demo,rounds:team.rounds,reviewer:{name:team.reviewer?.name||'Critic',color:team.reviewer?.color||''},roles:team.roles.map(({id,name,color})=>({id,name,color})),docs:team.docs.map(({file,owner,title})=>({file,owner,title}))}))
 if(p==='/doc'){const f=u.searchParams.get('f')||'';return DOC.test(f)&&fs.existsSync(path.join(D,f))?send(r,200,'text/plain; charset=utf-8',fs.readFileSync(path.join(D,f))):send(r,404,'text/plain','')}}catch(e){return send(r,500,'text/plain',e.message)}send(r,404,'text/plain','')})
let port=+(opt('port')||4817),tries=0;srv.on('error',e=>{if(e.code==='EADDRINUSE'&&tries++<20)srv.listen(++port,'127.0.0.1');else stop(e.message)});srv.listen(port,'127.0.0.1',()=>console.log(`Quorum is at http://127.0.0.1:${port}/`))
// nobody has looked for six hours: stop by itself
setInterval(()=>{if(Date.now()-used>6*36e5){console.log('Nobody has looked for six hours, so the page stops.');process.exit(0)}},6e4)

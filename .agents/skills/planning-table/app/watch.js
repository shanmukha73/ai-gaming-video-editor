// Says one line for each thing that happens, so that the chat can be kept up to date: node watch.js http://127.0.0.1:4817
const U=process.argv[2].replace(/\/$/,''),seen=new Set();let quiet=true,miss=0,T
const say=(k,t)=>{if(!seen.has(k)){seen.add(k);if(!quiet)console.log(t)}}
async function go(){let s;try{T??=await(await fetch(U+'/team')).json();s=await(await fetch(U+'/state')).json();miss=0}catch{if(++miss===5){console.log('THE PAGE STOPPED ANSWERING');process.exit(1)}return}
 for(const a of s.agents){say(a.id,`STARTED ${a.label}`);if(a.done){const c=a.result?.issues,n=k=>c.filter(i=>i.severity===k).length;say(a.id+'d',`${a.failed?'FAILED':'HANDED IN'} ${a.label}${c?`: ${n('blocker')} blockers, ${n('major')} major, ${n('minor')} minor`:''}`)}else if(s.now-a.last>42e4)say(a.id+'q'+Math.floor((s.now-a.last)/6e5),`QUIET for ${Math.round((s.now-a.last)/6e4)} minutes: ${a.label}`)}
 for(const d of s.docs)say(d.f,`NEW DOCUMENT ${d.f}, ${d.words} words`);quiet=false
 const C=s.agents.filter(a=>a.role==='critic'),c=C.at(-1);if(c?.done&&!s.agents.some(a=>!a.done)&&(c.result?.ready||C.length>=T.rounds)){console.log('ALL DONE');process.exit(0)}}
(async()=>{for(;;){await go();await new Promise(r=>setTimeout(r,3000))}})()

global.window={setTimeout:()=>0,setInterval:()=>0};global.localStorage={setItem:(k,v)=>global.saved=v,getItem:()=>null}
const assert=require('node:assert/strict')
let b=require('esbuild').buildSync({stdin:{contents:"export * from './src/race';export * from './src/world';export * from './src/store/useGameStore';export * from './src/store/history';export * from './src/store/progress';export * from './src/components/map/tasks';export * from './src/components/social/useSocial'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false})
const mod={};new Function('module','require',b.outputFiles[0].text)(mod,require);const out=mod.exports
const {useGame,active,tasks,studioStep,studioRemember,qRemove,upgrade,openThread,send}=out
let s=useGame.getState,g=()=>s().game,m=()=>active(g()),f=s().finish,n=m().nodes
assert.deepEqual(n.slice(0,4).map(p=>tasks(m(),p).filter(t=>t.done).length),[4,4,2,0])
f(n[2].id+':2');assert(!upgrade(JSON.parse(saved)).maps[0].nodes[2].done)
f(n[7].id);assert.equal(m().current,n[3].id);f(n[7].id);assert.equal(m().current,n[2].id);f(n[2].id+':2');assert.equal(g().xp,840);assert.equal(g().daily,240)
f(n[8].id);assert.equal(m().current,n[3].id);f(n[8].id);assert.equal(m().current,n[2].id)
f(n[1].id+':1');assert.equal(m().current,n[1].id);f(n[1].id+':1');assert.equal(m().current,n[2].id)
s().set({page:'Studio'});let before=m(),after=qRemove(g(),n[1].id);studioRemember(g(),after,'delete node');s().set({game:after});assert.equal(m().nodes.length,8);studioStep(false);assert.equal(m(),before);studioStep(true);assert.equal(m().nodes.length,8);studioStep(false);s().map({edges:m().edges.slice(1)});studioStep(false);assert.equal(m(),before);studioStep(true);assert.equal(m().edges.length,before.edges.length-1)
openThread('Chloe');send('test');assert.equal(JSON.parse(saved).social.threads.find(t=>t.id==='Chloe').items.at(-1).text,'test')
console.log('Passed: task reversal, XP, persistence, cat movement, delete, disconnect, undo, redo, DM')

const {parse,blueprint,team,cats,nearby,canEdit}=out
const startMap=m(),startXP=g().xp
for(const mode of ['Solo','Duo','Trio','Quad','Custom']){
 const draft=parse('# Javascript\n## Async\n- Await promises\n- Use fetch\n## Testing\n- Test a failure\nBoss: Publish'),t=team(mode)
 assert.equal(draft.nodes.length,6);assert.equal(draft.edges.length,5)
 const j=g().maps.length
 s().save({active:j,maps:[...g().maps,draft],teams:{...g().teams,[draft.id]:t}})
 assert.equal(g().squad.mode,mode)
 assert.equal(g().social.threads.some(t=>t.group),mode!=='Solo')
 assert.equal(tasks(m(),m().nodes[0]).length,2)
 if(mode!=='Solo'){
 openThread('Squad');send('private '+mode)
 s().save({squad:{...g().squad,members:[out.person('Alex')],owner:'Alex'}})
 assert.equal(canEdit(g()),false)
 assert.equal(cats(g()).length,1)
 }
 s().save({active:0});assert.equal(m(),startMap)
 assert(!g().social.threads.some(t=>t.items.some(i=>i.text==='private '+mode)))
 s().save({active:j})
 if(mode!=='Solo')assert.equal(g().social.threads.find(t=>t.group).items[0].text,'private '+mode)
 s().save({squad:team()})
 assert.equal(g().social.threads.some(t=>t.group),false)
 assert.equal(g().xp,startXP);assert.equal(m(),draft)
 s().save({active:0})
}
const c=parse('Phase,Quest,Resource\nData,"Rows, columns",https://example.org\nData,Types,javascript:alert(1)')
assert.equal(c.nodes[1].title,'Rows, columns');assert.equal(c.nodes[2].resource,'')
const rt=parse(JSON.stringify(blueprint(c)));assert.equal(rt.edges.length,2);assert.notEqual(rt.id,c.id)
assert.throws(()=>parse('{"nodes":[]}'));assert.throws(()=>parse('{"nodes":[{"kind":"Phase","id":"p","title":"ok"}],"edges":[{}]}'))
s().map({paused:true});f(n[8].id);assert.equal(g().xp,startXP)
assert.equal(nearby(g()).length,10)
console.log('Passed: all five modes, isolated group threads, leaving, permissions, XP retention, CSV, Markdown, JSON roundtrip, rejected inputs, pause and rivals')

const {race,selectMode,requestReply}=out
const sample={...g(),xp:915,friends:['Chloe','Sam','Alex'],squad:team('Solo'),requests:['Haru20'],blocked:[]}
const r=race(sample,'Friends')
assert.equal(r.mine,1);assert.equal(r.max,1200);assert.equal(r.gap,105)
assert.deepEqual(r.rows.map(x=>x.name),['Alex','You','Chloe','Sam'])
assert.equal(race({...sample,xp:1050},'Friends').mine,0)
assert.equal(race({...sample,xp:710},'Friends').mine,2)
assert.equal(race({...sample,xp:1250},'Friends').max,2400)
assert.equal(race({...sample,blocked:['Alex']},'Friends').mine,0)
assert.equal(requestReply(sample,'Haru20',true).friends.length,4)
assert.equal(requestReply(sample,'Haru20',false).friends.length,3)
const trio=selectMode(sample.squad,'Trio').squad
assert.equal(trio.limit,3);trio.members.push(out.person('Alex'));trio.pending.push('Chloe')
assert.equal(selectMode(trio,'Duo').dialog,'capacity')
assert.equal(selectMode(trio,'Solo').dialog,'leave')
assert.equal(selectMode(trio,'Quad').squad.limit,4)
assert.deepEqual(selectMode(trio,'Quad').squad.members,trio.members)
console.log('V5.1 race scale, ranks, friend requests, and group capacity checks passed')

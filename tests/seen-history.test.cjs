const test=require('node:test'),assert=require('node:assert/strict');
require('../labs/collector/extension/shared.js');const S=require('../labs/collector/extension/seen-history.js');
const photo=id=>({url:'https://pbs.twimg.com/media/'+id+'.jpg'});
function store(){let data={};const storage={get:async key=>({[key]:data[key]}),set:async next=>{data=structuredClone({...data,...next});}};return new S.Store(storage);}
test('seen filtering keeps new photos, videos and stable current cards without mutating full sources',()=>{
 const source=[photo('A'),photo('B'),{type:'video',url:'https://video.twimg.com/a.mp4'}],seen=new Set(['/media/A']);assert.equal(S.filter(source,seen).length,2);assert.equal(S.filter(source,seen,[photo('A')]).length,3);assert.equal(source.length,3);assert.equal(S.filter([photo('A')],seen).length,0);
});
test('view history is opt-in, serializes simultaneous tab writes, persists across store instances and clears separately',async()=>{
 const s=store();await s.mark(['/media/A']);assert.deepEqual((await s.read()).keys,[]);await s.toggle(true);await Promise.all([s.mark(['/media/A']),s.mark(['/media/B'])]);assert.deepEqual((await new S.Store(s.storage).read()).keys,['/media/A','/media/B']);await s.clear();assert.equal((await s.read()).enabled,true);assert.deepEqual((await s.read()).keys,[]);assert.throws(()=>s.mark(['https://evil.example/file']));
});
test('seen history bounds storage and retains only recent validated identities',()=>{
 const keys=Array.from({length:S.LIMIT+2},(_,i)=>'/media/P'+i),s=S.state({enabled:true,keys:[null,'/outside/x',...keys,keys[keys.length-1]]});assert.equal(s.keys.length,S.LIMIT);assert.equal(s.keys[0],'/media/P2');assert.equal(S.state({enabled:'true'}).enabled,false);
});
test('clearing history invalidates queued observations from another tab',async()=>{
 const s=store();await s.toggle(true);const {generation}=await s.read();await s.mark(['/media/A'],generation);await s.clear();await s.mark(['/media/A'],generation);assert.deepEqual((await s.read()).keys,[]);await s.mark(['/media/B'],(await s.read()).generation);assert.deepEqual((await s.read()).keys,['/media/B']);
});

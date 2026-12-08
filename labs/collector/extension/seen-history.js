/* Local view history. Only successful, visible dwell events are submitted by the gallery. */
(function(scope){
 'use strict';
 const KEY='xif-seen-photos-v1',LIMIT=50000;
 const valid=key=>typeof key==='string'&&/^\/media\/[\w.-]{1,200}$/.test(key);
 function state(value){return {enabled:value?.enabled===true,generation:Number.isSafeInteger(value?.generation)&&value.generation>=0?value.generation:0,keys:[...new Set((Array.isArray(value?.keys)?value.keys:[]).filter(valid))].slice(-LIMIT)};}
 function filter(images,history,keep=[]){const allowed=new Set(keep.filter(im=>im.type!=='video').map(im=>scope.XIF.photoKey(im.url)));return images.filter(im=>im.type==='video'||allowed.has(scope.XIF.photoKey(im.url))||!history.has(scope.XIF.photoKey(im.url)));}
 class Store{
  constructor(storage){this.storage=storage;this.lock=Promise.resolve();}
  async read(){return state((await this.storage.get(KEY))[KEY]);}
  update(work){const task=this.lock.then(async()=>{const current=await this.read(),next=work(current);await this.storage.set({[KEY]:next});return {ok:true,...next,count:next.keys.length};});this.lock=task.catch(()=>{});return task;}
  toggle(enabled){if(typeof enabled!=='boolean')throw Error('浏览去重设置无效');return this.update(s=>({...s,enabled}));}
  clear(){return this.update(s=>({...s,keys:[],generation:s.generation+1}));}
  mark(keys,generation){if(!Array.isArray(keys)||keys.length>80||keys.some(k=>!valid(k)))throw Error('浏览记录无效');return this.update(s=>{if(!s.enabled||generation!==undefined&&generation!==s.generation)return s;const map=new Set(s.keys);for(const key of keys){map.delete(key);map.add(key);}return {...s,keys:[...map].slice(-LIMIT)};});}
 }
 scope.XIFSeen={KEY,LIMIT,state,filter,Store};if(typeof module!=='undefined')module.exports=scope.XIFSeen;
})(globalThis);

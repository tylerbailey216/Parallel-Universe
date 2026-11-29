// Saved, room-independent unlocks. Destination IDs stay out of automatic UI text:
// a clue can send the player elsewhere without a navigation marker revealing it.
export function createWorldLocks({storage=globalThis.localStorage,onUnlock=()=>{}}={}){
 const key='parallel-world-locks-v1';let entries=[];try{entries=JSON.parse(storage.getItem(key)||'[]')}catch{}
 const locks=new Map((Array.isArray(entries)?entries:[]).filter(e=>e&&typeof e.id==='string'&&typeof e.room==='string'&&typeof e.source==='string').map(e=>[e.id,e]));const listeners=new Set();
 function persist(){try{storage.setItem(key,JSON.stringify([...locks.values()]))}catch{}}
 return {
  isUnlocked:id=>locks.has(id),
  unlock({id,room,source=room,clue='',kind='mechanism'}){
   if([id,room,source].some(value=>typeof value!=='string'||!value.trim()))throw Error('Unlock requires a stable ID, destination room and source room');
   if(locks.has(id))return false;const event={id,room,source,clue,kind};locks.set(id,event);persist();onUnlock(event);for(const listener of listeners)listener({...event});return true;
  },
  forRoom:room=>[...locks.values()].filter(e=>e.room===room).map(e=>({...e})),
  subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener)},
  // A local replay must not revoke a change sent to another room, or one received
  // from elsewhere. Cross-room resets require an explicit future puzzle rule.
  resetLocal(room){for(const [id,e]of locks)if(e.room===room&&e.source===room)locks.delete(id);persist()},
 };
}

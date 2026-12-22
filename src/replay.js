import { charges, routes } from './routes.js';
import { initial, readCheckpoint } from './game.js';

// Re-enter the actual scripted sequence. Old albums only have ending IDs.
export function replayStart(id, seizedSave) {
  if(['original','grace','dawn'].includes(id)){
    const results=id==='original'?{}:Object.fromEntries(Object.keys(routes).map(key=>[key,'peace']));
    if(id==='dawn')results.diner='pass';
    return {...initial(7),stage:'arrest',results,secrets:['tomorrow']};
  }
  if(id==='trade')return {...initial(7),stage:'task',side:'fix',found:['pit','wheel']};
  const shop={...initial(2),stage:'task',found:['fountain','mat'],side:'purchase'};
  if(id==='job')return {...shop,side:'late'};
  if(id==='rich')return shop;
  if(id==='seized'){
    const saved=readCheckpoint(seizedSave);
    if(saved?.side==='seized' && charges(saved).length)return {...saved,side:'purchase'};
    return {...shop,stage:'exit',results:{window:'skip'}};
  }
}

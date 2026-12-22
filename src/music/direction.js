import { mainEnding, peaceful } from '../routes.js';

// Scene changes own the music. Dialogue only changes the mix unless the story
// crosses one of these cues. Keep short endings through the walk to the exit.
const exits = {
  park:'plan', restaurant:'shoes', window:'chase', diner:'pavement',
  lady:null, theater:'stop', umbrella:'home'
};

function detour(side,cue) {
  switch (side) {
    case 'shop': return 'lottery';
    case 'escort': return 'escort';
    case 'late':
      if (cue==='door') return 'escort';
      if (cue==='late') return 'lottery';
      if (cue==='winner') return 'jackpot';
      return 'hope';
    case 'job': return 'spring';
    case 'purchase':
      if (cue==='caught') return null;
      return cue==='coin' ? 'lottery' : 'jackpot';
    case 'seized': return 'seized';
    case 'rich': return 'jackpot';
    case 'repair': case 'fix': case 'trade': return 'work';
  }
}

// In both story and free play, leave the two listening games to their own notes.
export function activityScore(id,variant) {
  if (id==='church'||variant==='listen') return null;
  if (variant==='wash') return 'wash';
  return variant ? 'courtesy' : id;
}

export function scoreFor(game,spring=false) {
  const {mode,room:{id},state:{stage},cue}=game;
  if (mode==='title') return spring ? 'spring' : 'menu';
  if (mode==='end') return mainEnding(game.state)==='original' ? 'coda' : 'morning';
  if (mode==='mini') return activityScore(id,game.variant);
  if (game.state.side) return detour(game.state.side,cue);
  if (id==='court' || cue==='arrest') return null;
  if (game.visiting) return id;
  if (id==='diner' && cue==='kitchen') return 'wash';
  if (['after','exit'].includes(stage) && peaceful(game.state,id)) {
    if (id==='theater') return 'busker';
    if (id==='umbrella' && (stage==='exit'||game.state.results[id]==='pass')) return 'home';
    if (id==='diner' && game.state.results[id]==='peace') return 'morning';
    return 'courtesy';
  }
  if (stage==='exit') return exits[id];
  if (id==='church') {
    if (stage==='bridge') return null;
    if (cue==='offer') return null;
    if (cue==='answer') return 'church';
    if (cue==='morning' || cue==='dawn') return 'morning';
    if (['decision','crossed','written','hope','arrest'].includes(stage) || cue==='merchant') return 'hope';
    if (cue==='memory' || cue==='friends') return 'memory';
    return cue==='present' ? 'present' : 'church';
  }
  if (stage==='bridge') {
    if (id==='window' || id==='park') return null;
    if (id==='restaurant') return 'shoes';
  }
  if (stage==='after') {
    switch (id) {
      case 'park': return cue==='plan' ? 'plan' : null;
      case 'restaurant': return 'shoes';
      case 'window': return cue==='run'||cue==='chase' ? 'chase' : null;
      case 'diner': return ['fall','cop','away'].includes(cue) ? 'pavement' : 'diner';
      case 'lady': return cue==='away' ? null : cue==='arm' ? 'arm' : 'lady';
      case 'theater': return 'stop';
      case 'umbrella': return cue==='discard' ? 'home' : 'dispute';
    }
  }
  return id;
}

// Cost, attack, health, guilds, full-mana action, description
const units = {
  Guard: [2,2,7,['Ward'],'brace','Gain 3 armor'],
  Smith: [3,4,4,['Ember'],'temper','Strike for +3'],
  Patcher: [3,2,5,['Ward','Ember'],'mend','Heal your crew 2'],
  Scout: [1,2,4,['Gale'],'snipe','Deal 2 to rival HP'],
  Drifter: [2,3,5,['Gale'],'double','Strike twice'],
  Piper: [2,1,6,['Gale','Ward'],'song','All allies gain 1 ATK'],
  Wick: [1,3,3,['Ember'],'burn','Strike for +4'],
  Carver: [3,5,3,['Ember'],'leech','Drain 3 HP in lane'],
  Anchor: [3,2,9,['Ward'],'wall','Give crew 2 armor'],
  Kilnkeeper: [5,6,11,['Alloy'],'kiln','Strike twice & gain 3 armor'],
  Windchime: [4,4,9,['Alloy'],'gust','Crew gains 2 ATK'],
  Sunhook: [6,7,8,['Alloy'],'hook','Drain 5 HP in lane']
}
const recipes = [
  ['Guard','Smith','Kilnkeeper'],
  ['Drifter','Piper','Windchime'],
  ['Anchor','Carver','Sunhook']
]
const guilds = {Ward:'+2 HP',Ember:'+1 ATK',Gale:'+45 mana',Alloy:'+3 HP'}
const trap = 'Cinder'
const stock = [...Object.keys(units).slice(0,9),trap]
const rivals = [
  {name:'Miso',color:'#79c9ba',hp:12,front:[null,'Drifter','Wick','Scout',null],hand:['Carver','Piper','Scout'],snare:[]},
  {name:'Clove',color:'#e2956a',hp:16,front:['Guard','Patcher',null,'Smith','Carver'],hand:['Wick','Anchor','Drifter'],snare:[1]},
  {name:'Soot',color:'#c69bea',hp:20,front:['Piper','Sunhook','Anchor','Drifter','Kilnkeeper'],hand:['Smith','Scout','Patcher'],snare:[1,4]}
]
function piece(name,star=1){return name ? {name,star} : null}
function cost(name){return name===trap ? 2 : units[name][0]}
function bondCounts(row){
  const counts={Ward:0, Ember:0, Gale:0, Alloy:0}
  for(const u of row) if(u) for(const guild of units[u.name][3]) counts[guild]++
  return counts
}
function enlisted(card,row){
  if(!card) return null
  const [price,atk,hp,tags,spell,skill]=units[card.name]
  const counts=bondCounts(row)
  const has=g=>tags.includes(g)&&counts[g]>=2
  const max=hp*card.star+2*has('Ward')+3*has('Alloy')
  return {...card,price,atk:atk*card.star+Number(has('Ember')),hp:max,max,spell,skill,mana:has('Gale')?45:0,armor:0}
}

let game,recipe,selected,panel,frame,beat,fast=false,sound=true,audio
let screenName='title', message=''
function chime(...notes){
  if(!sound||!window.AudioContext) return
  audio??=new AudioContext()
  notes.forEach((pitch,i)=>{
    const osc=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime+i*.096
    osc.type='triangle'
    osc.frequency.value=pitch
    gain.gain.setValueAtTime(.08,time)
    gain.gain.exponentialRampToValueAtTime(.0001,time+.44)
    osc.connect(gain).connect(audio.destination)
    osc.start(time)
    osc.stop(time+.46)
  })
}
function draw(limit=stock.length){
  game.seed=(Math.imul(game.seed,1664525)+1013904223)>>>0
  return stock[game.seed%limit]
}
function newRival(){
  const r=rivals[game.level]
  game.foe={front:r.front.map(n=>piece(n)),hand:r.hand.map(n=>piece(n)),back:r.front.map((_,i)=>r.snare.includes(i))}
  game.foeLife=r.hp
}
function startCampaign(){
  game={seed:1218,team:openingTeam(),level:0,round:1,life:24,gold:8,streak:0,cap:3,xp:0,forges:0,
    shop:['Guard','Scout','Wick','Anchor','Piper'],log:[]}
  newRival()
  screenName='play'
  message='Buy Guard in the shop to unlock ★★ or forge. Click a hand card, then a lane to deploy.'
  selected=recipe=panel=frame=null
  chime(262,392,523)
}
function selection(){
  if(!selected) return null
  const {hand,front}=game.team, i=Number(selected.at(-1))
  return selected.startsWith('hand')?hand[i]:selected.startsWith('front')?front[i]:piece(trap)
}
function refund(u){return Math.max(1,cost(u.name)-1)*u.star}
function chooseSlot(id){
  const t=game.team, group=id.slice(0,-1), i=Number(id.at(-1))
  if(selected===id){selected=null;return}
  const picked=selection()
  if(group==='hand'||!picked){
    if(t[group][i]) selected=id
    else message='Select a card in your hand first.'
    return
  }
  if((picked.name===trap)!==(group==='back')){
    message=picked.name===trap?'Cinder goes in a trap slot.':'Units go in the front row.'
    selected=null
    return
  }
  const j=Number(selected.at(-1))
  const row=t[group]
  if(selected.startsWith('hand')){
    if(group==='front'&&!row[i]&&row.filter(Boolean).length>=game.cap){
      selected=null
      message='Crew full. Swap with a unit or buy XP twice for another slot.'
      return
    }
    const replaced=row[i]
    row[i]=group==='back'?true:picked
    t.hand.splice(j,1,...(replaced?[group==='back'?piece(trap):replaced]:[]))
  }else [row[i],row[j]]=[row[j],row[i]]
  selected=null
  message='Crew ready. Match the rival lanes or strike through an opening.'
  chime(247,370)
}
function restock(){
  game.shop=Array.from({length:5},()=>draw())
}
function finishDuel(){
  const rival=rivals[game.level].name
  game.life=frame.p.hp
  game.foeLife=frame.e.hp
  frame=null
  game.team.back.fill(false)
  game.foe.back.fill(false)
  game.log.push('Round '+game.round+' vs '+rival+' · You '+game.life+' HP / Rival '+game.foeLife+' HP')
  if(!game.life){screenName='loss';chime(330,262,196,131);return}
  const win=!game.foeLife
  if(win&&game.level===2){screenName='win';chime(330,415,494,659,988);return}
  if(win){
    game.level++
    game.life=Math.min(24,game.life+5)
    game.streak++
    newRival()
    chime(392,494,587,784)
  }else{
    game.streak=0
    counterPick(game.foe,game.team,()=>draw(9))
  }
  game.round++
  const bonus=5+Math.min(3,Math.floor(game.gold/5))+Math.min(2,game.streak)
  game.gold+=bonus
  restock()
  message=(win?rival+' beaten! Heal 5. Face '+rivals[game.level].name+'.':rival+' stands. Press the attack!')+' +'+bonus+' gold. Buy XP twice to grow your crew.'
}
function fight(){
  const frames=resolveDuel(game.team,game.foe,game.life,game.foeLife)
  selected=null
  beat=0
  function tick(){
    if(beat===frames.length){finishDuel();render();return}
    frame=frames[beat++]
    message=beat===1?'The bell rings!':beat===8?'Bell damage': 'Strike '+(beat-1)+' of 6'
    render()
    if(beat>1) chime(beat%2?147:196)
    setTimeout(tick,fast?225:690)
  }
  tick()
}
function act(id){
  if(id==='sound'){sound=!sound;render();return}
  if(frame){if(id==='speed'){fast=!fast;render()} return}
  if(panel){if(id==='close'){panel=null;render()} return}
  if(id==='help'||id==='log'||id==='guide') panel=id
  else if(id==='start') startCampaign()
  else if(id==='home') screenName='title'
  else if(screenName!=='play') return
  else if(id==='cancel'){selected=recipe=null}
  else if(id.startsWith('star:')){
    const name=id.slice(5)
    if(starUp(game.team,name)){
      recipe=selected=null
      message=name+' ★★! Double base stats. Bonds intact.'
      chime(440,554,659,880)
    }
  }else if(id==='melt'&&recipe){
    if(melt(game.team,recipe)){
      game.forges++
      message=recipe[2]+' forged! Fill the empty lane from your hand.'
      recipe=selected=null
      chime(165,330,494,659)
    }
  }else if(recipe) return
  else if(id.startsWith('forge:')){
    recipe=recipes[Number(id.at(-1))]
    selected=null
    chime(196,294)
  }else if(id==='fight'){fight();return}
  else if(id.startsWith('buy')){
    const i=Number(id.at(-1)), name=game.shop[i]
    selected=null
    if(game.gold<cost(name)) message='Short on gold. Sell a card or battle.'
    else if(game.team.hand.length===6) message='Hand full. Deploy or sell a card.'
    else{
      game.gold-=cost(name)
      game.shop[i]=null
      game.team.hand.push(piece(name))
      const choice=smelts(game.team).find(r=>r.slice(0,2).includes(name)&&starOptions(game.team).includes(name))
      message=choice?'Three copies! Compare the forge and the star.':'Bought '+name+'. Click it in your hand to deploy.'
      if(choice) recipe=choice
      chime(523,784)
    }
  }else if(id==='xp'&&game.gold>=2&&game.cap<5){
    game.gold-=2
    if(++game.xp===2){game.cap++;game.xp=0;message='Crew limit raised to '+game.cap}
    else message='1 XP to your next crew slot.'
  }else if(id==='roll'&&game.gold){game.gold--;restock();chime(294,392)}
  else if(id==='sell'||id==='recall'){
    const u=selection(), i=Number(selected.at(-1)), row=selected.slice(0,-1)
    if(id==='recall'&&game.team.hand.length===6){message='Hand full.'}
    else{
      if(row==='hand') game.team.hand.splice(i,1)
      else game.team[row][i]=row==='back'?false:null
      if(id==='sell') game.gold+=refund(u)
      else game.team.hand.push(u)
      message=u.name+(id==='sell'?' sold.':' recalled.')
    }
    selected=null
  }else if(/^(front|back|hand)/.test(id)) chooseSlot(id)
  render()
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!b.disabled) act(b.dataset.do)
})
root.addEventListener('pointerover',e=>{
  const target=e.target.closest('[data-tip]'), tip=document.querySelector('#tip')
  tip.textContent=target?.dataset.tip||''
})
document.addEventListener('keydown',e=>{
  if(e.repeat) return
  const key=e.key.toLowerCase()
  if(key==='escape') act(panel?'close':'cancel')
  if(key==='m') act('sound')
  if(key==='b'&&screenName==='play') act('fight')
  if(key==='f'&&screenName==='play'&&!recipe&&!frame){
    const first=smelts(game.team)[0]
    if(first) act('forge:'+recipes.indexOf(first))
  }
  if(key==='enter'&&screenName!=='play'&&document.activeElement===document.body) act('start')
})
render()

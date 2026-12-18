// Plan together, then apply both volleys. No unit can reach across a lane.
function combatSide(team,hp){
  return {hp,back:team.back.slice(),front:team.front.map(u=>enlisted(u,team.front))}
}
function absorb(target,amount){
  const blocked=Math.min(target.armor,amount)
  target.armor-=blocked
  target.hp=Math.max(0,target.hp-amount+blocked)
}
function volley(side,enemy,opposingHP){
  const hits=[]
  for(const [lane,u] of side.front.entries()){
    if(!u) continue
    u.cast=false
    if(enemy.back[lane]){
      enemy.back[lane]=false
      absorb(u,4)
      u.snared=true
      continue
    }
    u.snared=false
    let hit=u.atk
    if(u.mana>=90){
      u.mana=0
      u.cast=true
      const crew=side.front.filter(Boolean)
      switch(u.spell){
        case 'brace': u.armor+=3; break
        case 'temper': hit+=3; break
        case 'burn': hit+=4; break
        case 'snipe': hits.push([-1,2]); break
        case 'kiln': u.armor+=3; hit*=2; break
        case 'double': hit*=2; break
        case 'mend': for(const ally of crew) if(ally.hp>0) ally.hp=Math.min(ally.max,ally.hp+2); break
        case 'wall': for(const ally of crew) ally.armor+=2; break
        case 'song': case 'gust': for(const ally of crew) ally.atk+=u.spell==='song'?1:2; break
        case 'hook': case 'leech': {
          const drain=Math.min(opposingHP[lane],u.spell==='hook'?5:3)
          u.hp=Math.min(u.max,u.hp+drain)
          hit+=drain
          break
        }
      }
    } else u.mana+=45
    hits.push(enemy.front[lane]?[lane,hit]:[-1,hit>=5?2:1])
  }
  return hits
}
function receive(side,hits){
  for(const [lane,damage] of hits){
    if(lane===-1) side.hp=Math.max(0,side.hp-damage)
    else absorb(side.front[lane],damage)
  }
  side.front=side.front.map(u=>u?.hp>0?u:null)
}
function resolveDuel(player,foe,life,foeLife){
  const p=combatSide(player,life), e=combatSide(foe,foeLife)
  const frames=[]
  const save=()=>frames.push(structuredClone({p,e}))
  save()
  for(let beat=1;beat<=6&&p.hp&&e.hp;beat++){
    const playerHP=p.front.map(u=>u?.hp||0), rivalHP=e.front.map(u=>u?.hp||0)
    const left=volley(p,e,rivalHP), right=volley(e,p,playerHP)
    receive(e,left)
    receive(p,right)
    save()
  }
  if(p.hp&&e.hp){
    const score=s=>s.front.filter(Boolean).reduce((v,u)=>v+u.hp+u.atk+u.armor,0)
    const margin=score(p)-score(e)
    if(margin>=0) e.hp=Math.max(0,e.hp-(margin?5:2))
    if(margin<=0) p.hp=Math.max(0,p.hp-(margin?5:2))
    save()
  }
  return frames
}
// Each surviving rival commits a real reserve to its least defended lane.
function counterPick(rival,player,draw){
  const i=rival.front.findIndex((slot,lane)=>!slot&&player.front[lane])
  let lane=i<0?rival.front.indexOf(null):i
  if(lane<0) lane=rival.front.findIndex(u=>u.star===1&&cost(u.name)<3)
  if(lane<0) return
  rival.front[lane]=rival.hand.shift()
  rival.hand.push(piece(draw()))
}

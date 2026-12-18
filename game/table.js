const root=document.querySelector('#table')
function button(action,label,style='',off=false,tip=''){
  return '<button type="button" data-do="'+action+'" class="'+style+'" '+(off?'disabled ':'')+(tip?'data-tip="'+tip+'"':'')+'>'+label+'</button>'
}
function describe(n){
  if(n===trap) return 'Cinder  /  Back row • Deal 4 and stop the first attack. Single use.'
  const d=units[n]
  return n+'  /  '+d[3].join(' + ')+'  /  '+d[5]
}
function card(u,style='',action=''){
  if(!u) return '<div class="blank"></div>'
  const n=u.name, isTrap=n===trap, data=isTrap?null:(u.atk?u:enlisted(u,[]))
  const marks=isTrap?'': '★'.repeat(u.star)
  const value=isTrap?'<b>TRAP · 4</b>':'<b>'+svg(path(sword))+data.atk+'</b><b>'+svg(path(heart),'0 0 100 100','heart')+data.hp+'</b>'
  const face='<i class="coin">'+cost(n)+'</i><strong class="'+(n.length>8?'long':'')+'">'+n+' <small>'+marks+'</small></strong>'+
    svg(emblem(n),'0 0 100 100','stamp')+'<footer>'+value+'</footer>'+
    (u.max?'<div class="health"><i style="width:'+100*u.hp/u.max+'%"></i></div>':'')+
    (u.mana>=85?'<div class="mana"></div>':'')+
    (u.armor?'<span class="armor">+'+u.armor+'</span>':'')+
    (u.cast||u.snared?'<em>'+(u.snared?'SNARED':units[n][5])+'</em>':'')
  const classes='card '+style+(isTrap?' trap':'')+(u.star>1?' double':'')
  return action?button(action,face,classes,false,describe(n)):'<div class="'+classes+'" data-tip="'+describe(n)+'">'+face+'</div>'
}
function brand(){return '<div class="brand">'+logo()+'<div>STARFORGE<br>TAVERN</div></div>'}
function hp(label,life,color,foe=false){
  return '<div class="life">'+cat(color,foe)+'<div><span>'+label+'</span><b>'+svg(path(heart))+' '+life+' <small>HP</small></b></div></div>'
}
function banner(label){return '<span class="ribbon">'+label+'</span>'}
function opponent(){
  const r=rivals[game.level]
  return '<header>'+brand()+banner('RIVAL HAND')+'<div class="row rival">'+game.foe.hand.map(u=>card(u)).join('')+'</div>'+
    hp(r.name,frame?.e.hp??game.foeLife,r.color,true)+button('help','?','help')+'</header>'
}
function slotRow(side,back,foe,mini){
  const row=back?side.back:side.front
  return '<div class="lanes '+(back?'rear':'front')+'">'+row.map((u,i)=>{
    const unit=back?(u?piece(trap):null):u?.atk?u:enlisted(u,side.front)
    const active=!mini&&!foe&&!frame
    const id=(back?'back':'front')+i
    const style=selected===id?'selected':''
    return '<div class="slot">'+(unit?card(unit,style,active?id:''):active?button(id,back?'◇ TRAP':'+','empty'): '<span>◇</span>')+'</div>'
  }).join('')+'</div>'
}
function board(mini=false){
  const e=frame?.e||game.foe, p=frame?.p||game.team
  return '<div class="board '+(frame&&beat>1&&beat<=7?'striking ':'')+(mini?'mini':'')+'">'+slotRow(e,true,true,mini)+slotRow(e,false,true,mini)+
    '<div class="divide">✦ &nbsp; '+(frame?(beat===1?'READY':beat===8?'THE BELL':'CLASH &nbsp; '+(beat-1)):'DUEL &nbsp; '+(game.level+1)+' / 3')+' &nbsp; ✦</div>'+
    slotRow(p,false,false,mini)+slotRow(p,true,false,mini)+'</div>'
}
function bonds(){
  const counts=bondCounts(game.team.front)
  return Object.keys(counts).filter(k=>counts[k]>=2).map(k=>'<span class="bond">'+k+' '+counts[k]+'/2 · '+guilds[k]+'</span>').join('')||'No active bonds'
}
function desk(){
  const t=game.team
  const shop=frame?'':game.shop.map((n,i)=>n?card(piece(n),game.gold<cost(n)?'dear':'','buy'+i):'<div class="sold">SOLD</div>').join('')
  return '<section class="desk '+(frame?'closed':'')+'"><aside>'+hp('YOU',frame?.p.hp??game.life,'#ffe4b3')+
    '<div class="purse"><i class="coin">✦</i>'+game.gold+' <small>GOLD</small></div></aside>'+
    '<div class="hand"><div class="caption">'+banner('YOUR HAND')+'<small>'+t.hand.length+' / 6</small></div><div class="row count'+t.hand.length+'">'+
    (t.hand.map((u,i)=>card(u,selected==='hand'+i?'selected':'','hand'+i)).join('')||'<span>Buy a card from the shop →</span>')+'</div></div>'+
    (frame?'<div class="fold">SHOP ▴ &nbsp; CLOSED DURING BATTLE</div>':'<div class="shop"><div class="caption">'+banner('SHOP')+button('roll','↻ REROLL · 1','link',!game.gold)+button('xp','+ XP · 2','link',game.gold<2||game.cap===5)+
    '<small>LV '+game.cap+' &nbsp; '+(game.cap===5?'MAX':game.xp+'/2')+'</small></div><div class="row">'+shop+'</div></div>')+'</section>'
}
function fusion(){
  const [a,b,n]=recipe
  const t=game.team, {row,lost,alternative,after,progress}=forgePreview(t,recipe)
  const pick=name=>enlisted(t.front.find(u=>u?.name===name&&u.star===1),t.front)
  const upgrade=alternative&&enlisted(piece(alternative,2),t.front)
  const lose=lost.length?lost.map(g=>'<s>'+g+' '+guilds[g]+'</s>').join(' &nbsp; '):'−1 unit · one lane opens'
  return '<section class="forge"><div class="furnace">'+ring()+sparks()+'</div>'+
    '<div class="ingredients">'+card(pick(a))+'<span class="plus">+</span>'+card(pick(b))+'</div>'+
    '<div class="loss">LOSE &nbsp; '+lose+(lost.length?' &nbsp; −1 unit':'')+'</div>'+
    '<div class="arrow">➜</div><div class="result">'+card(enlisted(piece(n),row),'master')+'</div>'+
    '<div class="gain">GAIN &nbsp; '+units[n][5]+'</div>'+
    '<div class="choice">'+(alternative?button('star:'+alternative,'★ STAR UP &nbsp; '+alternative+' '+upgrade.atk+'/'+upgrade.hp+' · Keep '+(alternative===a?b:a),'keep'):button('cancel','KEEP BOTH · SAVE FOR ★★','keep'))+
    button('melt','FORGE '+n,'hot')+'</div>'+
    '<div class="peek">'+button('cancel','✕ &nbsp; BACK TO TABLE','link')+board(true)+
    '<div class="preview">'+(alternative?alternative+' &nbsp; '+progress+'/3 → '+(progress-1)+'/3':'Both originals consumed')+'<br>Alloy &nbsp; '+after.Alloy+'/2 · '+(after.Alloy>=2?'Active':'At 2')+' +3 HP</div></div></section>'
}
function preparing(){
  const t=game.team
  const forgeButtons=smelts(t).map(r=>button('forge:'+recipes.indexOf(r),'⚒ Forge '+r[2],'hot')).join('')
  const starButtons=starOptions(t).map(n=>button('star:'+n,'★ Star up '+n,'keep')).join('')
  const count=t.front.filter(Boolean).length
  const unit=selection()
  const guidance=unit?describe(unit.name):message
  return '<section class="play"><div class="note"><b>ROUND '+game.round+'</b><div>CREW '+count+'/'+game.cap+'</div>'+
    '<p>'+guidance+'</p>'+(!frame&&!unit?'<small class="income">Interest +'+Math.min(3,Math.floor(game.gold/5))+' · Win streak '+game.streak+'</small>':'')+(unit?'<p>'+(unit.name===trap?'Pick a trap slot.':'Pick a lane to deploy or swap.')+'</p>'+
    (selected.startsWith('front')||selected.startsWith('back')?button('recall','↙ TO HAND','link'):'')+button('sell','Sell · +'+refund(unit),'link')+button('cancel','Cancel','link'):'')+
    '</div>'+board()+'<div class="actions">'+
    (frame?cat('#ffd499')+'<b>AUTO DUEL</b>'+button('speed',fast?'Speed ×3':'Speed ×1','keep'):
      '<div class="bonds">'+bonds()+'</div>'+forgeButtons+starButtons+button('fight','BATTLE &nbsp; ▶','battle')+
      button('guide','Recipes & bonds','link')+button('log','Round history','link'))+'</div></section>'
}
function overlay(){
  if(!panel) return ''
  let text=''
  if(panel==='help') text='<h2>How to play</h2><p>Beat Miso, Clove and Soot before your HP hits zero. You heal 5 after a win. Ties at zero go to the rival.</p><p>Buy from the shop, then click a hand card and a lane. Click a deployed card to move, recall or sell it. Place Cinder behind a lane to stop one attack and deal 4. Traps burn out after battle.</p><p>Match 3 copies for double base stats (one deployed, two in hand), or fuse two deployed ★ cards. When you have a triple, forging spends the newest copy and returns the deployed twin to hand.</p><p>Six simultaneous strikes. Empty lanes hit the captain for 1, or 2 at 5+ attack. At 90 mana the next attack casts. Higher surviving attack + HP + armor deals 5 at the bell. A tie costs both 2.</p><p>Each round pays 5 gold, plus 1 per 5 saved (max 3) and up to 2 for consecutive wins. Two XP buys one crew slot.</p><p>Tab + Enter to choose • B battle • F forge • Esc back • M sound</p>'
  if(panel==='guide') text='<h2>Forge book</h2>'+recipes.map(([a,b,n])=>'<p>'+a+' + '+b+' → <b>'+n+'</b> '+units[n][1]+'/'+units[n][2]+'<br>'+units[n][5]+'. Lose both originals and their bonds.</p>').join('')+
    '<h3>Two matching guilds buff their members</h3>'+Object.entries(bondCounts(game.team.front)).map(([k,v])=>'<p>'+k+' '+v+'/2 · '+guilds[k]+' — '+Object.keys(units).filter(n=>units[n][3].includes(k)).join(', ')+'</p>').join('')
  if(panel==='log') text='<h2>Round history</h2>'+(game.log.map(l=>'<p>'+l+'</p>').join('')||'<p>The first bell has yet to ring.</p>')
  return '<div class="overlay"><article>'+text+button('close','RETURN','hot')+'</article></div>'
}
function scene(end){
  const win=end==='win', loss=end==='loss'
  const heading=end?(win?'VICTORY':'DEFEAT'):'STARFORGE<br>TAVERN'
  const title=end?(win?'The last bell rings. The tavern is yours.':rivals[game.level].name+' claims the forge. Your fire goes out.'):'Star up your third copy — or melt it into something stronger.'
  const lineup=end?game.team.front.filter(Boolean):['Guard','Kilnkeeper','Smith'].map(n=>piece(n))
  return '<section class="scene '+(end||'')+'">'+workshop()+'<div class="halo">'+ring()+'</div>'+sparks()+
    '<div class="crest">'+logo()+'</div><h1>'+heading+'</h1><p>'+title+'</p>'+
    '<div class="fan '+(lineup.length>=4?'wide':'')+'">'+lineup.map((u,i)=>{
      const offset=i-(lineup.length-1)/2
      return '<div style="--off:'+offset+';--abs:'+Math.abs(offset)+'">'+card(u)+'</div>'
    }).join('')+'</div>'+
    '<div class="mascot">'+cat(loss?'#a2bfd9':'#ffe6b4',loss)+ale()+'</div>'+
    (end?'<div class="score">'+(win?3:game.level)+' / 3 RIVALS &nbsp; ✦ &nbsp; '+game.life+' HP &nbsp; ✦ &nbsp; '+game.round+' ROUNDS &nbsp; ✦ &nbsp; '+game.forges+' FUSED</div>':'')+
    '<div class="start">'+button('start',end?'PLAY AGAIN':'ENTER TAVERN','hot')+button(end?'home':'help',end?'Title screen':'How to play','link')+'</div></section>'
}
function render(){
  root.innerHTML=blueprint()+(screenName==='play'?opponent()+(recipe?fusion():preparing())+desk():scene(screenName==='title'?null:screenName))+
    button('sound',sound?'♫ ON':'♫ OFF','sound')+overlay()+'<div id="tip"></div>'
}
function fit(){root.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1280,innerHeight/800)+')'}
window.addEventListener('resize',fit)
fit()
grain()

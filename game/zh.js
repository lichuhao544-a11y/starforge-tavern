// Chinese display text. Internal roster, recipe and replay identifiers stay unchanged.
const cardsCN = {
  Guard: ['守炉卫','护甲+3','获得 3 点护甲'],
  Smith: ['铁匠','重击+3','本次攻击额外造成 3 点伤害'],
  Patcher: ['修补匠','群疗2','全队回复 2 点生命'],
  Scout: ['斥候','直击2','对敌方队长造成 2 点伤害'],
  Drifter: ['游侠','双击','连续攻击两次'],
  Piper: ['笛手','鼓舞+1','全队攻击力加 1'],
  Wick: ['灯芯','灼烧+4','本次攻击额外造成 4 点伤害'],
  Carver: ['雕匠','汲血3','从同路敌人身上汲取至多 3 点生命'],
  Anchor: ['锚手','群甲+2','全队获得 2 点护甲'],
  Siphon: ['虹吸','吸能45','削减同路敌人 45 点法力，额外造成 2 点伤害'],
  Bellows: ['风箱','充能30','全队回复 30 点法力'],
  Brazier: ['火盆','伤甲+2','伤害加 2，获得 2 点护甲'],
  Kilnkeeper: ['窑炉守','双击','双击，获得 3 点护甲'],
  Windchime: ['风铃','鼓舞+2','全队攻击力加 2'],
  Sunhook: ['日钩','汲血5','从同路敌人身上汲取至多 5 点生命'],
  Vortex: ['漩涡','吸能45','削减同路敌人 45 点法力，直击敌方队长 2 点'],
  Hearth: ['炉膛','群疗3','全队回复 3 点生命，自身获得 2 点护甲'],
  Flare: ['烈焰','爆发+5','伤害加 5，全队回复 30 点法力'],
  Cinder: ['余烬','拦截 4','打断首次攻击，造成 4 点伤害'],
  Frostpin: ['霜针','封魔 3','清空攻击者法力，造成 3 点伤害'],
  Spikewire: ['刺线','破甲 3','削去 2 点护甲，攻击力减 1，造成 3 点伤害']
}
const hostsCN = {
  Miso: ['味噌','均衡开局','升星可保住守誓和炽火。若融合窑炉守，记得派人补位。'],
  Siphon: ['虹吸客','法力虹吸','每两次交锋抽走我方法力最高者 30 点法力。让主力避开霜针。'],
  Bramble: ['荆棘','连环机关','刺线伤害升至 4 点，还会盯上攻击最高的一路。换位让重甲先探路。'],
  Clove: ['丁香','铁壁阵线','余烬护着修补匠。扩充队伍，靠升星或融合突破防线。'],
  Gild: ['镀金客','抢攻','若你存下至少 10 金，敌方全队攻击加 1。开战前先花钱补强。'],
  Soot: ['煤烟老板','合金大师','日钩与窑炉守分守两路。布好陷阱，避开余烬和霜针。']
}
const bondsCN = {Ward:'守誓', Ember:'炽火', Gale:'疾风', Alloy:'合金'}
const perksCN = {Ward:'生命+2', Ember:'攻击+1', Gale:'法力+45', Alloy:'生命+3'}
const notesCN = {
  'CINDER -4':'余烬 −4', 'FROSTPIN 0M':'法力归零', 'CHAIN SPIKE':'连环刺线',
  'SPIKE -1A':'攻击−1', 'RUSH +1A':'抢攻+1', 'DRAINED -30M':'法力−30'
}
const cn = n => cardsCN[n][0]
const bondList = keys => keys.map(k => bondsCN[k]).join('、')
const host = r => hostsCN[r.name][0]

function cardHint(u) {
  if (!u || u.star !== 1 || isTrapName(u.name) || frame || recipe) return ''
  const {front, hand} = game.team
  const count = (row, n) => row.filter(v => v?.star === 1 && v.name === n).length
  const n = u.name, field = count(front,n), held = count(hand,n)
  const hints = []
  if (field + held >= 3 && !(field && held >= 2)) {
    hints.push(field ? '将多余的' + cn(n) + '收回，场上留一张、手中留两张即可升星' : '把一张' + cn(n) + '放上场即可升星')
  }
  for (const rule of FORGE_RECIPES) {
    if (!rule.ingredients.includes(n)) continue
    const needed = rule.ingredients.filter(k => !count(front,k))
    if (needed.length && needed.every(k => count(hand,k))) {
      hints.push('让' + rule.ingredients.map(cn).join('和') + '同时上场，可融合' + cn(rule.result))
    }
  }
  return hints[0] || ''
}

// Simultaneous lane combat with a hard captain round damage cap (<= 8) and 3 rear-row trap types.
const CAPTAIN_ROUND_DAMAGE_CAP = 8

function combatSide(team, hp) {
  return {
    hp,
    startHp: hp,
    roundDmg: 0,
    hpLost: 0,
    openLaneDmg: 0,
    openLaneHpLost: 0,
    openLanesHit: [],
    trapsTriggered: [],
    back: team.back.slice(),
    front: team.front.map(u => enlisted(u, team.front))
  }
}

function absorb(target, amount) {
  const blocked = Math.min(target.armor, amount)
  target.armor -= blocked
  target.hp = Math.max(0, target.hp - amount + blocked)
}

function damageCaptain(side, amount, sourceLane = -1) {
  const remainingCap = Math.max(0, CAPTAIN_ROUND_DAMAGE_CAP - side.roundDmg)
  const incoming = Math.min(amount, remainingCap)
  if (incoming <= 0) return 0
  const lost = Math.min(side.hp, incoming)
  side.roundDmg += incoming
  side.hpLost += lost
  side.hp -= lost
  if (sourceLane >= 0) {
    side.openLaneDmg += incoming
    side.openLaneHpLost += lost
    if (!side.openLanesHit.includes(sourceLane + 1)) side.openLanesHit.push(sourceLane + 1)
  }
  return lost
}

function triggerTrap(trapName, attacker, defenderSide, rivalTrait) {
  attacker.snared = trapName
  defenderSide.trapsTriggered.push(trapName)
  if (trapName === 'Cinder') {
    absorb(attacker, 4)
    return { cancelAttack: true, note: 'CINDER -4' }
  }
  if (trapName === 'Frostpin') {
    attacker.mana = 0
    absorb(attacker, 3)
    return { cancelAttack: false, note: 'FROSTPIN 0M' }
  }
  if (trapName === 'Spikewire') {
    attacker.armor = Math.max(0, attacker.armor - 2)
    attacker.atk = Math.max(1, attacker.atk - 1)
    absorb(attacker, rivalTrait === 'trapChain' ? 4 : 3)
    return { cancelAttack: false, note: rivalTrait === 'trapChain' ? 'CHAIN SPIKE' : 'SPIKE -1A' }
  }
  return { cancelAttack: false, note: '' }
}

function applyRivalTraitStart(p, e, context) {
  if (context?.rivalTrait === 'tempoRush' && (context.playerGold || 0) >= 10) {
    for (const u of e.front) if (u) { u.atk += 1; u.note = 'RUSH +1A' }
  }
}

function applyRivalTraitBeat(p, e, beat, context) {
  if (context?.rivalTrait === 'manaDrain' && beat % 2 === 0) {
    const targets = p.front.filter(Boolean).sort((a, b) => b.mana - a.mana)
    if (targets.length && targets[0].mana > 0) {
      targets[0].mana = Math.max(0, targets[0].mana - 30)
      targets[0].note = 'DRAINED -30M'
    }
  }
}

function volley(side, enemy, opposingHP, ownStartMana, enemyTrait) {
  const hits = []
  const manaDrains = []
  for (const [lane, u] of side.front.entries()) {
    if (!u) continue
    u.cast = false
    u.snared = ''
    u.note = ''
    let readyMana = ownStartMana[lane]
    const trapName = enemy.back[lane]
    if (trapName) {
      enemy.back[lane] = null
      const res = triggerTrap(trapName, u, enemy, enemyTrait)
      u.note = res.note
      if (trapName === 'Frostpin') readyMana = 0
      if (res.cancelAttack || u.hp <= 0) continue
    }
    let hit = u.atk
    if (readyMana >= 90) {
      u.mana = 0
      u.cast = true
      const crew = side.front.filter(Boolean)
      switch (u.spell) {
        case 'brace': u.armor += 3; break
        case 'temper': hit += 3; break
        case 'burn': hit += 4; break
        case 'snipe': hits.push([-1, 2, -1]); break
        case 'kiln': u.armor += 3; hit *= 2; break
        case 'double': hit *= 2; break
        case 'mend':
          for (const ally of crew) if (ally.hp > 0) ally.hp = Math.min(ally.max, ally.hp + 2)
          break
        case 'wall':
          for (const ally of crew) ally.armor += 2
          break
        case 'song':
        case 'gust':
          for (const ally of crew) ally.atk += u.spell === 'song' ? 1 : 2
          break
        case 'hook':
        case 'leech': {
          const drain = Math.min(opposingHP[lane], u.spell === 'hook' ? 5 : 3)
          u.hp = Math.min(u.max, u.hp + drain)
          hit += drain
          break
        }
        case 'drainMana':
          manaDrains.push([lane, 45])
          hit += 2
          break
        case 'stoke':
          for (const ally of crew) ally.mana = Math.min(90, ally.mana + 30)
          break
        case 'scorch':
          hit += 2
          u.armor += 2
          break
        case 'vortex':
          manaDrains.push([lane, 45])
          hits.push([-1, 2, -1])
          break
        case 'hearth':
          for (const ally of crew) if (ally.hp > 0) ally.hp = Math.min(ally.max, ally.hp + 3)
          u.armor += 2
          break
        case 'flare':
          hit += 5
          for (const ally of crew) ally.mana = Math.min(90, ally.mana + 30)
          break
      }
    } else u.mana = Math.min(90, u.mana + 45)
    hits.push(enemy.front[lane] ? [lane, hit, lane] : [-1, hit >= 5 ? 2 : 1, lane])
  }
  return { hits, manaDrains }
}

function receive(side, actions) {
  for (const [lane, amount] of actions.manaDrains) {
    if (side.front[lane]) side.front[lane].mana = Math.max(0, side.front[lane].mana - amount)
  }
  for (const [lane, damage, fromLane] of actions.hits) {
    if (lane === -1) damageCaptain(side, damage, fromLane)
    else if (side.front[lane]) absorb(side.front[lane], damage)
  }
  side.front = side.front.map(u => u?.hp > 0 ? u : null)
}

function resolveDuel(player, foe, life, foeLife, context = {}) {
  const p = combatSide(player, life)
  const e = combatSide(foe, foeLife)
  applyRivalTraitStart(p, e, context)
  const frames = []
  const save = () => frames.push(structuredClone({ p, e }))
  save()
  for (let beat = 1; beat <= 6 && p.hp && e.hp; beat++) {
    applyRivalTraitBeat(p, e, beat, context)
    const playerHP = p.front.map(u => u?.hp || 0)
    const rivalHP = e.front.map(u => u?.hp || 0)
    const playerMana = p.front.map(u => u?.mana || 0)
    const rivalMana = e.front.map(u => u?.mana || 0)
    const left = volley(p, e, rivalHP, playerMana, context.rivalTrait)
    const right = volley(e, p, playerHP, rivalMana, '')
    receive(e, left)
    receive(p, right)
    save()
  }
  if (p.hp && e.hp) {
    const score = s => s.front.filter(Boolean).reduce((v, u) => v + u.hp + u.atk + u.armor, 0)
    const margin = score(p) - score(e)
    if (margin >= 0) damageCaptain(e, margin ? 5 : 2, -1)
    if (margin <= 0) damageCaptain(p, margin ? 5 : 2, -1)
    save()
  }
  return frames
}

// Surviving rivals commit reserves and apply their archetype counter-pressure.
function counterPick(rival, player, draw, trait = '') {
  const i = rival.front.findIndex((slot, lane) => !slot && player.front[lane])
  let lane = i < 0 ? rival.front.indexOf(null) : i
  if (lane < 0) {
    const limit = trait === 'tempoRush' ? 4 : 3
    lane = rival.front.findIndex(u => u.star === 1 && cost(u.name) < limit)
  }
  if (lane >= 0 && rival.hand.length) {
    rival.front[lane] = rival.hand.shift()
    rival.hand.push(piece(draw()))
  }
  if (trait === 'trapChain') {
    let bestLane = -1, bestAtk = -1
    player.front.forEach((u, idx) => {
      if (!u) return
      const atk = enlisted(u, player.front).atk
      if (atk > bestAtk) { bestAtk = atk; bestLane = idx }
    })
    if (bestLane >= 0) rival.back[bestLane] = 'Spikewire'
  }
  if (trait === 'manaDrain') {
    const casterLane = player.front.findIndex(u => u && units[u.name][3].includes('Gale'))
    if (casterLane >= 0 && !rival.back[casterLane]) rival.back[casterLane] = 'Frostpin'
  }
}

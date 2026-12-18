let game, recipe, selected, panel, frame, beat, fast = false, sound = true, audio
let screenName = 'title', message = ''

function chime(...notes) {
  if (!sound || !window.AudioContext) return
  audio ??= new AudioContext()
  notes.forEach((pitch, i) => {
    const osc = audio.createOscillator(), gain = audio.createGain(), time = audio.currentTime + i * .096
    osc.type = 'triangle'
    osc.frequency.value = pitch
    gain.gain.setValueAtTime(.08, time)
    gain.gain.exponentialRampToValueAtTime(.0001, time + .44)
    osc.connect(gain).connect(audio.destination)
    osc.start(time)
    osc.stop(time + .46)
  })
}

function draw(limit = stock.length) {
  game.seed = (Math.imul(game.seed, 1664525) + 1013904223) >>> 0
  return stock[game.seed % limit]
}

function newRival() {
  const r = rivals[game.level]
  const back = Array(5).fill(null)
  for (const sn of r.snare) back[sn.lane] = sn.trap
  game.foe = { front: r.front.map(n => piece(n)), hand: r.hand.map(n => piece(n)), back }
  game.foeLife = r.hp
}

function startCampaign() {
  game = {
    seed: 1218,
    team: openingTeam(),
    level: 0,
    round: 1,
    life: 24,
    gold: 8,
    streak: 0,
    cap: 3,
    xp: 0,
    forges: 0,
    shop: ['Guard', 'Scout', 'Bellows', 'Frostpin', 'Piper'],
    log: [],
    decisions: { forged: [], starred: [], brokenBonds: [], vacatedLanes: [], trapsTriggered: 0 },
    lastBattle: null
  }
  newRival()
  screenName = 'play'
  message = 'Step 1/3: Buy Guard on the left of the shop to unlock ★ Star Up vs ⚒ Forge.'
  selected = recipe = panel = frame = null
  chime(262, 392, 523)
}

function tutorialStep() {
  if (!game || game.round > 1 || frame || recipe) return 0
  const hasActed = game.forges > 0 || game.decisions.starred.length > 0
  if (!hasActed && game.shop[0] === 'Guard') return 1
  if (!hasActed && (starOptions(game.team).length || smelts(game.team).length)) return 2
  return 3
}

function selection() {
  if (!selected) return null
  const { hand, front, back } = game.team, i = Number(selected.at(-1))
  if (selected.startsWith('hand')) return hand[i]
  if (selected.startsWith('front')) return front[i]
  return back[i] ? piece(back[i]) : null
}

function refund(u) { return Math.max(1, cost(u.name) - 1) * u.star }

function chooseSlot(id) {
  const t = game.team, group = id.slice(0, -1), i = Number(id.at(-1))
  if (selected === id) { selected = null; return }
  const picked = selection()
  if (group === 'hand' || !picked) {
    if (t[group][i]) selected = id
    else message = 'Select a card in your hand first.'
    return
  }
  if (isTrapName(picked.name) !== (group === 'back')) {
    message = isTrapName(picked.name) ? 'Traps go in rear-row trap slots.' : 'Units go in the front row.'
    selected = null
    return
  }
  const j = Number(selected.at(-1))
  const row = t[group]
  if (selected.startsWith('hand')) {
    if (group === 'front' && !row[i] && row.filter(Boolean).length >= game.cap) {
      selected = null
      message = 'Crew full. Swap with a unit or buy XP twice for another slot.'
      return
    }
    const replaced = row[i]
    row[i] = group === 'back' ? picked.name : picked
    t.hand.splice(j, 1, ...(replaced ? [group === 'back' ? piece(replaced) : replaced] : []))
  } else [row[i], row[j]] = [row[j], row[i]]
  selected = null
  message = 'Crew ready. Watch rival rear traps or press Battle.'
  chime(247, 370)
}

function restock() {
  game.shop = Array.from({ length: 5 }, () => draw())
}

function finishDuel() {
  const rival = rivals[game.level]
  const emptyLanes = []
  game.team.front.forEach((u, idx) => { if (!u) emptyLanes.push(idx + 1) })
  const activeBonds = Object.entries(bondCounts(game.team.front)).filter(([, v]) => v >= 2).map(([k]) => k)
  game.decisions.trapsTriggered += frame.p.trapsTriggered.length
  game.lastBattle = {
    rivalName: rival.name,
    rivalTag: rival.tag,
    round: game.round,
    roundDmg: frame.p.roundDmg,
    hpLost: frame.p.hpLost,
    openLaneDmg: frame.p.openLaneDmg,
    openLaneHpLost: frame.p.openLaneHpLost,
    openLanesHit: frame.p.openLanesHit.slice(),
    emptyLanes,
    activeBonds,
    brokenBonds: game.decisions.brokenBonds.slice()
  }
  game.life = frame.p.hp
  game.foeLife = frame.e.hp
  frame = null
  game.team.back.fill(null)
  game.foe.back.fill(null)
  game.log.push('Round ' + game.round + ' vs ' + rival.name + ' (' + rival.tag + ') · You ' + game.life + ' HP (-' + game.lastBattle.hpLost + ' HP) / Rival ' + game.foeLife + ' HP')
  if (!game.life) { screenName = 'loss'; chime(330, 262, 196, 131); return }
  const win = !game.foeLife
  if (win && game.level === rivals.length - 1) { screenName = 'win'; chime(330, 415, 494, 659, 988); return }
  if (win) {
    game.level++
    game.life = Math.min(24, game.life + 5)
    game.streak++
    newRival()
    chime(392, 494, 587, 784)
  } else {
    game.streak = 0
    counterPick(game.foe, game.team, () => draw(baseUnits.length), rival.trait)
  }
  game.round++
  const bonus = 5 + Math.min(3, Math.floor(game.gold / 5)) + Math.min(2, game.streak)
  game.gold += bonus
  restock()
  const next = rivals[game.level]
  message = (win ? rival.name + ' beaten! Heal 5. Next: ' + next.name + ' (' + next.archetype + ').' : rival.name + ' stands! Check rear traps and adjust lanes.') + ' +' + bonus + ' gold.'
}

function fight() {
  const rival = rivals[game.level]
  const frames = resolveDuel(game.team, game.foe, game.life, game.foeLife, {
    rivalTrait: rival.trait,
    playerGold: game.gold
  })
  selected = null
  beat = 0
  function tick() {
    if (beat === frames.length) { finishDuel(); render(); return }
    frame = frames[beat++]
    message = beat === 1 ? 'The bell rings!' : beat === frames.length && frames.length === 8 ? 'Bell damage (cap ' + CAPTAIN_ROUND_DAMAGE_CAP + ')' : 'Strike ' + (beat - 1) + ' of 6'
    render()
    if (beat > 1) chime(beat % 2 ? 147 : 196)
    setTimeout(tick, fast ? 225 : 690)
  }
  tick()
}

function act(id) {
  if (id === 'sound') { sound = !sound; render(); return }
  if (frame) { if (id === 'speed') { fast = !fast; render() } return }
  if (panel) { if (id === 'close') { panel = null; render() } return }
  if (id === 'help' || id === 'log' || id === 'guide') panel = id
  else if (id === 'start') startCampaign()
  else if (id === 'home') screenName = 'title'
  else if (screenName !== 'play') return
  else if (id === 'cancel') { selected = recipe = null }
  else if (id.startsWith('star:')) {
    const name = id.slice(5)
    if (starUp(game.team, name)) {
      game.decisions.starred.push({ unit: name, round: game.round })
      recipe = selected = null
      const kept = Object.entries(bondCounts(game.team.front)).filter(([, v]) => v >= 2).map(([k]) => k)
      const bondMsg = kept.length === 2
        ? 'Both bonds kept.'
        : kept.length === 1
          ? kept[0] + ' bond kept.'
          : kept.length > 2
            ? 'All ' + kept.length + ' bonds kept.'
            : 'Double base stats, both lanes kept.'
      message = name + ' ★★! ' + bondMsg + ' Press Battle or deploy a trap.'
      chime(440, 554, 659, 880)
    }
  } else if (id === 'melt' && recipe) {
    const preview = forgePreview(game.team, recipe)
    if (melt(game.team, recipe)) {
      game.forges++
      game.decisions.forged.push({
        ingredients: recipe.ingredients.slice(),
        result: recipe.result,
        bondsLost: preview.lost.slice(),
        vacatedLanes: preview.vacated.lanes.slice(),
        round: game.round
      })
      for (const b of preview.lost) if (!game.decisions.brokenBonds.includes(b)) game.decisions.brokenBonds.push(b)
      for (const l of preview.vacated.lanes) if (!game.decisions.vacatedLanes.includes(l)) game.decisions.vacatedLanes.push(l)
      message = recipe.result + ' forged! Lane ' + preview.vacated.lanes.join(', ') + ' is now empty — fill it from hand or battle.'
      recipe = selected = null
      chime(165, 330, 494, 659)
    }
  } else if (recipe) return
  else if (id.startsWith('forge:')) {
    recipe = FORGE_RECIPES[Number(id.slice(6))]
    selected = null
    chime(196, 294)
  } else if (id === 'fight') { fight(); return }
  else if (id.startsWith('buy')) {
    const i = Number(id.slice(3)), name = game.shop[i]
    selected = null
    if (!name) return
    if (game.gold < cost(name)) message = 'Short on gold. Sell a card or battle.'
    else if (game.team.hand.length === 6) message = 'Hand full. Deploy or sell a card.'
    else {
      game.gold -= cost(name)
      game.shop[i] = null
      game.team.hand.push(piece(name))
      const choice = smelts(game.team).find(r => r.ingredients.includes(name) && starOptions(game.team).includes(name))
      message = choice ? 'Three copies! Compare STAR UP (keep bonds) vs FORGE (empty a lane).' : 'Bought ' + name + '. Click it in hand, then pick a lane.'
      if (choice) recipe = choice
      chime(523, 784)
    }
  } else if (id === 'xp' && game.gold >= 2 && game.cap < 5) {
    game.gold -= 2
    if (++game.xp === 2) { game.cap++; game.xp = 0; message = 'Crew limit raised to ' + game.cap + '.' }
    else message = '1 XP to your next crew slot.'
  } else if (id === 'roll' && game.gold) { game.gold--; restock(); chime(294, 392) }
  else if (id === 'sell' || id === 'recall') {
    const u = selection(), i = Number(selected.at(-1)), row = selected.slice(0, -1)
    if (!u) { selected = null; return }
    if (id === 'recall' && game.team.hand.length === 6) { message = 'Hand full.' }
    else {
      if (row === 'hand') game.team.hand.splice(i, 1)
      else game.team[row][i] = null
      if (id === 'sell') game.gold += refund(u)
      else game.team.hand.push(u)
      message = u.name + (id === 'sell' ? ' sold.' : ' recalled.')
    }
    selected = null
  } else if (/^(front|back|hand)/.test(id)) chooseSlot(id)
  render()
}

root.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (b && !b.disabled) act(b.dataset.do)
})
root.addEventListener('pointerover', e => {
  const target = e.target.closest('[data-tip]'), tip = document.querySelector('#tip')
  tip.textContent = target?.dataset.tip || ''
})
document.addEventListener('keydown', e => {
  if (e.repeat) return
  const key = e.key.toLowerCase()
  if (key === 'escape') act(panel ? 'close' : 'cancel')
  if (key === 'm') act('sound')
  if (key === 'b' && screenName === 'play') act('fight')
  if (key === 'f' && screenName === 'play' && !recipe && !frame) {
    const first = smelts(game.team)[0]
    if (first) act('forge:' + FORGE_RECIPES.indexOf(first))
  }
  if (key === 'enter' && screenName !== 'play' && document.activeElement === document.body) act('start')
})
render()

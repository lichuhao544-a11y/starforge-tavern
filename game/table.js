const root = document.querySelector('#table')

function button(action, label, style = '', off = false, tip = '') {
  return '<button type="button" data-do="' + action + '" class="' + style + '" ' + (off ? 'disabled ' : '') + (tip ? 'data-tip="' + tip + '"' : '') + '>' + label + '</button>'
}

function describe(n) {
  if (isTrapName(n)) return n + '  /  Rear Trap · ' + TRAPS[n].effect + '. Single battle.'
  const d = units[n]
  return n + '  /  ' + d[3].join(' + ') + '  /  ' + d[5]
}

function card(u, style = '', action = '', bondMode = '') {
  if (!u) return '<div class="blank"></div>'
  const n = u.name, isTrap = isTrapName(n), data = isTrap ? null : (u.atk ? u : enlisted(u, []))
  const marks = isTrap ? '' : '★'.repeat(u.star)
  const value = isTrap
    ? '<b>' + TRAPS[n].badge + '</b>'
    : '<b>' + svg(path(sword)) + data.atk + '</b><b>' + svg(path(heart), '0 0 100 100', 'heart') + data.hp + '</b>'
  const pips = isTrap ? '' : '<span class="pips">' + units[n][3].map(g => guildPip(g)).join('') + '</span>'
  const tag = isTrap ? 'TRAP' : units[n][6]
  let bondTag = ''
  if (!isTrap && bondMode && data.bondNotes?.length) {
    const txt = bondMode === 'full'
      ? data.bondNotes.map(b => b.label).join(' · ')
      : data.bondNotes.map(b => b.label.replace(/\s+(Ward|Ember|Gale|Alloy)$/i, '')).join(' · ')
    bondTag = '<span class="buff-src">' + txt + '</span>'
  }
  const alertText = u.note || (u.snared ? u.snared.toUpperCase() : (u.cast ? units[n][5] : ''))
  const face = '<i class="coin">' + cost(n) + '</i>' + pips +
    '<strong class="' + (n.length > 8 ? 'long' : '') + '">' + n + ' <small>' + marks + '</small></strong>' +
    svg(emblem(n), '0 0 100 100', 'stamp') +
    '<span class="tag">' + tag + '</span>' + bondTag +
    '<footer>' + value + '</footer>' +
    (u.max ? '<div class="health"><i style="width:' + 100 * u.hp / u.max + '%"></i></div>' : '') +
    (u.mana >= 85 ? '<div class="mana"></div>' : '') +
    (u.armor ? '<span class="armor">+' + u.armor + '</span>' : '') +
    (alertText ? '<em>' + alertText + '</em>' : '')
  const classes = 'card ' + style + (isTrap ? ' trap ' + TRAPS[n].kind : '') + (u.star > 1 ? ' double' : '')
  return action ? button(action, face, classes, false, describe(n)) : '<div class="' + classes + '" data-tip="' + describe(n) + '">' + face + '</div>'
}

function brand() { return '<div class="brand">' + logo() + '<div>STARFORGE<br>TAVERN</div></div>' }

function hp(label, life, color, foe = false, sub = '') {
  return '<div class="life">' + cat(color, foe) + '<div><span>' + label + (sub ? ' <small class="role">' + sub + '</small>' : '') + '</span><b>' + svg(path(heart)) + ' ' + life + ' <small>HP</small></b></div></div>'
}

function banner(label) { return '<span class="ribbon">' + label + '</span>' }

function opponent() {
  const r = rivals[game.level]
  return '<header>' + brand() + banner('RIVAL HAND') + '<div class="row rival">' + game.foe.hand.map(u => card(u)).join('') + '</div>' +
    hp(r.name, frame?.e.hp ?? game.foeLife, r.color, true, r.tag) + button('help', '?', 'help') + '</header>'
}

function slotRow(side, back, foe, mini, emptyHighlight = -1) {
  const row = back ? side.back : side.front
  return '<div class="lanes ' + (back ? 'rear' : 'front') + '">' + row.map((u, i) => {
    const unit = back ? (u ? piece(u) : null) : u?.atk ? u : enlisted(u, side.front)
    const active = !mini && !foe && !frame
    const id = (back ? 'back' : 'front') + i
    const style = selected === id ? 'selected' : ''
    const vacated = mini && !back && !foe && i === emptyHighlight
    const cls = 'slot' + (vacated ? ' vacated' : '')
    return '<div class="' + cls + '">' + (unit ? card(unit, style, active ? id : '', mini ? '' : 'compact') : active ? button(id, back ? '◇ TRAP' : '+', 'empty') : vacated ? '<span class="vac-mark">EMPTY<br>LANE ' + (i + 1) + '</span>' : '<span>◇</span>') + '</div>'
  }).join('') + '</div>'
}

function board(mini = false, emptyHighlight = -1, previewFront = null) {
  const e = frame?.e || game.foe
  const p = previewFront ? { front: previewFront, back: game.team.back } : (frame?.p || game.team)
  return '<div class="board ' + (frame && beat > 1 && beat <= 7 ? 'striking ' : '') + (mini ? 'mini' : '') + '">' +
    slotRow(e, true, true, mini) + slotRow(e, false, true, mini) +
    '<div class="divide">✦ &nbsp; ' + (previewFront ? 'AFTER FORGE · LANE ' + (emptyHighlight + 1) + ' EMPTY' : (frame ? (beat === 1 ? 'READY' : beat === 8 ? 'THE BELL' : 'CLASH &nbsp; ' + (beat - 1)) : 'DUEL &nbsp; ' + (game.level + 1) + ' / ' + rivals.length)) + ' &nbsp; ✦</div>' +
    slotRow(p, false, false, mini, emptyHighlight) + slotRow(p, true, false, mini) + '</div>'
}

function bonds() {
  const counts = bondCounts(game.team.front)
  return Object.keys(counts).filter(k => counts[k] >= 2).map(k => '<span class="bond">' + guildPip(k) + k + ' ' + counts[k] + '/2 · ' + guilds[k] + '</span>').join('') || 'No active bonds'
}

function desk() {
  const t = game.team
  const step = tutorialStep()
  const shop = frame ? '' : game.shop.map((n, i) => {
    if (!n) return '<div class="sold">SOLD</div>'
    const cls = (game.gold < cost(n) ? 'dear' : '') + (step === 1 && i === 0 ? ' guide-pulse' : '')
    return card(piece(n), cls, 'buy' + i)
  }).join('')
  return '<section class="desk ' + (frame ? 'closed' : '') + '"><aside>' + hp('YOU', frame?.p.hp ?? game.life, '#ffe4b3') +
    '<div class="purse"><i class="coin">✦</i>' + game.gold + ' <small>GOLD</small></div></aside>' +
    '<div class="hand"><div class="caption">' + banner('YOUR HAND') + '<small class="zone-note">' + t.hand.length + '/6 · BASE STATS (NO BONDS)</small></div><div class="row count' + t.hand.length + '">' +
    (t.hand.map((u, i) => card(u, (selected === 'hand' + i ? 'selected' : '') + (step === 3 && !selected && !isTrapName(u.name) && t.front.filter(Boolean).length < game.cap ? ' guide-pulse' : ''), 'hand' + i)).join('') || '<span>Buy a card from the shop →</span>') + '</div></div>' +
    (frame ? '<div class="fold">SHOP ▴ &nbsp; CLOSED DURING BATTLE</div>' : '<div class="shop"><div class="caption">' + banner('SHOP') +
      button('roll', '↻ REROLL · 1', 'link', !game.gold) + button('xp', '+ XP · 2', 'link', game.gold < 2 || game.cap === 5) +
      '<small class="zone-note">LV ' + game.cap + ' · ' + (game.cap === 5 ? 'MAX' : game.xp + '/2 XP') + '</small></div><div class="row">' + shop + '</div></div>') + '</section>'
}

function fusion() {
  const cmp = compareStarUpVsForge(game.team, recipe)
  const { preview, starUp: starBranch, forge: forgeBranch } = cmp
  const [a, b] = recipe.ingredients
  const t = game.team
  const pick = name => enlisted(t.front.find(u => u?.name === name && u.star === 1), t.front)
  const cardA = pick(a), cardB = pick(b)
  const lostParts = preview.lost.map(g => '<b>' + g + '</b> (' + guilds[g] + ')')
  const loseText = (lostParts.length ? lostParts.join(' · ') + ' · ' : '') + '<b>1 empty lane</b>'
  const keepSub = starBranch.bondsKept.length
    ? 'Keep ' + starBranch.partnerKept + ' · Keep ' + starBranch.bondsKept.join(' + ')
    : 'Keep ' + starBranch.partnerKept + ' · Keep both lanes'
  const starBtnLabel = starBranch.available
    ? '<span>★ STAR UP · ' + starBranch.unit + ' ★★ ' + starBranch.upgraded.atk + '/' + starBranch.upgraded.hp + '</span><small>' + keepSub + '</small>'
    : '<span>KEEP BOTH · SAVE FOR ★★</span><small>' + (starBranch.bondsKept.length ? 'Keep ' + starBranch.bondsKept.join(' + ') + ' & both lanes' : 'Keep both lanes') + '</small>'
  const forgeBtnLabel = '<span>⚒ FORGE ' + recipe.result + ' ' + forgeBranch.resultUnit.atk + '/' + forgeBranch.resultUnit.hp + '</span><small>' + (preview.lost.length ? 'Break ' + preview.lost.join(' + ') : 'Break 0 bonds') + ' · Leave Lane ' + preview.vacated.lanes.join(', ') + ' empty</small>'
  const buffHint = [cardA, cardB]
    .filter(u => u.bondNotes.length)
    .map(u => u.name + ' ' + u.atk + '/' + u.hp + ' (' + u.bondNotes.map(x => x.label.replace(' HP ', ' ').replace(' ATK ', ' ')).join(', ') + ')')
    .join(' · ')

  return '<section class="forge">' +
    '<div class="vs-strip">' +
      '<div class="vs-keep">' + starBranch.headline + '</div>' +
      '<span class="vs-mid">VS</span>' +
      '<div class="vs-forge">' + forgeBranch.headline + '</div>' +
    '</div>' +
    '<div class="furnace">' + ring() + sparks() + '</div>' +
    '<div class="ingredients">' + card(cardA, '', '', 'full') + '<span class="plus">+</span>' + card(cardB, '', '', 'full') + '</div>' +
    '<div class="loss"><span class="kicker">LOSE</span><span class="loss-text">' + loseText + '</span></div>' +
    '<div class="arrow">➜</div>' +
    '<div class="result">' + card(forgeBranch.resultUnit, 'master', '', '') + '</div>' +
    '<div class="gain"><span class="kicker">GAIN</span><span class="gain-text"><b>' + recipe.gainedSkill + '</b></span></div>' +
    '<div class="choice">' +
      button(starBranch.available ? 'star:' + starBranch.unit : 'cancel', starBtnLabel, 'keep') +
      button('melt', forgeBtnLabel, 'hot') +
    '</div>' +
    '<div class="peek">' + button('cancel', '✕ &nbsp; BACK TO TABLE', 'link') +
      board(true, preview.emptyIndex, preview.row) +
      '<div class="preview">' +
        '<div>' + (starBranch.available ? starBranch.unit + ' <b>' + preview.progress + '/3 → ' + (preview.progress - 1) + '/3</b> · ' : '') + 'Alloy <b>' + preview.after.Alloy + '/2</b></div>' +
        (buffHint ? '<small class="diff-note">Board bonds: ' + buffHint + '</small>' : '') +
      '</div>' +
    '</div>' +
  '</section>'
}

function preparing() {
  const t = game.team
  const step = tutorialStep()
  const rival = rivals[game.level]
  const forgeButtons = smelts(t).map(r => button('forge:' + FORGE_RECIPES.indexOf(r), '⚒ Forge ' + r.result, 'hot' + (step === 2 ? ' guide-pulse' : ''))).join('')
  const starButtons = starOptions(t).map(n => button('star:' + n, '★ Star up ' + n, 'keep' + (step === 2 ? ' guide-pulse' : ''))).join('')
  const count = t.front.filter(Boolean).length
  const unit = selection()
  const guidance = unit ? describe(unit.name) : message
  const stepBar = step ? '<div class="guide-pill">GUIDE ' + step + '/3 · ' + (step === 1 ? 'Buy Guard from Shop' : step === 2 ? 'Compare ★ vs ⚒ Forge' : 'Deploy or Start Battle') + '</div>' : ''
  const rivalHint = !frame && !unit ? '<div class="rival-cue"><b>' + rival.name + ' · ' + rival.archetype + '</b><small>' + rival.forcesDecision + '</small></div>' : ''
  const fightCls = 'battle' + (step === 3 && count >= game.cap ? ' guide-pulse' : '')
  return '<section class="play"><div class="note">' + stepBar + '<b>ROUND ' + game.round + '</b><div>CREW ' + count + '/' + game.cap + ' · CAP DMG ≤' + CAPTAIN_ROUND_DAMAGE_CAP + '</div>' +
    '<p>' + guidance + '</p>' + rivalHint +
    (!frame && !unit ? '<small class="income">Interest +' + Math.min(3, Math.floor(game.gold / 5)) + ' · Streak ' + game.streak + '</small>' : '') +
    (unit ? '<p>' + (isTrapName(unit.name) ? 'Pick a rear trap slot.' : 'Pick a front lane to deploy or swap.') + '</p>' +
      (selected.startsWith('front') || selected.startsWith('back') ? button('recall', '↙ TO HAND', 'link') : '') +
      button('sell', 'Sell · +' + refund(unit), 'link') + button('cancel', 'Cancel', 'link') : '') +
    '</div>' + board() + '<div class="actions">' +
    (frame ? cat('#ffd499') + '<b>AUTO DUEL</b>' + button('speed', fast ? 'Speed ×3' : 'Speed ×1', 'keep') :
      '<div class="bonds">' + bonds() + '</div>' + forgeButtons + starButtons + button('fight', 'BATTLE &nbsp; ▶', fightCls) +
      button('guide', 'Recipes & rivals', 'link') + button('log', 'Round history', 'link')) + '</div></section>'
}

function overlay() {
  if (!panel) return ''
  let text = ''
  if (panel === 'help') {
    text = '<h2>How to play</h2>' +
      '<p>Defeat 6 tavern rivals (' + rivals.map(r => r.name).join(', ') + ') before your captain HP hits zero. Each round captain damage is capped at ' + CAPTAIN_ROUND_DAMAGE_CAP + '. You heal 5 after each rival beaten.</p>' +
      '<p>Buy from the shop into your hand, then click a hand card and a lane. Click a deployed card to move, swap, recall or sell. Place rear traps (Cinder, Frostpin, Spikewire) behind lanes for one battle.</p>' +
      '<p><b>STAR UP vs FORGE:</b> Match 3 copies (1 on board, 2 in hand) to star up and keep both bonds. Or forge 2 deployed 1★ ingredients into an Alloy unit — gaining a stronger skill while breaking their bonds and leaving 1 lane empty.</p>' +
      '<p>Six simultaneous strikes per duel. Open lanes hit the captain for 1 (2 at 5+ ATK). At the bell, the stronger surviving board deals 5 (tie 2), capped at ' + CAPTAIN_ROUND_DAMAGE_CAP + ' per round.</p>' +
      '<p>Tab + Enter · B battle · F forge · Esc back · M sound</p>'
  }
  if (panel === 'guide') {
    text = '<h2>Forge book (' + FORGE_RECIPES.length + ' recipes)</h2>' +
      FORGE_RECIPES.map(r => '<p><b>' + r.ingredients.join(' + ') + ' → ' + r.result + '</b> (' + units[r.result][1] + '/' + units[r.result][2] + ')<br>' + r.gainedSkill + '. Lose: ' + r.bondsLost.join(', ') + ' · Vacate ' + r.laneVacated + ' lane.</p>').join('') +
      '<h3>3 Rear Traps</h3>' +
      trapNames.map(t => '<p><b>' + t + '</b> (' + TRAPS[t].cost + 'g) — ' + TRAPS[t].effect + '</p>').join('') +
      '<h3>6 Rivals & What They Force</h3>' +
      rivals.map((r, i) => '<p><b>' + (i + 1) + '. ' + r.name + ' (' + r.archetype + ')</b> — ' + r.forcesDecision + '</p>').join('')
  }
  if (panel === 'log') {
    text = '<h2>Round history</h2>' + (game.log.map(l => '<p>' + l + '</p>').join('') || '<p>The first bell has yet to ring.</p>')
  }
  return '<div class="overlay"><article>' + text + button('close', 'RETURN', 'hot') + '</article></div>'
}

function summaryPanel(end) {
  if (!end) {
    return '<div class="rival-strip"><div class="strip-head">6 RIVALS · EACH FORCES A NEW PLAN</div><div class="strip-grid">' +
      rivals.map(r => '<div class="rv"><i style="background:' + r.color + '"></i><div><b>' + r.name + '</b><span>' + r.archetype + '</span></div></div>').join('') +
      '</div></div>'
  }
  const d = game.decisions
  if (end === 'win') {
    const forgedText = d.forged.length
      ? d.forged.slice(0, 2).map(f => f.ingredients.join('+') + ' → ' + f.result).join(' · ')
      : (d.starred.length ? 'Starred ' + d.starred.map(s => s.unit + '★★').slice(0, 2).join(', ') : 'No fusions')
    const brokeText = d.brokenBonds.length ? d.brokenBonds.join(' + ') : 'None (kept bonds)'
    const laneText = d.vacatedLanes.length ? 'Vacated Lane ' + d.vacatedLanes.join(', ') : 'All lanes held'
    return '<div class="summary win-sum">' +
      '<div class="sum-row"><span><b>FORGED:</b> ' + forgedText + '</span><span><b>BROKE:</b> ' + brokeText + '</span><span><b>' + laneText + '</b></span></div>' +
      '<div class="sum-stats">' + rivals.length + ' / ' + rivals.length + ' RIVALS &nbsp; ✦ &nbsp; ' + game.life + ' HP LEFT &nbsp; ✦ &nbsp; ' + game.round + ' ROUNDS &nbsp; ✦ &nbsp; ' + game.forges + ' FUSED</div>' +
    '</div>'
  }
  const b = game.lastBattle || { rivalName: rivals[game.level].name, rivalTag: rivals[game.level].tag, round: game.round, roundDmg: 0, hpLost: 0, openLanesHit: [], openLaneDmg: 0, openLaneHpLost: 0, emptyLanes: [], activeBonds: [], brokenBonds: d.brokenBonds }
  const brokeStr = b.brokenBonds.length ? b.brokenBonds.join(' + ') : (b.activeBonds.length ? 'Kept ' + b.activeBonds.join(', ') : 'No active bonds')
  const openStr = b.openLanesHit.length
    ? 'Lane ' + b.openLanesHit.join(', ') + ' empty (' + b.openLaneDmg + ' DMG)'
    : (b.emptyLanes.length ? 'Lane ' + b.emptyLanes.join(', ') + ' open' : 'Outscaled in clash (' + b.roundDmg + ' DMG)')
  return '<div class="summary loss-sum">' +
    '<div class="sum-row"><span><b>FELL TO:</b> ' + b.rivalName + ' (' + b.rivalTag + ') · R' + b.round + '</span><span><b>BONDS BROKEN:</b> ' + brokeStr + '</span><span><b>OPEN LANE:</b> ' + openStr + '</span></div>' +
    '<div class="sum-stats">' + game.level + ' / ' + rivals.length + ' RIVALS &nbsp; ✦ &nbsp; 0 HP &nbsp; ✦ &nbsp; ' + game.round + ' ROUNDS &nbsp; ✦ &nbsp; ' + game.forges + ' FUSED</div>' +
  '</div>'
}

function scene(end) {
  const win = end === 'win', loss = end === 'loss'
  const heading = end ? (win ? 'VICTORY' : 'DEFEAT') : 'STARFORGE<br>TAVERN'
  const title = end
    ? (win ? 'All 6 rivals beaten. Your forge holds the tavern.' : rivals[game.level].name + ' (' + rivals[game.level].archetype + ') ended your run on Round ' + game.round + '.')
    : 'Star up 3 copies to keep both bonds — or forge 2 units to strike twice and leave a lane empty.'
  const lineup = end ? game.team.front.filter(Boolean) : ['Guard', 'Kilnkeeper', 'Smith'].map(n => piece(n))
  return '<section class="scene ' + (end || 'title') + '">' + workshop() + '<div class="halo">' + ring() + '</div>' + sparks() +
    '<div class="crest">' + logo() + '</div><h1>' + heading + '</h1><p>' + title + '</p>' +
    '<div class="fan ' + (lineup.length >= 4 ? 'wide' : '') + '">' + lineup.map((u, i) => {
      const offset = i - (lineup.length - 1) / 2
      return '<div style="--off:' + offset + ';--abs:' + Math.abs(offset) + '">' + card(u) + '</div>'
    }).join('') + '</div>' +
    '<div class="mascot">' + cat(loss ? '#a2bfd9' : '#ffe6b4', loss) + ale() + '</div>' +
    summaryPanel(end) +
    '<div class="start">' + button('start', end ? 'PLAY AGAIN' : 'ENTER TAVERN', 'hot') + button(end ? 'home' : 'help', end ? 'Title screen' : 'How to play', 'link') + '</div></section>'
}

function render() {
  root.innerHTML = blueprint() + (screenName === 'play' ? opponent() + (recipe ? fusion() : preparing()) + desk() : scene(screenName === 'title' ? null : screenName)) +
    button('sound', sound ? '♫ ON' : '♫ OFF', 'sound') + overlay() + '<div id="tip"></div>'
}

function fit() { root.style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1280, innerHeight / 800) + ')' }
window.addEventListener('resize', fit)
fit()
grain()

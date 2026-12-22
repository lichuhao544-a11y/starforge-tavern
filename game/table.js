const root = document.querySelector('#table')

function button(action, label, style = '', off = false, tip = '') {
  return '<button type="button" data-do="' + action + '" class="' + style + '" ' + (off ? 'disabled ' : '') + (tip ? 'data-tip="' + tip + '"' : '') + '>' + label + '</button>'
}

function describe(n) {
  const type = isTrapName(n) ? '后排陷阱 · 限一场' : bondList(units[n][3])
  return cn(n) + ' · ' + type + '｜' + cardsCN[n][2]
}

function card(u, style = '', action = '', bondMode = '') {
  if (!u) return '<div class="blank"></div>'
  const n = u.name, isTrap = isTrapName(n), data = isTrap ? null : (u.atk ? u : enlisted(u, []))
  const marks = isTrap ? '' : '★'.repeat(u.star)
  const value = isTrap
    ? '<b>' + cardsCN[n][1] + '</b>'
    : '<b>' + svg(path(sword)) + data.atk + '</b><b>' + svg(path(heart), '0 0 100 100', 'heart') + data.hp + '</b>'
  const pips = isTrap ? '' : '<span class="pips">' + units[n][3].map(g => guildPip(g)).join('') + '</span>'
  const tag = isTrap ? '陷阱' : cardsCN[n][1]
  let bondTag = ''
  if (!isTrap && bondMode && data.bondNotes?.length) {
    const txt = data.bondNotes.map(b => (bondMode === 'full' ? bondsCN[b.guild] : '') + perksCN[b.guild]).join(' · ')
    bondTag = '<span class="buff-src">' + txt + '</span>'
  }
  const alertText = notesCN[u.note] || (u.snared ? cn(u.snared) : u.cast ? tag : '')
  const hint = action && /^(hand|front)/.test(action) && cardHint(u)
  const face = '<i class="coin">' + cost(n) + '</i>' + pips +
    '<strong>' + cn(n) + '<small>' + marks + '</small></strong>' +
    (hint ? '<span class="hint">' + (hint.includes('升星') ? '升星提示' : '同场融合') + '</span>' : '') +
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

function brand() { return '<div class="brand">' + logo() + '<div>星炉酒馆</div></div>' }

function hp(label, life, color, foe = false, sub = '') {
  return '<div class="life">' + cat(color, foe) + '<div><span>' + label + (sub ? ' <small class="role">' + sub + '</small>' : '') + '</span><b>' + svg(path(heart)) + ' ' + life + ' <small>生命</small></b></div></div>'
}

function banner(label) { return '<span class="ribbon">' + label + '</span>' }

function opponent() {
  const r = rivals[game.level]
  return '<header>' + brand() + banner('对手手牌') + '<div class="row rival">' + game.foe.hand.map(u => card(u)).join('') + '</div>' +
    hp(host(r), frame?.e.hp ?? game.foeLife, r.color, true, hostsCN[r.name][1]) + button('help', '?', 'help') + '</header>'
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
    return '<div class="' + cls + '">' + (unit ? card(unit, style, active ? id : '', mini ? '' : 'compact') : active ? button(id, back ? '◇ 陷阱' : '+', 'empty') : vacated ? '<span class="vac-mark">空位<br>第 ' + (i + 1) + ' 路</span>' : '<span>◇</span>') + '</div>'
  }).join('') + '</div>'
}

function board(mini = false, emptyHighlight = -1, previewFront = null) {
  const e = frame?.e || game.foe
  const p = previewFront ? { front: previewFront, back: game.team.back } : (frame?.p || game.team)
  return '<div class="board ' + (frame && beat > 1 && beat <= 7 ? 'striking ' : '') + (mini ? 'mini' : '') + '">' +
    slotRow(e, true, true, mini) + slotRow(e, false, true, mini) +
    '<div class="divide">✦ &nbsp; ' + (previewFront ? '融合后 · 第 ' + (emptyHighlight + 1) + ' 路空缺' : (frame ? (beat === 1 ? '准备' : beat === 8 ? '终场' : '交锋 ' + (beat - 1)) : '对手 ' + (game.level + 1) + ' / ' + rivals.length)) + ' &nbsp; ✦</div>' +
    slotRow(p, false, false, mini, emptyHighlight) + slotRow(p, true, false, mini) + '</div>'
}

function bonds() {
  const counts = bondCounts(game.team.front)
  return Object.keys(counts).filter(k => counts[k] >= 2).map(k => '<span class="bond">' + guildPip(k) + bondsCN[k] + ' ' + counts[k] + '/2 · ' + perksCN[k] + '</span>').join('') || '暂无羁绊'
}

function desk() {
  const t = game.team
  const step = tutorialStep()
  const shop = frame ? '' : game.shop.map((n, i) => {
    if (!n) return '<div class="sold">售出</div>'
    const cls = (game.gold < cost(n) ? 'dear' : '') + (step === 1 && i === 0 ? ' guide-pulse' : '')
    return card(piece(n), cls, 'buy' + i)
  }).join('')
  return '<section class="desk ' + (frame ? 'closed' : '') + '"><aside>' + hp('我方', frame?.p.hp ?? game.life, '#ffe4b3') +
    '<div class="purse"><i class="coin">✦</i>' + game.gold + ' <small>金币</small></div></aside>' +
    '<div class="hand"><div class="caption">' + banner('我的手牌') + '<small class="zone-note">' + t.hand.length + '/6 · 基础攻血</small></div><div class="row count' + t.hand.length + '">' +
    (t.hand.map((u, i) => card(u, (selected === 'hand' + i ? 'selected' : '') + (step === 3 && !selected && !isTrapName(u.name) && t.front.filter(Boolean).length < game.cap ? ' guide-pulse' : ''), 'hand' + i)).join('') || '<span>去商店买一张牌吧</span>') + '</div></div>' +
    (frame ? '<div class="fold">战斗中 · 商店打烊</div>' : '<div class="shop"><div class="caption">' + banner('商店') +
      button('roll', '刷新 · 1', 'link', !game.gold) + button('xp', '经验 · 2', 'link', game.gold < 2 || game.cap === 5) +
      '<small class="zone-note">上限 ' + game.cap + ' · ' + (game.cap === 5 ? '已满' : game.xp + '/2 经验') + '</small></div><div class="row">' + shop + '</div></div>') + '</section>'
}

function fusion() {
  const cmp = compareStarUpVsForge(game.team, recipe)
  const { preview, starUp: starBranch, forge: forgeBranch } = cmp
  const [a, b] = recipe.ingredients
  const t = game.team
  const pick = name => enlisted(t.front.find(u => u?.name === name && u.star === 1), t.front)
  const cardA = pick(a), cardB = pick(b)
  const kept = starBranch.bondsKept
  const countText = n => n === 2 ? '两条羁绊' : n + ' 条羁绊'
  const keepTitle = (starBranch.available ? '升星' : '保留') + '：' + (kept.length ? '保住' + countText(kept.length) : '保住两路')
  const breakText = preview.lost.length ? '断' + countText(preview.lost.length) : '不断羁绊'
  const forgeTitle = '融合：' + cardsCN[recipe.result][1] + '、' + breakText + '、空一路'
  const lane = preview.emptyIndex + 1
  const lostParts = preview.lost.map(g => '<s>' + bondsCN[g] + ' ' + perksCN[g] + '</s>')
  const loseText = (lostParts.length ? lostParts.join(' · ') + ' · ' : '羁绊保留 · ') + '空出第 ' + lane + ' 路'
  const keepSub = (starBranch.available ? '留下' + cn(starBranch.partnerKept) : '等待第三张') + ' · ' + (bondList(kept) || '两路都保留')
  const starBtnLabel = '<span>' + (starBranch.available ? '升星 ' + cn(starBranch.unit) + ' ★★ ' + starBranch.upgraded.atk + '/' + starBranch.upgraded.hp : '保留两张') + '</span><small>' + keepSub + '</small>'
  const forgeBtnLabel = '<span>融合 ' + cn(recipe.result) + ' ' + forgeBranch.resultUnit.atk + '/' + forgeBranch.resultUnit.hp + '</span><small>' + breakText + ' · 空出第 ' + lane + ' 路</small>'
  const buffHint = [cardA, cardB].map(u => cn(u.name) + ' ' + u.atk + '/' + u.hp).join(' · ')

  return '<section class="forge">' +
    '<div class="vs-strip">' +
      '<div class="vs-keep">' + keepTitle + '</div>' +
      '<span class="vs-mid">或</span>' +
      '<div class="vs-forge">' + forgeTitle + '</div>' +
    '</div>' +
    '<div class="furnace">' + ring() + sparks() + '</div>' +
    '<div class="ingredients">' + card(cardA, '', '', 'full') + '<span class="plus">+</span>' + card(cardB, '', '', 'full') + '</div>' +
    '<div class="loss"><span class="kicker">失去</span><span class="loss-text">' + loseText + '</span></div>' +
    '<div class="arrow">➜</div>' +
    '<div class="result">' + card(forgeBranch.resultUnit, 'master', '', '') + '</div>' +
    '<div class="gain"><span class="kicker">获得</span><span class="gain-text"><b>' + cardsCN[recipe.result][2] + '</b></span></div>' +
    '<div class="choice">' +
      button(starBranch.available ? 'star:' + starBranch.unit : 'cancel', starBtnLabel, 'keep') +
      button('melt', forgeBtnLabel, 'hot') +
    '</div>' +
    '<div class="mini-row" aria-label="融合后阵容">' + preview.row.map((u,i) =>
      '<span class="' + (i === preview.emptyIndex ? 'open' : '') + '">' + (u ? cn(u.name) : i === preview.emptyIndex ? '第 ' + lane + ' 路空' : '◇') + '</span>').join('') + '</div>' +
    '<div class="peek">' + button('cancel', '✕ 返回牌桌', 'link') +
      board(true, preview.emptyIndex, preview.row) +
      '<div class="preview">' +
        '<div>' + (starBranch.available ? cn(starBranch.unit) + ' <b>' + preview.progress + '/3 → ' + (preview.progress - 1) + '/3</b> · ' : '') + '合金 <b>' + preview.after.Alloy + '/2</b></div>' +
        (buffHint ? '<small class="diff-note">当前攻血　' + buffHint + '</small>' : '') +
      '</div>' +
    '</div>' +
  '</section>'
}

function preparing() {
  const t = game.team
  const step = tutorialStep()
  const rival = rivals[game.level]
  const forgeButtons = smelts(t).map(r => button('forge:' + FORGE_RECIPES.indexOf(r), '融合' + cn(r.result), 'hot')).join('')
  const starButtons = starOptions(t).map(n => button('star:' + n, '★ 升星' + cn(n), 'keep')).join('')
  const count = t.front.filter(Boolean).length
  const unit = selection()
  const hint = cardHint(unit)
  const guidance = unit ? describe(unit.name) : message
  const stepBar = step && !unit ? '<div class="guide-pill">引导 ' + step + '/3 · ' + ['','买下守炉卫','升星或融合','布阵或开战'][step] + '</div>' : ''
  const rivalHint = !frame && !unit ? '<div class="rival-cue"><b>' + host(rival) + ' · ' + hostsCN[rival.name][1] + '</b><small>' + hostsCN[rival.name][2] + '</small></div>' : ''
  const fightCls = 'battle' + (step === 3 && !unit && count >= game.cap ? ' guide-pulse' : '')
  const trapMode = unit && isTrapName(unit.name)
  return '<section class="play' + (trapMode ? ' placement' : '') + (frame ? ' dueling' : '') + '"><div class="note">' + stepBar + '<b>第 ' + game.round + ' 回合</b><div class="crew">上阵 ' + count + '/' + game.cap + ' · 承伤上限 ' + CAPTAIN_ROUND_DAMAGE_CAP + '</div>' +
    '<p>' + guidance + '</p>' + rivalHint +
    (!frame && !unit ? '<small class="income">利息 +' + Math.min(3, Math.floor(game.gold / 5)) + ' · 连胜 ' + game.streak + '</small>' : '') +
    (unit ? '<p class="target">' + (hint || (trapMode ? '点高亮后排放陷阱' : '点前排上阵或换位')) + '</p><div class="edit">' +
      (!selected.startsWith('hand') ? button('recall', '收回', 'link') : '') +
      button('sell', '卖出 +' + refund(unit), 'link') + button('cancel', '取消', 'link') + '</div>' : '') +
    '</div>' + board() + '<div class="actions">' +
    (frame ? cat('#ffd499') + '<b>自动战斗</b>' + button('speed', fast ? '倍速 ×2' : '倍速 ×1', 'keep') + button('skip', '跳过战斗', 'hot') :
      '<div class="bonds">' + bonds() + '</div><div class="moves">' + forgeButtons + starButtons + '</div>' + button('fight', '开战 ▶', fightCls) +
      '<div class="tools">' + button('guide', '图鉴', 'link') + button('log', '战报', 'link') + '</div>') + '</div></section>'
}

function overlay() {
  if (!panel) return ''
  let text = ''
  if (panel === 'help') {
    text = '<h2>酒馆指南</h2>' +
      '<p>在生命耗尽前，依次击败六位对手。每回合队长最多承受 8 点伤害。击败一位对手可回复 5 点生命。</p>' +
      '<p><b>备战</b>　点商店买牌，再点手牌和前排位置上阵。点场上的牌可以换位、收回或卖出。陷阱放后排，只用一场。每 5 金生 1 金利息，最多 3 金。连胜额外奖励至多 2 金。</p>' +
      '<p><b>升星</b>　同名一星牌，场上一张、手里两张，合成二星，基础攻血翻倍，羁绊不变。</p>' +
      '<p><b>融合</b>　配方中的两张一星牌都上场后，可合为一张合金牌。获得新技能，但会空出一路，原有羁绊也可能断开。</p>' +
      '<p><b>战斗</b>　双方同时攻击同一路，满 90 法力发动技能。空路直击队长 1 点，攻击达到 5 时为 2 点。六次交锋后比拼剩余攻击、生命与护甲总和，败方受 5 点伤害，平局各受 2 点。</p>' +
      '<p>快捷键　B 开战 · F 融合 · Esc 返回 · M 音效</p>'
  }
  if (panel === 'guide') {
    text = '<h2>星炉图鉴</h2><h3>六份融合配方</h3>' +
      FORGE_RECIPES.map(r => '<p><b>' + r.ingredients.map(cn).join(' + ') + ' → ' + cn(r.result) + '</b>（' + units[r.result][1] + '/' + units[r.result][2] + '）<br>' + cardsCN[r.result][2] + '。空出一路，可能失去' + bondList(r.bondsLost) + '等羁绊。</p>').join('') +
      '<h3>羁绊 · 同系上阵两人激活</h3>' + Object.keys(bondsCN).map(g => '<p>' + bondsCN[g] + '　' + bondCounts(game.team.front)[g] + '/2 · ' + perksCN[g] + '</p>').join('') +
      '<h3>酒馆伙伴</h3>' + baseUnits.map(n => '<p>' + describe(n) + '</p>').join('') +
      '<h3>后排陷阱 · 限一场</h3>' + trapNames.map(t => '<p><b>' + cn(t) + '</b>（' + cost(t) + ' 金）' + cardsCN[t][2] + '</p>').join('') +
      '<h3>六位对手</h3>' + rivals.map(r => '<p><b>' + host(r) + ' · ' + hostsCN[r.name][1] + '</b>　' + hostsCN[r.name][2] + '</p>').join('')
  }
  if (panel === 'log') text = '<h2>回合战报</h2>' + (game.log.map(l => '<p>' + l + '</p>').join('') || '<p>开战的钟声还未响起。</p>')
  return '<div class="overlay"><article>' + text + button('close', '返回', 'hot') + '</article></div>'
}

function summaryPanel(end) {
  if (!end) {
    return '<div class="rival-strip"><div class="strip-head">✦　六位对手，六场较量　✦</div><div class="strip-grid">' +
      rivals.map(r => '<div class="rv"><i style="background:' + r.color + '"></i><div><b>' + host(r) + '</b><span>' + hostsCN[r.name][1] + '</span></div></div>').join('') +
      '</div></div>'
  }
  const d = game.decisions
  const rows = d.forged.map(f => '<div class="sum-row"><span><b>融合　</b>' + f.ingredients.map(cn).join(' + ') + ' → ' + cn(f.result) + '</span><span><b>断开的羁绊　</b>' + (bondList(f.bondsLost) || '无') + '</span><span><b>空出　</b>第 ' + f.vacatedLanes.join('、') + ' 路</span></div>').join('')
  const result = end === 'win' ? rivals.length : game.level
  return '<div class="summary ' + end + '-sum"><div class="record">' + (rows || '<div class="sum-row">本局未融合，未因此断开羁绊或空出位置</div>') +
    (d.starred.length ? '<div class="stars">升星　' + d.starred.map(s => cn(s.unit) + '★★').join('　') + '</div>' : '') +
    '</div><div class="sum-stats">击败 ' + result + '/6　生命 ' + game.life + '　第 ' + game.round + ' 回合　融合 ' + d.forged.length + ' 次　升星 ' + d.starred.length + ' 次</div></div>'
}

function scene(end) {
  const win = end === 'win', loss = end === 'loss'
  const heading = end ? (win ? '酒馆夺魁' : '惜败收炉') : '星炉酒馆<small>STARFORGE TAVERN</small>'
  const title = end
    ? (win ? '六位对手尽数落败，今夜为你举杯！' : '第 ' + game.round + ' 回合败给了' + host(rivals[game.level]) + '，再来一局吧！')
    : '第三张守炉卫到手，升星保住羁绊，<span class="split">还是与铁匠融合，换来双击？</span>'
  const lineup = end ? game.team.front.filter(Boolean) : ['Guard', 'Kilnkeeper', 'Smith'].map(n => piece(n))
  return '<section class="scene ' + (end || 'title') + '">' + workshop() + '<div class="halo">' + ring() + '</div>' + sparks() +
    '<div class="crest">' + logo() + '</div><h1>' + heading + '</h1><p>' + title + '</p>' +
    '<div class="fan ' + (lineup.length >= 4 ? 'wide' : '') + '">' + lineup.map((u, i) => {
      const offset = i - (lineup.length - 1) / 2
      return '<div style="--off:' + offset + ';--abs:' + Math.abs(offset) + '">' + card(u) + '</div>'
    }).join('') + '</div>' +
    '<div class="mascot">' + cat(loss ? '#a2bfd9' : '#ffe6b4', loss) + ale() + '</div>' +
    summaryPanel(end) +
    '<div class="start">' + button('start', end ? '再来一局' : '进入酒馆', 'hot') + button(end ? 'home' : 'help', end ? '返回标题' : '玩法指南', 'link') + '</div></section>'
}

function render() {
  root.innerHTML = blueprint() + (screenName === 'play' ? opponent() + (recipe ? fusion() : preparing()) + desk() : scene(screenName === 'title' ? null : screenName)) +
    button('sound', sound ? '♫ 开' : '♫ 关', 'sound') + overlay() + '<div id="tip"></div>'
  if (recipe || frame) root.querySelector('.desk').inert = true
  if (frame) root.querySelector('.help').disabled = true
}

function fit() { root.style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1280, innerHeight / 800) + ')' }
window.addEventListener('resize', fit)
fit()
grain()

// Core tradeoff rule: star up spends 3 copies and keeps both bonds; forge melts 2 board copies into 1 Alloy unit, breaking their bonds and vacating 1 lane.
const FORGE_LANE_VACATED = 1
const STAR_UP_TRADEOFF = 'STAR UP: keep both bonds'
const FORGE_TRADEOFF = 'FORGE: strike twice, break both bonds, leave a lane empty'

function bondLoss(frontBefore, frontAfter) {
  const before = bondCounts(frontBefore)
  const after = bondCounts(frontAfter)
  return Object.keys(before).filter(g => before[g] >= 2 && after[g] < 2)
}

function laneVacated(frontBefore, frontAfter) {
  const vacatedLanes = []
  for (let i = 0; i < frontBefore.length; i++) {
    if (frontBefore[i] && !frontAfter[i]) vacatedLanes.push(i + 1)
  }
  const beforeCount = frontBefore.filter(Boolean).length
  const afterCount = frontAfter.filter(Boolean).length
  return { count: Math.max(0, beforeCount - afterCount), lanes: vacatedLanes }
}

function starOptions(team) {
  return [...new Set(team.front.filter(u => u?.star === 1).map(u => u.name))]
    .filter(name => team.hand.filter(u => u.name === name && u.star === 1).length >= 2)
}

function smelts(team) {
  return FORGE_RECIPES.filter(rule =>
    rule.ingredients.every(name => team.front.some(u => u?.name === name && u.star === 1))
  )
}

function forgePreview(team, rule) {
  const [a, b] = rule.ingredients
  const result = rule.result
  const row = team.front.slice()
  const keepIndex = row.findIndex(u => u?.name === a && u.star === 1)
  const emptyIndex = row.findIndex(u => u?.name === b && u.star === 1)
  row[keepIndex] = piece(result)
  row[emptyIndex] = null
  const lost = bondLoss(team.front, row)
  const vacated = laneVacated(team.front, row)
  const after = bondCounts(row)
  const alternative = starOptions(team).find(n => n === a || n === b) || null
  const progress = alternative ? 1 + team.hand.filter(u => u.star === 1 && u.name === alternative).length : 0
  return { row, lost, vacated, emptyIndex, alternative, after, progress, rule }
}

function starUpHeadline(starTarget, bondsKept) {
  const prefix = starTarget ? 'STAR UP' : 'KEEP BOTH'
  if (bondsKept.length === 2) return prefix + ': keep both bonds'
  if (bondsKept.length === 1) return prefix + ': keep ' + bondsKept[0] + ' bond'
  if (bondsKept.length > 2) return prefix + ': keep all ' + bondsKept.length + ' bonds'
  return prefix + ': keep both lanes (0 bonds)'
}

function forgeHeadline(rule, bondsLost) {
  const action = rule.forgeAction || rule.gainedSkill.toLowerCase()
  const lossPhrase = bondsLost.length === 2
    ? 'break both bonds'
    : bondsLost.length === 1
      ? 'break ' + bondsLost[0] + ' bond'
      : bondsLost.length > 2
        ? 'break ' + bondsLost.length + ' bonds'
        : 'break 0 bonds'
  return 'FORGE: ' + action + ', ' + lossPhrase + ', leave a lane empty'
}

function compareStarUpVsForge(team, rule) {
  const preview = forgePreview(team, rule)
  const [a, b] = rule.ingredients
  const starTarget = preview.alternative
  const starRow = team.front.slice()
  if (starTarget) {
    const idx = starRow.findIndex(u => u?.name === starTarget && u.star === 1)
    if (idx >= 0) starRow[idx] = piece(starTarget, 2)
  }
  const starBonds = Object.entries(bondCounts(starRow)).filter(([, count]) => count >= 2).map(([g]) => g)
  return {
    starUp: {
      available: Boolean(starTarget),
      unit: starTarget,
      partnerKept: starTarget === a ? b : a,
      upgraded: starTarget ? enlisted(piece(starTarget, 2), starRow) : null,
      bondsKept: starBonds,
      lanesKept: team.front.filter(Boolean).length,
      headline: starUpHeadline(starTarget, starBonds)
    },
    forge: {
      ingredients: rule.ingredients,
      result: rule.result,
      resultUnit: enlisted(piece(rule.result), preview.row),
      gainedSkill: rule.gainedSkill,
      bondsLost: preview.lost,
      laneVacated: preview.vacated,
      alloyCount: preview.after.Alloy,
      headline: forgeHeadline(rule, preview.lost)
    },
    preview
  }
}

function starUp(team, name) {
  if (!starOptions(team).includes(name)) return false
  const base = team.front.find(u => u?.name === name && u.star === 1)
  for (let n = 0; n < 2; n++) {
    team.hand.splice(team.hand.findLastIndex(u => u.name === name && u.star === 1), 1)
  }
  base.star = 2
  return true
}

function melt(team, rule) {
  if (!smelts(team).includes(rule)) return false
  const { row, alternative } = forgePreview(team, rule)
  if (alternative) {
    const copy = team.hand.findLastIndex(u => u.star === 1 && u.name === alternative)
    team.hand[copy] = team.front.find(u => u?.star === 1 && u.name === alternative)
  }
  team.front = row
  return true
}

function openingTeam() {
  return {
    front: [null, piece('Guard'), piece('Smith'), piece('Patcher'), null],
    hand: ['Guard', 'Drifter', 'Cinder'].map(n => piece(n)),
    back: Array(5).fill(null)
  }
}

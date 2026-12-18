// Roster: 18 units (12 base + 6 Alloy fusions), 6 named forge rules, 3 traps, 6 rivals.
const GUILDS = {
  Ward: { bonus: '+2 HP', mark: 'W', color: '#4d9fd6' },
  Ember: { bonus: '+1 ATK', mark: 'E', color: '#e06438' },
  Gale: { bonus: '+45 mana', mark: 'G', color: '#4db89a' },
  Alloy: { bonus: '+3 HP', mark: 'A', color: '#d49a3a' }
}
const guilds = Object.fromEntries(Object.entries(GUILDS).map(([k, v]) => [k, v.bonus]))

// Named forge rules: each recipe states its ingredients, result, bondsLost, laneVacated, and gainedSkill.
const FORGE_KILNKEEPER = {
  id: 'kilnkeeper',
  ingredients: ['Guard', 'Smith'],
  result: 'Kilnkeeper',
  bondsLost: ['Ward', 'Ember'],
  laneVacated: 1,
  gainedSkill: 'Strike twice & gain 3 armor',
  forgeAction: 'strike twice',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: strike twice, break both bonds, leave a lane empty'
}
const FORGE_WINDCHIME = {
  id: 'windchime',
  ingredients: ['Drifter', 'Piper'],
  result: 'Windchime',
  bondsLost: ['Gale', 'Ward'],
  laneVacated: 1,
  gainedSkill: 'Crew gains +2 ATK',
  forgeAction: 'buff crew +2 ATK',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: buff crew +2 ATK, break both bonds, leave a lane empty'
}
const FORGE_SUNHOOK = {
  id: 'sunhook',
  ingredients: ['Anchor', 'Carver'],
  result: 'Sunhook',
  bondsLost: ['Ward', 'Ember'],
  laneVacated: 1,
  gainedSkill: 'Drain 5 HP in lane',
  forgeAction: 'drain 5 HP in lane',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: drain 5 HP in lane, break both bonds, leave a lane empty'
}
const FORGE_VORTEX = {
  id: 'vortex',
  ingredients: ['Siphon', 'Scout'],
  result: 'Vortex',
  bondsLost: ['Gale', 'Ward'],
  laneVacated: 1,
  gainedSkill: 'Drain 45 mana & deal 2 to rival HP',
  forgeAction: 'drain 45 mana & snipe 2',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: drain 45 mana & snipe 2, break both bonds, leave a lane empty'
}
const FORGE_HEARTH = {
  id: 'hearth',
  ingredients: ['Patcher', 'Brazier'],
  result: 'Hearth',
  bondsLost: ['Ward', 'Ember'],
  laneVacated: 1,
  gainedSkill: 'Heal crew 3 & gain 2 armor',
  forgeAction: 'heal crew 3 & armor',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: heal crew 3 & armor, break both bonds, leave a lane empty'
}
const FORGE_FLARE = {
  id: 'flare',
  ingredients: ['Wick', 'Bellows'],
  result: 'Flare',
  bondsLost: ['Ember', 'Gale'],
  laneVacated: 1,
  gainedSkill: 'Strike for +5 & allies +30 mana',
  forgeAction: 'strike +5 & charge crew',
  starUpRule: 'STAR UP: keep both bonds',
  forgeRule: 'FORGE: strike +5 & charge crew, break both bonds, leave a lane empty'
}
const FORGE_RECIPES = [
  FORGE_KILNKEEPER,
  FORGE_WINDCHIME,
  FORGE_SUNHOOK,
  FORGE_VORTEX,
  FORGE_HEARTH,
  FORGE_FLARE
]
const recipes = FORGE_RECIPES

// Rear-row traps (single battle use): each counters a different rival plan.
const TRAPS = {
  Cinder: { cost: 2, badge: 'STOP · 4', effect: 'Cancel first strike & deal 4', kind: 'cinder' },
  Frostpin: { cost: 2, badge: '0M · 3', effect: 'Zero attacker mana & deal 3', kind: 'frostpin' },
  Spikewire: { cost: 2, badge: '3 · -1A', effect: 'Deal 3, strip 2 armor & -1 ATK', kind: 'spikewire' }
}
const trapNames = Object.keys(TRAPS)
const trap = 'Cinder'
function isTrapName(name) { return Boolean(name && TRAPS[name]) }

// Units: [cost, atk, hp, guilds, spell, fullDescription, cardTag]
const units = {
  Guard:      [2, 2, 7, ['Ward'],           'brace',     'Gain 3 armor',                        '+3 ARM'],
  Smith:      [3, 4, 4, ['Ember'],          'temper',    'Strike for +3',                       '+3 DMG'],
  Patcher:    [3, 2, 5, ['Ward', 'Ember'],  'mend',      'Heal your crew 2',                    'HEAL 2'],
  Scout:      [1, 2, 4, ['Gale'],           'snipe',     'Deal 2 to rival HP',                  '2 FACE'],
  Drifter:    [2, 3, 5, ['Gale'],           'double',    'Strike twice',                        '2× HIT'],
  Piper:      [2, 1, 6, ['Gale', 'Ward'],   'song',      'All allies gain +1 ATK',              '+1 ATK'],
  Wick:       [1, 3, 3, ['Ember'],          'burn',      'Strike for +4',                       '+4 DMG'],
  Carver:     [3, 5, 3, ['Ember'],          'leech',     'Drain 3 HP in lane',                  'DRAIN 3'],
  Anchor:     [3, 2, 9, ['Ward'],           'wall',      'Give crew 2 armor',                   'CREW +2A'],
  Siphon:     [2, 2, 6, ['Gale', 'Ward'],   'drainMana', 'Drain 45 mana in lane & +2 DMG',      'DRAIN M'],
  Bellows:    [2, 3, 5, ['Ember', 'Gale'],  'stoke',     'All allies gain +30 mana',            '+30 MANA'],
  Brazier:    [3, 4, 6, ['Ember', 'Ward'],  'scorch',    'Strike for +2 & gain 2 armor',        '+2 / 2A'],
  Kilnkeeper: [5, 6, 11, ['Alloy'],         'kiln',      'Strike twice & gain 3 armor',         '2× +3A'],
  Windchime:  [4, 4, 9,  ['Alloy'],         'gust',      'Crew gains +2 ATK',                   'CREW +2'],
  Sunhook:    [6, 7, 8,  ['Alloy'],         'hook',      'Drain 5 HP in lane',                  'DRAIN 5'],
  Vortex:     [5, 5, 10, ['Alloy'],         'vortex',    'Drain 45 mana & deal 2 to rival HP',  '45M +2'],
  Hearth:     [6, 5, 12, ['Alloy'],         'hearth',    'Heal crew 3 & gain 2 armor',          'HEAL+2A'],
  Flare:      [5, 7, 7,  ['Alloy'],         'flare',     'Strike for +5 & allies +30 mana',     '+5 +30M']
}
const baseUnits = Object.keys(units).slice(0, 12)
const stock = [...baseUnits, ...trapNames]

// Named rival blocks: each rival states the decision it forces the player to change.
const RIVAL_MISO = {
  name: 'Miso', color: '#79c9ba', hp: 9,
  archetype: 'Balanced Opener', tag: 'BALANCED', trait: 'steady',
  forcesDecision: 'Decide on turn 1 between 2-star Guard (keep Ward + Ember) or forging Kilnkeeper and filling the open lane.',
  front: [null, 'Drifter', 'Wick', 'Scout', null],
  hand: ['Carver', 'Piper', 'Scout'],
  snare: []
}
const RIVAL_SIPHON = {
  name: 'Siphon', color: '#6cb8e6', hp: 10,
  archetype: 'Mana Drain', tag: 'MANA DRAIN', trait: 'manaDrain',
  forcesDecision: 'Drains 30 mana every second clash and runs Siphon + Frostpin; forces early high-stat Alloy forge or moving casters off drain lanes.',
  front: ['Siphon', null, 'Scout', 'Siphon', null],
  hand: ['Bellows', 'Drifter', 'Piper'],
  snare: [{ lane: 0, trap: 'Frostpin' }]
}
const RIVAL_BRAMBLE = {
  name: 'Bramble', color: '#d8a657', hp: 11,
  archetype: 'Trap Chain', tag: 'TRAP CHAIN', trait: 'trapChain',
  forcesDecision: 'Chains rear traps and resets Spikewire onto your highest-ATK lane; forces lane swaps so tanks clear traps before carries attack.',
  front: [null, 'Guard', 'Brazier', null, 'Carver'],
  hand: ['Wick', 'Patcher', 'Scout'],
  snare: [{ lane: 1, trap: 'Spikewire' }, { lane: 2, trap: 'Cinder' }, { lane: 4, trap: 'Frostpin' }]
}
const RIVAL_CLOVE = {
  name: 'Clove', color: '#e2956a', hp: 11,
  archetype: 'Armor Line', tag: 'ARMOR LINE', trait: 'fortify',
  forcesDecision: 'Stacks Ward armor and Patcher heals behind Cinder; forces crew expansion, 2-star scaling or burst forging to punch through.',
  front: ['Guard', 'Patcher', null, 'Smith', 'Wick'],
  hand: ['Anchor', 'Drifter', 'Brazier'],
  snare: [{ lane: 1, trap: 'Cinder' }]
}
const RIVAL_GILD = {
  name: 'Gild', color: '#f0c451', hp: 12,
  archetype: 'Tempo Rush', tag: 'TEMPO RUSH', trait: 'tempoRush',
  forcesDecision: 'Gains +1 crew ATK if you hoard 10+ gold and swaps in heavy reserves; forces spending gold now on board power or traps instead of saving for interest.',
  front: ['Wick', 'Carver', 'Drifter', 'Bellows', null],
  hand: ['Smith', 'Brazier', 'Carver'],
  snare: [{ lane: 2, trap: 'Spikewire' }]
}
const RIVAL_SOOT = {
  name: 'Soot', color: '#c69bea', hp: 14,
  archetype: 'Alloy Master', tag: 'ALLOY BOSS', trait: 'masterForge',
  forcesDecision: 'Deploys dual Alloy bosses (Sunhook + Kilnkeeper) with Cinder & Frostpin; forces full-board lane counterplay and traps.',
  front: ['Piper', 'Sunhook', 'Guard', 'Scout', 'Kilnkeeper'],
  hand: ['Brazier', 'Siphon', 'Patcher'],
  snare: [{ lane: 1, trap: 'Cinder' }, { lane: 4, trap: 'Frostpin' }]
}
const rivals = [RIVAL_MISO, RIVAL_SIPHON, RIVAL_BRAMBLE, RIVAL_CLOVE, RIVAL_GILD, RIVAL_SOOT]

function piece(name, star = 1) { return name ? { name, star } : null }
function cost(name) { return isTrapName(name) ? TRAPS[name].cost : units[name][0] }
function bondCounts(row) {
  const counts = { Ward: 0, Ember: 0, Gale: 0, Alloy: 0 }
  for (const u of row) if (u) for (const guild of units[u.name][3]) counts[guild]++
  return counts
}
function bondBonusSource(card, row) {
  if (!card || isTrapName(card.name)) return []
  const tags = units[card.name][3]
  const counts = bondCounts(row)
  const sources = []
  if (tags.includes('Ward') && counts.Ward >= 2) sources.push({ guild: 'Ward', label: '+2 HP Ward' })
  if (tags.includes('Ember') && counts.Ember >= 2) sources.push({ guild: 'Ember', label: '+1 ATK Ember' })
  if (tags.includes('Gale') && counts.Gale >= 2) sources.push({ guild: 'Gale', label: '+45M Gale' })
  if (tags.includes('Alloy') && counts.Alloy >= 2) sources.push({ guild: 'Alloy', label: '+3 HP Alloy' })
  return sources
}
function enlisted(card, row) {
  if (!card) return null
  const [price, atk, hp, tags, spell, skill, tag] = units[card.name]
  const counts = bondCounts(row)
  const has = g => tags.includes(g) && counts[g] >= 2
  const bonusHp = 2 * Number(has('Ward')) + 3 * Number(has('Alloy'))
  const bonusAtk = Number(has('Ember'))
  const baseHp = hp * card.star
  const baseAtk = atk * card.star
  const max = baseHp + bonusHp
  const sources = bondBonusSource(card, row)
  return {
    ...card, price, baseAtk, baseHp, bonusAtk, bonusHp,
    atk: baseAtk + bonusAtk, hp: max, max, tags, spell, skill, tag,
    bondNotes: sources, mana: has('Gale') ? 45 : 0, armor: 0
  }
}

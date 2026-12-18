const navy = '#222139', paper = '#ffeac3', rust = '#c44a23', ice = '#3d8ec4'
function svg(body, box = '0 0 100 100', cls = '') {
  return '<svg aria-hidden="true" class="' + cls + '" viewBox="' + box + '" fill="currentColor">' + body + '</svg>'
}
function path(d, fill = 'currentColor', stroke = 'none', w = 1) {
  return '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>'
}
function dot(x, y, r, c = 'currentColor', s = 'none', w = 1) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" stroke="' + s + '" stroke-width="' + w + '"/>'
}
function group(transform, body) { return '<g transform="' + transform + '">' + body + '</g>' }
function repeat(n, f) { return Array.from({ length: n }, (_, i) => f(i)).join('') }
function star(x, y, size, c = paper) {
  return group('translate(' + x + ' ' + y + ') scale(' + size / 50 + ')', path('M0 -50 Q6 -7 39 0 Q6 5 0 50 Q-6 5 -39 0 Q-6 -7 0 -50', c))
}
function flame(x, y, scale, c = rust) {
  return group('translate(' + x + ' ' + y + ') scale(' + scale + ')', path('M4 -42 C13 -21 -18 -22 -13 0 Q-21 -6 -20 -16 C-38 4 -24 27 -4 28 Q-14 22 -5 8 L1 -3 Q2 9 9 11 L13 4 Q20 17 9 26 C31 18 34 -6 21 -20 Q22 -7 14 -6 Q21 -26 4 -42Z', c))
}
const shield = 'M50 6 Q65 17 91 22 Q89 72 50 95 Q11 73 9 22 Q30 18 50 6Z'
const sword = 'M13 92 L7 86 23 66 12 55 19 48 29 57 72 11 94 6 89 28 43 71 52 81 45 88 34 78Z'
const heart = 'M50 91 Q2 59 5 32 C8 7 37 5 50 25 C63 5 92 7 95 32 Q98 58 50 91'
const gear = repeat(8, i => group('rotate(' + i * 45 + ' 50 50)', path('M41 4 H59 L61 23 H39Z'))) + dot(50, 50, 36) + dot(50, 50, 21, paper) + dot(50, 50, 12)
function stitches() {
  return path('M51 9 L47 26 51 42 46 61 50 89', 'none', navy, 4) + repeat(3, i => {
    const y = 27 + 22 * i
    return dot(41, y, 4.1, navy) + dot(57, y, 4.1, navy) + path('M41 ' + y + ' l16 0', 'none', '#ffb265', 4)
  })
}
// Distinct color + shape per guild so suits never rely on text alone.
function guildPip(guild) {
  if (guild === 'Ward') return svg(path('M50 8 L88 24 V56 Q88 84 50 94 Q12 84 12 56 V24 Z', '#2f7db8', navy, 7), '0 0 100 100', 'pip')
  if (guild === 'Ember') return svg(path('M50 6 L88 50 L50 94 L12 50 Z', '#d4522a', navy, 7), '0 0 100 100', 'pip')
  if (guild === 'Gale') return svg(path('M50 8 L92 86 H8 Z', '#2b957d', navy, 7), '0 0 100 100', 'pip')
  if (guild === 'Alloy') return svg(path('M28 10 H72 L94 50 L72 90 H28 L6 50 Z', '#c98026', navy, 7) + dot(50, 50, 15, paper), '0 0 100 100', 'pip')
  return ''
}
function emblem(n) {
  switch (n) {
    case 'Guard': return path(shield) + group('translate(7 7) scale(.86)', path(shield, paper)) + group('translate(10 10) scale(.80)', path(shield)) + star(50, 48, 25)
    case 'Smith': return group('rotate(24 47 49)', path('M39 39H53V90Q46 96 39 90ZM9 16H22V46H8ZM26 12H63V50H26ZM67 16H79L86 23V45H67Z') + path('M31 17H56', 'none', paper, 3)) + flame(78, 77, .51)
    case 'Kilnkeeper': return path(shield) + group('translate(5 5) scale(.9)', path(shield, paper)) + path('M49 14Q33 24 17 27Q21 64 49 84Z') + star(34, 44, 16) + flame(65, 53, .53) + stitches()
    case 'Patcher': return gear + path('M46 41H54V46H59V54H54V59H46V54H41V46H46', paper)
    case 'Scout': return group('rotate(-22 50 42)', path('M6 35H18V51H6ZM21 31H42V55H21ZM45 28L81 22V64L45 58ZM84 18H94V68H84')) + path('M29 92L51 55L74 92M51 58V90', 'none', navy, 6)
    case 'Drifter': return path('M16 40L30 28Q44 -3 66 21L83 38 64 40Q81 48 70 65L80 85 56 80 49 94 37 81 17 89 27 67Q12 47 34 40Z') + dot(39, 51, 4, paper) + dot(57, 51, 4, paper) + path('M19 66L65 59 95 44 78 68 58 64 26 72Z', rust)
    case 'Piper': return path('M31 66V21L84 9V68Q66 87 56 73Q48 56 75 54V32L40 40V79Q22 98 12 84Q4 68 31 66Z') + star(19, 29, 13, rust)
    case 'Wick': return path('M20 53H80L86 87Q50 96 14 87ZM28 45V38H71V45Z') + flame(50, 26, .55) + star(50, 72, 15)
    case 'Carver': return path('M6 16L48 14Q59 45 86 42L96 59Q56 82 6 62Z M48 60L60 59 63 95H43Z') + dot(21, 29, 5, paper) + path('M12 55Q54 69 83 54', 'none', paper, 4)
    case 'Anchor': return dot(50, 19, 11, 'none', navy, 8) + path('M45 31H55V77Q73 76 80 58L69 57 93 41 97 71 88 65Q74 87 50 94Q24 86 12 65L3 70 7 41 31 57 20 58Q26 74 45 77ZM27 34H73V43H27Z')
    case 'Siphon': return path('M22 12H78L60 44V82L40 92V44Z') + path('M30 22H70L54 44H46Z', ice) + dot(50, 62, 7, paper) + path('M14 26Q26 34 18 46M86 26Q74 34 82 46', 'none', ice, 5)
    case 'Bellows': return path('M10 38L52 14L72 34L66 56L28 74Z') + path('M58 46L92 38L88 62L56 58Z', rust) + path('M18 52L50 32M24 62L56 42', 'none', paper, 4) + dot(34, 44, 5, paper) + star(84, 24, 14, rust)
    case 'Brazier': return path('M12 46H88L76 74H24ZM28 74L20 92H32L38 74ZM62 74L68 92H80L72 74Z') + path('M22 54H78', 'none', paper, 4) + flame(50, 32, .68)
    case 'Windchime': return path('M9 63Q23 55 21 35Q25 7 50 14Q87 12 79 45L93 63H9ZM37 70H63Q50 95 37 70Z') + star(34, 40, 13) + stitches()
    case 'Sunhook': return emblem('Anchor') + dot(50, 44, 24, paper, navy, 4) + flame(50, 46, .55) + stitches()
    case 'Vortex': return dot(50, 50, 39, 'none', navy, 9) + path('M50 11A39 39 0 0 1 88 54L64 50A16 16 0 0 0 50 34Z', ice) + path('M50 89A39 39 0 0 1 12 46L36 50A16 16 0 0 0 50 66Z', navy) + star(50, 50, 17, rust) + stitches()
    case 'Hearth': return gear + flame(50, 50, .58) + stitches()
    case 'Flare': return path('M16 58H84L76 88H24Z') + flame(36, 36, .62) + flame(64, 34, .62, '#e27d29') + star(50, 72, 16) + stitches()
    case 'Cinder': return path('M7 25L25 46 41 28 55 50 73 29 90 43 95 18 Q99 75 50 78Q7 77 7 25M13 91L29 76H71L87 91Z') + flame(49, 21, .44)
    case 'Frostpin': return path('M50 6L62 34L92 26L68 50L92 74L62 66L50 94L38 66L8 74L32 50L8 26L38 34Z', ice, navy, 5) + dot(50, 50, 11, paper, navy, 4)
    case 'Spikewire': return path('M10 66Q32 24 50 56Q68 88 90 34', 'none', navy, 8) + path('M16 42L28 32L24 52ZM44 36L56 26L52 46ZM70 50L84 42L78 62ZM28 74L42 64L38 84Z', rust, navy, 3)
  }
}
function cat(color, grumpy = false) {
  return svg(path('M11 49L9 17Q10 12 32 28L41 24 47 13 56 23 66 26Q90 8 90 18L88 48C110 89 -9 91 11 49Z', navy, color, 4) +
    path('M-1 60L18 62M2 73L18 67M81 60L99 56M82 66L98 72', 'none', color, 2.5) +
    (grumpy ? path('M23 45L41 51Q28 64 23 45M78 45L60 51Q73 64 78 45', color) : path('M24 45Q30 59 38 47M62 47Q70 59 77 45', 'none', color, 4)) +
    path('M45 57Q50 55 55 57L50 62Z', color) + path('M42 63Q47 69 50 62Q53 69 58 63', 'none', color, 2) +
    dot(24, 82, 10, navy, color, 3) + dot(75, 82, 10, navy, color, 3))
}
function logo() {
  return svg(group('rotate(-23 50 50)', path('M49 3L59 30 89 30 65 48 73 77 49 60 25 77 33 48 9 30 39 30Z') + path('M21 52C-45 81 138 81 80 49', 'none', paper, 5)) + star(79, 12, 10))
}
function ring() {
  const copper = 'url(#copper)'
  const band = dot(250, 250, 226, 'none', '#371d27', 39) + dot(250, 250, 226, 'none', copper, 29) + dot(250, 250, 240, 'none', '#ffba70', 2) + dot(250, 250, 213, 'none', '#7f3726', 4)
  return svg('<defs><linearGradient id="copper" x2="0.3" y2="1"><stop stop-color="#ffca72"/><stop offset=".26" stop-color="#df713c"/><stop offset=".68" stop-color="#9f422a"/><stop offset="1" stop-color="#f08a45"/></linearGradient></defs>' +
    dot(250, 250, 205, 'none', '#fb964c', 3) + dot(250, 250, 188, 'none', '#dd7643', 1) + band +
    repeat(60, i => group('rotate(' + i * 6 + ' 250 250)', path('M250 40v' + (i % 5 ? 7 : 18), 'none', '#ffb65d', i % 5 ? 2 : 5) + (i % 2 ? '' : dot(250, 23, 3, '#692a23')))) +
    repeat(8, i => group('rotate(' + i * 45 + ' 250 250)', path('M228 4H272L278 38 266 52H234L222 38Z', copper, '#5e2926', 4) + dot(250, 25, 12, '#77362e', '#ffb358', 2) + dot(250, 24, 7, '#efa356') + path('M246 26L254 21', 'none', '#5f2426', 3))) +
    repeat(12, i => group('rotate(' + i * 30 + ' 250 250)', star(250, 82, 12, '#ffae53'))), '0 0 500 500', 'ring')
}
function workshop() {
  const shelf = repeat(4, j => group('translate(0 ' + (180 + j * 138) + ')',
    repeat(6, i => group('translate(' + i * 52 + ' 0) scale(1 ' + (.6 + (i * 31 + j * 13) % 5 / 10) + ')',
      path('M9 0V-50Q9 -64 20 -64V-97H16V-104H34V-97H30V-64Q43 -64 43 -50V0Z', ['#824532', '#366473', '#663451', '#aba064'][(i + j) % 4], navy, 4) +
      path('M14 -43H38V-16H14Z', '#c09a6c') + star(26, -29, 11, navy) +
      path('M15 -48V-53L21 -59', 'none', '#ffdd93', 3))) +
    path('M0 0H327V22H0Z', '#5b3333', navy, 6) + path('M0 4H327', 'none', '#cb734b', 5)))
  const lantern = path('M90 0V109', 'none', '#efaf64', 4) + dot(90, 112, 10, navy, '#f0ae63', 4) +
    path('M48 148H132L120 225H60Z', '#ffac47', '#562529', 6) + flame(90, 200, .84, '#fff3a5') +
    path('M36 148L90 115 144 148ZM52 225H128L90 246Z', '#bd572f', '#371f31', 6) + path('M64 146L76 224M116 146L104 224', 'none', '#75332b', 6)
  const wing = path('M0 0H342V690H0', '#251f33') + shelf + path('M283 695V0H358L320 687Z M0 0H555L0 106Z', '#582e32', navy, 8) + path('M293 655L300 26M3 91L388 18', 'none', '#aa583e', 6) + lantern
  return svg(wing + group('translate(1280 0) scale(-1 1)', wing) +
    path('M0 630H1280V800H0Z', '#673533', '#271932', 10) + path('M0 638H1280M0 709H1280M0 781H1280M285 637L39 800M995 637L1241 800', 'none', '#351d2b', 5) +
    repeat(90, i => path('M' + (i * 139 % 1270) + ' ' + (647 + i * 37 % 149) + 'h' + (12 + i * 17 % 145), 'none', i % 2 ? '#854037' : '#9d5039', 2)), '0 0 1280 800', 'room')
}
function ale() {
  return svg(path('M68 42Q107 31 87 69L66 78', 'none', '#ffbd66', 8) + path('M13 30H72V86H13Z', '#db6a24', navy, 5) + path('M21 40V74M34 48V78M58 43V76', 'none', '#ffbc45', 6) +
    path('M11 37Q-4 18 17 16Q27 -4 45 12Q58 4 66 16Q89 18 73 39Q59 30 54 40V51Q47 60 42 52V38Q20 32 11 37', paper, navy, 4))
}
function blueprint() {
  return svg('<g opacity=".44" fill="none" stroke="#929aca" stroke-width="2" stroke-dasharray="9 8">' +
    '<circle cx="640" cy="400" r="351"/><circle cx="640" cy="400" r="326"/><path d="M30 34H1250V766H30Z M640 0V800M0 400H1280"/></g>' +
    repeat(30, i => star((i * 239 + 11) % 1260, (i * 61 + 23) % 805, 4 + i % 9, '#8187ac')), '0 0 1280 800', 'plan')
}
function sparks() {
  return '<div class="sparks">' + repeat(46, i => '<i style="left:' + (i * 131 % 98) + '%;top:' + (i * 17 % 94) + '%;animation-delay:-' + (i * .15) + 's"></i>') + '</div>'
}
function grain() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 220
  const ctx = tile.getContext('2d')
  let seed = 1218
  for (let i = 0; i < 26000; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    ctx.fillStyle = i % 2 ? '#ffe5b0' : '#160e29'
    ctx.fillRect(seed % 220, (seed >>> 13) % 220, i % 9 ? 1 : 2, 1)
  }
  document.body.style.setProperty('--dust', 'url(' + tile.toDataURL() + ')')
}

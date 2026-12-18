// Star and melt both consume the same deployed original. Spare copies remain real cards.
function starOptions(team){
  return [...new Set(team.front.filter(u=>u?.star===1).map(u=>u.name))]
    .filter(name=>team.hand.filter(u=>u.name===name&&u.star===1).length>=2)
}
function smelts(team){
  return recipes.filter(pair=>pair.slice(0,2).every(name=>team.front.some(u=>u?.name===name&&u.star===1)))
}
function forgePreview(team,recipe){
  const [a,b,result]=recipe
  const row=team.front.slice()
  row[row.findIndex(u=>u?.name===a&&u.star===1)]=piece(result)
  row[row.findIndex(u=>u?.name===b&&u.star===1)]=null
  const before=bondCounts(team.front), after=bondCounts(row)
  const lost=Object.keys(before).filter(g=>before[g]>=2&&after[g]<2)
  const alternative=starOptions(team).find(n=>n===a||n===b)
  return {row,lost,alternative,after}
}
function starUp(team,name){
  if(!starOptions(team).includes(name)) return false
  const base=team.front.find(u=>u?.name===name&&u.star===1)
  for(let n=0;n<2;n++) team.hand.splice(team.hand.findIndex(u=>u.name===name&&u.star===1),1)
  base.star=2
  return true
}
function melt(team,recipe){
  if(!smelts(team).includes(recipe)) return false
  team.front=forgePreview(team,recipe).row
  return true
}
function openingTeam(){
  return {front:[null,piece('Guard'),piece('Smith'),piece('Patcher'),null],
    hand:['Guard','Drifter','Cinder'].map(n=>piece(n)),back:Array(5).fill(false)}
}

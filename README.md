# Starforge Tavern · 星炉酒馆

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/lichuhao544-a11y/starforge-tavern/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/lichuhao544-a11y/starforge-tavern/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Your third Guard can earn a second star or go into the furnace. A Kilnkeeper can turn a fight with a double strike, but melting your pair opens a lane and can break two bonds.

![Guard and Smith at the mouth of the forge](screenshots/01-forge.jpg)

## Play offline

Download the repository, extract it, then open **game/index.html** in desktop Chrome. No server, installation or connection is needed. Click **Enter Tavern**, then buy the Guard on the left of the shop. Both choices are live.

- Buy into your hand. Click a card, then a lane to deploy it. Select a deployed unit to move, swap, recall or sell. Buy XP twice to add a crew slot.
- The coin is cost. The sword is attack and the heart is health. Hover for guilds and abilities. Two guild members activate their bonus. A blue bar means the next strike casts.
- Deploy one copy and keep two in hand for a two-star unit with double base stats. Forging uses two one-star units on the table. If one is ready to star up, the newest matching reserve goes into the furnace and the veteran returns to hand.
- Set Cinder behind a lane to cancel an attack and deal 4 damage. Each trap lasts one battle.
- Battle runs six exchanges or ends early at zero HP. An open lane hits the captain for 1 damage, or 2 at 5+ attack. At the bell, the stronger surviving crew by attack, health and armor deals 5. A tie deals 2 to both captains. You lose if both reach zero.
- Surviving rivals play from their visible reserve when they have a free lane or a replaceable recruit. Units recover each round. A victory heals 5 captain HP. Save gold for interest and chain wins for extra income.

Tab and Enter operate buttons. B starts battle, F previews a forge, Esc backs out and M toggles sound. The same decisions reproduce the same campaign from seed 1218.

## The forge book

[The roster](game/roster.js) contains 12 units including the 3 fusion results, 3 rivals and 1 trap in a single campaign. All fusions reduce the deployed count by one. Each result belongs to Alloy instead of its ingredients' guilds.

| Ingredients | Result | Full mana | What you give up |
| --- | --- | --- | --- |
| Guard + Smith | Kilnkeeper 6/11 | Double strike and 3 armor | Ward and Ember contributors, a possible two-star Guard |
| Drifter + Piper | Windchime 4/9 | Crew gains 2 attack | Two Gale contributors, a Ward contributor and Drifter's double strike |
| Anchor + Carver | Sunhook 7/8 | Drain up to 5 health | Ward and Ember contributors and Anchor's crew armor |

## Build the competition dossier

With Node 22.18 or later, run the following from the repository root in PowerShell.

```powershell
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

The entrypoint packages the static files and four unedited browser screenshots using the supplied make.fun vendor file. The game itself uses classic scripts, procedural SVG artwork and synthesized audio. MIT licensed.

<sub>Built for [make.fun](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)</sub>

# STARFORGE TAVERN: star up and keep both bonds — or forge, strike twice, and leave a lane empty: 18 units, 6 fusions, 6 rivals, 3 traps

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/lichuhao544-a11y/starforge-tavern/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/lichuhao544-a11y/starforge-tavern/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**STAR UP: keep both bonds** vs **FORGE: strike twice, break both bonds, leave a lane empty.**

![Guard and Smith forge tradeoff comparison](screenshots/01-forge.jpg)

## Play offline

Download the repository, extract it, then open **game/index.html** in desktop Chrome. No server, installation or connection is needed. Click **Enter Tavern**, then follow the 3-step round-1 guide: buy the Guard on the left of the shop to open the live comparison between starring up Guard (keeping Ward + Ember) and forging Kilnkeeper (breaking both bonds and vacating Lane 3).

- Buy from the **SHOP** into **YOUR HAND** (hand cards show base stats; board cards tag active bond bonuses such as `+2 HP Ward` or `+1 ATK Ember`). Click a card, then a lane to deploy. Click a deployed unit to move, swap, recall or sell. Buy XP twice to expand your crew slot cap up to 5.
- Two members of the same guild activate their bond: **Ward** (+2 HP), **Ember** (+1 ATK), **Gale** (+45 mana), **Alloy** (+3 HP).
- **Star up**: one copy on board plus two in hand upgrades to `★★` with double base stats and keeps all bonds intact.
- **Forge**: melts two `★` board ingredients into one **Alloy** unit, gaining a stronger full-mana skill while breaking their original guild bonds (`bondLoss`) and vacating 1 lane (`laneVacated`).
- **3 Rear Traps** (single battle use): **Cinder** (cancel first strike & deal 4), **Frostpin** (zero attacker mana & deal 3), **Spikewire** (deal 3, strip 2 armor & -1 ATK).
- **Auto Duel**: up to 6 simultaneous clashes per round. Open lanes deal 1 captain damage (2 at 5+ ATK). At the bell, the stronger surviving board deals 5 (tie 2). Captain damage per round is hard-capped at **8** (`CAPTAIN_ROUND_DAMAGE_CAP = 8`). Beat all 6 rivals to win; each rival victory heals 5 HP.

Keyboard shortcuts: `Tab` + `Enter` operate buttons, `B` starts battle, `F` opens forge preview, `Esc` backs out, `M` toggles sound. Seed `1218` makes runs deterministic.

## Forge rules (6 named recipes)

[game/roster.js](game/roster.js) defines 18 units (12 base + 6 Alloy fusions), 6 named forge rules, 3 traps and 6 rivals; [game/forge.js](game/forge.js) enforces `bondLoss`, `laneVacated`, and `compareStarUpVsForge`.

| Rule | Ingredients | Result | Full-mana skill | Bonds lost & lane cost |
| --- | --- | --- | --- | --- |
| `FORGE_KILNKEEPER` | Guard + Smith | Kilnkeeper 6/11 | Strike twice & gain 3 armor | Ward, Ember · vacate 1 lane |
| `FORGE_WINDCHIME` | Drifter + Piper | Windchime 4/9 | Crew gains +2 ATK | Gale, Ward · vacate 1 lane |
| `FORGE_SUNHOOK` | Anchor + Carver | Sunhook 7/8 | Drain 5 HP in lane | Ward, Ember · vacate 1 lane |
| `FORGE_VORTEX` | Siphon + Scout | Vortex 5/10 | Drain 45 mana & deal 2 to rival HP | Gale, Ward · vacate 1 lane |
| `FORGE_HEARTH` | Patcher + Brazier | Hearth 5/12 | Heal crew 3 & gain 2 armor | Ward, Ember · vacate 1 lane |
| `FORGE_FLARE` | Wick + Bellows | Flare 7/7 | Strike for +5 & allies +30 mana | Ember, Gale · vacate 1 lane |

## 6 rivals that change your plan

| Rival | Archetype | What it forces you to change |
| --- | --- | --- |
| **Miso** | Balanced Opener | Make the opening Guard `★★` vs Kilnkeeper forge tradeoff and fill any vacated lane. |
| **Siphon** | Mana Drain | Drains 30 mana every second clash and runs Siphon + Frostpin; forces early high-base Alloy forging or moving casters off drain lanes. |
| **Bramble** | Trap Chain | Chains 3 rear traps and resets Spikewire onto your highest-ATK lane; forces lane swaps so tanks clear traps before carries attack. |
| **Clove** | Armor Line | Stacks Ward armor and Patcher heals behind Cinder; forces crew expansion, 2-star scaling or burst forging. |
| **Gild** | Tempo Rush | Gains +1 crew ATK if you hoard 10+ gold and swaps in heavy reserves; forces spending gold now instead of saving for interest. |
| **Soot** | Alloy Master | Dual Alloy bosses (Sunhook + Kilnkeeper) with Cinder & Frostpin; forces full-board lane counterplay and traps. |

## Build the competition dossier

With Node 22.18 or later, run from the repository root in PowerShell:

```powershell
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

The entrypoint packages `game/` and four unedited offline browser screenshots using the unchanged `vendor/makefun-game.ts`. MIT licensed.

<sub>Built for [make.fun](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)</sub>

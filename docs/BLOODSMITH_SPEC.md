# Class Game Design Document: The Ironclad Reaver

*Note: All numerical values, percentages, and timers throughout this specification represent baseline tuning targets designed for a swarm-heavy, auto-attacking action RPG and should be adjusted based on enemy density and stage pacing.*

---

## 1. Class Identity & Core Combat Loop

*   **Archetype:** Aggressive Mid-Close Range Melee Juggernaut / Risk-Reward Berserker
*   **Visual Theme:** Heavy latticework iron plate built around a glowing brass-and-bone **Blood Furnace** grafted into the chest. Rather than carrying static steel weapons, the Reaver vents pressurized, iron-rich blood that flash-cools into jagged crimson crystal hammers, saws, lances, and spiked plating.

### Primary Input & Locomotion Philosophy
Because basic attacks trigger automatically upon approaching enemies, **movement is the primary combat verb**. The player steers the Reaver around and through monster packs while managing three active buttons (**Slot 1 Initiate Rite**, **Slot 2 Core Combat Rite**, and **Slot 3 Ultimate Surge Rite**). 
*   **No Animation Root Lock on Core Skills:** Slot 2 Rites cast seamlessly while moving so players keep kiting, circling, and weaving without breaking their auto-attack rhythm.
*   **The Yo-Yo Health Economy:** Players deliberately spend their own Health ($HP$) to cast Slot 1 and Slot 2 Rites. Dropping to lower $HP$ accelerates auto-attack speed and charges the **Surge** meter, which fuels a high-impact Slot 3 Ultimate to stabilize, shield, or wipe the screen.

---

## 2. Core Systems, Resources & Math Architecture

### 2.1 Health ($HP$) & Self-Sacrifice Rules
*   **Current $HP$ vs. Max $HP$ Costs:** Most Rites cost a percentage of **Current $HP$** rather than Maximum $HP$. Spending $15\%$ Current $HP$ hurts substantially when full ($150\text{ HP}$ spent out of $1,000$), but costs very little when low ($30\text{ HP}$ spent out of $200$). This naturally creates a soft cushion at low health while making careless spamming at full health visibly chunk the health bar.
*   **The $1\text{ HP}$ Casting Floor:** Self-inflicted $HP$ costs from Rites or Passives cap at leaving the player with **$1\text{ HP}$**. A player at $5\text{ HP}$ can still cast a Rite—spending $4\text{ HP}$—without self-destructing, though any stray enemy hit at that moment proves lethal.
*   **Bypassing Shields:** Self-inflicted Rite $HP$ costs deduct directly from **$HP$**, bypassing **Iron Shield**. This allows players to maintain an external defensive shield while still manipulating their actual $HP$ pool for Low-Life bonuses and Surge generation.

### 2.2 Auto-Attack: *Rending Cleave*
*   **Trigger Condition:** Fires automatically whenever at least one hostile target enters the **$2.8\text{-meter}$** melee engagement radius, oriented toward the nearest enemy (or weighted toward movement direction when surrounded).
*   **Hitbox & Cleave:** $140^\circ$ forward arc hitting up to **6 enemies** per swing (uncapped against minor swarm fodder if performance permits).
*   **Base Cadence:** $1.25$ attacks per second ($0.8\text{s}$ base swing cycle).
*   **On-Hit Effects:**
    1. Deals **$100\%$ Weapon/Base Physical Damage**.
    2. Applies **1 stack of Bleed** per hit.
    3. Restores **$0.8\%$ Max $HP$** (or a flat scaled equivalent) for the first target hit, plus **$0.3\%$ Max $HP$** for each additional target struck in the same swing (capped at $2.0\%$ Max $HP$ healed per swing).

### 2.3 Innate Class Trait: *Blood Furnace* & The Surge Meter
*   **Dynamic Attack Speed Curve:** For every **$1\%$ of Missing $HP$**, the Reaver gains **$+0.8\%$ Auto-Attack Speed**.
    *   *At Full $HP$ ($0\%$ missing):* $+0\%$ bonus speed ($1.25\text{ swings/sec}$).
    *   *At Half $HP$ ($50\%$ missing):* $+40\%$ bonus speed ($1.75\text{ swings/sec}$).
    *   *At $15\%$ $HP$ ($85\%$ missing):* $+68\%$ bonus speed ($2.10\text{ swings/sec}$).
*   **Surge Resource ($0$ to $100$ Surge):** Replaces mana and traditional Ultimate cooldowns.
    *   **Generation Formula:** Every **$1\%$ of Max $HP$** spent on Rite costs generates **$2.2\text{ Surge}$**. 
        $$\text{Surge Gained} = \left(\frac{\text{HP Spent}}{\text{Max HP}} \times 100\right) \times 2.2$$
        *(Example: Spending $150\text{ HP}$ when Max $HP$ is $1,000$ equals $15\%$ Max $HP$ spent, generating $33\text{ Surge}$).*
    *   **Taking Enemy Damage:** Losing $HP$ to enemy attacks generates **$0.5\text{ Surge}$** per $1\%$ Max $HP$ lost (preventing passive face-tanking from outperforming active skill usage).
    *   **Minimum Surge Floor at Low $HP$:** Because Current-$HP$ costs shrink at low life, casting any $HP$-costing Rite generates a minimum floor of **$8\text{ Surge}$** per cast (or **$3\text{ Surge/sec}$** for toggles), preventing Surge generation from stalling near $1\text{ HP}$.
    *   **Out-of-Combat Decay:** After $6\text{ seconds}$ without dealing, taking, or spending $HP$, Surge decays at **$5\text{ Surge/sec}$**.
    *   **Active Ultimate Lock:** While a duration-based Slot 3 Ultimate is actively running, Surge generation pauses until the Ultimate state ends (unless modified by specific passives).

### 2.4 Shared Status Effects & Pickups
*   **Bleed (Debuff):**
    *   *Base Cap:* Up to **5 stacks** per enemy.
    *   *Duration & Tick Rate:* Each application refreshes stack duration to **$4.0\text{ seconds}$**, ticking every **$0.5\text{ seconds}$**.
    *   *Damage:* Each stack deals **$12\%$ Base Physical Damage per second** ($60\%$ per second at 5 stacks).
*   **Iron Shield (Defensive Barrier):**
    *   *Behavior:* Absorbs incoming enemy damage before $HP$ is reduced.
    *   *Cap & Decay:* Caps at **$100\%$ of Max $HP$** by default (save for specific Ultimate overrides like *Iron Maiden Monolith*). Decays at **$10\%$ of current shield value per second** after $4\text{ seconds}$ without gaining fresh shield.
*   **Blood Orb (Battlefield Pickup):**
    *   *Behavior:* Crimson globules dropped by specific Rites and Passives; persist on the ground for **$10\text{ seconds}$**.
    *   *Base Pickup Radius:* **$2.5\text{ meters}$** (vacuums smoothly into the player once triggered).
    *   *Restoration:* Restores **$5\%$ Max $HP$** and grants **$5\text{ Surge}$**.

---

## 3. Slot 1: Initiate & Positioning Rites (Select 1 of 6)

Slot 1 defines locomotion, crowd clustering, and hazard evasion.

### 1.1 Crimson Rush *(Balanced Dive & Cluster)*
*   **Cost:** $10\%$ Current $HP$ | **Cooldown:** $4.0\text{s}$
*   **Execution:** Dash **$6.5\text{ meters}$** over $0.25\text{s}$ in the current movement vector as untargetable red mist, ignoring unit collision and ground hazards (excluding arena walls).
*   **Payload:** Every enemy passed through takes **$90\%$ Base Damage** and receives **2 Bleed stacks**. Upon arrival, barbed blood-tethers snap out in a **$3.5\text{-meter}$ radius**, pulling non-boss enemies **$1.8\text{ meters}$** inward toward the Reaver's stopping point.
*   **Edge Cases:** Bosses and CC-immune elites ignore the pull displacement but still take tether impact damage and Bleed stacks.

### 1.2 Arterial Hook *(Single-Target Gap Closer / Yank)*
*   **Cost:** $8\%$ Current $HP$ | **Cooldown:** $5.0\text{s}$
*   **Execution:** Fires a fast blood-chain projectile up to **$9.0\text{ meters}$** in the movement direction (auto-snapping within a $25^\circ$ cone toward the highest-tier target).
*   **Weight-Class Branching:**
    *   *Against Bosses or Heavy Elites:* Reels the **Reaver** directly to melee range of the target at high speed, granting an **Iron Shield equal to $12\%$ Max $HP$** for $3\text{s}$ upon arrival.
    *   *Against Standard/Light Enemies:* Pierces the primary target and up to 3 nearby monsters within $2.5\text{ meters}$ of it, yanking the entire cluster straight in front of the Reaver and granting **$8\%$ Max $HP$ as Iron Shield**.
*   **Edge Cases:** Whiffing the hook against empty air refunds half the cooldown ($2.5\text{s}$) without granting the shield, though the $HP$ cost remains spent (still generating Surge).

### 1.3 Boiling Stride *(Continuous Kiting Toggle)*
*   **Cost:** $4\%$ Current $HP$ per second (ticking $2\%$ every $0.5\text{s}$) | **Cooldown:** $1.0\text{s}$ re-toggle lockout
*   **Execution:** Toggleable state. While active, grants **$+35\%$ Movement Speed**, unit-collision phasing, and leaves a **$2.0\text{-meter}$ wide** boiling blood wake behind the Reaver that lingers for **$2.5\text{ seconds}$**.
*   **Payload:** Enemies standing in the wake take **$45\%$ Base Damage every $0.5\text{s}$**, move **$25\%$ slower**, and gain **1 Bleed stack per second**.
*   **Edge Cases:** Automatically toggles off if the player drops below **$5\%$ Max $HP$** so players do not accidentally hover at $1\text{ HP}$ indefinitely without noticing.

### 1.4 Meteoric Drop *(I-Frame Dodge & Low-Life Slam)*
*   **Cost:** $15\%$ Current $HP$ | **Cooldown:** $6.0\text{s}$
*   **Execution:** The Reaver vaults off-screen for **$0.6\text{ seconds}$** (becoming untargetable and immune to ground telegraphs), during which the player steers a targeting reticle at $+25\%$ move speed before crashing down.
*   **Payload:** Deals **$160\%$ Base Damage** in a **$4.0\text{-meter}$ impact radius** and stuns non-boss enemies for **$1.0\text{ second}$**. Impact damage scales up by **$+1\%$ multiplicatively for every $1\%$ Missing $HP$** calculated at the moment of takeoff (up to $+99\%$ bonus damage).

### 1.5 Sanguine Blink *(Decoy & Escape)*
*   **Cost:** $12\%$ Current $HP$ | **Cooldown:** $5.0\text{s}$
*   **Execution:** Instantaneous **$5.5\text{-meter}$** blink across obstacles/enemies. Spawns a coagulated **Blood Effigy** at the departure point with $HP$ equal to **$30\%$ of the Reaver's Max $HP$**, lasting up to **$3.0\text{ seconds}$**.
*   **Payload:** The Effigy emits a **$5.0\text{-meter}$ taunt pulse** drawing aggro from standard monsters. When killed or expired, it shatters in a **$4.5\text{-meter}$ burst** for **$140\%$ Base Damage** and applies **3 Bleed stacks**.

### 1.6 Juggernaut Charge *(Armored Plow & Shield Builder)*
*   **Cost:** $10\%$ Current $HP$ | **Cooldown:** $5.5\text{s}$
*   **Execution:** Unstoppable **$1.2\text{-second}$** armored sprint at **$+60\%$ move speed** with wide turn-steering. Grants crowd-control immunity during the dash.
*   **Payload:** Shoves standard monsters aside and drags caught targets forward for **$110\%$ Base Damage**, ending in a shoulder check. Grants **$3\%$ Max $HP$ as Iron Shield** per unique enemy hit during the charge (capped at **$30\%$ Max $HP$** shield per cast).

---

## 4. Slot 2: Core Combat & Sustain Rites (Select 1 of 6)

Slot 2 skills fire instantaneously on an upper-body/VFX animation layer **without halting movement or resetting the Auto-Attack swing timer**.

### 2.1 Hematite Nova *(360° Pack Rupture & Burst Heal)*
*   **Cost:** $15\%$ Current $HP$ | **Cooldown:** $2.5\text{s}$
*   **Execution:** Jagged red spikes erupt in a **$3.8\text{-meter}$ $360^\circ$ ring** around the Reaver while walking, dealing **$120\%$ Base Damage** and applying light outward knockback ($0.8\text{m}$).
*   **Bleed Synergy & Sustain:** Against enemies with at least **1 Bleed stack**, triggers a secondary crimson burst for **$+45\%$ Base Damage** (without consuming their Bleed stacks) and heals the Reaver for **$2.5\%$ Max $HP$ per Bleeding enemy hit** (healing capped at **$20\%$ Max $HP$** per cast, achieved at 8 Bleeding targets).

### 2.2 Whirling Sawblades *(Orbiting Blender & Steady Leech)*
*   **Cost:** $12\%$ Current $HP$ | **Cooldown:** $6.0\text{s}$
*   **Execution:** Forges **3 crystallized blood-saws** that orbit at a **$2.6\text{-meter}$ radius** (matching melee auto-attack range) for **$4.0\text{ seconds}$**, completing $1.5$ rotations per second.
*   **Payload:** Each blade contact deals **$35\%$ Base Damage**, has a **$50\%$ chance to apply 1 Bleed stack**, and leeches **$0.4\%$ Max $HP$** per hit (capped at **$3\%$ Max $HP$ healed per second** across dense packs).

### 2.3 Exsanguinate Pulse *(DoT Detonator & Orb Factory)*
*   **Cost:** $10\%$ Current $HP$ | **Cooldown:** $4.0\text{s}$
*   **Execution:** Emits a **$5.0\text{-meter}$ vacuum shockwave** around the Reaver.
*   **Payload:** Strips **all active Bleed stacks** from affected enemies, immediately dealing **$150\%$ of the remaining total Bleed damage** they would have suffered over their remaining duration as a single burst hit.
*   **Orb Payout:** Every enemy killed directly by *Exsanguinate Pulse* (or within $0.5\text{s}$ of being stripped) spawns a **Blood Orb** (capped at 5 orbs per cast).

### 2.4 Iron Carapace *($HP$-to-Barrier Conversion & Thorns)*
*   **Cost:** $20\%$ Current $HP$ | **Cooldown:** $7.0\text{s}$
*   **Execution:** Condenses sacrificed blood into floating crimson armor plates for **$5.0\text{ seconds}$**.
*   **Payload:** Immediately grants an **Iron Shield equal to $200\%$ of the exact $HP$ sacrificed** (with a minimum floor shield of **$15\%$ Max $HP$** when cast at critically low life). While this specific shield persists, melee and close-range attackers take **$80\%$ Base Damage as Thorns** per hit (internal cooldown of $0.25\text{s}$ per attacker).

### 2.5 Heart-Seeker Lance *(Low-Life Piercing Railgun)*
*   **Cost:** $12\%$ Current $HP$ | **Cooldown:** $2.0\text{s}$
*   **Execution:** Fires a high-velocity **$10.0\text{-meter}$** spike of compressed gore ($0.8\text{m}$ width) along the Reaver's aim/movement vector, piercing all enemies in a line for **$175\%$ Base Damage**.
*   **Low-Life Execution Bonus:** If cast while the Reaver is **below $40\%$ Max $HP$**, the lance automatically **Critically Strikes** (base $175\%$ crit multiplier) and refunds **$0.5\text{ seconds}$** of cooldown if it hits an Elite or Boss.

### 2.6 Parasitic Tether *(Multi-Target Drain & Damage Split)*
*   **Cost:** $10\%$ Current $HP$ | **Cooldown:** $5.0\text{s}$
*   **Execution:** Latches elastic blood-tendrils onto up to **5 closest enemies** within **$5.5\text{ meters}$** for **$4.0\text{ seconds}$** (tethers snap only if targets exceed $8.0\text{ meters}$).
*   **Payload:** Drains **$40\%$ Base Damage per second** from each tethered foe, healing the Reaver for **$1.0\%$ Max $HP$ per second per active tether** (up to $5\%$ Max $HP$/sec). Additionally, **$30\%$ of incoming damage** taken by the Reaver is redirected evenly across active tethered enemies before hitting Iron Shield or $HP$.

---

## 5. Slot 3: Ultimate Surge Rites (Select 1 of 6)

Slot 3 Rites require **100 Surge** ($0\text{ HP}$ base cost) and consume 100 Surge on activation.

### 3.1 Overdrive Furnace *(Classic Comeback & Whirlwind Transformation)*
*   **Type:** Instant Blast + $8.0\text{s}$ Transformation
*   **On Cast:** Vents scalding crimson steam in a **$5.0\text{-meter}$ blast** for **$150\%$ Base Damage**, instantly healing **$50\%$ Max $HP$** and granting **$5\%$ Max $HP$ as Iron Shield per enemy hit** (up to $40\%$ Max $HP$).
*   **Active State ($8.0\text{s}$):**
    1. *Rending Cleave* expands into a **$360^\circ$ whirlwind** with **$4.5\text{-meter}$ radius**.
    2. Movement Speed increases by **$+30\%$**.
    3. Slot 1 and Slot 2 Rites cost **$0\text{ HP}$** to cast.

### 3.2 Iron Maiden Monolith *(Unbreakable Fortress)*
*   **Type:** $10.0\text{s}$ Juggernaut Transformation
*   **On Cast:** Encases the Reaver in towering spiked plate, granting an **Iron Shield equal to $300\%$ of Max $HP$** (temporarily overriding the standard $100\%$ shield cap).
*   **Active State ($10.0\text{s}$):**
    1. The Reaver's $HP$ cannot be reduced below **$1\text{ HP}$** by any damage source.
    2. Whenever the Reaver's Iron Shield absorbs cumulative damage equal to **$25\%$ Max $HP$** (or once every $1.2\text{s}$ under sustained fire), the armor emits a **$4.5\text{-meter}$ shockwave** dealing **$140\%$ Base Damage** and applying **2 Bleed stacks**.

### 3.3 Crimson Monsoon *(Screen-Wide Bleed Storm)*
*   **Type:** $6.0\text{s}$ Mobile Arena Storm
*   **On Cast & Active State:** Summons a **$9.0\text{-meter}$ radius** downpour of razor-sharp blood centered on the Reaver that moves with them for **$6.0\text{ seconds}$**.
*   **Payload:** Ticks every **$0.5\text{ seconds}$** for **$45\%$ Base Damage** and applies **2 Bleed stacks** per tick, rapidly saturating the screen at maximum Bleed stacks. Any Bleeding enemy that dies inside the Monsoon detonates in a **$2.5\text{-meter}$ corpse explosion** dealing **$110\%$ Base Damage** to neighboring foes.

### 3.4 Avatar of Hunger *(Low-Life Berserker Lock)*
*   **Type:** $8.0\text{s}$ High-Risk Transformation
*   **On Cast:** Deliberately heals **$0\text{ HP}$**. Instead, **freezes the Reaver's current $HP$ value** for $8.0\text{ seconds}$—incoming damage is absorbed by a ghostly crimson ward up to **$150\%$ Max $HP$** (breaking early if that damage cap is exceeded), while heals and Rite costs pause $HP$ movement so all **Low-Life multipliers remain locked at peak strength**.
*   **Active State ($8.0\text{s}$):** Doubles total **Auto-Attack Speed** (multiplicative) and projects giant phantom blood-claws on every swing that extend reach to **$5.0\text{ meters}$**.

### 3.5 Crucifixion Field *(Mass Crowd Lock & Shared Damage Link)*
*   **Type:** Instant Zone Control ($6.0\text{s}$ Link Duration)
*   **On Cast:** Erupts hematite spires beneath up to **15 enemies** within a **$10.0\text{-meter}$ radius** (prioritizing Elites/Bosses first).
*   **Payload:** Deals **$180\%$ Base Damage**, **roots/pins** standard enemies for **$4.0\text{ seconds}$** (slows Bosses by $40\%$), and links all impaled targets via crimson ley-lines for **$6.0\text{ seconds}$**. Whenever any linked enemy takes direct damage from the Reaver, **$35\%$ of that post-mitigation damage echoes** as bonus true/physical damage to every other linked enemy (echoed damage does not trigger recursive echoes).

### 3.6 Hearth-Heart Detonation *(Thermal All-In Nuke)*
*   **Type:** Instant Screen Nuke + Rapid Recovery
*   **On Cast:** Consumes **100 Surge** AND forcefully vents the Reaver down to **$15\%$ Max $HP$** (if already at or below $15\%$ $HP$, no extra $HP$ is lost).
*   **Payload:** Unleashes a **$10.0\text{-meter}$ thermal shockwave** dealing **$450\%$ Base Damage**, plus an additional **$+5\%$ Base Damage for every $1\%$ of Max $HP$ vented** during activation (up to $+425\%$ extra scaling when cast from full health, totaling **$875\%$ Base Damage**).
*   **Aftermath:** Grants **$1.0\text{ second}$ of brief invulnerability** on detonation, followed by rapid furnace recovery restoring **$15\%$ Max $HP$ per second over $4.0\text{ seconds}$** ($60\%$ total recovery).

---

## 6. Passive System Architecture (Equip 4 of 24)

Players equip up to **4 Passives** simultaneously across four thematic 6-node families. Additive damage modifiers sum into a common bucket before multiplying against critical strike and vulnerability buckets.

### Family A: Bleed & Hemorrhage

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **A1. Serrated Veins** | Increases maximum **Bleed** stack limit on enemies from **5 to 8** (raising peak base Bleed DoT from $60\%$ to $96\%$ Base Damage/sec). |
| **A2. Gushing Wounds** | Enemies affected by at least 1 Bleed stack move **$20\%$ slower** and take **$+15\%$ increased damage** from *Rending Cleave* Auto-Attacks. |
| **A3. Red Domino** | When a Bleeding enemy dies, its current Bleed stack count transfers to the closest enemy within **$4.0\text{ meters}$** that is below max Bleed stacks (prioritizing unbled targets). |
| **A4. Taste of Iron** | Grants **$+3\%$ Movement Speed** for each Bleeding enemy within **$4.0\text{ meters}$**, stacking up to **10 enemies ($+30\%$ Move Speed)**. |
| **A5. Coagulated Shrapnel** | Bleed damage ticks can Critically Strike. Bleed Crit Chance equals **$0.5\%$ per $1\%$ of the Reaver's Missing $HP$** (up to $\sim 49.5\%$ Crit Chance at $1\text{ HP}$) at a $150\%$ Crit Damage multiplier. |
| **A6. Crimson Harvest** | Tracks global Bleed ticks inflicted by the Reaver; every **15th tick** spawns a **Blood Orb** near the damaged enemy (internal cooldown of **$1.0\text{s}$** between orb spawns to prevent frame/healing floods in massive swarms). |

### Family B: Low-Life & High Risk

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **B1. Death’s Doorstep** | While at or below **$35\%$ Max $HP$**, increases Auto-Attack and Rite damage dealt by **$+40\%$** (additive bucket). |
| **B2. Sealed Vessel** | Reserves/locks **$50\%$ of Max $HP$** (capping Current $HP$ at $50\%$ of total Max $HP$, permanently registering the Reaver as having at least **$50\%$ Missing $HP$**). The reserved $50\%$ becomes a permanent baseline **Iron Shield** capacity that regenerates at **$8\%$ Max $HP$/sec** after $3\text{s}$ without taking enemy hits. |
| **B3. Adrenaline Boil** | While at or below **$40\%$ Max $HP$**, active cooldowns on Slot 1 and Slot 2 Rites tick down **$50\%$ faster** ($1.5\text{s}$ of cooldown recovered per real second). |
| **B4. Emergency Valve** | Taking damage that would reduce $HP$ to $0$ instead clamps $HP$ at **$1$**, grants **$1.5\text{ seconds}$ of damage immunity**, knocks back nearby foes, and immediately adds **50 Surge**. **$60\text{-second}$ internal cooldown.** |
| **B5. Desperate Cleave** | *Rending Cleave* radius scales upward linearly with Missing $HP$, gaining up to **$+60\%$ reach** (from $2.8\text{m}$ up to $\sim 4.5\text{m}$) as $HP$ approaches $1$. |
| **B6. Glass Furnace** | Increases $HP$ costs of Slot 1 and Slot 2 Rites by **$+25\%$ multiplicatively** (e.g., a $12\%$ cost becomes $15\%$), increasing Surge gained per cast proportionally and granting **$+35\%$ Rite Damage**. |

### Family C: Iron Shield & Juggernaut

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **C1. Calcified Clots** | Whenever healing from Auto-Attacks, Rites, or Blood Orbs exceeds current Max $HP$ (or the $50\%$ cap under *Sealed Vessel*), **$50\%$ of the excess healing** converts into **Iron Shield**. |
| **C2. Razor Plate** | While the Reaver holds at least **1 point of Iron Shield**, enemies striking the Reaver take **$55\%$ Base Damage as Thorns** and receive **2 Bleed stacks** ($0.3\text{s}$ internal cooldown per attacker). |
| **C3. Heavy Momentum** | Grants immunity to Stun, Knockback, and Slow while **Iron Shield** holds. Moving into enemies while shielded deals **$30\%$ Base Damage** once per second per target. |
| **C4. Slag Shatter** | When an active **Iron Shield** is depleted to $0$ by enemy damage (does not trigger from passive out-of-combat shield decay), it detonates in a **$4.0\text{-meter}$ burst** dealing **$130\%$ Base Damage**, knocking enemies back, and granting **15 Surge**. ($2.0\text{s}$ internal cooldown). |
| **C5. Tempered Blood** | Spending $HP$ to cast a Slot 1 or Slot 2 Rite grants **$25\%$ Incoming Damage Reduction** for **$2.0\text{ seconds}$** (refreshes duration on subsequent casts). |
| **C6. Anvil Heart** | Increases all **Iron Shield** generation values by **$+30\%$ multiplicatively**, at the penalty of **$-10\%$ Base Movement Speed**. |

### Family D: Furnace, Surge & Auto-Attack

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **D1. Piston Rhythm** | Every **4th Auto-Attack swing** unleashes an empowered crimson arc ($+30\%$ wider, **$160\%$ Base Damage**) that consumes **$2\%$ Current $HP$** and generates **4 Surge**. |
| **D2. Siphon Magnet** | Doubles **Blood Orb** pickup vacuum radius (from $2.5\text{m}$ to **$5.0\text{m}$**). Collecting a Blood Orb reduces remaining Slot 1 and Slot 2 cooldowns by **$0.5\text{ seconds}$**. |
| **D3. Over-Pressurized** | Raises Maximum Surge storage cap from **100 to 125** (even during Ultimate lock windows if gained via flat triggers). Casting a Slot 3 Ultimate still consumes exactly **100 Surge**, leaving up to **25 Surge** banked toward the next cycle. |
| **D4. Steam Venting** | Casting any $HP$-costing Rite (or once per second while *Boiling Stride* is active) emits a **$3.0\text{-meter}$ steam puff** dealing **$65\%$ Base Damage**. |
| **D5. Blood Frenzy** | Landing a takedown on an Elite or Boss grants the **Blood Frenzy** buff for **$5.0\text{ seconds}$**, reducing Slot 1 and Slot 2 $HP$ costs to **$0$** while still awarding their minimum **8 Surge** per cast. |
| **D6. Endless Fuel** | Disables natural passive background $HP$/sec regeneration, in exchange for **$+50\%$ multiplicative healing received** from Auto-Attacks, Rites, and Blood Orbs. |

---

## 7. System Interaction & Edge-Case Resolution Matrix

When implementing state logic in code, several cross-system combinations require explicit precedence rules so builds feel rewarding without causing infinite loops or accidental soft-locks.

| Interaction Scenario | Resolution Rule for Implementation |
| :--- | :--- |
| **Sealed Vessel (B2) + Calcified Clots (C1)** | Because Current $HP$ caps at $50\%$ of Max $HP$ under *Sealed Vessel*, any healing gained while sitting at $50\%$ $HP$ counts as overhealing and converts at $50\%$ efficiency into **Iron Shield** (up to the $100\%$ Max $HP$ total shield cap). |
| **Sealed Vessel (B2) + Hearth-Heart Detonation (3.6)** | *Hearth-Heart Detonation* vents the Reaver from up to $50\%$ $HP$ down to $15\%$ $HP$ ($35\%$ Max $HP$ vented $\rightarrow +175\%$ bonus scaling). The post-blast $60\%$ regeneration heals $HP$ back to the $50\%$ cap, and spills the remaining $25\%$ into Iron Shield if *Calcified Clots* is equipped. |
| **0-$HP$-Cost Windows (3.1 Overdrive / D5 Blood Frenzy)** | When a Rite's $HP$ cost is temporarily set to **$0$**, it does not trigger *Tempered Blood (C5)* or *Steam Venting (D4)* unless $HP$ was actually deducted, and generates **$0\text{ Surge}$** during *Overdrive Furnace* (or the flat $8\text{ Surge}$ bonus under *Blood Frenzy*). |
| **Avatar of Hunger (3.4) $HP$ Freeze** | While $HP$ is frozen for $8\text{s}$, Rite casts cost **$0\text{ HP}$** and heals do not raise $HP$ (though *Calcified Clots* can still convert healing into extra Iron Shield). Missing-$HP$ calculations check the frozen snapshot percentage for the full $8\text{ seconds}$. |
| **Exsanguinate Pulse (2.3) + Red Domino (A3)** | *Exsanguinate Pulse* snapshots and strips Bleed stacks **before** applying burst damage. Consequently, targets killed by the burst have $0$ stacks at the moment of death and do not also cascade full stacks via *Red Domino* (preventing single-button infinite chain-wipes across waves). |
| **Simultaneous Lethal Hit + Emergency Valve (B4)** | Damage calculation resolves in strict pipeline order: `Parasitic Tether redirect` $\rightarrow$ `Tempered Blood DR` $\rightarrow$ `Iron Maiden 1-HP clamp` $\rightarrow$ `Iron Shield absorption` $\rightarrow$ `HP deduction` $\rightarrow$ `Emergency Valve 1-HP clamp`. |

---

## 8. Reference Build Blueprints (QA Balancing Benchmarks)

When playtesting balance across the 216 Rite combinations, these four distinct archetypes serve as useful Upper-Bound benchmarks:

1.  **The Perpetual Low-Life Sniper:** `Meteoric Drop (1.4)` + `Heart-Seeker Lance (2.5)` + `Avatar of Hunger (3.4)` | Passives: `Sealed Vessel (B2)`, `Death's Doorstep (B1)`, `Adrenaline Boil (B3)`, `Glass Furnace (B6)`.
    *   *Loop:* Drop below $35\%$ $HP$ beneath *Sealed Vessel*'s regenerating Iron Shield to keep guaranteed Lance crits, $+40\%$ damage, and $50\%$ faster cooldowns active nearly full-time.
2.  **The Unstoppable Thorns Juggernaut:** `Juggernaut Charge (1.6)` + `Iron Carapace (2.4)` + `Iron Maiden Monolith (3.2)` | Passives: `Calcified Clots (C1)`, `Razor Plate (C2)`, `Slag Shatter (C4)`, `Anvil Heart (C6)`.
    *   *Loop:* Sacrifice chunks of $HP$ into massive multiplied shields, plow straight into dense elite packs, and trigger retaliatory Bleeds and shield-break explosions.
3.  **The Zero-Stop Kiting Harvester:** `Boiling Stride (1.3)` + `Whirling Sawblades (2.2)` + `Crimson Monsoon (3.3)` | Passives: `Gushing Wounds (A2)`, `Red Domino (A3)`, `Crimson Harvest (A6)`, `Siphon Magnet (D2)`.
    *   *Loop:* Never stop moving; weave circles around swarms while saws and boiling trails tick dozens of Bleeds per second, vacuuming a constant stream of Blood Orbs that reset Sawblade uptime.
4.  **The Yo-Yo Thermal Bomber:** `Crimson Rush (1.1)` + `Hematite Nova (2.1)` + `Hearth-Heart Detonation (3.6)` | Passives: `Piston Rhythm (D1)`, `Over-Pressurized (D3)`, `Endless Fuel (D6)`, `Emergency Valve (B4)`.
    *   *Loop:* Rapidly burn and over-heal massive swings of $HP$ inside swarms to fill 125 Surge in seconds, dropping screen-wide thermal nukes back-to-back.
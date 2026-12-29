# Class Game Design Document: The Ossuary

*Note: All numerical values, distances, percentages, and timers throughout this specification represent baseline tuning targets tailored for a top-down, landscape iPhone pixel-art action RPG and should be calibrated against your specific camera zoom, tick rate, and Strata enemy density.*

---

## 1. Class Identity, Lore & Mobile UX Philosophy

*   **Archetype:** Mid-to-Long Range Ricochet Slinger, Soul-Light Harvester & Bone-Cage Trapper
*   **Primary Weapon:** **The Reliquary Sling** — A braided sinew-and-lead liturgical sling paired with a gilded bone-reliquary strapped to the Saint’s back. Hurls inscribed **Martyr Knucklebones** and **Lead Pardon-Seals** that bank violently off monsters, dungeon walls, and planted bone stakes.
*   **World & Lore Integration (Vael & The Choir):** Before being chosen as the year's Saint and wagered upon by the Choir, Ossuaries worked the church’s ledgers and charnel vaults—collecting teeth, finger-bones, and the tiny glowing "hood-lights" of fallen pilgrims to lock inside gilded reliquaries. Sent down through the five Strata toward Osanne, the Ossuary unlatches their box: turning stolen bones into high-velocity pinball shrapnel and weaving the pinprick lights under the dead's hoods into searing, stained-glass lasers.

### Landscape iPhone Pixel-Art & Input Philosophy
1.  **Zero-Pinpoint Thumb Ergonomics:** Because the player steers continuously with their left thumb while auto-attacking, ranged skills must never demand fussy two-handed tap-targeting during a 60-monster Toll wave. Every Ossuary Rite uses **auto-banking ricochets, directional thumb-vector lobs, or self-assembling construct triangles**.
2.  **High-Contrast Pixel Readability:** Against dark Undercroft stone, fen mud, or the crimson hues of the Red Orchard, crisp **ivory bone-streaks** ($2\text{--}3\text{px}$ white/cream trails) and **amber/stained-glass Vigil-Motes** pop immediately at mobile screen scale without obscuring enemy attack telegraphs.
3.  **Solving the "Ricochet vs. Single Boss" Problem:** Traditional bounce classes suffer massive DPS loss in 1v1 boss rooms. The Ossuary solves this via **Ossuary Pillars**—destructible bone stakes planted by Rites that register as valid bounce nodes, letting players build a custom high-speed pinball alley right next to a lone **Warden**.

---

## 2. Core Systems, Resources & Math Architecture

### 2.1 Auto-Attack: *Knucklebone Ricochet*
*   **Trigger Condition:** Fires automatically whenever at least one hostile target enters the **$7.0\text{-meter}$** engagement radius. Target priority weights closest threat within a $45^\circ$ cone of current thumb-movement direction first, falling back to absolute closest hostile within $7.0\text{m}$.
*   **Base Cadence:** $1.20$ throws per second ($0.833\text{s}$ base attack cycle). Attack speed modifiers shorten the windup and sling-whirl frames proportionally while increasing projectile flight speed by $50\%$ of the attack speed bonus so fast throws never visually clutter or lag behind moving targets.
*   **Projectile & Bounce State Logic:**
    *   *Initial Velocity:* $16.0\text{ m/s}$.
    *   *Primary Hit (Bounce $0$):* Deals **$85\%$ Base Physical Damage**.
    *   *Ricochet Chain (Bounces $1 \rightarrow N$):* Base max bounces $N = 2$ (3 total hits per throw). Upon impact, queries a **$3.5\text{-meter}$ bounce-search radius** for valid targets, prioritizing:
        1. Unhit hostile enemies carrying **Splinter-Mark**.
        2. Unhit hostile enemies without **Splinter-Mark**.
        3. Active friendly **Ossuary Constructs** (*Ossuary Pillar*, *Reliquary Box*).
        4. Previously hit hostile enemies *(only permitted if an Ossuary Construct was bounced off immediately prior, enabling 2-node Boss $\leftrightarrow$ Pillar ping-ponging)*.
    *   *Ricochet Damage Curve:* By default, bounces $1\text{--}N$ deal **$70\%$ Base Physical Damage** each.
*   **Single-Target Fallback (*Vertical Splinter Rule*):** If a projectile strikes a hostile enemy and finds **zero valid bounce targets** (neither another monster nor an Ossuary Construct) within $3.5\text{m}$, the bone pops straight upward into the air and drops back onto the same target **$0.35\text{ seconds}$ later** for **$50\%$ Base Physical Damage**, counting as the final bounce for mark application.

### 2.2 Debuff System: *Splinter-Mark*
*   **Application:** The **final bounce** of every *Knucklebone Ricochet* (including a *Vertical Splinter* fallback drop), plus specific Rites, embeds a glowing bone sliver in the target, applying **1 stack of Splinter-Mark**.
*   **Stack Limit & Duration:** Stacks up to **5 times** per enemy ($N_{\text{max}} = 5$). Each new application refreshes the stack duration to **$5.0\text{ seconds}$**.
*   **Vulnerability Multiplier:** Marked enemies take **$+3\%$ increased Ranged & Construct Damage per stack** from the Ossuary (multiplicative vulnerability bucket, up to $+15\%$ at 5 stacks):
    $$\text{Mark Multiplier} = 1 + (0.03 \times \text{Stacks})$$

### 2.3 Innate Class Trait: *Hood-Light Harvest* & **Vigil-Motes**
*   **Visual Motif:** Tiny, bright $3\times3\text{px}$ golden-amber lights matching the "small lights under the hoods" of Vael's inhabitants. Collected Motes orbit smoothly in a tilted halo behind the Ossuary's hood.
*   **Harvest Triggers:**
    1.  **Death Harvest:** Any enemy dying with $\ge 1$ **Splinter-Mark** releases **1 Vigil-Mote** that vacuums instantly to the Ossuary ($100\%$ chance on Elites, $35\%$ chance on lesser swarm fodder to prevent instant cap flooding, with a guaranteed pity Mote every 4 marked fodder kills).
    2.  **Max-Stack Extraction:** Landing a final-bounce hit or Rite hit on an enemy already at **max Splinter-Mark stacks (5)** extracts **1 Vigil-Mote** directly without requiring a kill *(internal cooldown of $2.0\text{s}$ per unique target so Wardens yield steady Motes)*.
*   **Capacity & Persistence:** Base maximum capacity is **$6\text{ Vigil-Motes}$**. Orbiting duration refreshes to **$12.0\text{ seconds}$** whenever a new Mote is harvested; if 12s pass out of combat, Motes fade one by one every $1.5\text{s}$.
*   **Passive Halo Synchronized Fire:** Whenever the player casts a **Slot 2 Rite** (excluding *Leaded Glass Prism*, which consumes Motes directly for a larger payload), each currently orbiting Vigil-Mote fires a synchronized, auto-homing pinprick light-bolt at targets within $7.5\text{m}$ dealing **$15\%$ Base Holy Damage** (up to $+90\%$ free bonus damage at 6 Motes without consuming them).

### 2.4 Ultimate Resource: **Tithe** ($0$ to $100$)
Replaces mana and static Ultimate cooldowns. Represents the Choir's blood-ledger filling toward a payout.
*   **Generation Formula & Sources:**
    *   *Casting Slot 1 or Slot 2 Rites:* **$+5.0\text{ Tithe}$** on activation.
    *   *Ricochet Kinetic Gain:* **$+0.8\text{ Tithe}$** each time any projectile bounces off a **Splinter-Marked** enemy or an **Ossuary Construct** *(capped at $+6.4\text{ Tithe}$ per individual skill/attack cast)*.
    *   *Harvesting a Vigil-Mote:* **$+4.0\text{ Tithe}$** per Mote collected (including overflow Motes harvested while already at $6/6$ capacity).
*   **Out-of-Combat Decay:** After **$7.0\text{ seconds}$** without dealing or taking damage, Tithe decays at **$4.0\text{ Tithe/sec}$**.
*   **Active Ultimate Lock:** While a duration-based Slot 3 Ultimate is active on the field, Tithe generation pauses until the Ultimate expires (unless overridden by *Loaded Dice [D5]*).

### 2.5 Shared Construct Architecture: *Ossuary Pillars*
*   **Base Entity Properties:** Immobile bone-and-iron stakes/chests planted by Rites.
    *   *Collision:* Blocks enemy movement pathing (small $0.6\text{m}$ footprint so monsters funnel around rather than getting stuck) while allowing **player character movement** and **friendly projectiles** to pass/bank freely.
    *   *Durability:* Constructs are untargetable by standard fodder AI AoE, or use a hit-pip durability bar (**8 direct monster melee hits** or **$6.0\text{s}$ lifetime**, whichever ends first).
    *   *Global Construct Cap:* Maximum of **3 standard Ossuary Pillars** active simultaneously (excluding Ultimate-spawned arena pillars); planting a 4th detonates/replaces the oldest active Pillar.
    *   *Ricochet Redirection Rule:* When a friendly projectile bounces off an Ossuary Construct, its remaining bounce travel range refreshes to **$5.0\text{ meters}$**, its flight speed increases by **$+25\%$**, and it resets the "already hit" tag on the most recent hostile enemy—allowing uninterrupted **Boss $\leftrightarrow$ Pillar $\leftrightarrow$ Boss** ping-pong chains until the projectile's bounce counter reaches $0$.

---

## 3. Slot 1: Spacing, Bone-Cages & Evasion Rites (Select 1 of 6)

Slot 1 skills keep risen crowds out of melee reach while seeding the floor with bounce geometry.

### 1.1 Rib-Stake Vault *(Kiting Backflip & Bounce Node)*
*   **Cooldown:** $4.5\text{s}$ | **Cost:** $0$
*   **Execution:** Vault **$4.5\text{ meters}$** over $0.25\text{s}$ along the current thumb-movement vector (grants untargetable evasion frames during mid-air arc), driving a jagged **Ossuary Pillar** into the exact departure point for **$6.0\text{ seconds}$**.
*   **Payload:** Planting the stake deals **$80\%$ Base Physical Damage** in a **$2.2\text{-meter}$** shockwave and emanates a **$3.0\text{-meter}$ Marrow Chill aura** that slows enemy movement speed by **$30\%$**. Projectiles bouncing off this specific stake prioritize **Splinter-Marked** elites/Wardens first and gain **$+10\%$ bonus damage** on their next impact.

### 1.2 Choir’s Wager *(Shadow Dash & Lead Bear-Traps)*
*   **Cooldown:** $5.0\text{s}$ | **Cost:** $0$
*   **Execution:** Dissolve into dark parchment-shadow and dash **$5.0\text{ meters}$** forward, phasing unhindered through enemies while tossing **3 Heavy Lead Pardon-Seals** spaced evenly along your dash line (arming after $0.2\text{s}$, persisting up to **$8.0\text{ seconds}$**).
*   **Dual Trigger Payload:**
    *   *Enemy Step Trigger:* Snaps shut like jaws on the triggering monster and neighbors within $1.5\text{m}$ for **$110\%$ Base Physical Damage**, **Rooting** standard foes for **$1.5\text{ seconds}$** (slows Wardens by $35\%$) and immediately harvesting **1 Vigil-Mote**.
    *   *Ricochet Bank Trigger:* Your own projectiles can bounce off armed Seals on the floor! Bouncing off a Seal consumes it to fire a **$3.0\text{-meter}$ lead-shrapnel cone** for **$135\%$ Base Damage** and harvests **1 Vigil-Mote**.

### 1.3 Calcified Palisade *(Projectile-Splitting Bone Wall)*
*   **Cooldown:** $6.5\text{s}$ | **Cost:** $0$
*   **Execution:** Slide **$3.5\text{ meters}$** backward away from the nearest threat (or opposite thumb flick) while erupting a curved **$3.5\text{-meter}$ wide wall of fused skulls** perpendicular to your slide for **$4.5\text{ seconds}$** (absorbs up to $60\%$ of the Ossuary's Max $HP$ in enemy impacts before crumbling).
*   **Payload:** Shoves close monsters backward on eruption for **$90\%$ Base Damage** and blocks hostile chargers and enemy projectiles. **Prism Lattice Rule:** Any friendly *Knucklebone Ricochet* or Slot 2 projectile passing *through* the Palisade gains **$+1$ additional max bounce** and splits off a secondary **$40\%$ Base Damage** bone splinter toward a nearby target *(internal split cooldown of $0.25\text{s}$ per projectile ID so single boomerangs don't multiply infinitely)*.

### 1.4 Reliquary Swap *(Two-Stage Teleport & Decoy Anchor)*
*   **Cooldown:** $5.5\text{s}$ (begins ticking after second cast or expiration) | **Cost:** $0$
*   **Execution (Cast 1):** Hurl your glowing **Gilded Reliquary Box** **$6.5\text{ meters}$** in the movement direction (persists **$5.0\text{ seconds}$**). The Box acts as an indestructible **Ossuary Pillar** for ricochets and pulses warm light every $1.0\text{s}$, applying **1 Splinter-Mark** in a $2.8\text{m}$ radius.
*   **Execution (Cast 2 — Recast within $5.0\text{s}$):** Instantaneously **swap positions** with the Reliquary Box across any crowd or gap, triggering a **$3.0\text{-meter}$ bone-shatter burst** at *both* departure and arrival locations for **$125\%$ Base Holy/Physical Damage** and granting $0.4\text{s}$ of post-swap phasing. *(If never recast, the Box simply shatters in place upon expiration for $125\%$ Base Damage).*

### 1.5 Gravel-Skid *(Evasive Slide & Pocket-Dust Blind)*
*   **Cooldown:** $4.0\text{s}$ | **Cost:** $0$
*   **Execution:** Quick, low **$5.5\text{-meter}$** turf slide ($+50\%$ Dodge/Evasion during the $0.3\text{s}$ slide) that kicks a **$60^\circ$ wide, $5.0\text{-meter}$ fan of crushed martyr-bone dust** automatically aimed toward the nearest pursuing pack.
*   **Payload:** Deals **$75\%$ Base Physical Damage**, **Blinds** standard monsters for **$2.0\text{ seconds}$** ($50\%$ miss chance on attacks; reduces Warden accuracy by $20\%$), and coats every enemy in the cone with **2 stacks of Splinter-Mark**.

### 1.6 Bone-Spur Stride *(Mote-Fueled Phasing Toggle)*
*   **Cooldown:** $1.0\text{s}$ re-toggle lockout | **Cost:** Consumes **1 Vigil-Mote every $2.5\text{ seconds}$** (requires $\ge 1$ Mote to activate)
*   **Execution:** Toggleable locomotion state. Spins a razor-tight ring of finger-bones around the Ossuary's boots, granting **$+25\%$ Movement Speed** and **unit-collision phasing** through non-boss enemies.
*   **Payload:** Automatically fires **2 point-blank bone splinters per second** at the closest pursuers within $3.5\text{m}$ for **$55\%$ Base Damage** each (capable of bouncing once).
*   **Edge Cases:** Consuming a Mote via *Bone-Spur Stride* counts as spending/expiring a Mote for passives like *Refracted Sanctuary (B4)*. Automatically toggles off cleanly when Vigil-Motes reach $0$.

---

## 4. Slot 2: Ranged Trick-Shots & Mote-Spenders (Select 1 of 6)

All Slot 2 skills execute on an upper-body sling layer **while moving at $100\%$ full walk speed** without resetting the *Knucklebone Ricochet* swing timer.

### 2.1 Martyr’s Jawbone *(Wide Oval Boomerang & Mote Sweeper)*
*   **Cooldown:** $3.0\text{s}$ | **Triggers Passive Halo Bolts:** Yes
*   **Execution:** Side-arm hurls a curved, rune-etched jawbone **$8.0\text{ meters}$** out and back along a **$2.4\text{-meter}$ wide elliptical arc** aimed toward the primary target cluster. Returns dynamically to the Ossuary's updated position as they kite.
*   **Payload:** Pierces all enemies and constructs on both outbound and inbound legs, dealing **$135\%$ Base Physical Damage per pass** ($270\%$ total if sweet-spotted) and applying **2 stacks of Splinter-Mark** on the outbound hit. Any loose pickups or extracted **Vigil-Motes** touched by the jawbone are swept straight back into the Ossuary.

### 2.2 Lead Pardon-Shot *(High-Velocity Pinball Cannonball)*
*   **Cooldown:** $4.0\text{s}$ | **Triggers Passive Halo Bolts:** Yes
*   **Execution:** Whirls and snaps a heavy inscribed lead sphere at $22.0\text{ m/s}$ toward the highest-HP target within $8.0\text{m}$.
*   **Payload:** Deals **$190\%$ Base Physical Damage** on primary impact and **ricochets up to $6\text{ times}$** within a $4.5\text{m}$ bounce radius. Unlike basic attacks, *Lead Pardon-Shot* **compounds in kinetic force**, gaining **$+12\%$ multiplicative damage on each consecutive bounce**:
    $$\text{Hit}_k = 190\% \times (1.12)^k \quad \text{for } k \in \{0, 1, \dots, 6\}$$
    *(At bounce $6$, the final impact strikes for $\sim 375\%$ Base Damage—devastating when bounced repeatedly between a Warden and an Ossuary Pillar).*

### 2.3 Leaded Glass Prism *(Vigil-Mote Laser Dump)*
*   **Cooldown:** $5.0\text{s}$ | **Cost:** Consumes **ALL active Vigil-Motes** ($0\text{--}10$)
*   **Execution:** Holds a piece of cathedral stained glass aloft while walking, refracting your orbiting hood-lights into instant, screen-piercing **$9.5\text{-meter}$ amber laser beams** ($0.6\text{m}$ width each) fanned across the nearest threats (concentrating multiple beams onto a single Warden if fewer targets exist, with subsequent beams on the same target dealing $65\%$ damage to keep burst controlled).
*   **Payload:** Fires **2 baseline beams + 1 additional beam per Vigil-Mote consumed** (8 beams at 6 Motes; 12 beams at 10 Motes). Each beam deals **$95\%$ Base Holy Damage**, ignores enemy armor/block shields, and leaves a $1.5\text{s}$ glowing burn line on the stone for **$30\%$ Base Holy Damage/sec**. *(Replaces standard passive Halo bolts on cast since Motes are directly converted into full Prism beams).*

### 2.4 Skull-Burst Mortar *(Cluster Lob & Radial Shrapnel)*
*   **Cooldown:** $3.5\text{s}$ | **Triggers Passive Halo Bolts:** Yes
*   **Execution:** Lobs an inscribed cranium in a high arc ($0.45\text{s}$ air time) onto the densest enemy cluster within **$7.5\text{ meters}$**.
*   **Payload:** Detonates in a **$2.8\text{-meter}$ impact circle** for **$150\%$ Base Physical Damage** and applies **1 Splinter-Mark**. Immediately upon detonation, fires **5 lateral bone-shards** outward in a $360^\circ$ star pattern; each shard deals **$65\%$ Base Damage** and can **ricochet 1 additional time** off surrounding monsters or Pillars.

### 2.5 Sinew Bolas *(Multi-Target Knot & Shared Ricochet Pain)*
*   **Cooldown:** $4.5\text{s}$ | **Triggers Passive Halo Bolts:** Yes
*   **Execution:** Slings a spinning three-skull sinew bola **$7.5\text{ meters}$** toward the nearest elite or cluster center.
*   **Payload:** Deals **$110\%$ Base Damage** to the primary target and whips outward to yank up to **3 additional enemies** within $3.2\text{m}$ tightly against the primary target, binding them in a **Sinew Knot** for **$3.0\text{ seconds}$** ($50\%$ slow on knotted clusters; roots standard fodder for the first $1.0\text{s}$).
*   **Shared Impact Link:** While knotted, **any ricochet hit** landing on *one* bound enemy simultaneously splashes **$60\%$ of that hit's damage** to every other enemy tied in the knot. *(Against a lone Warden with no adds, all 3 bola weights wrap the Warden directly, increasing Splinter-Mark vulnerability effectiveness on the Warden by $+50\%$ for $3.0\text{s}$).*

### 2.6 Charnel Whirlwind *(Automated Reliquary Barrage)*
*   **Cooldown:** $6.0\text{s}$ | **Triggers Passive Halo Bolts:** Yes (on initial unlatch)
*   **Execution:** Unlatches the top vents of your back-mounted reliquary for **$4.0\text{ seconds}$**, leaving you completely free to weave and dodge hazards.
*   **Payload:** Automatically fires **3 bone-shards per second** ($12\text{ shards}$ total over $4.0\text{s}$) at random enemies within **$6.5\text{ meters}$** (prioritizing **Splinter-Marked** targets). Each shard deals **$60\%$ Base Physical Damage** and **ricochets once** ($45\%$ Base Damage), rapidly saturating crowds with marks and triggering ricochet Tithe gains effortlessly.

---

## 5. Slot 3: Ultimate Tithe Rites (Select 1 of 6)

Slot 3 Ultimates require **$100\text{ Tithe}$** and consume $100\text{ Tithe}$ on cast.

### 3.1 The Choir’s Jackpot *(4-Pillar Diamond Ricochet Arena)*
*   **Type:** $7.0\text{s}$ Arena Construct + Auto-Attack Overdrive
*   **On Cast:** Drops **4 gilded Cathedral Pillars** from the sky in a **$7.5\text{-meter}$ diamond formation** centered around the Ossuary's position at cast ($100\%$ Base Damage per pillar impact; these 4 pillars do not count against the standard 3-Pillar cap and are indestructible for $7.0\text{s}$).
*   **Active State ($7.0\text{s}$):**
    1. *Knucklebone Ricochet* throws **2 bones per swing** instead of 1.
    2. All bone projectiles gain **$+4$ maximum bounces** and **$+50\%$ flight speed**, turning the diamond into a blinding white web of ricocheting ivory lines.

### 3.2 Rose-Window Cataclysm *(Stained-Glass Shatter & Sweeping Beams)*
*   **Type:** $0.5\text{s}$ Telegraph Nuke + $5.0\text{s}$ Rotating Hazard
*   **On Cast:** Projects a luminous pixel-art **stained-glass cathedral rose window** ($8.5\text{-meter}$ radius) across the dungeon stone centered $3.0\text{m}$ ahead toward the densest crowd/Warden.
*   **Payload:** After $0.5\text{s}$, the glass shatters upward in a golden blast dealing **$380\%$ Base Holy Damage**, applying **5 Splinter-Marks** to all survivors, and instantly filling the Ossuary's halo to **maximum Vigil-Mote capacity**. For the following **$5.0\text{ seconds}$**, 4 searing stained-glass light spokes rotate clockwise from the window's center ($45^\circ/\text{sec}$), burning enemies they sweep across for **$90\%$ Base Holy Damage** per pass.

### 3.3 The Bone-Collector’s Tithe *(Uncapped Hood-Light Swarm)*
*   **Type:** $8.0\text{s}$ Halo Overdrive
*   **On Cast:** Emits a **$9.0\text{-meter}$** liturgical bell-hymn ripple that rips **1 Vigil-Mote** immediately out of every hostile enemy on screen (minimum floor of **8 Motes** granted even against a lone Warden), temporarily raising maximum Vigil-Mote capacity to **$20\text{ Motes}$** for **$8.0\text{ seconds}$**.
*   **Active State ($8.0\text{s}$):** Your orbiting swarm of hood-lights goes autonomous—firing **1 piercing light-bolt every $0.15\text{ seconds}$** (cycling rapidly around your halo) at enemies within **$7.5\text{ meters}$** for **$45\%$ Base Holy Damage** per bolt while granting **$+20\%$ Movement Speed**. When the 8s expire, excess Motes above your normal cap fire off simultaneously at nearby foes rather than vanishing wasted.

### 3.4 Ossuary Dome *(Inescapable Rib-Cage Pinball Trap)*
*   **Type:** $6.0\text{s}$ Target Lock Arena
*   **On Cast:** Erupts interlocking giant ribs around the highest-tier target/cluster center within $7.0\text{m}$, forming a closed **$4.5\text{-meter}$ diameter circular bone cage** for **$6.0\text{ seconds}$** ($150\%$ Base Damage on eruption). *(If the Ossuary is standing inside when cast, the Ossuary can freely walk out through the ribs; trapped enemies and Wardens cannot walk or dash out).*
*   **Inner Wall Reflection Rule:** Every friendly projectile fired *into* (or originating inside) the *Ossuary Dome* reflects automatically off the inner rib walls whenever it runs out of secondary targets, gaining **$+3$ bonus bounces** and trapping all shrapnel inside the $4.5\text{m}$ blender.

### 3.5 Dead Man’s Odds *(Choir Gambler’s Avalanche)*
*   **Type:** $8.0\text{s}$ Self-Buff Overdrive
*   **On Cast:** Tosses the Choir's cursed bone-dice overhead, clearing all movement-impairing debuffs and granting **$+40\%$ Auto-Attack Speed** and **$+30\%$ Movement Speed** for **$8.0\text{ seconds}$**.
*   **Split-Bounce Mechanic:** While active, every single projectile bounce has a **$33\%$ chance to bifurcate**, spawning an independent duplicate bone projectile with $2$ bounces of its own *(capped at **24 active child projectiles** on screen simultaneously to guarantee locked 60fps iPhone performance even in huge Undercroft waves)*.

### 3.6 Unseal the First Martyr *(Full-Screen Reliquary Beam)*
*   **Type:** Instant Landscape Line Nuke ($0.4\text{s}$ channel while sliding/unstoppable)
*   **On Cast:** Unlatches the forbidden iron seal on your back reliquary, unleashing a torrent of screaming pale hood-lights **$3.2\text{ meters}$ wide and $14.0\text{ meters}$ long** across the entire landscape viewport toward the primary threat/Warden.
*   **Payload:** Deals **$520\%$ Base Holy/Physical Damage**, knocks surviving non-boss monsters back to the edges of the beam, and leaves **3 Ossuary Pillars** planted along the beam's wake for immediate follow-up ricochet combos.

---

## 6. Passive System Architecture (Equip 4 of 24)

Players equip **4 Passives** simultaneously across four 6-node families. Additive damage bonuses sum into a shared `% Increased Damage` bucket before multiplying against `[Splinter-Mark Vulnerability]`, `[Bounce Compounding]`, and `[Critical Strike]`.

### Family A: Ricochet & Ballistics (Pinball Geometry)

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **A1. Polished Ivory** | Increases maximum bounce count by **$+2$** on *Knucklebone Ricochet* (from 2 to 4 bounces) and all ricocheting Slot 2 Rites (*Lead Pardon-Shot*, *Skull-Burst* shards, *Charnel Whirlwind*). |
| **A2. Bank-Shot Momentum** | Removes the base $85\% \rightarrow 70\%$ bounce damage drop-off on *Knucklebone Ricochet* (all bounces use full $85\%$ base). Furthermore, every projectile gains **$+8\%$ multiplicative damage per bounce** completed during its flight (capped at $+48\%$ at 6+ bounces). |
| **A3. Wide Seekers** | Expands the bounce target-acquisition search radius from $3.5\text{m}$ to **$5.2\text{ meters}$** (and Construct redirection search from $5.0\text{m}$ to $6.8\text{m}$), preventing dropped chains in sparse open regions like the moor or fen. |
| **A4. Wall-Carom** | Friendly projectiles that find zero hostile or Construct targets within bounce range check within **$2.5\text{ meters}$** for solid dungeon walls/obstacles; if found, they bank off the wall once, refreshing their search radius and gaining **1 bonus bounce**. |
| **A5. Forked Knuckle** | Upon completing its **final bounce** (including a *Vertical Splinter* boss drop), *Knucklebone Ricochet* fractures into **2 micro-splinters** that strike up to 2 nearby targets within $3.0\text{m}$ for **$45\%$ Base Physical Damage** each (can strike the primary target once if isolated). |
| **A6. Heavy Lead Core** | Reduces maximum bounce count on all skills and auto-attacks by **$-1$** (minimum of $1\text{ bounce}$ preserved), in exchange for **$+45\%$ multiplicative Projectile Damage** and heavy micro-stagger knockback ($0.4\text{m}$) on every impact. |

### Family B: Vigil-Motes & Stained-Glass Light (Halo Economy)

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **B1. Crowded Halo** | Increases baseline orbiting **Vigil-Mote** capacity from **$6$ to $10$** (raising max passive Slot 2 Halo volley to $+150\%$ Base Holy Damage and max *Leaded Glass Prism* volley to $12\text{ beams}$). |
| **B2. Searing Pinpricks** | Orbiting **Vigil-Motes** form a defensive close-range deterrent: enemies within **$2.8\text{ meters}$** of the Ossuary take **$18\%$ Base Holy Damage per second per active Mote** (up to $108\%/\text{sec}$ at 6 Motes) and lose stealth/darkness concealment. |
| **B3. Warden’s Spark** | Landing **5 direct or bounced hits** against a **Warden** or Elite shakes loose **1 Vigil-Mote** immediately, bypassing the standard $2.0\text{s}$ max-stack extraction ICD so single-target fights sustain max Mote spenders effortlessly. |
| **B4. Refracted Sanctuary** | Whenever a **Vigil-Mote** is consumed (*Leaded Glass Prism*, *Bone-Spur Stride*) or expires naturally, grants a **Light Ward (Barrier) equal to $3.5\%$ Max $HP$** for $5.0\text{s}$ (stacks up to **$35\%$ Max $HP$** total barrier). |
| **B5. Unblinking Hood** | While **4 or more Vigil-Motes** are actively orbiting your hood, grants **$+20\%$ Critical Strike Chance** and **$+1.2\text{ meters}$** *Knucklebone Ricochet* engagement range ($7.0\text{m} \rightarrow 8.2\text{m}$). |
| **B6. Soul-Siphon** | Harvesting any **Vigil-Mote** restores **$1.5\%$ Max $HP$** (triggers even when harvesting Motes at full $6/6$ capacity; internal cap of $9\%$ Max $HP$ healed per second during screen wipes). |

### Family C: Ossuary Pillars & Trapcraft (Constructs & Bossing)

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **C1. Twin Stakes** | Rites that plant a single **Ossuary Pillar** (*Rib-Stake Vault*) now plant **2 Pillars** spaced **$2.5\text{ meters}$ apart** perpendicular to your dash, raising your global standard Pillar cap from **3 to 4** and creating an instant two-post pinball alley anywhere. |
| **C2. Resonant Marrow** | Every time a friendly projectile bounces off an **Ossuary Pillar**, **Reliquary Box**, or **Cathedral Pillar**, that construct emits a **$2.8\text{-meter}$ acoustic bone-pulse** dealing **$45\%$ Base Physical Damage** ($0.2\text{s}$ ICD per individual construct). |
| **C3. Brittle Shrapnel** | When any friendly bone construct (*Ossuary Pillar*, *Calcified Palisade*, *Reliquary Box*) expires, is replaced by cap overflow, or breaks, it detonates into **6 radial bone-shards** dealing **$60\%$ Base Damage** each. |
| **C4. Grave-Tether** | Projects a ghostly sinew line between active friendly constructs within **$7.0\text{ meters}$** of each other (and between you and your *Reliquary Box*). Enemies touching or standing across a line move **$35\%$ slower** and take **$+18\%$ increased damage** from all sources. |
| **C5. Fortified Reliquary** | Standing within **$4.0\text{ meters}$** of at least one active friendly construct grants **$20\%$ Incoming Damage Reduction** and immunity to Knockback/Pull displacement. |
| **C6. Tax Collector’s Snare** | Enemies afflicted by Root, Blind, Slow, or *Sinew Bolas* yield **$+35\%$ bonus Tithe** from ricochets/Motes and drop **$+25\%$ bonus Vael coinage/materials** on death. |

### Family D: Splinter-Marks, Gambling & Tempo (Speed & Execution)

| ID & Name | Mechanical Specification & Edge Cases |
| :--- | :--- |
| **D1. Hairline Fracture** | Increases **Splinter-Mark** stack limit from **$5$ to $8$** (up to $+24\%$ vulnerability). Reaching **8 stacks** triggers an immediate **Brittle Shatter** for **$125\%$ Base Physical Damage** in a $2.0\text{m}$ puff, harvests **1 Vigil-Mote**, and resets marks on that target to $2\text{ stacks}$. |
| **D2. House Advantage** | Casting any Slot 2 Rite rolls a **$20\%$ "Lucky Wager" chance**: on win, a golden Choir coin flips overhead, immediately **resetting that Slot 2 Rite's cooldown** (and refunding $50\%$ of consumed Vigil-Motes if *Leaded Glass Prism* triggered it; max 1 consecutive proc per $2.0\text{s}$). |
| **D3. Fleet Footpad** | Grants **$+4\%$ Movement Speed** per currently orbiting **Vigil-Mote** ($+24\%$ at 6 Motes; $+40\%$ at 10 Motes with *Crowded Halo*). |
| **D4. Quick-Sling** | Every enemy or Construct ricochet hit trims **$0.10\text{ seconds}$** off the active cooldown of your **Slot 1 Positioning Rite** *(capped at $1.5\text{s}$ cooldown reduction per individual attack or skill cast)*. |
| **D5. Loaded Dice** | Raises Maximum **Tithe** storage cap from **$100$ to $125$** and allows Tithe banking at $50\%$ efficiency during active Ultimate durations. Casting a Slot 3 Ultimate consumes $100\text{ Tithe}$ (leaving up to $25$ banked) and spawns **3 Vigil-Motes** instantly. |
| **D6. Executioner’s Tally** | Enemies below **$25\%$ $HP$** carrying at least **3 Splinter-Marks** take **$+50\%$ multiplicative damage** from all ricochets and Halo light-bolts (applies against Wardens as well). |

---

## 7. System Interaction & Edge-Case Resolution Matrix

To prevent infinite bounce freezes, iPhone frame-rate drops, or counter-intuitive anti-synergies, implement these explicit state-resolution rules:

| Interaction Scenario | Resolution Rule for Implementation |
| :--- | :--- |
| **2-Pillar Infinite Loop Prevention (`Pillar A` $\leftrightarrow$ `Pillar B`)** | A projectile **cannot bounce directly from one friendly Construct to another friendly Construct** unless at least one hostile enemy exists within range to receive the subsequent bounce, OR if bouncing between two Pillars, doing so still decrements the projectile's finite `remainingBounces` integer by $1$ per contact (never infinite). |
| **Heavy Lead Core (A6) + 1-Bounce Skills** | *Heavy Lead Core* reduces max bounces by $-1$ down to a hard floor of **$1\text{ bounce}$** (2 total hits). Skills like *Charnel Whirlwind* shards (base 1 bounce) stay at $1\text{ bounce}$ while gaining the full $+45\%$ damage multiplier. Non-bouncing piercers (*Martyr's Jawbone*, *Leaded Glass Prism*) are unaffected by the $-1$ penalty; *Jawbone* gains the $+45\%$ projectile multiplier while *Prism* (classified as a Beam, not a Projectile) does not. |
| **Hairline Fracture (D1) + Max-Stack Mote Extraction** | When *Hairline Fracture* raises max **Splinter-Marks** from $5$ to $8$, the innate "Max-Stack Extraction" threshold moves to **8 stacks**—meaning the 8th stack triggers *Brittle Shatter* AND harvests 1 Vigil-Mote simultaneously before resetting the enemy to $2\text{ stacks}$ (2.0s Mote ICD per target still applies). |
| **Leaded Glass Prism (2.3) + House Advantage (D2) + Refracted Sanctuary (B4)** | On cast at $6\text{ Motes}$, *Prism* consumes all 6 Motes (firing 8 beams and granting $6 \times 3.5\% = 21\%$ Max $HP$ Light Ward via *Refracted Sanctuary*). If *House Advantage* ($20\%$) procs, cooldown resets to $0\text{s}$ and **3 Motes** ($50\%$ rounded up) immediately reappear in the halo so the free follow-up cast fires 5 beams instead of an empty 2-beam cast. |
| **Bone-Collector’s Tithe (3.3) + Leaded Glass Prism (2.3)** | If the player casts *Leaded Glass Prism* while holding up to **20 Motes** during *Bone-Collector's Tithe*, *Prism* caps at consuming **at most 10 Motes per cast** (firing 12 beams), leaving the remaining 10 Motes orbiting so the player doesn't accidentally delete their entire 8-second Ultimate halo in one button tap. |
| **Mobile Performance Ceiling (`Dead Man's Odds` + `Choir's Jackpot`)** | Enforce a global object-pool ceiling of **36 active friendly bone projectiles** simultaneously. If a split proc occurs while 36 projectiles are already mid-flight, convert the split instead into a **$+35\%$ instant damage buff** on the parent projectile—preserving DPS scaling with zero frame drops on older iPhones. |

---

## 8. Reference Build Blueprints (QA & Strata Balancing Benchmarks)

Use these four emergent archetypes to benchmark clearing speed (Toll waves) versus single-target Warden TTK across the 30 difficulty tiers:

1.  **The Warden Pinball Executioner (Single-Target / Boss Melter):**
    *   *Rites:* `Rib-Stake Vault (1.1)` + `Lead Pardon-Shot (2.2)` + `Ossuary Dome (3.4)`
    *   *Passives:* `Polished Ivory (A1)`, `Bank-Shot Momentum (A2)`, `Twin Stakes (C1)`, `Resonant Marrow (C2)`
    *   *Loop:* Lock the Warden inside *Ossuary Dome* alongside *Twin Stakes*, then fire an 8-bounce compounding *Lead Pardon-Shot* that slams back and forth between the stakes and the boss while triggering *Resonant Marrow* shockwaves on every single bank.
2.  **The Stained-Glass Cathedral Artillery (Holy Burst & Barrier Tank):**
    *   *Rites:* `Choir's Wager (1.2)` + `Leaded Glass Prism (2.3)` + `Rose-Window Cataclysm (3.2)`
    *   *Passives:* `Crowded Halo (B1)`, `Warden's Spark (B3)`, `Refracted Sanctuary (B4)`, `House Advantage (D2)`
    *   *Loop:* Rapidly harvest 10 hood-lights from traps and ricochets, dump all 10 into 12-beam stained-glass laser volleys that simultaneously wrap you in a $35\%$ Max $HP$ Light Ward, then instantly refill all 10 Motes with *Rose-Window Cataclysm*.
3.  **The Untouchable Charnel Kiter (Thumb-Only Speed Farmer):**
    *   *Rites:* `Bone-Spur Stride (1.6)` + `Charnel Whirlwind (2.6)` + `The Bone-Collector's Tithe (3.3)`
    *   *Passives:* `Wide Seekers (A3)`, `Searing Pinpricks (B2)`, `Soul-Siphon (B6)`, `Fleet Footpad (D3)`
    *   *Loop:* Toggle on *Bone-Spur Stride*, pop *Charnel Whirlwind*, and weave straight through dense Undercroft crowds at $+40\%$ Move Speed while automated back-reliquary shards and 20 autonomous hood-lights machine-gun everything around you and heal you on every Mote pickup.
4.  **The Brittle-Knot Crowd Bomber (Strata Wave Clearer):**
    *   *Rites:* `Gravel-Skid (1.5)` + `Sinew Bolas (2.5)` + `Dead Man's Odds (3.5)`
    *   *Passives:* `Forked Knuckle (A5)`, `Hairline Fracture (D1)`, `Tax Collector's Snare (C6)`, `Loaded Dice (D5)`
    *   *Loop:* Slide-blind packs to coat them in marks, knot clusters together with *Sinew Bolas*, and let splitting *Dead Man's Odds* ricochets splash shared damage across the knot—setting off rapid 8-stack *Hairline Fracture* explosions and farming extra Choir gold.
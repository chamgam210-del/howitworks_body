import type { Part } from './store'
import type { Sys } from './materials'

export interface SubInfo { id: string; title: string; emoji: string; text: string; deep?: string; hl?: Sys[] }
export interface PartInfo {
  id: Part
  title: string
  emoji: string
  text: string
  subs: SubInfo[]
  color: string
}

export const PARTS: Record<Part, PartInfo> = {
  body: {
    id: 'body',
    title: 'My Amazing Body',
    emoji: '🧒',
    color: '#ff8a5c',
    text: 'Your body is a living machine: pumps, pipes, wires, and chemistry all running at once. Tap glowing dots or press Look inside to peel back the cartoon skin and watch how each system actually works. Teaching tip: toggle **Heart** then **Lungs** (or press Jump! on each) to compare pulse vs breath — two systems, one body.',
    subs: [],
  },
  heart: {
    id: 'heart',
    title: 'Heart',
    emoji: '❤️',
    color: '#ff4d6d',
    text: 'Your heart is a double pump made of cardiac muscle. It beats about 70–100 times a minute, moving roughly 5 litres of blood every minute — without you thinking about it. Pair with **Lungs** in the tour picker: watch lub-dub here, then switch tours to see breath rate — Jump! on both to feel sprint sync (pulse + breath pedagogy).',
    subs: [
      { id: 'atria', title: 'Atria', emoji: '⬆️', text: 'The two upper chambers (atria) receive blood returning to the heart. A gentle squeeze tops up the ventricles below — like pouring water into a cup before the big push. Heart → **Vessels** pairs **wave return** as veins pour in on inhale — puff **wave return**; **echo return** with **Two loops**. **fill wave** to **Ventricles**. **return surge**.', hl: ['heart', 'vessels', 'lungs', 'air', 'ribs'] },
      { id: 'ventricles', title: 'Ventricles', emoji: '💪', text: 'The thick-walled ventricles are the main pumps. The right ventricle sends deoxygenated blood to the lungs; the left ventricle is the powerhouse that shoots oxygen-rich blood to your whole body. Blood → **Arteries** meets **aortic surge** at the root — puff **aortic surge**; **surge return** after beat. **fill wave** / **vent surge** on Jump!.', hl: ['heart', 'muscles', 'vessels', 'nerves', 'hormones', 'ribs'] },
      { id: 'vessels', title: 'Vessels', emoji: '🩸', text: 'Arteries carry blood away from the heart (mostly oxygen-rich), veins carry it back (mostly oxygen-poor). We colour them red and blue here so you can follow the loop — real blood is always red, just brighter or darker. Heart → **Atria** shares **wave return** on inhale while ventricles are still relaxed — puff **wave return** (great vessels meet upper chambers). **wave surge** with **Ventricles**. **wave echo** / **return wave**.', hl: ['trunk', 'vessels', 'heart'] },
      { id: 'valves', title: 'Valves', emoji: '🚪', text: 'One-way valves stop blood from sloshing backward. “Lub” is mainly the AV valves closing; “dub” is the pulmonary and aortic valves — listen with Sounds on and watch the gold flaps flash with each lub-dub. Ears → **Cochlea** carries **dub wiggle** spirals on strong outlet closure — puff **dub wiggle** (hearing maps valve motion). **Pacemaker** **dub phase**. **Eardrum** **dub lub**.', hl: ['heart', 'ears'] },
      { id: 'pacemaker', title: 'Pacemaker', emoji: '⚡', text: 'The SA node in the right atrium fires an electrical signal that spreads through the heart muscle, making it beat in rhythm — your built-in metronome. The gold sparkles race outward on every beat; Jump! makes them flash faster (watch the beats/min HUD climb too). Nerves → **Reflex arc** shares **lub sprint** on Jump! — puff **lub sprint**; **spin lub** to **Eardrum**. **sprint dub** with **Stress**.', hl: ['heart', 'nerves', 'hormones', 'ears', 'eyeIn', 'vessels'] },
      { id: 'circulation', title: 'Two loops', emoji: '🔁', text: 'Pulmonary circulation: heart → lungs → heart again (pick up oxygen). Systemic circulation: heart → body → heart (deliver oxygen, collect waste). Blood → **Veins** shares **root surge** when the systemic return leg peaks — puff **root surge**; **echo return** mid-breath. **sternum pump** at rest.', hl: ['vessels', 'heart', 'lungs', 'air', 'ribs', 'hormones'] },
    ],
  },
  blood: {
    id: 'blood',
    title: 'Blood',
    emoji: '🩸',
    color: '#ff6b6b',
    text: 'Blood is a living tissue: red blood cells carry oxygen on hemoglobin, plasma is the fluid highway, and platelets patch leaks. The cartoon colours follow oxygen — not the colour of blood in a test tube. Great two-chip combo: **Capillaries** then **Lymph** to see delivery and drainage.',
    subs: [
      { id: 'arteries', title: 'Arteries', emoji: '➡️', text: 'Arteries carry blood away from the heart under pressure. Systemic arteries (here in warm red) feed organs and muscles; the left ventricle does the heavy pushing. **Carotid pulse** at the neck feeds the brain every beat — peel bilateral neck beads. Heart → **Ventricles** **aortic surge** — puff **sprint pressure** on Jump!.', hl: ['vessels', 'heart', 'muscles', 'kidneys', 'brain'] },
      { id: 'carotid', title: 'Carotid pulse', emoji: '🫀', text: 'Left and right carotid arteries climb the neck and split to feed most of the brain — that is why doctors feel your pulse beside the Adam’s apple. Peel the twin red neck tubes on the Head tour; Brain → **Thalamus** **relay flash** brightens with each **vent surge** — puff **neck pulse** / **relay flash**.', deep: 'You can listen with a stethoscope for a whoosh (bruit) if a carotid narrows — blood still flows, but turbulence warns clinicians before a stroke risk rises.', hl: ['vessels', 'brain', 'heart', 'nerves', 'skull'] },
      { id: 'jugular', title: 'Jugular return', emoji: '💠', text: 'Jugular veins carry oxygen-poor blood downhill from the brain toward the heart. Peel the twin blue neck tubes paired with **Carotid pulse** — puff **neck return** / **drain flash** on exhale. Blood → **Veins** **root surge** still lights the leg highway.', deep: 'When you lie flat, jugulars can bulge slightly in the neck — that is normal pressure backup, not always a heart problem (clinicians check context).', hl: ['vessels', 'brain', 'heart', 'lungs'] },
      { id: 'willis', title: 'Circle of Willis', emoji: '⭕', text: 'Arteries at the brain base form a ring (Circle of Willis) so blood can reroute if one feeder narrows. Peel the red **brain ring** above **Carotid pulse** — **Thalamus** **relay flash** brightens with flow — puff **ring surge** / **neck pulse**.', deep: 'Not everyone’s ring is complete — autopsy studies show missing links are common, yet most people never notice until a vessel blocks.', hl: ['vessels', 'brain', 'heart', 'nerves'] },
      { id: 'veins', title: 'Veins', emoji: '⬅️', text: 'Veins return blood toward the heart. Valves inside veins stop backflow, and skeletal muscle squeezes help move blood — especially in your legs. Blood → **Two loops** pairs **root surge** on strong inhale — puff **root surge** (venous leg meets pump tour). **echo surge** / **wave echo**. **post-meal return** from **Gut**.', hl: ['vessels', 'limbBones', 'muscles', 'kidneys', 'gut', 'heart', 'lungs'] },
      { id: 'pulmonary', title: 'Lung loop', emoji: '🫁', text: 'Pulmonary arteries (blue here) carry deoxygenated blood to the lungs; pulmonary veins (red return) bring freshly oxygenated blood back to the left atrium. It is the only artery that carries oxygen-poor blood! Lungs → **Diaphragm** shares blue **dome sync** zips on inhale — puff **dome sync**. Heart → **Ventricles** shares breath-timed **vent surge** zips — puff **O₂ return**. **Cardiac** Jump! still sprints both loops. Heart → **Two loops** HUD tint.', hl: ['vessels', 'lungs', 'heart', 'muscles'] },
      { id: 'cells', title: 'Cells & plasma', emoji: '🔴', text: 'Red blood cells are biconcave disks packed with hemoglobin. Plasma carries nutrients, CO₂, hormones, and platelets. The bouncing gems are our stand-in for cells surfing the plasma river — watch faint gold motes for dissolved hormones (full ride on Hormones → Chemical signals). Hormones → **Thyroid** speeds the loop when this chip is open — warmer HUD tint. **Jump!** here also surges red cells spawned from Bones → **Marrow** — HUD puff **factory surge**. Bones → **Marrow** glows when this chip is open — that is where new cells are born.', hl: ['vessels', 'hormones', 'limbBones'] },
      { id: 'platelets', title: 'Platelets & WBC', emoji: '🩹', text: 'Platelets stick together to plug small cuts; white blood cells hunt germs. The amber flakes and green cruisers appear when this chip is open — press Jump! and watch the lead green cell chase the red “germ” ahead on the loop. Blood → **Lymph** and Skin → **Immune patrol** add a **steady** green node loop without Jump! — HUD puff **steady patrol**. Mouth → **Enamel** still previews shield zips. Bones → **Marrow** previews the factory line.', hl: ['vessels', 'immune', 'limbBones', 'kidneys', 'mouth', 'dermis'] },
      { id: 'capillaries', title: 'Capillaries', emoji: '🕸️', text: 'Capillaries are hair-thin vessels where oxygen and nutrients leave the blood for cells, and waste hops back in. One cell is often only one capillary width away — open this chip to see the fuzzy mesh light up. Bones → **Marrow** sends gold **factory mesh** zips leg→mesh — puff **factory mesh** on Jump!. Tummy → **Stomach** pairs orange+pink **stomach mesh** — HUD puff **stomach mesh**. **Arteries** **mesh leg**. Gut **waste return**. **Nephron** glomerulus + Jump! green zips.', hl: ['vessels', 'kidneys', 'muscles', 'gut', 'limbBones'] },
      { id: 'lymph', title: 'Lymph', emoji: '💧', text: 'Lymph vessels pick up fluid that leaks from capillaries and ferry it through lymph nodes (filters full of immune cells) before it rejoins the bloodstream. Pale green motes trace that blind-ended highway. Mouth → **Enamel** shares **tonsil gate** zips at the shields — puff **tonsil gate**. Mouth → **Saliva** / chew adds steady tonsil loop too. **Platelets** / **Immune patrol** still show **node loop**. Kidneys → **Filtration** green glomerulus zips.', hl: ['vessels', 'immune', 'dermis', 'kidneys', 'mouth'] },
    ],
  },
  lungs: {
    id: 'lungs',
    title: 'Lungs',
    emoji: '🫁',
    color: '#ff9ab8',
    text: 'Your lungs are the gas-exchange hub: you pull in oxygen (O₂) and blow out carbon dioxide (CO₂) — about 12–20 breaths per minute at rest, way more when you run. Even before you open Alveoli, peek at the faint cyan and amber motes — that is gas swapping at the capillaries. The pale **airway** bubbles are always a hint; they glow brighter on Heart → Two loops too. Teaching tip: after **Heart**, open this tour and Jump! — compare beats/min HUD with breath rhythm (two-system toggle). New: **Nose & smell** links sniffing to the same airway tree.',
    subs: [
      { id: 'smell', title: 'Nose & smell', emoji: '👃', text: 'Odor molecules dissolve in mucus high in the nasal cavity; olfactory receptors send nerve signals straight to the brain — often before you “name” a scent. Peel **Nares** **nostril pair** at the nose tip; **Olfactory bulb** **bulb spark** names scents — puff **sniff trail** / **scent sieve**.', deep: 'Unlike touch or vision, many smell axons bypass the brain’s main relay (thalamus) and plug into emotion and memory circuits — that is why campfire smoke or baking bread can snap you back to a moment.', hl: ['air', 'lungs', 'brain', 'nerves', 'mouth', 'skull'] },
      { id: 'nares', title: 'Nares (nostrils)', emoji: '👃', text: 'The nares are the paired nostril openings where inhaled air first enters — one side often flows more than the other (normal nasal cycle). Peel the pink **nostril pair** on the nose tip; **Nasal turbinates** **turb swirl** warms air deeper in — puff **nostril pair** / **sniff breeze**.', deep: 'Blocked nares from a cold or allergy shift breathing to the mouth — that dries the throat because air skipped nasal humidifiers.', hl: ['air', 'lungs', 'immune', 'mouth'] },
      { id: 'cribriform', title: 'Cribriform plate', emoji: '🕳️', text: 'The cribriform plate is sieved bone between nose and brain — olfactory nerve fibers poke through like cables through a pegboard. **Olfactory tract** leads from here toward memory — puff **scent sieve** / **sniff trail**.', deep: 'A hard head bonk can shear these fibers — sudden loss of smell after trauma is a red flag clinicians take seriously.', hl: ['air', 'lungs', 'skull', 'brain', 'nerves'] },
      { id: 'olfactorytract', title: 'Olfactory tract', emoji: '👃', text: 'Olfactory tract fibers run from the cribriform toward brain smell and memory areas — scent is wired for emotion fast. Peel the yellow **scent highway** under the frontal lobe; **Brain → Memory** **scent memory** on deep sniff — puff **scent highway** / **scent memory**.', deep: 'Smell bypasses the thalamus relay that vision and touch use — that is partly why aroma triggers vivid memory jolts.', hl: ['brain', 'nerves', 'air'] },
      { id: 'sinuses', title: 'Sinuses', emoji: '🫧', text: 'Air-filled spaces in the skull (shown as teal pockets when peeled) warm and humidify incoming air and lighten head weight. **Ethmoid** honeycomb sits between the eyes — puff **turb swirl** with **sinus haze**.', deep: 'Frontal sinuses keep growing through the teen years; that is one reason kids’ voices and faces change shape — hollow rooms carving bone from the inside.', hl: ['air', 'lungs', 'skull', 'mouth', 'brain'] },
      { id: 'ethmoid', title: 'Ethmoid sinus', emoji: '🐝', text: 'Ethmoid air cells form a honeycomb between your eyes — they drain into the nose and can ache with sinus pressure. Peel the gold **bee hive** beside the bridge; **Cribriform plate** **scent sieve** sits above — puff **hive drip** / **sinus haze**.', deep: 'Ethmoid mucus must drain well — when it backs up, pain often sits behind the eyes even when the forehead feels fine.', hl: ['air', 'lungs', 'skull', 'eyeOut'] },
      { id: 'frontal', title: 'Frontal sinus', emoji: '🧊', text: 'Frontal sinuses sit in your forehead bone — they warm inhaled air and lighten the skull. Peel the pale **brow vault** pockets above the nose bridge; **Maxillary sinus** **cheek vault** and **Ethmoid** **hive drip** share pressure motes — puff **brow haze** / **sniff breeze**.', deep: 'Teen growth often enlarges frontal sinuses — that is one reason voices deepen and faces lengthen around puberty.', hl: ['air', 'lungs', 'skull', 'brain'] },
      { id: 'maxillary', title: 'Maxillary sinus', emoji: '😷', text: 'Maxillary sinuses are the largest — cave-like spaces in your cheek bones above the upper teeth. Peel the teal **cheek vault** beside the nose; **Sphenoid sinus** **skull cave** sits deeper behind — puff **cheek vault** / **sinus haze**.', deep: 'Divers and fliers feel maxillary pressure when air cannot equalize — the same physics as **Eustachian** ear pop, different doorway.', hl: ['air', 'lungs', 'skull', 'mouth'] },
      { id: 'sphenoid', title: 'Sphenoid sinus', emoji: '🦋', text: 'Sphenoid sinuses are deep in the skull, near the pituitary — small in kids, roomy in adults. Peel the purple **skull cave** behind the nasal roof; **Pituitary** **head stem** neighbors this air space — puff **skull cave** / **sniff breeze**.', deep: 'Sphenoiditis is rare but serious when infection spreads — deep headache and vision changes are red flags clinicians watch.', hl: ['air', 'lungs', 'skull', 'brain', 'hormones'] },
      { id: 'turbinates', title: 'Nasal turbinates', emoji: '🌀', text: 'Curled shelves inside the nose slow airflow so it warms and wets. Open from **Nares** **nostril pair** inward, then peel the green **scroll** ridges — sniff deeper from smell → turbinates → sinuses, one layer per tap.', deep: 'Allergies swell these scrolls — that is the “stuffy nose” feeling without extra mucus; decongestants shrink vessels to reopen the airway.', hl: ['air', 'lungs', 'immune', 'mouth'] },
      { id: 'septum', title: 'Nasal septum', emoji: '📏', text: 'The septum is the wall dividing left and right nostrils — mostly cartilage and bone. Peel the pale **midline** plate; **Vomer bone** **keel plate** forms the bony floor — puff **mid sniff** / **split breeze** when you breathe one nostril at a time (normal!)', deep: 'A deviated septum is a bend that narrows one side; surgeons can straighten it when breathing or sinus drains suffer.', hl: ['air', 'lungs', 'skull', 'mouth'] },
      { id: 'vomer', title: 'Vomer bone', emoji: '📐', text: 'The vomer is the thin keel bone that anchors the nasal septum down the midline — it meets the palate roof behind. Peel the ivory **keel plate** under the septum mesh; **Nasal septum** **mid sniff** still splits airflow — puff **keel plate** / **mid sniff**.', deep: 'Broken nose trauma can crack septum cartilage and bruise the vomer — bloody noses plus blockage need a clinician look.', hl: ['air', 'lungs', 'skull', 'mouth'] },
      { id: 'airways', title: 'Airways', emoji: '🌬️', text: 'Air flows trachea → bronchi → bronchioles, like a tree upside down. Peel the breeze path, then tap **Bronchioles** **twig breeze** for the thin twigs before **Alveoli** — one click per branch layer. **Larynx** **fold hum** sits above.', hl: ['air', 'mouth', 'heart', 'ribs', 'brain'] },
      { id: 'bronchioles', title: 'Bronchioles', emoji: '🌿', text: 'Bronchioles are the skinny last airways before alveoli — no cartilage rings, just soft muscle that can widen or squeeze. Peel mint **twig breeze**, then tap **Alveolar ducts** **duct fan** before full **Alveoli** — twigs → ducts → sacs.', deep: 'Asthma squeezes bronchiole muscle — the same twigs that should stay open during a race.', hl: ['air', 'lungs', 'muscles', 'heart'] },
      { id: 'alveolarduct', title: 'Alveolar ducts', emoji: '🌬️', text: 'Alveolar ducts are short hallways that open into clusters of alveoli — the last air path before gas swap. Peel the soft **duct fan** beads past **Bronchioles** **twig breeze**; **Alveoli** nest opens next — one hallway per click.', deep: 'Smoke and deep dust settle in duct–sac junctions first — that is why “deep lung” irritants hit harder than a stuffy nose.', hl: ['air', 'lungs', 'vessels'] },
      { id: 'larynx', title: 'Larynx', emoji: '🎤', text: 'The larynx holds your vocal cords — they buzz as air rushes through to make speech and singing. Peel the pink **voice ring**, then tap **Vocal folds** **fold hum** for the vibrating ribbons — one click, one layer. **Epiglottis** **lid flip** still guards swallow.', deep: 'Kids’ vocal cords are shorter and thinner — that is why their voices are higher; puberty lengthens the cords and deepens the tone.', hl: ['air', 'mouth', 'nerves', 'ears'] },
      { id: 'vocalfolds', title: 'Vocal folds', emoji: '🎶', text: 'Vocal folds are twin soft ribbons in the larynx that slap together on air — that buzz is your voice. Peel the coral **fold hum** bands inside the **voice ring**; **Airways** **hum breeze** still blows from below — peel deeper, not more HUD text.', deep: 'Whispering keeps the folds barely touching; shouting slams them harder — overuse can swell the edges into nodules singers call “bumps.”', hl: ['air', 'mouth', 'nerves', 'ears'] },
      { id: 'sacs', title: 'Alveoli', emoji: '🎈', text: 'Alveoli are microscopic air sacs with walls so thin that oxygen diffuses into capillaries and CO₂ diffuses out. Peel the sac nest, then tap **Type I cells** **gas wall** for the thin lining that does the swap — or **Surfactant** **soap film** next — ducts → sacs → wall / soap.', hl: ['lungs', 'vessels', 'heart'] },
      { id: 'type1', title: 'Type I cells', emoji: '🪟', text: 'Type I alveolar cells are the ultra-thin gas wall — most of the surface where O₂ and CO₂ cross into blood. Peel **gas wall**, then nest **Blood–air barrier** **thin cross** or **Alveolar macrophages** **dust eaters** — wall → cross / cleaners.', deep: 'Type I cells cover ~95% of the alveolar surface but cannot divide well — after damage, type II cells often rebuild the wall.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'bloodair', title: 'Blood–air barrier', emoji: '🌉', text: 'The blood–air barrier is the ultra-thin cross where alveolar air meets capillary blood — type I cell, basement membrane, and endothelium stacked. Peel **thin cross**, then tap **Capillary endothelium** **vessel skin** for the blood-side sheet — cross → vessel skin, one nest.', deep: 'Pulmonary edema thickens this cross with fluid — that is why oxygen struggles even when airways are open.', hl: ['lungs', 'air', 'vessels', 'heart'] },
      { id: 'endothelium', title: 'Capillary endothelium', emoji: '🩸', text: 'Capillary endothelium is the vessel skin lining pulmonary capillaries — the blood half of the gas swap. Peel **vessel skin**, then tap **Basement membrane** **glue sheet** sandwiched with type I — skin → glue, one nest.', deep: 'Endothelial injury leaks fluid into alveoli — ARDS is this thin wall failing under inflammation.', hl: ['lungs', 'air', 'vessels', 'heart'] },
      { id: 'basement', title: 'Basement membrane', emoji: '🧵', text: 'The basement membrane is a shared glue sheet between type I cells and capillary endothelium — the middle of the blood–air sandwich. Peel **glue sheet**, then tap **Pericytes** **cap wrap** cells that hug the vessel — glue → wrap, one nest.', deep: 'Thickened basement membrane in fibrosis slows O₂ — the glue sheet can become a wall.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'pericyte', title: 'Pericytes', emoji: '🫂', text: 'Pericytes are cap-wrap cells that hug pulmonary capillaries — they stabilize endothelium and help plug leaks. Peel **cap wrap**, then tap **Tight junctions** **seal beads** that zipper endothelial cells shut — wrap → seals, one nest.', deep: 'Pericyte loss can make capillaries leaky — edema and rarefaction follow when the wrap fails.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'tightjunc', title: 'Tight junctions', emoji: '🤐', text: 'Tight junctions are seal beads between capillary endothelial cells — they keep plasma from flooding the air sacs. Peel **seal beads**, then tap **Claudin** **zipper protein** that stitches the seals shut — seals → zipper, one nest.', deep: 'Inflammation pries these seals open — that is one path from healthy gas swap to wet, hard-to-oxygenate lungs.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'claudin', title: 'Claudin', emoji: '🧩', text: 'Claudin proteins are the zipper protein of endothelial tight junctions — they interlock neighbors so plasma stays in the vessel. Peel **zipper protein**, then tap **Occludin** **seal partner** that braces the zipper — protein → partner, one nest.', deep: 'Claudin mutations and inflammatory downregulation leak the seal — edema without a big vessel tear.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'occludin', title: 'Occludin', emoji: '🔒', text: 'Occludin is a seal-partner protein that braces claudin zippers in endothelial tight junctions — it helps keep the seal continuous. Peel the slate **seal partner** beads on **Claudin** **zipper protein** — mesh nest.', deep: 'Inflammation can pull occludin off the membrane — seals look present but leak like a broken zipper.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'macrophage', title: 'Alveolar macrophages', emoji: '🧹', text: 'Alveolar macrophages are the dust eaters of the sacs — immune cells that swallow particles before they scar the gas wall. Peel the olive **dust eaters** beads on **Type I** **gas wall**; **Type II** still makes soap nearby — mesh nest.', deep: 'Smokers’ lungs fill with carbon-loaded macrophages — the cleaners keep working until the load overwhelms them.', hl: ['lungs', 'air', 'immune'] },
      { id: 'surfactant', title: 'Surfactant', emoji: '🫧', text: 'Surfactant is a soap-like film lining alveoli — it cuts surface tension so tiny sacs stay open between breaths. Peel **soap film**, then tap **Type II cells** **soap makers** that brew it — film → makers, one nest.', deep: 'Premature babies sometimes lack surfactant — that is why NICUs give artificial soap film so new lungs can inflate.', hl: ['lungs', 'air', 'vessels'] },
      { id: 'type2', title: 'Type II cells', emoji: '🧫', text: 'Type II alveolar cells are the soap makers — they secrete surfactant and can repair the sac wall. Peel **soap makers**, then tap **Lamellar bodies** **soap vaults** that store the film inside — makers → vaults, one nest.', deep: 'After lung injury, type II cells help rebuild the lining — they are tiny repair factories, not just soap factories.', hl: ['lungs', 'air', 'immune'] },
      { id: 'lamellar', title: 'Lamellar bodies', emoji: '📦', text: 'Lamellar bodies are stacked soap vaults inside type II cells — they package surfactant and spit it onto the sac wall. Peel the amber **soap vaults** beads on **Type II** **soap makers**; **Surfactant** still coats the surface — mesh nest.', deep: 'Premature lungs often lack mature lamellar bodies — that is one reason artificial surfactant is given early.', hl: ['lungs', 'air', 'immune'] },
      { id: 'diaphragm', title: 'Diaphragm', emoji: '⬇️', text: 'The diaphragm is a dome-shaped skeletal muscle. When it contracts it flattens, chest volume grows, pressure drops, and air rushes in — passive recoil pushes air out when it relaxes. Blood → **Lung loop** pairs **dome sync** zips up the blue leg — puff **dome sync** on pulmonary chip. Heart → **Atria** shares cyan **inhale fill** zips on deep breath — puff **inhale fill** (also on Atria chip). Bones → **Rib cage** pairs for HUD puff **cage lift** / **cage drop** with breath — sternum basket glows on inhale. Muscles → **Smooth** ripples the belly band in sync. **Jump!** still flares both faster.', hl: ['ribs', 'lungs', 'muscles', 'heart', 'vessels'] },
    ],
  },
  eye: {
    id: 'eye',
    title: 'Eyes',
    emoji: '👁️',
    color: '#4dabf7',
    text: 'Vision is light → focus → sensors → brain. Your eyes bend rays to form a sharp image, photoreceptors turn light into nerve signals, and the brain builds colour, depth, and motion. With skin peeled, tap the glowing **eye portals** on the face to jump straight to cornea depth; pair with **Brain → Head senses** for the full face team.',
    subs: [
      { id: 'cornea', title: 'Cornea', emoji: '💎', text: 'The cornea is the clear dome out front — it does most of the bending (refraction) before light even hits the lens. Peel **Limbus** **rim seam** where clear cornea meets white sclera; **Sclera** wraps the rest — **Ciliary body** makes aqueous behind the iris.', deep: 'The cornea has no blood vessels — it drinks oxygen straight from the air (and tears). That is why contact lenses must breathe, and why a scratch here hurts but usually heals fast.', hl: ['eyeIn', 'eyeOut', 'brain'] },
      { id: 'limbus', title: 'Corneal limbus', emoji: '⭕', text: 'The limbus is the border ring where clear cornea meets sclera — stem cells live here to heal surface scrapes. Peel the pale **rim seam** girdle; **Schlemm canal** **drain ring** sits nearby — puff **rim seam** / **drain ring**.', deep: 'Contact lens wearers watch the limbus for redness — it is a window on how happy the cornea edge is.', hl: ['eyeIn', 'eyeOut', 'immune'] },
      { id: 'conjunctiva', title: 'Conjunctiva', emoji: '🧴', text: 'The conjunctiva is a thin clear membrane lining the inside of lids and covering the sclera — it makes mucus that helps tears glide. Peel the glassy **clear veil** over the white; **Tear film** **blink wash** still sweeps the cornea — puff **clear veil** / **blink wash**.', deep: 'Pink eye (conjunctivitis) inflames this membrane — blood vessels dilate and the white looks angry even when the cornea is fine.', hl: ['eyeOut', 'eyeIn', 'immune'] },
      { id: 'sclera', title: 'Sclera', emoji: '⚪', text: 'The sclera is the tough white outer coat of the eye — muscle tendons clip here to swivel the globe. Peel the matte **white ring** around the iris when skin is off; **Conjunctiva** **clear veil** wraps the surface — puff **white guard** / **nerve cable** at the **Optic disc**.', deep: 'The “white” of your eye looks plain, but the sclera is collagen armor — a poke here hurts because the surface is living tissue over rigid shell.', hl: ['eyeOut', 'eyeIn', 'nerves'] },
      { id: 'ciliary', title: 'Ciliary body', emoji: '💧', text: 'The ciliary body makes aqueous humor (clear fluid) and squeezes the lens for focus. Peel the teal **focus crown** behind the iris; **Aqueous humor** **chamber drip** fills the front chamber — puff **aqueous drip** / **focus fovea** with Flashlight.', deep: 'Glaucoma is often extra pressure from aqueous drain trouble — fluid keeps arriving while the outlet stutters.', hl: ['eyeIn', 'eyeOut'] },
      { id: 'aqueous', title: 'Aqueous humor', emoji: '💦', text: 'Aqueous humor is clear fluid between cornea and lens — it nourishes the cornea and keeps eye pressure steady. Peel the light **chamber drip**; **Schlemm canal** **drain ring** carries fluid out — puff **chamber drip** / **drain ring**.', deep: 'Eye pressure is mostly aqueous in vs. drain out balance — not blood pressure, but still worth measuring at eye exams.', hl: ['eyeIn', 'eyeOut', 'nerves'] },
      { id: 'schlemm', title: "Schlemm's canal", emoji: '⭕', text: 'Schlemm’s canal is a circular drain around the cornea — aqueous humor exits here to control eye pressure. Peel the teal **drain ring** at the limbus; **Aqueous humor** **chamber drip** feeds in from ciliary body — puff **drain ring** / **aqueous drip**.', deep: 'Glaucoma treatments often aim to open this drainage highway when pressure stays too high.', hl: ['eyeIn', 'eyeOut', 'vessels'] },
      { id: 'pupil', title: 'Pupil & iris', emoji: '⚫', text: 'The iris is a muscle ring that widens or narrows the pupil — your built-in brightness slider. Open **Iris ring** for the colored muscle donut peel — puff **iris flare** with Flashlight. Hormones → **Stress** **arc blink** on Jump!.', deep: 'The pupillary light reflex can shrink your pupil in under a second — sensory in, autonomic out — long before you consciously “decide” to squint.', hl: ['eyeIn', 'eyeOut', 'heart', 'hormones', 'nerves'] },
      { id: 'iris', title: 'Iris ring', emoji: '🌈', text: 'The iris is pigmented muscle that controls pupil size — blue, brown, green is melanin amount, not magic. Peel the color **donut** around the pupil; **Oculomotor** **orbit steer** still aims the globe — puff **iris flare** / **arc blink** on bright Flashlight.', deep: 'Heterochromia (two different eye colors) is usually harmless — either pigment unevenness or a curious developmental split.', hl: ['eyeIn', 'eyeOut', 'nerves'] },
      { id: 'lens', title: 'Lens', emoji: '🔍', text: 'The flexible lens changes shape for near vs far focus. Peel the lens nest, then tap **Lens capsule** **clear bag** for the thin wrap — lens → capsule → zonules, one click each.', deep: 'Ciliary muscles relax to flatten the lens for distance; they squeeze to beef up the lens for reading — kids can do this all day, which is why close-up work tires adult eyes sooner.', hl: ['eyeIn', 'eyeOut'] },
      { id: 'lenscapsule', title: 'Lens capsule', emoji: '🫧', text: 'The lens capsule is a clear elastic bag around the lens — zonules clip onto its rim to tug focus. Peel the glassy **clear bag** shell; **Zonule fibers** **suspender web** still pull the edge — mesh nest, not a text dump.', deep: 'Cataract surgery leaves this bag in place and drops a new lens inside — that is why the capsule matters more than kids guess.', hl: ['eyeIn', 'eyeOut', 'nerves'] },
      { id: 'zonules', title: 'Zonule fibers', emoji: '🕸️', text: 'Zonules are tiny ligaments from the ciliary body to the **Lens capsule** rim — they pull the lens fatter or flatter. Peel the silver **suspender web**; **Ciliary body** **focus crown** still pumps aqueous.', deep: 'Marfan syndrome can weaken zonules — the lens may shift or wobble, which is why clinicians watch connective-tissue syndromes at eye exams.', hl: ['eyeIn', 'eyeOut', 'nerves'] },
      { id: 'fovea', title: 'Fovea', emoji: '🎯', text: 'The fovea is a tiny pit of packed cones — your sharpest color vision lives here. Peel the gold **pin** on the retina nest (or open **Lens**) — puff **fovea pin** / **focus fovea** when Flashlight bends rays to a point. **Optic chiasm** **chiasm trace** toward cortex.', deep: 'When you “look someone in the eye,” you align their fovea with yours — that is why we notice where a gaze is pointed.', hl: ['eyeIn', 'eyeOut', 'brain', 'nerves'] },
      { id: 'macula', title: 'Macula', emoji: '🟡', text: 'The macula is the retina’s central patch holding the fovea — your reading and face-recognition HQ. Peel the yellow **macula disc** inside the globe; **Fovea** **fovea pin** sits at its center — puff **macula disc** / **focus fovea**.', deep: 'Age-related macular degeneration attacks this zone — peripheral vision may stay while central detail fades.', hl: ['eyeIn', 'eyeOut', 'brain', 'nerves'] },
      { id: 'retina', title: 'Retina', emoji: '🎞️', text: 'Rods help in low light; cones give colour. The image is inverted on the retina, but optic-nerve signals reach the visual cortex, which builds the right-way-up world you experience. **RPE** **pigment shield** nourishes photoreceptors beneath — puff **nerve cable** / **chiasm trace**.', deep: 'Your fovea packs cone cells tightest — only a thumb-width at arm’s length is truly “HD”; the brain stitches the sharper center with the fuzzier edges.', hl: ['eyeIn', 'eyeOut', 'nerves', 'brain'] },
      { id: 'rpe', title: 'Retinal pigment epithelium', emoji: '🛡️', text: 'The RPE is a dark cell layer behind the retina — it recycles worn photoreceptor bits and blocks stray light. Peel the charcoal **pigment shield** lining the globe; **Macula** **macula disc** sits just forward — puff **pigment shield** / **macula disc**.', deep: 'Some inherited retinal diseases start in RPE genes — night vision fails before daytime sight in many cases.', hl: ['eyeIn', 'eyeOut', 'brain'] },
      { id: 'choroid', title: 'Choroid layer', emoji: '🩸', text: 'The choroid is the blood-rich middle coat behind the retina — it feeds oxygen to photoreceptors. Peel the burgundy **vein coat** inside the sclera; **Retina** **fovea pin** sits just inside — puff **vein coat** / **nerve cable**.', deep: 'A “flashes and floaters” check sometimes hunts for choroid or retina tears — sudden curtain vision needs urgent care.', hl: ['eyeIn', 'vessels', 'eyeOut'] },
      { id: 'opticdisc', title: 'Optic disc', emoji: '⚫', text: 'The optic disc is where ganglion axons leave the retina — there are no photoreceptors here, so you get a natural blind spot your brain fills in. Peel the charcoal **blind dot** on the retina hub; **Optic nerve** **nerve cable** continues backward — puff **blind dot** / **chiasm trace**.', deep: 'Glaucoma often damages the disc rim first — eye doctors photograph this spot yearly to catch pressure trouble early.', hl: ['eyeIn', 'nerves', 'brain'] },
      { id: 'opticnerve', title: 'Optic nerve', emoji: '📡', text: 'Cranial nerve II bundles ganglion cell axons from the retina — not a brain tract, but a cable out the back of each eye. Peel the gold **nerve cable** behind the globe; **Optic disc** **blind dot** is the exit hole — puff **nerve cable** toward **Thalamus** **relay flash**.', deep: 'Optic nerve damage shows up as missing patches in vision — the brain does not re-route II fibers through spare cables.', hl: ['eyeIn', 'nerves', 'brain'] },
      { id: 'chiasm', title: 'Optic chiasm', emoji: '✖️', text: 'Both optic nerves meet at the chiasm; nasal-side fibers cross to the opposite hemisphere so the left visual field maps to right cortex (and vice versa). Open from peeled **Head senses** or tap the ✖️ bead mid-face — puff **L/R split** with **Two halves**; **chiasm trace** from **Retina**.', deep: 'This crossing is why a stroke on one side of the brain can knock out vision on one side of both eyes — the wiring is a crossover highway, not a simple left-eye→left-brain cable.', hl: ['eyeIn', 'nerves', 'brain'] },
      { id: 'tears', title: 'Tear film', emoji: '💧', text: 'Lacrimal glands drip a slick film that washes dust, fights germs, and keeps the cornea from drying. Peel cyan beads at the inner corners; **Caruncle** **tear bead** is the pink nook beside the nose — puff **blink wash** / **duct sip**.', deep: 'You blink thousands of times per day — each sweep spreads a fresh oily+watery sandwich so the cornea stays clear without blood vessels.', hl: ['eyeOut', 'eyeIn', 'immune', 'mouth'] },
      { id: 'caruncle', title: 'Lacrimal caruncle', emoji: '🔴', text: 'The caruncle is the small pink bead at the inner eye corner — it makes oily mucus and helps tears sheet across the eye. Peel the rose **tear bead** by the nose bridge; **Nasolacrimal duct** **duct sip** drains below — puff **tear bead** / **blink wash**.', deep: 'That pink spot looks like inflamed tissue but it is normal anatomy — clinicians check it when the inner corner crusts or itches.', hl: ['eyeOut', 'eyeIn', 'immune'] },
      { id: 'lacrimal', title: 'Lacrimal gland', emoji: '🏝️', text: 'The lacrimal gland sits in the upper outer orbit and makes the watery layer of tears. Peel the teal **island** above the cheekbone — ducts drain toward the inner corner (see **Tear film** beads). **Nasolacrimal duct** **duct sip** carries tears into the nose — puff **duct drip** / **blink wash** when lids sweep. **Meibomian glands** **oil slick** in the lash line keeps evaporation down.', deep: 'Dry-eye screens happen when you forget to blink — the gland still makes tears, but evaporation wins without the oily layer from tiny eyelid glands.', hl: ['eyeOut', 'eyeIn', 'nerves', 'immune'] },
      { id: 'nasolacrimal', title: 'Nasolacrimal duct', emoji: '🚰', text: 'Tears drain through tiny canals at the inner eye corner into the nose — that is partly why crying makes your nose run. Peel the cyan **duct sip** at the tear bead corner; **Lacrimal gland** **duct drip** fills upstream — puff **duct sip** / **sniff trail** when you cry.', deep: 'Blocked infant tear ducts often clear on their own — clinicians watch watering eyes in the first months before probing.', hl: ['eyeOut', 'eyeIn', 'air', 'immune'] },
      { id: 'meibomian', title: 'Meibomian glands', emoji: '🛢️', text: 'Tiny oil glands line the eyelid margins and squirt lipid into the tear film — the top layer that slows drying. Peel the amber **lash beads** along the lid rim; **Lacrimal gland** **duct drip** still washes underneath — puff **oil slick** / **blink wash** when lids close.', deep: 'Warm compresses on the lids can melt thick meibomian oil — a home trick clinicians suggest when the oil layer gets sticky.', hl: ['eyeOut', 'eyeIn', 'immune'] },
      { id: 'vitreous', title: 'Vitreous gel', emoji: '🫧', text: 'The vitreous is clear jelly filling the eyeball behind the lens — it keeps the retina pressed flat. Peel the faint **gel globe** inside the white sclera; **Lens** **focus fovea** rays pass through — puff **gel float** (cartoon “floaters”) / **focus fovea**.', deep: 'Floaters are tiny clumps casting shadows — usually harmless, but sudden showers of new floaters need an eye check.', hl: ['eyeIn', 'eyeOut'] },
    ],
  },
  ears: {
    id: 'ears',
    title: 'Ears',
    emoji: '👂',
    color: '#ffc9de',
    text: 'Ears do hearing and balance. Sound is vibration in air; your ear converts it to nerve signals. The same inner-ear plumbing also tells your brain how your head is tilted or spinning. Peeled view: tap the **ear portals** on the cheeks to open outer-ear depth without leaving the head.',
    subs: [
      { id: 'outer', title: 'Outer ear', emoji: '👂', text: 'The pinna collects sound and helps your brain tell left from right. Peel **Pinna** folds on the auricle — **Ear canal** **canal boost** funnels waves inward. Brain → **Head senses** links **eye-ear map** when you tour face features together.', deep: 'Your pinna’s folds filter highs and lows differently left vs right — the brain compares those tiny time and volume cues to locate a crunch in leaves or a friend calling your name.', hl: ['ears', 'brain', 'eyeOut'] },
      { id: 'pinna', title: 'Pinna (auricle)', emoji: '🌀', text: 'The pinna is the visible part of the outer ear — its curves help you tell if sound came from the left or right. Peel the pink **auricle curl** on the cheek portal; **Tragus** **flap hinge** guards the canal entrance — puff **auricle curl** / **canal boost**.', deep: 'Some animals swivel pinnae like radar dishes; humans mostly turn the whole head instead.', hl: ['ears', 'brain', 'dermis'] },
      { id: 'tragus', title: 'Tragus', emoji: '🪭', text: 'The tragus is the small flap in front of the ear canal — it partly shields the opening and helps with front-back sound cues. Peel the tiny **flap hinge** by the canal lip; **Cerumen** **wax guard** beads sit just inside — puff **flap hinge** / **wax guard**.', deep: 'Earbud tips often press on the tragus — that pressure is one reason long listening sessions can ache.', hl: ['ears', 'dermis'] },
      { id: 'canal', title: 'Ear canal', emoji: '🚇', text: 'The auditory tube funnels sound from the pinna to the drum; cerumen (earwax) traps junk before it reaches the middle ear. Peel shows cyan **canal wave** tubes — **Cerumen** **wax guard** amber beads line the tube. **Outer ear** **canal boost** when Sounds ripple. **Eardrum** **wave drum** next.', deep: 'Cerumen is waterproof and slightly acidic — it is a self-cleaning conveyor belt, not “dirt” you should dig out with cotton swabs (that can jam wax against the drum).', hl: ['ears'] },
      { id: 'cerumen', title: 'Cerumen (earwax)', emoji: '🟤', text: 'Cerumen is sticky earwax made in the canal — it traps dust and bugs before they hit the drum. Peel amber **wax guard** beads inside the **Ear canal** tube; **Eardrum** still vibrates beyond — puff **wax guard** / **canal boost**.', deep: 'Honey-colored wax is usually healthy; sudden watery drainage after head injury needs a clinician — not “just more wax.”', hl: ['ears', 'immune'] },
      { id: 'drum', title: 'Eardrum', emoji: '🥁', text: 'The tympanic membrane vibrates with the sound wave. Peel the pearl **membrane shimmer** at the canal end — **Ear canal** **wave drum** zips and **Malleus** **hammer amp** follow. Puff **wave drum** / **membrane shimmer** on Sounds.', deep: 'The drum is only ~0.1 mm thick — loud sounds can bruise the healing membrane, which is why ear protection matters at concerts.', hl: ['ears', 'heart', 'nerves'] },
      { id: 'tympanic', title: 'Tympanic membrane', emoji: '✨', text: 'Same drum, new peel angle — the tympanic membrane is the sound door between canal air and middle-ear bones. Tap the **membrane shimmer** disc; **Stapedius** **snap clamp** protects on loud snaps — puff **membrane shimmer** / **bone amp**.', deep: 'Perforated eardrums can heal like skin — clinicians watch for infection while the patch closes.', hl: ['ears', 'muscles', 'nerves'] },
      { id: 'ossicles', title: 'Middle ear bones', emoji: '🔗', text: 'The malleus, incus, and stapes (hammer, anvil, stirrup) are the smallest bones in your body. They lever drum vibrations into the oval window with a pressure gain — like a bicycle pedal amplifying your foot. Peel **Malleus** **hammer amp** and **Stapes** **stirrup tap** on the chain; **Round window** vents cochlear fluid — puff **oval tap** / **round vent**.', deep: 'The stirrup faces the cochlea’s fluid; tiny area difference between drum and oval window is another gain stage — physics does hearing favors before neurons even fire.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'malleus', title: 'Malleus (hammer)', emoji: '🔨', text: 'The malleus is the hammer ossicle — it grips the eardrum and passes vibration to the anvil (incus). Peel the peach **hammer bead** nearest the drum; **Tensor tympani** **drum tug** stiffens this link when you chew — puff **hammer amp** / **wave drum**.', deep: 'The malleus name is Latin for hammer — it is the first bone in the middle-ear lever, not the stirrup at the cochlea.', hl: ['ears', 'muscles', 'nerves'] },
      { id: 'incus', title: 'Incus (anvil)', emoji: '⚒️', text: 'The incus is the middle anvil ossicle — it bridges hammer to stirrup in the middle-ear chain. Peel the copper **anvil link** between hammer and stirrup; **Malleus** **hammer amp** and **Stapes** **stirrup tap** still wiggle — puff **anvil link** / **bone amp**.', deep: 'All three ossicles together multiply pressure — the incus is the middle hinge, not the drum-facing hammer.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'stapes', title: 'Stapes (stirrup)', emoji: '🦶', text: 'The stapes is the stirrup — the smallest bone, pressing the oval window to move cochlear fluid. Peel the gold **stirrup tap** at the cochlea inlet; **Stapedius** **snap clamp** yanks it on loud sounds — puff **stirrup tap** / **oval tap**.', deep: 'Otosclerosis can freeze the stapes footplate — hearing aids or surgery replace motion when the stirrup stops flexing.', hl: ['ears', 'muscles', 'nerves'] },
      { id: 'roundwindow', title: 'Round window', emoji: '🥏', text: 'The round window is a flexible membrane on the cochlea’s wall — fluid pushed in at the oval window bulges out here, like a trampoline vent. Peel the mint **ear vent** beside the stirrup; **Oval window** **stapes tap** feeds in pressure — puff **round vent** / **oval tap**.', deep: 'Without a pressure release window, stiff cochlear fluid could not move — hearing physics needs both inlet and outlet.', hl: ['ears', 'nerves'] },
      { id: 'ovalwindow', title: 'Oval window', emoji: '🎯', text: 'The oval window is where the stirrup (stapes) footplate pushes into cochlear fluid — the inlet that starts the wave after **Eardrum** vibration. Peel the amber **stapes tap** beside middle-ear bones; **Stapedius** tiny muscle dampens loud sounds — puff **oval tap** / **bone amp**.', deep: 'Stapes is the smallest bone but delivers the highest pressure punch to fluid — area math, not muscle size.', hl: ['ears', 'nerves', 'muscles'] },
      { id: 'stapedius', title: 'Stapedius muscle', emoji: '🤏', text: 'The stapedius is the tiniest skeletal muscle in the body — it yanks the stirrup to protect the inner ear from loud snaps. Peel the red **snap clamp** beside the ossicles; **Tensor tympani** **drum tug** dampens the malleus — puff **snap clamp** / **bone amp**.', deep: 'Acoustic reflex can dampen dangerously loud noise in milliseconds — but concert-level volume still wins; earplugs help.', hl: ['ears', 'muscles', 'nerves'] },
      { id: 'tensortympani', title: 'Tensor tympani', emoji: '🎯', text: 'The tensor tympani pulls the hammer (malleus) to stiffen the eardrum when you chew or hear loud clicks. Peel the orange **drum tug** beside the ossicle chain; **Stapedius** **snap clamp** pairs on Sounds — puff **drum tug** / **wave drum**.', deep: 'Chewing can slightly dull hearing — partly because this muscle tightens the middle-ear chain while your jaw works.', hl: ['ears', 'muscles', 'mouth'] },
      { id: 'mastoid', title: 'Mastoid air cells', emoji: '🫧', text: 'Behind the ear, mastoid bone is honeycombed with air pockets that drain toward the middle ear. Peel pale **honeycomb** bumps on the skull bank; **Eustachian tube** **ear pop** still vents pressure — puff **honey vent** / **ear pop**.', deep: 'Mastoiditis is infection spreading into these pockets — clinicians watch ear pain that jumps behind the ear.', hl: ['ears', 'skull', 'immune', 'air'] },
      { id: 'cochlea', title: 'Cochlea', emoji: '🐚', text: 'The cochlea is a spiral filled with fluid. Peel the pink **spiral nest**, then tap **Basilar membrane** **wave floor** for the pitch carpet under **Organ of Corti** — spiral → floor → piano → gel roof.', deep: 'High pitches tickle the base of the spiral; bass rumbles roll through the wide tip — a frequency map rolled into a snail shell.', hl: ['ears', 'nerves', 'brain', 'heart'] },
      { id: 'basilar', title: 'Basilar membrane', emoji: '🌊', text: 'The basilar membrane is the spiral’s vibrating floor — stiff near the base for highs, floppy at the tip for lows. Peel the aqua **wave floor**, then tap **Helicotrema** **tip vent** at the spiral tip — floor → tip vent, one nest.', deep: 'Loud noise can rip this floor’s hair cells even when the drum looks fine — hearing loss can start at the basilar carpet.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'helicotrema', title: 'Helicotrema', emoji: '🔁', text: 'The helicotrema is the tiny tip opening where scala vestibuli meets scala tympani — perilymph turns the corner at the spiral’s end. Peel the mint **tip vent** bead at the cochlea apex; **Basilar** **wave floor** still carries the pitch map below.', deep: 'Low-frequency energy that survives to the tip uses this turnaround — a quiet plumbing detail that completes the snail’s fluid loop.', hl: ['ears', 'nerves'] },
      { id: 'haircells', title: 'Cochlear hair cells', emoji: '🪮', text: 'Hair cells are the cochlea’s microphone bristles — bending them opens ion channels and fires auditory nerve spikes. Peel **hair comb**, then tap **Inner hair cells** **signal row** for the main hearing sensors — comb → signal row, one nest.', deep: 'Loud concerts can shear these cells — hearing protection is saving microscopic microphones, not just “avoiding ringing.”', hl: ['ears', 'nerves', 'brain'] },
      { id: 'innerhc', title: 'Inner hair cells', emoji: '📡', text: 'Inner hair cells are the signal row — about one row of sensors that send most hearing info to the brain. Peel **signal row**, then nest **Outer hair cells** **amp row** or **Stereocilia** **tip hairs** — signal → amp / tips.', deep: 'Most cochlear-implant success still depends on surviving auditory nerves fed by these inner cells — the signal row is the hearing bottleneck.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'outerhc', title: 'Outer hair cells', emoji: '🔊', text: 'Outer hair cells are the amp row — they dance to quiet sounds and sharpen pitch before the signal row fires. Peel the coral **amp row** beside **Inner hair cells** **signal row**; **Stereocilia** **tip hairs** still shear under **Tectorial** — mesh nest.', deep: 'Ototoxic drugs and loud noise often hit outer cells first — soft speech gets muddy before loud speech fails.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'stereocilia', title: 'Stereocilia', emoji: '🎋', text: 'Stereocilia are the tip hairs on hair cells — graded bristles that open ion gates when the tectorial gel shears them. Peel **tip hairs**, then tap **Tip links** **zipper links** that stitch tall to short hairs — tips → zippers, one nest.', deep: 'Broken tip links or fused stereocilia mute hearing even when the cell body looks intact — the microphone needles matter.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'tiplinks', title: 'Tip links', emoji: '🔗', text: 'Tip links are molecular zipper links between stereocilia — pull opens the ion channel that starts the hearing zap. Peel **zipper links**, then tap **MET channel** **gate pore** at the tip — zipper → gate, one nest.', deep: 'Mutations in tip-link proteins cause inherited deafness — the zipper never latches, so sound never becomes current.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'metchannel', title: 'MET channel', emoji: '⚡', text: 'The MET (mechano-electrical transduction) channel is the gate pore at stereocilia tips — tip-link tug opens it so potassium floods in and the hair cell fires. Peel **gate pore**, then tap **K⁺ entry** **ion rush** for the potassium flood that starts the zap — gate → rush, one nest.', deep: 'Blocking MET channels mutes hearing instantly in lab models — the gate is the last step from motion to electricity.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'kentry', title: 'K⁺ entry', emoji: '🔋', text: 'K⁺ entry is the ion rush through open MET channels — endolymph potassium pours in and depolarizes the hair cell toward a nerve spike. Peel **ion rush**, then tap **Hair-cell depol.** **voltage rise** as the cell tips toward firing — rush → rise, one nest.', deep: 'Endolymph’s weird high-K⁺ bath is why this rush works — mix perilymph in and hearing collapses even if the gate still opens.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'hcdepol', title: 'Hair-cell depol.', emoji: '📈', text: 'Hair-cell depolarization is the voltage rise after K⁺ floods in — the membrane tips toward threshold so synapses can spark the auditory nerve. Peel **voltage rise**, then tap **Ribbon synapse** **ribbon dock** that releases glutamate to the nerve — rise → dock, one nest.', deep: 'If depolarization never reaches threshold, quiet sounds vanish first — the cell hears motion but never reports it.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'ribbonsyn', title: 'Ribbon synapse', emoji: '🎀', text: 'The ribbon synapse is a specialized dock under hair cells — a dense ribbon holds glutamate vesicles for fast, graded sound coding. Peel the rose **ribbon dock** beads on **Hair-cell depol.** **voltage rise** — mesh nest.', deep: 'Ribbon synapses can release continuously without running dry — that is how soft steady tones stay audible.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'organofcorti', title: 'Organ of Corti', emoji: '🎹', text: 'The organ of Corti rides the **Basilar** **wave floor** — outer and inner hair cells laid out like piano keys by pitch. Peel the rose **piano strip**, then tap **Spiral ganglion** **nerve hub** for the cell bodies that ship sound zaps — or **Tectorial** **gel roof** over the tips.', deep: 'Cochlear implants electrically tickle this strip when hair cells are gone — real biology becomes a wire-and-code substitute.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'spiralganglion', title: 'Spiral ganglion', emoji: '🔌', text: 'The spiral ganglion is the coiled nerve hub inside the cochlea’s bony core — cell bodies that carry hair-cell zaps toward the brain. Peel **nerve hub**, then tap **Modiolus** **bony core** that houses the hub — hub → core, one nest.', deep: 'Cochlear implants need surviving spiral ganglion neurons — the implant sparks the hub when hair cells are gone.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'modiolus', title: 'Modiolus', emoji: '🪵', text: 'The modiolus is the porous bony core of the cochlea — the spiral ganglion sits in its canals like wires in a screw. Peel the ivory **bony core** under **Spiral ganglion** **nerve hub**; the spiral wraps around it — mesh nest.', deep: 'Electrode arrays snake around the modiolus — surgeons aim for the core so sparks reach surviving nerve fibers.', hl: ['ears', 'nerves', 'skull'] },
      { id: 'tectorial', title: 'Tectorial membrane', emoji: '🧈', text: 'The tectorial membrane is a soft gel roof that shears across hair-cell tips when the **Basilar** **wave floor** rocks — that shear is how sound becomes a nerve zap. Peel the pale **gel roof** over **Organ of Corti**.', deep: 'Without a tectorial gel, hair tips would not shear cleanly — hearing needs both the piano strip and its sliding lid.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'stria', title: 'Stria vascularis', emoji: '🩸', text: 'The stria vascularis is a blood-rich strip in the cochlear wall — it pumps ions to keep endolymph charged so hair cells can fire. Peel the crimson **ion rail** along the spiral; **Endolymph** **spiral bath** depends on this feed — puff **ion rail** / **hair comb**.', deep: 'Some inherited deafness genes break stria pumps — sound machinery is fine, but the battery fluid never charges.', hl: ['ears', 'vessels', 'nerves'] },
      { id: 'endolymph', title: 'Endolymph', emoji: '🌊', text: 'Endolymph is the potassium-rich fluid bathing cochlear and balance hair cells. Peel violet **spiral bath**, then tap **Scala media** **duct ribbon** for the cochlear duct that holds this bath — bath → ribbon, one nest.', deep: 'Ménière’s disease mixes up endolymph pressure — spells of spin, roar, and fullness need ear specialists.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'scalamedia', title: 'Scala media', emoji: '🎚️', text: 'Scala media (cochlear duct) is the middle fluid ribbon that carries endolymph and the organ of Corti. Peel **duct ribbon**, then tap **Reissner’s membrane** **roof skin** that seals it from upper perilymph — ribbon → roof skin.', deep: 'This ribbon is sealed from perilymph — mixing the two fluids wrecks the battery that makes hair cells fire.', hl: ['ears', 'nerves', 'brain'] },
      { id: 'reissner', title: "Reissner's membrane", emoji: '🪟', text: 'Reissner’s membrane is the thin roof skin that separates scala media endolymph from scala vestibuli perilymph. Peel the pale **roof skin** over the **duct ribbon**; **Basilar** still floors the ribbon below — one click per seal.', deep: 'A tear here can mix fluids and scramble hearing — the roof skin is a quiet hero of cochlear plumbing.', hl: ['ears', 'nerves'] },
      { id: 'perilymph', title: 'Perilymph', emoji: '💧', text: 'Perilymph is the fluid between bony cochlea and the membrane ducts — it cushions the spiral like water in a hose. Peel the aqua **bony bath** around the cochlea; **Scala media** **duct ribbon** is the endolymph channel inside — puff **bony bath** / **round vent**.', deep: 'Cochlear implants bypass damaged hair cells but still need a healthy perilymph highway for sound energy.', hl: ['ears', 'nerves'] },
      { id: 'tympaniccavity', title: 'Tympanic cavity', emoji: '🫧', text: 'The tympanic cavity is the air-filled middle-ear room housing the ossicles — it must stay vented through the Eustachian tube. Peel the faint **air box** behind the drum; **Eustachian tube** **ear pop** equalizes pressure — puff **air box** / **ear pop**.', deep: 'Flying with a blocked Eustachian tube squeezes this pocket — yawning pops the tube open again.', hl: ['ears', 'air', 'mouth'] },
      { id: 'vestibule', title: 'Vestibule', emoji: '⚖️', text: 'The utricle and saccule pouches sense gravity and straight-line acceleration — “which way is up?” Peel **Utricle** **tilt pouch** and **Otoliths** **crystal grit** on the gold beads; **Semicircular loops** **loop swirl** sense spin — puff **vest sway** / **stem sway**.', deep: 'Otoliths are tiny calcium crystals on hair cells; when your head tilts, gravity drags them and bends the hairs — the brain reads that as tilt without you thinking about it.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'utricle', title: 'Utricle', emoji: '⬆️', text: 'The utricle is a vestibule pouch that senses head tilt and linear acceleration — otolith crystals slide on its hair cells. Peel the gold **tilt pouch** near the canals; **Saccule** **lift pouch** senses vertical shoves — puff **tilt pouch** / **vest sway**.', deep: 'Benign paroxysmal positional vertigo often comes from otoliths drifting into canals — clinicians guide particles back with head maneuvers.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'saccule', title: 'Saccule', emoji: '⤴️', text: 'The saccule senses vertical motion — elevators, jumps, and head nods. Peel the amber **lift pouch** tucked by the utricle; **Otoliths** **crystal grit** slide on its hairs — puff **lift pouch** / **stem sway** with **Brain → Balance**.', deep: 'Space travelers sometimes feel upside-down briefly as the inner ear re-calibrates — utricle and saccule report “which way is up.”', hl: ['ears', 'brain', 'nerves'] },
      { id: 'otoliths', title: 'Otolith organs', emoji: '💎', text: 'Otoliths are tiny calcium crystals riding on hair cells in the utricle and saccule — gravity tugs them so your brain knows tilt and linear shove. Peel the glitter **crystal grit** on the vestibule beads; **Semicircular loops** **loop swirl** handle spin separately — puff **crystal grit** / **tilt pouch**.', deep: 'Benign paroxysmal positional vertigo is often crystals drifting into a canal — clinicians roll the head to guide grit back home.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'balance', title: 'Semicircular canals', emoji: '🌀', text: 'Three fluid-filled loops detect rotation of your head. When you spin, fluid lags behind and bends hair cells — that is why the world keeps swirling after a merry-go-round. Open **Semicircular loops** for the purple **loop swirl** peel mesh; **Vestibule** **crystal grit** still senses tilt — puff **vest sway**; **Cochlea** **hair comb**.', hl: ['ears', 'brain', 'heart'] },
      { id: 'canalloops', title: 'Semicircular loops', emoji: '🔁', text: 'Each semicircular canal is a partial circle filled with fluid — head rotation pushes the fluid and bends the cupula hair tuft at the base. Peel the violet **loop swirl** arcs beside the cochlea; **Cupula** **flag tuft** is the hair sail each loop bends — puff **loop swirl** / **canal coach**.', deep: 'The three canals sit at right angles — like gyroscope axes — so any spin axis gets a loop that reacts strongest.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'ampulla', title: 'Canal ampulla', emoji: '🎡', text: 'Each semicircular canal swells into an ampulla at the base — the bulge where hair cells sense fluid push. Peel the lavender **swell bulb**, then tap **Crista** **crest comb** for the hair ridge under **Cupula** — ampulla → crest → flag, one nest each.', deep: 'Ampullae are the rotation sensors; utricle and saccule handle tilt — together they feed the vestibular nerve.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'crista', title: 'Crista ampullaris', emoji: '🏔️', text: 'The crista is the ridge of hair cells inside each ampulla — the real sensors under the cupula jelly. Peel the violet **crest comb** on the **swell bulb**; **Cupula** **flag tuft** caps the hairs — mesh nest, not a text flood.', deep: 'Spinning bends the crest hairs via the cupula sail — stop spinning and the crest keeps reporting motion for a beat (that dizzy lag).', hl: ['ears', 'brain', 'nerves'] },
      { id: 'cupula', title: 'Cupula', emoji: '🚩', text: 'The cupula is a jelly cap over the **Crista** **crest comb** — spinning sloshes endolymph and bends that hair ridge like a windsock. Peel the pink **flag tuft**; **Semicircular loops** still arc above.', deep: 'After a wild spin, the cupula keeps drooping for seconds — that mismatch with your eyes is the merry-go-round wobble.', hl: ['ears', 'brain', 'nerves'] },
      { id: 'brain', title: 'Vestibulocochlear nerve', emoji: '🧠', text: 'Cranial nerve VIII carries hearing (cochlea) and balance (vestibule) info to the brainstem and cortex — so you hear a shout and stay upright on one foot. HeadDepth **stem hub** (peel) jumps here; **live map** when **Sounds** on. **Vestibule** **stem sway** zips.', hl: ['nerves', 'brain', 'ears'] },
      { id: 'eustachian', title: 'Eustachian tube', emoji: '🔗', text: 'A narrow tube vents the middle ear to the throat — it equalizes pressure when you swallow or yawn (that pop on airplanes). Peel the mint **throat ear** tube behind the palate; **Swallow** **throat wave** opens it — puff **ear pop** / **vent tube**. Mouth → **Epiglottis** still guards below.', deep: 'Kids’ tubes are shorter and more horizontal — germs climb easier, which is one reason ear infections cluster in early childhood.', hl: ['ears', 'mouth', 'air'] },
    ],
  },
  mouth: {
    id: 'mouth',
    title: 'Mouth',
    emoji: '👄',
    color: '#ff8fab',
    text: 'Digestion starts before the stomach: teeth increase surface area, saliva begins starch breakdown, and the tongue forms a bolus you can swallow safely.',
    subs: [
      { id: 'teeth', title: 'Teeth', emoji: '🦷', text: 'Incisors slice, canines grip, molars grind. Smaller pieces dissolve faster — that is why chewing matters. **Gingiva** **gum cuff** hugs each crown where enamel meets root — puff **taste foam** with **Tongue**; **grind foam** on hard chew.', hl: ['mouth', 'hormones', 'gut', 'immune'] },
      { id: 'gingiva', title: 'Gingiva (gums)', emoji: '🩷', text: 'Gingiva is the pink gum tissue sealing teeth roots from bacteria. Peel the coral **gum cuff**, then tap **Periodontal ligament** **root hammock** that springs the tooth in bone — cuff → hammock, one nest.', deep: 'Gingivitis is inflamed gums that bleed when flossed — it is reversible with cleaning before bone starts to melt away (periodontitis).', hl: ['mouth', 'immune', 'vessels'] },
      { id: 'periodontal', title: 'Periodontal ligament', emoji: '🪢', text: 'The periodontal ligament is a springy fiber hammock that holds each tooth root in its socket. Peel tan **root hammock**, then tap **Cementum** **root coat** on the root surface — hammock → coat, one nest.', deep: 'Periodontitis dissolves this hammock and the bone around it — teeth loosen when the springs vanish.', hl: ['mouth', 'skull', 'vessels', 'immune'] },
      { id: 'cementum', title: 'Cementum', emoji: '🧱', text: 'Cementum is a thin mineral coat on tooth roots — periodontal fibers plug into it like anchors in plaster. Peel the ivory **root coat** under **Periodontal** **root hammock**; **Pulp** still glows deeper inside.', deep: 'Cementum grows slowly lifelong — calculus scrapes sit near this coat, which is why cleaning under the gum line matters.', hl: ['mouth', 'skull', 'vessels'] },
      { id: 'enamel', title: 'Enamel', emoji: '🛡️', text: 'Enamel is the shiny mineral shell on each tooth — harder than bone. Peel the pearly **shield wrap**, then tap **Dentin** **ivory core** under the shell — enamel → dentin, one click each. **Gingiva** **gum cuff** still seals the neck.', hl: ['mouth', 'vessels', 'immune', 'dermis'] },
      { id: 'dentin', title: 'Dentin', emoji: '🦴', text: 'Dentin is the living ivory under enamel — tiny tubes run toward the pulp so cold and sweet can sting. Peel **ivory core**, then nest **Dentinal tubules** **tube paths** or **Pulp** **nerve glow** — ivory → tubes / glow.', deep: 'When enamel wears thin, dentin shows yellowish and feels sensitive — that is living tissue under a worn helmet, not “dirty teeth.”', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'denttubules', title: 'Dentinal tubules', emoji: '🧵', text: 'Dentinal tubules are microscopic tube paths through ivory — fluid and odontoblast processes carry cold and sweet toward pulp. Peel the peach **tube paths** lines in **Dentin** **ivory core**; **Odontoblasts** still make the wall — mesh nest.', deep: 'Open tubules after enamel wear cause ice-cream zings — desensitizing pastes plug the tubes.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'pulp', title: 'Tooth pulp', emoji: '❤️', text: 'Pulp is the soft living core of a tooth — nerves and vessels that feel cold and fuel dentin. Peel **nerve glow**, then tap **Odontoblasts** **dentin makers** lining the chamber wall — glow → makers, one nest.', deep: 'A throbbing toothache is often pulp inflammation — the sealed chamber has nowhere for swelling to go, so pressure screams.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'odontoblast', title: 'Odontoblasts', emoji: '🧱', text: 'Odontoblasts are the dentin makers — a cell layer lining pulp that extends processes into dentin tubes. Peel **dentin makers**, then tap **Predentin** **soft front** for the unmineralized layer they just laid — makers → soft front, one nest.', deep: 'These cells can lay repair dentin after a cavity — biology’s patch job before a filling is needed.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'predentin', title: 'Predentin', emoji: '🧈', text: 'Predentin is the soft front of new dentin — a collagen-rich layer before calcium hardens it into ivory. Peel **soft front**, then tap **Mineralization front** **hard front** where calcium locks collagen into dentin — soft → hard, one nest.', deep: 'Wide predentin on histology can mean fast dentin making — or a pause before mineralization catches up.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'mineralfront', title: 'Mineralization front', emoji: '💎', text: 'The mineralization front is where soft predentin hardens into living ivory — calcium-phosphate crystals lock collagen fibers. Peel **hard front**, then tap **Hydroxyapatite** **crystal grit** that builds the mineral — front → grit, one nest.', deep: 'Fluoride and diet shape how clean this front advances — blotchy fronts show up as chalky enamel/dentin defects.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'hapcrystal', title: 'Hydroxyapatite', emoji: '✦', text: 'Hydroxyapatite is the crystal grit of dentin and enamel — calcium-phosphate lattice that makes teeth hard. Peel **crystal grit**, then tap **Fluorapatite** **F-crystal** when fluoride swaps into the lattice — grit → F-crystal, one nest.', deep: 'Acid from sugar bugs dissolves these crystals first — that is the chalky start of a cavity before soft dentin shows.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'fluorapat', title: 'Fluorapatite', emoji: '🛡️', text: 'Fluorapatite is F-crystal dentin/enamel — fluoride swaps into hydroxyapatite and resists acid better. Peel the mint **F-crystal** sparks on **Hydroxyapatite** **crystal grit** — mesh nest.', deep: 'Topical fluoride turns soft spots into tougher F-crystal — that is why rinses and varnish matter more than swallowing fluoride pills.', hl: ['mouth', 'nerves', 'vessels'] },
      { id: 'tongue', title: 'Tongue', emoji: '👅', text: 'Taste buds detect chemicals, but smell helps flavour too — hold your nose and apple vs onion blur together. Peel the **mouth portal** on the lips for this chip while touring **Head senses**. **Taste buds** chip for pink papillae bumps — puff **bud zip** with **Palate** seal. Lungs → **Nose & smell** sends **flavor team** zips when both chips are open — puff **flavor team**; **sinus haze** from **Sinuses**.', deep: 'Sweet, salty, sour, bitter, and umami are tongue basics; everything else (chocolate, coffee, strawberry) is mostly retronasal smell sneaking in while you chew.', hl: ['mouth', 'air', 'brain'] },
      { id: 'taste', title: 'Taste buds', emoji: '🫧', text: 'Tiny taste receptors cluster in bumps (papillae) on the tongue tip and sides. Peel and tap the pink bead row — they sparkle with **Tongue** **taste foam** and **Nose & smell** **flavor team**. **Palate** roof **seal foam** keeps food from your nose while you chew.', deep: 'Each bud renews its cells every week or so — a practical reason bitter medicine on the tongue can feel less awful after a few days of the same prescription.', hl: ['mouth', 'air', 'brain', 'nerves'] },
      { id: 'palate', title: 'Palate', emoji: '🏛️', text: 'The hard palate is the bony roof that separates mouth from nose — why you can chew and still breathe through your nostrils. Peel the pale arch above the tongue; **Uvula** dangles from the soft palate behind it — puff **seal foam** / **roof seal**.', hl: ['mouth', 'skull', 'air', 'gut'] },
      { id: 'uvula', title: 'Uvula', emoji: '🔔', text: 'The uvula hangs from the soft palate — it helps close off the nose during swallow and triggers gag if touched. Peel the pink **bell** above the tongue root; **Swallow** **throat wave** and **Epiglottis** **lid flip** team — puff **bell seal** / **gag spark**.', deep: 'Snoring sometimes comes from the soft palate + uvula rattling — clinicians trim tissue only when sleep studies show harm, not for looks alone.', hl: ['mouth', 'air', 'immune', 'nerves'] },
      { id: 'swallow', title: 'Swallow', emoji: '⬇️', text: 'The tongue shapes a bolus and pushes it past the epiglottis so food slides into the esophagus, not the windpipe. Tap the throat bead after peeling — **Epiglottis** **lid flip** seals the airway on the same wave. Tummy → **Stomach** catches **bolus drop** zips — puff **throat wave**.', deep: 'Infants “lose” the laryngeal lift timing as they learn — that is why pureed foods come first while the brain trains the swallow reflex.', hl: ['mouth', 'gut', 'lungs', 'nerves', 'immune'] },
      { id: 'epiglottis', title: 'Epiglottis', emoji: '🛡️', text: 'The epiglottis is a leaf-shaped flap that folds over the trachea when you swallow — like a trapdoor over the windpipe. Peel the pink **lid** behind the tongue; **Swallow** **bolus drop** and Lungs → **Airways** **lid flip** share the timing puff. **Tonsils** **throat patrol** still guards the entrance.', deep: 'Talking while chewing is risky because the brain must choreograph lift + close + breathe between bites — choking is what happens when the order slips.', hl: ['mouth', 'air', 'lungs', 'gut', 'immune'] },
      { id: 'chew', title: 'Mastication', emoji: '😋', text: 'Chewing is a rhythmic dance of jaw muscles plus saliva enzymes (like amylase) starting to break starches. Bones → **Mandible & hinge** rocks the TMJ when this chip is open — puff **hinge chew** / **jaw hinge**. **Buccinator** cheek muscle keeps food between teeth — puff **cheek squeeze**.', hl: ['mouth', 'gut', 'lungs', 'immune', 'vessels', 'dermis', 'skull', 'nerves', 'muscles'] },
      { id: 'buccinator', title: 'Buccinator', emoji: '😗', text: 'The buccinator is the cheek muscle that presses food against your teeth while you chew and lets you purse your lips to whistle. Peel the pink **cheek band** beside the molars; **Temporalis** temple band still pulls the jaw up — puff **cheek squeeze** / **cheek spark**.', deep: 'Blowing up balloons trains buccinator strength — musicians and wind players care about this muscle more than most anatomy classes admit.', hl: ['mouth', 'muscles', 'nerves', 'skin'] },
      { id: 'temporalis', title: 'Temporalis', emoji: '⏱️', text: 'The temporalis is a fan-shaped muscle over the temple that lifts the jaw for chewing — feel it bulge when you clench. **Masseter** on the cheek angle also slams the jaw shut — puff **temple clench** / **masseter bite**.', deep: 'Night jaw clenching (bruxism) overworks temporalis — dentists sometimes fit night guards to let the muscle rest.', hl: ['mouth', 'muscles', 'skull', 'nerves'] },
      { id: 'masseter', title: 'Masseter', emoji: '💪', text: 'The masseter is a thick cheek muscle that closes the jaw — one of the strongest muscles for its size. Peel the brick **bite block** on the jaw angle; **Mandible & hinge** **hinge chew** and **Tensor tympani** **drum tug** share chew timing — puff **masseter bite**.', deep: 'Chewing gum works masseter hard — that is why jaw soreness after long gum sessions is common.', hl: ['mouth', 'muscles', 'skull', 'nerves', 'ears'] },
      { id: 'scm', title: 'Sternocleidomastoid', emoji: '🔄', text: 'SCM is the paired neck muscle that turns your head and helps you look around — it bulges when you rotate. Peel the cord along the neck beside **Carotid pulse**; **Accessory nerve** **shrug zip** feeds it — puff **neck turn** / **shrug zip**.', deep: 'Torticollis (“wry neck”) is an SCM spasm — the head tilts one way until the muscle relaxes or is treated.', hl: ['muscles', 'nerves', 'vessels', 'skull'] },
      { id: 'chorda', title: 'Chorda tympani', emoji: '🎵', text: 'A branch of CN VII (facial) crosses the middle ear carrying taste from the front tongue and dry-mouth signals. Peel the thin **taste string** by the ossicles; **Facial nerve** **smile duct** and **Taste buds** **bud zip** meet — puff **front taste** / **smile duct**.', deep: 'Middle-ear surgery cares about this cord — taste on the tongue tip can feel “off” for weeks if the branch gets bruised.', hl: ['mouth', 'nerves', 'ears'] },
      { id: 'saliva', title: 'Saliva', emoji: '💧', text: 'Salivary glands release water, mucus, and enzymes that wet food and begin starch digestion. Peel shows cheek **gland** droplets — tap them on the Head tour; they pair **gland drip** with **Tongue** **flavor team**. **wet gate** at chew start; **dry · conserve** on Jump!.', deep: 'Parotid glands near the ears, submandibular under the jaw, and sublingual under the tongue — together they make about 1–1.5 litres of saliva a day.', hl: ['mouth', 'gut', 'kidneys', 'immune', 'vessels', 'ears'] },
      { id: 'glands', title: 'Salivary glands', emoji: '🫧', text: 'Three pairs wet the mouth: by the ear (parotid), under the jaw, and under the tongue. Open **Parotid gland** **cheek squirt** from the ear portal or peel pink gland beads — puff **gland drip** toward **Saliva** / **Chew**. Lungs → **Sinuses** still shares mucus **sinus haze** for the nasal half of flavor.', hl: ['mouth', 'ears', 'air'] },
      { id: 'parotid', title: 'Parotid gland', emoji: '🍋', text: 'The parotid is the largest salivary gland — it sits in front of the ear and squirts saliva near the upper molars. Peel the yellow **cheek squirt** bubble beside the ear; **Glossopharyngeal** **parotid zip** and **Saliva** **wet foam** share chew timing — puff **cheek squirt** / **gland drip**.', deep: 'Mumps virus loves parotid tissue — swollen cheeks beside the ears were the classic “chipmunk face” sign before vaccines.', hl: ['mouth', 'ears', 'immune', 'nerves'] },
      { id: 'submandibular', title: 'Submandibular gland', emoji: '💧', text: 'The submandibular gland sits under the jaw angle and drips saliva near the floor of the mouth — much of your quiet drool between meals comes from here. Peel the teal **jaw drip** under the chin; **Sublingual gland** **floor bead** and **Parotid** **cheek squirt** share chew — puff **jaw drip** / **wet foam**.', deep: 'Stones can block a submandibular duct — painful swelling under the jaw when eating sour candy is a classic clue.', hl: ['mouth', 'muscles', 'immune', 'gut'] },
      { id: 'sublingual', title: 'Sublingual gland', emoji: '👅', text: 'The sublingual glands lie under the tongue and secrete thinner saliva right onto the mouth floor — they help keep the tongue slick for speech. Peel the rose **floor bead** under the tongue root; **Taste buds** **bud zip** still meets flavor — puff **floor bead** / **taste foam**.', deep: 'Ranula is a blocked sublingual duct ballooning under the tongue — clinicians drain it when it interferes with talking or chewing.', hl: ['mouth', 'nerves', 'immune'] },
      { id: 'tonsils', title: 'Tonsils', emoji: '🟢', text: 'Palatine tonsils are lymph tissue guards at the throat — they sample germs from food and air before you swallow. Peel the green **gate** beads beside the tongue; **Adenoids** hide higher in the nasopharynx — puff **tonsil gate** / **throat patrol**.', deep: 'Kids’ tonsils are busier immune scouts; that is why sore throats and swelling were classic childhood complaints before vaccines and better hygiene.', hl: ['mouth', 'immune', 'vessels'] },
      { id: 'adenoids', title: 'Adenoids', emoji: '🛡️', text: 'Adenoid tissue sits behind the nasal cavity (you cannot see it in the mirror). It samples air germs like tonsils sample food. Peel the purple **nasal guard** above the soft palate; **Nasal turbinates** **turb swirl** passes air through — puff **nasal guard** / **node sniff**.', deep: 'Enlarged adenoids can make kids mouth-breathe at night — clinicians sometimes remove them when sleep or ear tubes are affected.', hl: ['mouth', 'immune', 'air', 'ears'] },
    ],
  },
  muscles: {
    id: 'muscles',
    title: 'Muscles',
    emoji: '💪',
    color: '#ff6b6b',
    text: 'Muscle tissue comes in three flavors: skeletal (voluntary, striated), cardiac (your heart wall), and smooth (gut, vessels). All use actin–myosin filaments sliding past each other — the sarcomere — to shorten and pull.',
    subs: [
      { id: 'skeletal', title: 'Skeletal', emoji: '🏋️', text: 'Skeletal muscle attaches to bones by tendons and only pulls. When you bend your arm or Jump!, motor neurons trigger overlapping protein filaments to slide — the bands here squish shorter. Open Arm → Bones to see biceps/triceps glow as the lever moves.', hl: ['muscles', 'limbBones'] },
      { id: 'cardiac', title: 'Cardiac', emoji: '❤️', text: 'Cardiac muscle cells branch and beat on their own rhythm, kept in sync by electrical junctions. That is why heart tissue keeps pumping even when disconnected — it is built for endurance, not voluntary control. Blood → **Lung loop** pairs **CardiacPulmonaryJumpLink** on Jump! — HUD **sprint loops** tints heart+lungs. Hormones → **Stress** still doubles lub-dub bumps. Blood → **Arteries** surges red on Jump!.', hl: ['muscles', 'heart', 'vessels', 'hormones'] },
      { id: 'smooth', title: 'Smooth', emoji: '🌊', text: 'Smooth muscle lines organs like the stomach and intestines. It squeezes in slow waves (peristalsis) without you thinking — pairs with the Lungs diaphragm for breathing out. Tummy → **Pancreas** sends gold hormone waves into the belly band after a meal — puff **post-meal wave**. Blood → **Capillaries** still brightens nutrient mesh preview. Blood → **Veins** previews sluggish blue return.', hl: ['muscles', 'gut', 'lungs', 'limbBones', 'vessels', 'hormones'] },
      { id: 'fiber', title: 'Sarcomere', emoji: '〰️', text: 'A sarcomere is the contractile unit between Z-lines. Actin and myosin ratchet together using ATP — the sliding filament theory you learn in bio class. The wiggling stripes are that microscopic slide, blown up huge.', hl: ['muscles'] },
    ],
  },
  arm: {
    id: 'arm',
    title: 'Arm',
    emoji: '💪',
    color: '#ffa94d',
    text: 'Your arm is a lever: bone, muscle, blood, and nerves work together so you can reach and grab.',
    subs: [
      { id: 'muscles', title: 'Muscles', emoji: '💪', text: 'Muscles pull on tendons to bend the elbow. Biceps flex; triceps extend. Peel the skin slider or use the chips to zoom in.', hl: ['muscles', 'brain'] },
      { id: 'blood', title: 'Blood', emoji: '🩸', text: 'Red arteries bring oxygen in; blue veins carry waste out. Jump! to see flow speed up.', hl: ['vessels'] },
      { id: 'nerves', title: 'Nerves', emoji: '⚡', text: 'Yellow zaps are nerve signals telling muscles when to fire. Jump! for a quick reflex burst.', hl: ['nerves'] },
      { id: 'bones', title: 'Bones', emoji: '🦴', text: 'The humerus, radius, and ulna form a hinge at the elbow — rigid beams the muscles tug on.', hl: ['limbBones', 'muscles'] },
    ],
  },
  brain: {
    id: 'brain',
    title: 'Brain',
    emoji: '🧠',
    color: '#b197fc',
    text: 'The brain is billions of neurons talking in networks — sensing, deciding, moving, remembering, and keeping you balanced, even while you sleep. Start **Head senses** when teaching the face: peel skin, tap purple portals on eyes, ears, and nose, then follow the zips between chips.',
    subs: [
      { id: 'sensory', title: 'Head senses', emoji: '🗺️', text: 'Eyes, ears, nose, tongue, cheek touch, and jaw hinge are neighborhood sensors. Violet **portals** plus **Olfactory bulb** **bulb spark**, **Thalamus** switchboard, **Carotid pulse**, lacrimal island, epiglottis lid, **Facial** smile arc. Puff **relay flash**, **neck pulse**, **duct drip**, **lid flip**.', deep: 'Multisensory moments (smell + taste + texture) merge in association areas — your brain predicts “cookie” before you finish chewing because networks bind cues together.', hl: ['brain', 'eyeIn', 'eyeOut', 'ears', 'nerves', 'air', 'mouth', 'skull', 'hormones', 'dermis', 'immune', 'limbBones', 'vessels'] },
      { id: 'olfactorybulb', title: 'Olfactory bulb', emoji: '💡', text: 'The olfactory bulb is the brain’s first smell processor — it sits on the cribriform highway and sparks before cortex names a scent. Peel the gold **bulb spark** under the frontal lobe; **Olfactory tract** **scent highway** and **Memory** **scent memory** branch — puff **bulb spark** / **sniff trail**.', deep: 'Dogs have olfactory bulbs huge compared with humans — same architecture, more sniff hardware.', hl: ['brain', 'nerves', 'air', 'lungs'] },
      { id: 'zaps', title: 'Neurons', emoji: '⚡', text: 'Neurons fire all-or-nothing electrical spikes; synapses pass chemical messages to the next cell. Ears → **Cochlea** **audio zaps** streak when **Sounds** maps pitch — puff **audio zaps**; **live map** with CN VIII. **Reflex arc** **fast arc** on Jump!; **Memory** **motor recall**.', hl: ['brain', 'nerves', 'skull', 'muscles', 'ears'] },
      { id: 'memory', title: 'Memory', emoji: '📝', text: 'Short-term holds info for seconds; long-term rewires synapses for facts and skills. Sparkles here = networks strengthening when you recall a name, song, or motor skill. Lungs → **Nose & smell** sends **scent memory** zips on deep inhale — puff **scent memory**; **sniff trail** with **Head senses**. Bones → **Rib cage** shares **cage recall** along the protected chest mid-breath — puff **cage recall**; **Spine** **canal recall**. **recall split** on Jump!.', hl: ['brain', 'muscles', 'eyeIn', 'skull', 'ears', 'nerves', 'spine', 'ribs', 'air'] },
      { id: 'balance', title: 'Balance', emoji: '🤸', text: 'Cerebellum + inner ear + vision together estimate where you are in space. Ears → **Vestibule** **vest sway** meets otolith beads; **Semicircular canals** canal wobble — puff **vest sway** + **canal coach**. Jump! commands muscles to catch you — cerebellum knob wobbles in sync.', hl: ['brain', 'spine', 'nerves', 'ears'] },
      { id: 'hemispheres', title: 'Two halves', emoji: '🌓', text: 'Left and right cerebral hemispheres do not do identical jobs — language often leans left, spatial reasoning often leans right (but brains are diverse!). The pink and blue tints are our cartoon split, not a real scan. **Corpus callosum** **bridge band** links the halves — puff **L/R split** / **bridge band**.', hl: ['brain', 'skull', 'eyeIn', 'ears', 'nerves', 'spine'] },
      { id: 'corpus', title: 'Corpus callosum', emoji: '🌉', text: 'The corpus callosum is a thick nerve bridge so left and right hemispheres share maps and language. Peel the white **bridge band** arching under the cortex; **Two halves** **recall split** on Jump! still fires — puff **bridge band** / **chiasm trace**.', deep: 'Split-brain studies (very rare surgery) showed each hemisphere can learn separately — the bridge normally keeps you feeling like one “self.”', hl: ['brain', 'nerves', 'eyeIn'] },
      { id: 'cerebellum', title: 'Cerebellum', emoji: '🎳', text: 'The cerebellum at the back fine-tunes movement and balance — like a coach correcting your form. It wobbles when you Jump! Ears → **Semicircular canals** drives purple **canal coach** zips into this knob — puff **canal coach**. Nerves → **Reflex arc** still sends faster timing zips to the arm shortcut.', hl: ['brain', 'nerves', 'ears', 'muscles'] },
      { id: 'thalamus', title: 'Thalamus', emoji: '🔀', text: 'Most sensory messages (except smell) pause in the thalamus — a relay hub deep in the brain — before cortex “lights up.” Peel the golden **switchboard** under **Head senses**; **Optic chiasm** **chiasm trace** and Lungs → **Nose & smell** **scent memory** both route through — puff **relay flash** / **scent memory**.', deep: 'Thalamus damage can leave sensations arriving but feeling meaningless — like hearing without understanding, because routing broke before association areas.', hl: ['brain', 'eyeIn', 'nerves', 'ears', 'air'] },
      { id: 'meninges', title: 'Meninges', emoji: '🛡️', text: 'Three membrane layers wrap the brain and cord. Peel **brain wrap**, then nest **Dura** **tough wrap** → **Arachnoid** **web veil** → **CSF** bath — one click, one layer.', deep: 'Meningitis inflames these layers — stiff neck plus fever is the classic “protect the cord” emergency clinicians watch for.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'dura', title: 'Dura mater', emoji: '🛡️', text: 'The dura is the tough outer meningeal layer — leathery lining stuck to the skull inside. Peel **tough wrap**, then nest **Falx** **mid sail** or **Tentorium** **shelf tent** — dura folds first, then arachnoid deeper.', deep: 'Epidural anesthesia slips numbing medicine just outside the dura — that gap is why labor epidurals can dodge spinal fluid.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'falx', title: 'Falx cerebri', emoji: '🗡️', text: 'The falx cerebri is a sickle-shaped dura fold between the two hemispheres — a midline sail that keeps the halves from flopping. Peel **mid sail**, then tap **Superior sagittal sinus** **mid vein** along the top edge — sail → vein, one nest.', deep: 'Extra pressure can herniate brain under the falx edge — clinicians watch midline shift on scans for that reason.', hl: ['brain', 'skull', 'nerves'] },
      { id: 'tentorium', title: 'Tentorium cerebelli', emoji: '⛺', text: 'The tentorium cerebelli is a dura shelf tent between cerebrum and cerebellum — it keeps the big brain from crushing the little brain. Peel the ivory **shelf tent** under **Dura**; **Cerebellum** sits beneath — mesh nest, not a HUD essay.', deep: 'Tentorial herniation pushes brain under this shelf — a life-threatening pressure emergency clinicians watch for.', hl: ['brain', 'skull', 'nerves'] },
      { id: 'sagittalsinus', title: 'Superior sagittal sinus', emoji: '🩸', text: 'The superior sagittal sinus is a big vein channel along the falx top — it drains brain blood and CSF into the venous system. Peel **mid vein**, then tap **Arachnoid granulations** **drain buds** that dump CSF into the vein — vein → buds, one nest.', deep: 'Clots in this sinus can raise pressure and cause headaches — clinicians hunt sagittal sinus thrombosis on special scans.', hl: ['brain', 'skull', 'vessels'] },
      { id: 'arachnoidgran', title: 'Arachnoid granulations', emoji: '🌱', text: 'Arachnoid granulations are tiny CSF drain buds that poke into the sagittal sinus — one-way valves for the bath. Peel the silver **drain buds** on the **mid vein**; **Arachnoid** **web veil** still makes the parent coat — mesh nest.', deep: 'If these buds clog, CSF pressure can rise even when the aqueduct is open — a quiet hydrocephalus clue.', hl: ['brain', 'skull', 'vessels'] },
      { id: 'arachnoid', title: 'Arachnoid mater', emoji: '🕸️', text: 'The arachnoid is the middle meningeal layer — a wispy spider-web coat under the dura. Peel the silver **web veil**, then tap **Pia** **cling film** hugging the cortex — dura → web → cling → CSF.', deep: 'Subarachnoid hemorrhage bleeds into the CSF space under this web — sudden “worst headache” is the classic warning.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'pia', title: 'Pia mater', emoji: '🩷', text: 'The pia is the innermost meningeal film — a cling-wrap that follows every brain fold. Peel the rose **cling film**; tap **Choroid plexus** **csf fountain** for where CSF is made — cling → fountain → float.', deep: 'Pia carries tiny vessels into cortex grooves — surgeons respect this living wallpaper when they open a skull.', hl: ['brain', 'skull', 'spine', 'vessels'] },
      { id: 'choroidplexus', title: 'Choroid plexus', emoji: '⛲', text: 'Choroid plexus is a frilly blood filter that makes most CSF inside the brain ventricles. Peel the teal **csf fountain** nest under **Pia**; **CSF** **csf float** beads spill from here into the bath — mesh nest, not a HUD essay.', deep: 'Too much CSF production or blocked drains = hydrocephalus — pressure rises because the fountain keeps pouring.', hl: ['brain', 'vessels', 'skull', 'spine'] },
      { id: 'csf', title: 'Cerebrospinal fluid', emoji: '💧', text: 'CSF is clear fluid bathing the brain and cord — made at **Choroid plexus** **csf fountain**. Peel **csf float**, then tap **Cerebral aqueduct** **mid pipe** for the narrow drain between ventricles — fountain → float → pipe.', deep: 'Lumbar punctures sample CSF to hunt infection or pressure problems — clinicians measure opening pressure because too much fluid hurts nerves.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'aqueduct', title: 'Cerebral aqueduct', emoji: '🚰', text: 'The cerebral aqueduct is a thin midbrain pipe that drains CSF from the third ventricle to the fourth. Peel **mid pipe**, then tap **Fourth ventricle** **hind bath** where the pipe empties — pipe → hind bath, one nest.', deep: 'Aqueduct stenosis is a classic cause of hydrocephalus in kids — the fountain keeps pouring into a blocked pipe.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'fourthventricle', title: 'Fourth ventricle', emoji: '🛁', text: 'The fourth ventricle is a diamond-shaped CSF bath between pons/medulla and cerebellum — aqueduct inflow, then exits to the outer CSF spaces. Peel **hind bath**, then nest **Magendie** **mid exit** or **Luschka** **side exit** — bath → exits, one nest each.', deep: 'Tumors in the fourth ventricle can block CSF exits fast — nausea and headache can be early pressure clues.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'magendie', title: 'Foramen of Magendie', emoji: '🚪', text: 'The foramen of Magendie is the midline CSF exit from the fourth ventricle into the cisterna magna — the bath’s main drain. Peel **mid exit**, then tap **Cisterna magna** **hind cistern** where CSF pools — exit → cistern, one nest.', deep: 'Congenital atresia of Magendie can trap CSF in the fourth ventricle — surgeons sometimes fenestrate a new exit.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'luschka', title: 'Foramen of Luschka', emoji: '🚪', text: 'The foramina of Luschka are paired side exits from the fourth ventricle into the cerebellopontine cisterns. Peel the cyan **side exit** beads beside **Fourth ventricle** **hind bath**; **Magendie** still drains midline — mesh nest.', deep: 'Choroid plexus can poke out through Luschka — surgeons sometimes see it near the CPA on imaging.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'cisternamagna', title: 'Cisterna magna', emoji: '🫙', text: 'The cisterna magna is a CSF pool behind the medulla under the cerebellum — Magendie’s outflow lands here first. Peel the teal **hind cistern** under **Magendie** **mid exit**; **CSF** still floats outward — mesh nest.', deep: 'Ultrasound and MRI measure this cistern in fetuses — too small or too large can flag development issues.', hl: ['brain', 'skull', 'spine', 'nerves'] },
      { id: 'hypothalamus', title: 'Hypothalamus', emoji: '🌡️', text: 'The hypothalamus sits above the brainstem — it thermostats body temperature, thirst, hunger clocks, and nudges the pituitary. Peel the pink **thermo knob** under **Head senses**; Hormones → **Pituitary** **head stem** zips meet here — puff **thermo nudge** / **calm · feedback**.', deep: 'Fever is hypothalamus turning the set-point up to help immune cells — not just “the body is hot.”', hl: ['brain', 'hormones', 'mouth', 'kidneys'] },
      { id: 'pineal', title: 'Pineal gland', emoji: '🌙', text: 'The pineal gland deep in the brain releases melatonin when it gets dark — your “sleep hormone” schedule. Peel the indigo **night bead** behind the thalamus; Skin → **Melanin** still talks day/night with light — puff **melatonin hush** / **night bead**.', deep: 'Screens at bedtime delay melatonin — blue light tricks the brain into thinking it is still afternoon.', hl: ['brain', 'hormones', 'dermis', 'eyeIn'] },
      { id: 'brainstem', title: 'Brainstem', emoji: '🪵', text: 'Medulla, pons, and midbrain form the brainstem. Peel **stem trunk**, then nest **Midbrain** **top stem** → **Pons** **bridge pad** → **Medulla** **breath knob** — one click per slab.', deep: 'Brainstem injury is life-threatening fast because breathing and blood pressure live here — helmet and seatbelt campaigns target this anatomy.', hl: ['brain', 'nerves', 'heart', 'lungs', 'mouth'] },
      { id: 'midbrain', title: 'Midbrain', emoji: '🔭', text: 'The midbrain is the top brainstem slab — it houses vision/hearing reflex centers and the cerebral aqueduct pipe. Peel **top stem**, then nest **Superior colliculus** **gaze hill**, **Substantia nigra** **dopamine band**, or **Red nucleus** **crawl hub** — one click per nest.', deep: 'Parkinson’s disease targets midbrain dopamine cells — that is why tremor and stiff starts can begin in this small slab.', hl: ['brain', 'nerves', 'eyeIn', 'ears'] },
      { id: 'colliculus', title: 'Superior colliculus', emoji: '👀', text: 'The superior colliculus is a midbrain gaze hill — it maps visual space and helps snap eyes toward sudden motion. Peel **gaze hill**, then tap **Inferior colliculus** **sound hill** just below for hearing reflexes — gaze → sound, one nest.', deep: 'A flash in peripheral vision can yank your eyes via this hill before cortex “decides” — a reflex gaze shortcut.', hl: ['brain', 'nerves', 'eyeIn'] },
      { id: 'incolliculus', title: 'Inferior colliculus', emoji: '🔊', text: 'The inferior colliculus is a midbrain sound hill — it integrates auditory maps before cortex and helps you orient to a sudden noise. Peel **sound hill**, then tap **Lateral lemniscus** **sound highway** feeding it from lower relays — hill → highway, one nest.', deep: 'Lesions here can scramble sound localization even when the cochlea is fine — the map mid-station broke.', hl: ['brain', 'nerves', 'ears'] },
      { id: 'lemniscus', title: 'Lateral lemniscus', emoji: '🛤️', text: 'The lateral lemniscus is a sound highway of axons climbing toward the inferior colliculus — brainstem hearing stations ship maps upward. Peel **sound highway**, then tap **LL nuclei** **relay beads** that switch and sharpen maps along the tract — highway → relays, one nest.', deep: 'Stroke or demyelination along this highway can mute one ear’s map even when the cochlea still wiggles.', hl: ['brain', 'nerves', 'ears'] },
      { id: 'llnuclei', title: 'LL nuclei', emoji: '🔘', text: 'The nuclei of the lateral lemniscus are relay beads along the sound highway — they refine timing and laterality before the inferior colliculus. Peel **relay beads**, then tap **ILD map** **side map** that compares loudness between ears — relays → side map, one nest.', deep: 'Lesions here can scramble which side a sound came from even when both ears still work — the relay math broke.', hl: ['brain', 'nerves', 'ears'] },
      { id: 'ildmap', title: 'ILD map', emoji: '🧭', text: 'The ILD map is a side map of interaural level difference — which ear is louder helps point you toward a sound. Peel the coral **side map** beads on **LL nuclei** **relay beads** — mesh nest.', deep: 'Headphones that flatten ILD cues make games feel “inside your head” — the side map never gets a real left/right skew.', hl: ['brain', 'nerves', 'ears'] },
      { id: 'nigra', title: 'Substantia nigra', emoji: '🌑', text: 'The substantia nigra is a dark dopamine band in the midbrain — it helps start and smooth voluntary moves. Peel the charcoal **dopamine band** under **Midbrain** **top stem**; **Red nucleus** **crawl hub** neighbors it — mesh nest.', deep: 'Parkinson’s fades this band’s pigment on pathology — clinicians treat the missing dopamine signal, not the color itself.', hl: ['brain', 'nerves', 'muscles'] },
      { id: 'rednucleus', title: 'Red nucleus', emoji: '🔴', text: 'The red nucleus is a midbrain crawl hub — it helps coordinate flexor tone and early crawling/reaching paths. Peel the crimson **crawl hub** beside **Substantia nigra** **dopamine band**; **Pons** still bridges below — mesh nest.', deep: 'In adults the red nucleus is quieter than in babies — cortex takes over fine reach, but the hub still shapes tone.', hl: ['brain', 'nerves', 'muscles'] },
      { id: 'pons', title: 'Pons', emoji: '🌉', text: 'The pons is the middle brainstem bridge — it relays face and hearing signals and helps pace breathing with the medulla. Peel the lilac **bridge pad** between **Midbrain** **top stem** and **Medulla** **breath knob**.', deep: 'Pontine strokes can lock in a locked-in state — awareness stays while motor paths freeze, so early imaging matters.', hl: ['brain', 'nerves', 'ears', 'lungs'] },
      { id: 'medulla', title: 'Medulla oblongata', emoji: '🫁', text: 'The medulla is the lowest brainstem slab — it keeps breathing and heart rhythm going without you thinking. Peel the coral **breath knob** under **Pons** **bridge pad**; **Vagus** **wander calm** still exits nearby.', deep: 'If the medulla fails, breathing stops — that is why “brainstem death” exams check these automatic reflexes.', hl: ['brain', 'nerves', 'heart', 'lungs'] },
    ],
  },
  nerves: {
    id: 'nerves',
    title: 'Nerves',
    emoji: '⚡',
    color: '#ffd43b',
    text: 'The nervous system is electrical text messages: sensory neurons in, interneurons decide, motor neurons out. The spinal cord is a fast back-up highway when the brain is still catching up.',
    subs: [
      { id: 'spinal', title: 'Spinal cord', emoji: '🪜', text: 'Protected inside vertebrae, the spinal cord carries ascending sensory tracks and descending motor commands. Damage here is serious — that is why helmets and seatbelts matter. Nerves → **Action potentials** shares yellow **stem split** zips at the brainstem fork — puff **stem split**. Brain → **Two halves** **L/R highway** down the canal. Brain → **Memory** **recall coach** on Jump! **Reflex arc** **blink coach**. Bones → **Spine** glows the vertebrae column.', hl: ['nerves', 'spine', 'eyeIn', 'brain'] },
      { id: 'trigeminal', title: 'Trigeminal nerve', emoji: '〰️', text: 'Cranial nerve V splits into three branches: forehead (V1), cheek (V2), and jaw (V3) — touch, chew, and toothache highway. Peel the gold **V-fork** by the stem hub or use the face portal — puff **V-fork zip** with **Face touch**; **jaw hinge** with **Mandible**. **Reflex arc** **blink coach** still hops to the eye.', deep: 'Dentists numb V3 before drilling; migraines sometimes hijack V1 — same nerve family, very different “ouch” stories.', hl: ['nerves', 'dermis', 'mouth', 'skull', 'brain', 'eyeIn'] },
      { id: 'oculomotor', title: 'Oculomotor nerves', emoji: '👀', text: 'Cranial nerves III, IV, and VI steer your extraocular muscles — they aim each eye together so you get single binocular vision. Peel the amber **orbit ring** beside the stem — puff **orbit steer** with **Pupil** / **Fovea**; **Trochlear** CN IV tilts the eye subtly.', deep: 'Six muscles per eye sounds like overkill until you try to read while riding a bus — micro-steering keeps text steady.', hl: ['nerves', 'eyeIn', 'eyeOut', 'brain'] },
      { id: 'trochlear', title: 'Trochlear nerve', emoji: '🔄', text: 'Cranial nerve IV innervates the superior oblique — the muscle that helps you look down and in. Peel the slim **tilt zip** by the orbit hub; **Oculomotor** **orbit steer** and **Iris ring** still flare together — puff **tilt steer** / **orbit steer**.', deep: 'Trochlear palsy shows up as vertical double vision when looking toward the nose — clinicians test by watching you read downward on a page.', hl: ['nerves', 'eyeIn', 'eyeOut'] },
      { id: 'abducens', title: 'Abducens nerve', emoji: '↔️', text: 'Cranial nerve VI drives the lateral rectus — the muscle that looks your eye outward (away from the nose). Peel the blue **side steer** zip on the orbit ring; **Oculomotor** and **Trochlear** still team for gaze — puff **side steer** / **orbit steer**.', deep: 'CN VI has a long path inside the skull — increased pressure can stretch it first, showing up as horizontal double vision.', hl: ['nerves', 'eyeIn', 'eyeOut', 'brain'] },
      { id: 'facial', title: 'Facial nerve', emoji: '😊', text: 'Cranial nerve VII runs from the brainstem out to the cheeks, eyelids, and tongue tip taste — think smiles, blinks, and tear duct squeeze. Peel the rose **smile arc** by the stem; **Skin → Face touch** **cheek spark** pairs with **Lacrimal gland** **duct drip** — puff **smile duct** / **cheek spark**.', deep: 'Bell palsy is a sudden VII glitch — one half of the face droops because motor commands cannot reach those muscles until the nerve recovers.', hl: ['nerves', 'dermis', 'eyeOut', 'mouth', 'brain'] },
      { id: 'hypoglossal', title: 'Hypoglossal nerve', emoji: '👅', text: 'Cranial nerve XII steers tongue muscles — speech, lick, and bolus shaping for **Swallow**. Peel the yellow **tongue root** zip beside the stem; **Taste buds** **bud zip** and **Mastication** **hinge chew** share the mouth team — puff **tongue steer** / **bolus shape**.', deep: 'Stroke can knock out XII on one side — the tongue deviates toward the weak muscle when you stick it out, a quick bedside clue for clinicians.', hl: ['nerves', 'mouth', 'brain'] },
      { id: 'vagus', title: 'Vagus nerve', emoji: '🫁', text: 'Cranial nerve X wanders chest and belly — in the head it helps throat swallowing and slows the heart when you calm down. Peel the teal **wander cord** at the stem; **Swallow** **throat wave** and Heart → **Pacemaker** **calm dub** pair on Rest — puff **wander calm** / **throat wave**.', deep: 'Vagus tone is the “rest and digest” brake — deep slow breathing can nudge it, which is why calm-down exercises mention breath, not just thoughts.', hl: ['nerves', 'mouth', 'heart', 'gut', 'brain'] },
      { id: 'glossopharyngeal', title: 'Glossopharyngeal nerve', emoji: '👅', text: 'Cranial nerve IX carries taste from the back of the tongue and throat touch — plus helps the parotid gland spit saliva. Peel the rose **throat taste** fork at the stem; **Tonsils** **throat patrol** and **Taste buds** **bud zip** bridge — puff **back taste** / **parotid zip**.', deep: 'A sore throat that hurts only when swallowing may be IX territory — clinicians check tonsils and the back wall, not just the tip.', hl: ['nerves', 'mouth', 'ears', 'immune'] },
      { id: 'accessory', title: 'Accessory nerve', emoji: '💪', text: 'Cranial nerve XI powers neck and shoulder shrug muscles (and works with the vagus in the throat). Peel the silver **shrug zip** leaving the stem; **Brainstem** **stem split** shares the highway — puff **shrug zip** / **neck steer** on Jump!.', deep: 'Doctors test XI by asking you to shrug against resistance — weakness hints at neck/spine or nerve root trouble.', hl: ['nerves', 'muscles', 'brain', 'spine'] },
      { id: 'myelin', title: 'Myelin', emoji: '🧈', text: 'Myelin is a fatty insulation wrap around many axons — like rubber on a wire, it speeds signals and stops leaks. Nerves → **Trigeminal nerve** shows the same insulation on face branches — puff **V-fork zip** on cheek. **Reflex arc** **blink coach** toward the eye. **Spine** vertebrae glow.', hl: ['nerves', 'spine', 'dermis', 'eyeIn'] },
      { id: 'signals', title: 'Action potentials', emoji: '💥', text: 'Neurons fire brief voltage spikes down the axon; at synapses they release neurotransmitters to the next cell. The yellow zips are that spike train in cartoon form — real signals are faster than any animation here. Hormones → **Stress** shares **dub arc** on Jump! when the beat is up — puff **dub arc**; **sprint arc** without vent. **stem arc** at rest.', hl: ['nerves', 'brain', 'heart', 'spine', 'eyeIn', 'hormones'] },
      { id: 'reflex', title: 'Reflex arc', emoji: '🦵', text: 'A knee tap can loop sensory → spinal interneuron → motor without waiting for the brain — you jerk before you “decide.” Watch the shortcut arc on the arm path plus a gold highway up the spinal canal. Heart → **Pacemaker** pairs **lub sprint** on Jump! when beat meets shortcut — puff **lub sprint**; **blink arc** with **Stress**. **stem sprint** without vent.', hl: ['nerves', 'spine', 'muscles', 'brain', 'eyeIn', 'heart', 'hormones'] },
    ],
  },
  hormones: {
    id: 'hormones',
    title: 'Hormones',
    emoji: '🧪',
    color: '#da77f2',
    text: 'The endocrine system sends chemical messages in your bloodstream — slower than nerves but longer-lasting. Glands release hormones that dial metabolism, growth, stress response, and more.',
    subs: [
      { id: 'pituitary', title: 'Pituitary', emoji: '🎛️', text: 'The pea-sized pituitary under the brain is the master gland — it tells other glands when to release their hormones. Think of it as mission control with lots of downstream orders. Hormones → **Stress** (Rest) sends green calm feedback loops here — HUD puff **calm · feedback**. Kidneys → **ADH & water** shows blue reclaim motes fired from here when you are dehydrated. Bones → **Joints & fluid** catches slow sky-blue growth pulses to the knees.', hl: ['hormones', 'brain', 'kidneys', 'limbBones'] },
      { id: 'thyroid', title: 'Thyroid', emoji: '🦋', text: 'The thyroid in your neck releases thyroxine, which sets your metabolic throttle — how fast cells burn fuel. Too much feels jittery; too little feels sluggish. Tummy → **Pancreas** shares **throttle meet** insulin arcs — puff **throttle meet** on pancreas chip. Heart → **Ventricles** pairs pink **metabolic squeeze** zips on each beat — HUD puff **metabolic squeeze**. Iodine from food (and toothpaste!) feeds thyroid hormone — Mouth → **Teeth** still lights pink iodine. Skin → **Melanin** extends dual sun↔neck vitamin arcs — melanin granules swell on this chip too. Heart → **Two loops** and Blood → **Cells** share metabolic HUD tint. Hormones → **Chemical signals** adds broadcast zips.', hl: ['hormones', 'mouth', 'dermis', 'heart', 'vessels', 'gut'] },
      { id: 'adrenal', title: 'Adrenals', emoji: '🔥', text: 'Adrenal glands sit atop the kidneys and squirt cortisol and adrenaline when you are stressed or need a burst — fight-or-flight chemistry. Press Jump! on the Stress chip and watch purple motes race through the blood loops, cyan **airway** streaks widen the bronchi, plus a **purple→yellow** arc up the spinal cord (same nerves highway as Action potentials). Lungs → **Airways** previews the bronchial breeze when this chip is open. Eye → **Pupil** previews steady iris dilation from this chip — the cartoon fight-or-flight wide eye.', hl: ['hormones', 'kidneys', 'vessels', 'nerves', 'air', 'eyeIn'] },
      { id: 'messengers', title: 'Chemical signals', emoji: '💌', text: 'Hormones travel dissolved in blood, bind receptors on target cells, and change gene activity or metabolism. The drifting gold motes are that slow broadcast network — Tummy → **Pancreas** keeps the yellow organ glowing and insulin pulses crossing even without Jump!. Hormones → **Thyroid** tints the butterfly gland pink and adds HUD puff **broadcast** / **throttle**. Jump! still speeds the fleet. Blood → **Cells & plasma** shares the same gold motes in the vessels.', hl: ['hormones', 'vessels', 'gut'] },
      { id: 'stress', title: 'Stress & Jump!', emoji: '🏃', text: 'Press Jump! to mimic a sprint: heart and lungs speed up while adrenal hormones widen airways and boost blood sugar — the **cortisol surge** is the pink zips along the vessels. Nerves → **Action potentials** pairs **dub arc** on Jump! when heartbeat meets spike train — puff **dub arc**; **blink arc** with **Reflex**. **sprint arc** / **arc blink** on **Pupil**. **calm · feedback** when resting.', hl: ['hormones', 'heart', 'lungs', 'vessels', 'muscles', 'eyeIn', 'nerves'] },
    ],
  },
  tummy: {
    id: 'tummy',
    title: 'Tummy',
    emoji: '🍎',
    color: '#ffc43d',
    text: 'Digestion is mechanical breaking + chemical enzymes along a long tube, then absorption into blood — turning lunch into fuel and building blocks.',
    subs: [
      { id: 'stomach', title: 'Stomach', emoji: '🥣', text: 'Acid and pepsin begin protein digestion; churning turns food into chyme. The stomach lining protects itself with mucus — the wobble here is our cartoon mixer. Blood → **Capillaries** shows **stomach mesh** absorb zips — puff **slow · mesh**. **Veins** cyan **slow return**. Bolus from chew. **Bile** drips. Jump! burp bubble.', hl: ['gut', 'mouth', 'vessels'] },
      { id: 'gut', title: 'Intestines', emoji: '🌀', text: 'Small intestine: most nutrients absorb into capillaries. Smooth muscle peristalsis moves chyme along — watch the squeeze wave rip down the coil. Blood → **Capillaries** draws orange absorb zips plus green **waste return** — puff **waste return** on this chip. Tummy → **Pancreas** links gold **post-meal wave** into Muscles → **Smooth**. Blood → **Veins** still catches slow blue return after a meal.', hl: ['gut', 'mouth', 'vessels', 'muscles', 'hormones'] },
      { id: 'liver', title: 'Liver', emoji: '🟤', text: 'The liver makes bile to help break fats, stores glycogen, detoxifies chemicals, and builds proteins like albumin — a busy chemical factory above the stomach. Open **Bile & gallbladder** for the full yellow drip animation from the green sac tucked under the liver. **Stomach** chip previews the same sac squeeze and yellow duct motes toward chyme.', hl: ['gut'] },
      { id: 'bile', title: 'Bile & gallbladder', emoji: '💛', text: 'Bile emulsifies fats (breaks big droplets into tiny ones) so enzymes can work. The gallbladder stores extra bile and squirts it into the duodenum after you eat — watch the yellow drips slide down when this chip is open. Tummy → **Pancreas** teams gold enzyme zips with bile at the duodenum — HUD puff **emulsify team** / **enzyme meet**; pancreas mesh glows on this chip without Jump!.', hl: ['gut', 'hormones'] },
      { id: 'pancreas', title: 'Pancreas', emoji: '🍬', text: 'The pancreas squirts digestive enzymes into the small intestine and releases insulin when blood sugar rises after a meal. The gold pulses are our cartoon of insulin broadcast. Hormones → **Thyroid** links gold+pink **throttle meet** zips belly→neck — puff **throttle meet**. Muscles → **Smooth** ripples faster with **post-meal wave** zips when this chip is open — no Jump! required. Tummy → **Bile & gallbladder** still teams at the duodenum. Hormones → **Chemical signals** shows the steady bridge to mission control.', hl: ['gut', 'hormones', 'muscles'] },
    ],
  },
  bones: {
    id: 'bones',
    title: 'Bones',
    emoji: '🦴',
    color: '#f8f0c8',
    text: 'The skeleton is living tissue: rigid matrix for leverage, armour for organs, and a factory for blood cells in marrow — all wrapped in cartilage at joints.',
    subs: [
      { id: 'skull', title: 'Skull', emoji: '💀', text: 'Cranial bones protect the brain; the mandible is the moving jaw hinge — open **Mandible & hinge** (peel) to watch the U-shaped jaw rock while you chew. **Sella turcica** **saddle pit** cradles **Pituitary** under the brain — **Foramen magnum** is the spinal doorway.', hl: ['skull', 'brain', 'nerves', 'spine', 'ribs', 'mouth', 'hormones'] },
      { id: 'sella', title: 'Sella turcica', emoji: '🏔️', text: 'The sella turcica is a bony saddle in the sphenoid skull that cups the pituitary gland like an egg in a nest. Peel the tan **saddle pit** behind the nasal roof; **Sphenoid sinus** **skull cave** sits forward — puff **saddle pit** / **head stem** with Hormones → **Pituitary**.', deep: 'Pituitary tumors sometimes widen the sella on MRI — clinicians measure that bony cup when hormones go off-rails.', hl: ['skull', 'brain', 'hormones', 'air'] },
      { id: 'foramen', title: 'Foramen magnum', emoji: '🚪', text: 'The foramen magnum is the opening where the brainstem becomes the spinal cord — brain meets spine highway. Peel the oval **neck door** under the head; **Brainstem** **stem split** continues down — puff **neck door** / **stem split**.', deep: 'Chiari malformations crowd this doorway — symptoms can be headache or balance trouble when brain tissue dips too low.', hl: ['skull', 'spine', 'nerves', 'brain'] },
      { id: 'zygomatic', title: 'Zygomatic arch', emoji: '🌉', text: 'The zygomatic arch is the cheekbone bridge you feel in front of your ear — it protects the temple and anchors chewing muscles. Peel the ivory **cheek bridge** beside the ear; **Masseter** **masseter bite** clips underneath — puff **cheek bridge** / **masseter bite**.', deep: 'Boxers call it the cheekbone for a reason — a hit here can fracture the arch before the brain case cracks.', hl: ['skull', 'muscles', 'mouth', 'ears'] },
      { id: 'jaw', title: 'Mandible & hinge', emoji: '🦴', text: 'The mandible is the only skull bone that swings on a joint (TMJ) to open and close your mouth. Peel the bone arc — **TMJ disc** **hinge slip** shows the cartilage shim; **Hyoid bone** floats above — puff **jaw hinge** / **hinge chew**.', deep: 'TMJ stands for temporomandibular joint — a sliding hinge with a cartilage disc; crunchy or painful clicks mean a dentist visit, not cartoon wobble.', hl: ['skull', 'limbBones', 'mouth', 'muscles', 'nerves'] },
      { id: 'tmj', title: 'TMJ disc', emoji: '💿', text: 'The temporomandibular joint has a cartilage disc that slides as you open wide — it stops bone grinding on bone. Peel the pale **hinge slip** by the ear root; **Mandible** **hinge chew** wobbles with chew — puff **hinge slip** / **jaw hinge**.', deep: 'Jaw clicking often means the disc slips forward then pops back — physical therapy and night guards can calm noisy TMJs.', hl: ['skull', 'mouth', 'muscles', 'ears', 'nerves'] },
      { id: 'hyoid', title: 'Hyoid bone', emoji: '🪝', text: 'The hyoid is a U-shaped floating bone in the neck — no joint to other bones, but tongue and swallow muscles hang from it. Peel the ivory **U-neck float** above the larynx; **Swallow** **throat wave** and **Larynx** **voice box** share timing — puff **U-neck float** / **throat wave**.', deep: 'Forensic shows sometimes note hyoid bruising in strangulation — it is a delicate anchor for throat motion.', hl: ['skull', 'mouth', 'lungs', 'nerves'] },
      { id: 'spine', title: 'Spine', emoji: '🪜', text: 'Vertebrae stack with intervertebral discs (shock cushions) and shelter the spinal cord — the superhighway between brain and body. Bones → **Skull** shares **stack helmet** zips vertebrae toward the cranium mid-breath — puff **stack helmet**; **Memory** **canal recall**. **stack recall** with **Ribs**.', hl: ['spine', 'nerves', 'brain', 'ribs', 'skull'] },
      { id: 'ribs', title: 'Rib cage', emoji: '🛡️', text: 'Ribs + sternum guard heart and lungs. Intercostal muscles lift the cage so volume increases — paired with the diaphragm for breathing. Bones → **Skull** shares **cage helmet** sternum-to-cranium mid-breath — puff **cage helmet**; **stack helmet** with **Spine**. **cage pump** on beat.', hl: ['ribs', 'lungs', 'heart', 'air', 'spine', 'brain', 'skull'] },
      { id: 'legs', title: 'Lower limb', emoji: '🦵', text: 'Femur is the longest, strongest bone. Knee hinge + ankle pivot transfer your whole weight every step — the swing animation shows flexion and extension. Blood → **Veins** lights the blue leg return highway; Jump! for a muscle pump surge.', hl: ['limbBones', 'vessels'] },
      { id: 'joints', title: 'Joints & fluid', emoji: '🫧', text: 'Synovial joints are cushioned by cartilage and slippery synovial fluid so bones glide instead of grinding. Teal beads mark hips, knees, and shoulders in this view — compare the Arm stop’s elbow hinge too. Hormones → **Pituitary** sends slow sky-blue growth hormone zips to the knees when you read about joints. Muscles → **Smooth** still ripples the belly band.', hl: ['limbBones', 'muscles', 'hormones'] },
      { id: 'marrow', title: 'Marrow', emoji: '🩸', text: 'Red marrow inside bones makes new blood cells — red cells, white cells, platelets — through hematopoiesis. Yellow marrow stores fat in adults but can switch back if you need more blood cells. Blood → **Platelets & WBC** adds a dual amber+red factory trail from the femur — **Jump!** speeds platelets into the loop. Open **Cells & plasma** and Jump! for HUD puff **factory surge** — vessel rush without switching chips.', hl: ['limbBones', 'vessels'] },
    ],
  },
  kidneys: {
    id: 'kidneys',
    title: 'Kidneys',
    emoji: '💧',
    color: '#b197fc',
    text: 'Kidneys filter about 180 litres of fluid a day — mostly reclaiming water and salts — and fine-tune blood chemistry while making urine from leftover waste.',
    subs: [
      { id: 'nephron', title: 'Nephron', emoji: '🔬', text: 'Each kidney has about a million nephrons: a glomerulus filters plasma, the tubule reabsorbs glucose, ions, and water you need, and what is left becomes urine. Open this chip — the purple coil is one tubule blown up big; the red knob is the glomerulus. Kidneys → **ADH** shares **tubule reclaim** along the coil when water is scarce — puff **tubule reclaim**; **pressure coil** on strong beat. **tubule drain** when full.', hl: ['kidneys', 'vessels'] },
      { id: 'filter', title: 'Filtration', emoji: '✨', text: 'Blood pressure pushes water and small solutes into the tubule; big cells and proteins stay in vessels. It is selective, not a kitchen strainer — follow the drops! Kidneys → **Bladder** sends **purple hold** while storage mid-fills — puff **purple hold**; **reclaim coil** with **ADH**. **pressure coil** on beat.', hl: ['kidneys', 'vessels', 'immune', 'hormones'] },
      { id: 'adh', title: 'ADH & water', emoji: '🏜️', text: 'When you are low on water, the pituitary releases ADH — antidiuretic hormone — and kidneys reclaim more H₂O back into blood instead of peeing it away. Kidneys → **Bladder** pairs **hold reclaim** when storage is mid-fill — puff **hold reclaim**; **tubule reclaim** with **Nephron**. **hold ring** / **cool drain**.', hl: ['kidneys', 'sweat', 'hormones', 'vessels', 'mouth', 'dermis'] },
      { id: 'bladder', title: 'Bladder', emoji: '🎈', text: 'Ureters drip urine into the muscular bladder. Stretch receptors fire when full, creating the urge to go — the swell animation shows filling vs emptying. Kidneys → **Filtration** pairs **purple hold** along the ureter mid-fill — puff **purple hold**; **hold reclaim** with **ADH**. **coil drain** / **hold drain**.', hl: ['kidneys', 'hormones'] },
      { id: 'out', title: 'Urethra', emoji: '🚽', text: 'The urethra carries urine out. Sphincter muscles control release — part learned control as you grow. Healthy pee means kidneys and plumbing did their job. Kidneys → **Bladder** shares **hold drain** when the balloon is stretched — puff **hold drain**; **tubule drain** while filling; **purple drain** during release. **Filtration** path. **Sweat** **cool budget**.', hl: ['kidneys', 'sweat'] },
    ],
  },
  skin: {
    id: 'skin',
    title: 'Skin',
    emoji: '🧴',
    color: '#ffcba4',
    text: 'Skin is your waterproof wrapper, thermometer, and first line of defense. The outer layer replaces itself constantly; below, blood vessels, nerves, and immune cells keep you sealed and sensing.',
    subs: [
      { id: 'layers', title: 'Layers', emoji: '📚', text: 'Epidermis (barrier), dermis (strength, nerves, vessels), and hypodermis (fat padding). The slab here peels apart so you can see the stack — like a cartoon cross-section, not a microscope slide.', hl: ['dermis', 'skin'] },
      { id: 'sweat', title: 'Sweat', emoji: '💦', text: 'Sweat glands dump water and salts to the surface; evaporation cools you. Skin → **Touch** sends cyan **thermal zip** from touch spots toward sweat beads — puff **heat flush** on Jump!. **Jump!** alone still heats you — puff **cool**. Kidneys → **Urethra** / **ADH** budget zips unchanged.', hl: ['sweat', 'dermis', 'kidneys', 'nerves'] },
      { id: 'melanin', title: 'Melanin', emoji: '☀️', text: 'Melanocytes make melanin pigment that soaks up UV before it damages DNA. Open this chip or press Jump! — the brown granules swell as your cartoon skin “warms up” in the sun. Hormones → **Thyroid** sends a dual golden vitamin trail skin↔neck — HUD puff **vitamin trail**; thyroid butterfly brightens while this chip is open. Real sunscreen still matters!', hl: ['dermis', 'hormones'] },
      { id: 'touch', title: 'Touch', emoji: '✋', text: 'Mechanoreceptors in the dermis detect pressure, vibration, and texture. Signals race along sensory neurons to the somatosensory cortex — your brain maps hot, cold, soft, and sharp. Kidneys → **ADH** draws pale **dry skin** zips + dimmer sweat beads — puff **dry skin**. **Sweat** **thermal zip** / **heat flush** on Jump!. Nerves → **Myelin** toward the spine.', hl: ['dermis', 'nerves', 'spine', 'sweat', 'kidneys'] },
      { id: 'defense', title: 'Immune patrol', emoji: '🛡️', text: 'Lymph nodes and roaming white blood cells spot germs that breach the skin. Green glows are our cartoon of antibodies and macrophages rushing to a cut — the same story as Blood → Lymph and Platelets & WBC below the skin. Steady **node loop** arcs link all three chips without Jump! — puff **steady patrol** / **rush nodes** on Jump!. Blood → **Platelets** still runs the germ chase animation.', hl: ['immune', 'vessels'] },
      { id: 'face', title: 'Face touch', emoji: '😊', text: 'Cheeks, lips, and forehead pack mechanoreceptors — you feel wind, a kiss, or a bug landing. Peel shows amber **cheek spark** spots; they send zips toward **Brain → Head senses** and **Nerves → Myelin**. Mouth → **Tonsils** **throat patrol** at the throat gate.', deep: 'The face has a huge share of the brain’s touch map (the “cortical homunculus” looks like a giant head on tiny hands) because fine sensation here matters for speech, eating, and expression.', hl: ['dermis', 'skin', 'nerves', 'brain', 'mouth'] },
    ],
  },
}

export type Vis = Partial<Record<Sys, number>>

const base: Record<Sys, number> = {
  skin: 0.055, skull: 0.22, trunk: 1, spine: 1, ribs: 0.55, limbBones: 1, muscles: 0.85, vessels: 1,
  nerves: 0.9, heart: 1, lungs: 0.9, brain: 1, gut: 1, kidneys: 0.75, ears: 0.55, mouth: 0.45,
  dermis: 0.4, sweat: 0.35, immune: 0.3, hormones: 0.45, eyeIn: 0.35, eyeOut: 0.3, air: 0.8,
}

export function visFor(part: Part, sub: string | null): Record<Sys, number> {
  const v = { ...base }
  const set = (o: Vis) => Object.assign(v, o)
  if (part === 'heart') set({ eyeIn: 0.02, eyeOut: 0.15, trunk: 0.95, ribs: 0.06, lungs: 0.05, spine: 0.08, limbBones: 0.06, muscles: 0.04, nerves: 0.04, brain: 0.05, gut: 0.05, skull: 0.03, air: 0.05, skin: 0.03 })
  if (part === 'blood') set({ eyeIn: 0.04, eyeOut: 0.2, trunk: 0.2, ribs: 0.12, heart: 0.65, lungs: 0.45, limbBones: 0.15, muscles: 0.12, brain: 0.1, gut: 0.08, skull: 0.06, kidneys: 0.1, ears: 0.06, mouth: 0.05, air: 0.05, skin: 0.05, vessels: 1, nerves: 0.15 })
  if (part === 'nerves') set({ eyeIn: 0.05, eyeOut: 0.22, trunk: 0.12, ribs: 0.1, heart: 0.12, lungs: 0.1, limbBones: 0.14, muscles: 0.35, brain: 0.55, gut: 0.08, skull: 0.08, kidneys: 0.06, vessels: 0.2, skin: 0.06, nerves: 1, spine: 0.85 })
  if (part === 'hormones') set({ eyeIn: 0.06, eyeOut: 0.28, trunk: 0.12, ribs: 0.1, heart: 0.35, lungs: 0.25, limbBones: 0.12, muscles: 0.15, brain: 0.45, gut: 0.1, skull: 0.08, nerves: 0.2, skin: 0.06, kidneys: 0.4, vessels: 0.55, hormones: 1 })
  if (part === 'lungs') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.25, ribs: 0.25, heart: 0.45, spine: 0.15, limbBones: 0.1, muscles: 0.08, nerves: 0.08, brain: 0.1, gut: 0.12, skull: 0.05, vessels: 0.25, lungs: 0.85, air: 1, skin: 0.05 })
  if (part === 'eye') set({ eyeIn: 1, trunk: 0.05, eyeOut: 1, ribs: 0.05, heart: 0.1, lungs: 0.05, spine: 0.15, limbBones: 0.05, muscles: 0.05, vessels: 0.05, nerves: 0.7, gut: 0.05, skull: 0.0, brain: 0.22, ears: 0.08, mouth: 0.06, air: 0.05, skin: 0.05 })
  if (part === 'ears') set({ eyeIn: 0.08, eyeOut: 0.35, trunk: 0.06, ribs: 0.06, heart: 0.08, lungs: 0.06, limbBones: 0.06, muscles: 0.05, vessels: 0.08, gut: 0.05, skull: 0.08, kidneys: 0.04, mouth: 0.05, air: 0.04, skin: 0.05, ears: 1, brain: 0.45, nerves: 0.85 })
  if (part === 'mouth') set({ eyeIn: 0.1, eyeOut: 0.4, trunk: 0.08, ribs: 0.08, heart: 0.1, lungs: 0.08, limbBones: 0.08, muscles: 0.06, vessels: 0.1, brain: 0.15, skull: 0.05, kidneys: 0.04, ears: 0.1, air: 0.04, skin: 0.06, mouth: 1, gut: 0.35 })
  if (part === 'arm') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.05, ribs: 0.1, heart: 0.1, lungs: 0.08, spine: 0.15, brain: 0.12, gut: 0.05, skull: 0.05, air: 0.05, skin: 0.04 })
  if (part === 'muscles') set({ eyeIn: 0.05, eyeOut: 0.22, trunk: 0.15, ribs: 0.12, heart: 0.4, lungs: 0.2, limbBones: 0.25, brain: 0.12, gut: 0.35, vessels: 0.2, nerves: 0.15, skin: 0.05, muscles: 1 })
  if (part === 'brain') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.15, ribs: 0.12, heart: 0.12, lungs: 0.1, limbBones: 0.12, muscles: 0.1, vessels: 0.15, gut: 0.05, skull: 0.12, air: 0.05, spine: 0.5, skin: 0.05 })
  if (part === 'tummy') set({ eyeIn: 0.04, eyeOut: 0.25, trunk: 0.08, ribs: 0.2, heart: 0.2, lungs: 0.2, limbBones: 0.15, muscles: 0.1, vessels: 0.15, nerves: 0.1, brain: 0.1, skull: 0.05, air: 0.05, spine: 0.3, gut: 1, kidneys: 0.35, skin: 0.05 })
  if (part === 'bones') set({ eyeIn: 0.03, eyeOut: 0.2, trunk: 0.12, heart: 0.08, lungs: 0.08, brain: 0.1, gut: 0.06, vessels: 0.12, nerves: 0.15, muscles: 0.2, kidneys: 0.05, air: 0.04, skin: 0.04, skull: 1, spine: 1, ribs: 1, limbBones: 1 })
  if (part === 'kidneys') set({ eyeIn: 0.04, eyeOut: 0.22, trunk: 0.1, ribs: 0.15, heart: 0.18, lungs: 0.15, limbBones: 0.12, muscles: 0.08, brain: 0.08, gut: 0.25, skull: 0.06, spine: 0.35, air: 0.04, skin: 0.04, kidneys: 1, vessels: 0.55 })
  if (part === 'skin') set({ eyeIn: 0.05, eyeOut: 0.25, trunk: 0.15, ribs: 0.12, heart: 0.12, lungs: 0.1, limbBones: 0.1, muscles: 0.12, brain: 0.1, gut: 0.08, skull: 0.08, kidneys: 0.06, ears: 0.08, mouth: 0.06, air: 0.04, vessels: 0.2, nerves: 0.25, skin: 1.15, dermis: 1, sweat: 0.85, immune: 0.9 })
  if (sub) {
    const hl = PARTS[part].subs.find((s) => s.id === sub)?.hl
    if (hl) {
      const dim: Vis = {}
      for (const k of Object.keys(v) as Sys[]) if (k !== 'skin') dim[k] = Math.min(v[k], 0.12)
      set(dim)
      for (const k of hl) v[k] = 1
    }
    const tier = headSubTier(part, sub)
    if (part === 'eye' && tier < 1) v.eyeIn = Math.max(v.eyeIn, 0.25 + tier * 0.75)
    if (part === 'ears' && tier < 1) v.ears = Math.max(v.ears, 0.35 + tier * 0.65)
    if (part === 'mouth' && tier < 1) v.mouth = Math.max(v.mouth, 0.4 + tier * 0.6)
    if (part === 'brain' && tier < 1) v.brain = Math.max(v.brain, 0.3 + tier * 0.7)
  }
  return v
}

export interface FocusCfg {
  target: [number, number, number]
  dist: number
  dir: [number, number, number]
  cutOff: number
  cut?: [number, number, number]
}

/** Arm zoom rungs (icon ladder — muscles → blood → nerves). */
export const ARM_ZOOM_LADDER = ['muscles', 'blood', 'nerves'] as const

export function armPeelDepth(sub: string | null) {
  if (!sub) return 0.52
  if (sub === 'muscles') return 0.62
  if (sub === 'blood') return 0.78
  if (sub === 'nerves') return 0.95
  return 0.88
}

export function armNextSub(sub: string | null): string | null {
  const ladder = ARM_ZOOM_LADDER
  if (!sub) return ladder[0] ?? null
  const i = ladder.indexOf(sub as (typeof ladder)[number])
  if (i < 0 || i >= ladder.length - 1) return null
  return ladder[i + 1] ?? null
}

/** Core explore ladders — one click = one layer (no N+2 flood). */
export const TUMMY_ZOOM_LADDER = ['stomach', 'gut', 'bile', 'pancreas', 'liver'] as const
export const LUNGS_ZOOM_LADDER = ['smell', 'nares', 'turbinates', 'sinuses', 'airways', 'bronchioles', 'alveolarduct', 'sacs', 'type1', 'bloodair', 'basement', 'endothelium', 'pericyte', 'tightjunc', 'claudin', 'occludin', 'macrophage', 'surfactant', 'type2', 'lamellar', 'diaphragm', 'larynx', 'vocalfolds'] as const
export const HEART_ZOOM_LADDER = ['ventricles', 'atria', 'valves', 'pacemaker', 'circulation', 'vessels'] as const
export const KIDNEY_ZOOM_LADDER = ['filter', 'nephron', 'adh', 'bladder', 'out'] as const

const HEAD_SENSE_PARTS: Part[] = ['eye', 'ears', 'mouth']

export function exploredHead(visited: readonly Part[]) {
  return HEAD_SENSE_PARTS.some((p) => visited.includes(p))
}

export function shouldChestCoach(visited: readonly Part[], headCoach: boolean) {
  if (headCoach) return false
  if (!exploredHead(visited)) return false
  if (visited.includes('heart') && visited.includes('lungs')) return false
  return true
}

/** First-run coach: frame Milo's face before trunk hotspots. */
export function bodyFaceFocus(): FocusCfg {
  return { target: [0, 2.78, 0.16], dist: 2.05, dir: [0.2, 0.05, 0.98], cutOff: 0, cut: [0, 2.76, 0.22] }
}

const HEAD_PARTS: Part[] = ['eye', 'ears', 'mouth', 'brain']

/** Outside → inside order per head tour (each step zooms deeper). */
export const HEAD_SUB_LADDER: Partial<Record<Part, readonly string[]>> = {
  eye: ['cornea', 'conjunctiva', 'limbus', 'sclera', 'pupil', 'iris', 'lens', 'lenscapsule', 'zonules', 'ciliary', 'aqueous', 'schlemm', 'vitreous', 'choroid', 'retina', 'rpe', 'macula', 'fovea', 'opticdisc', 'opticnerve', 'chiasm', 'tears', 'caruncle', 'lacrimal', 'nasolacrimal', 'meibomian'],
  ears: ['outer', 'pinna', 'tragus', 'cerumen', 'mastoid', 'drum', 'tympanic', 'tympaniccavity', 'ossicles', 'malleus', 'incus', 'stapes', 'stapedius', 'tensortympani', 'ovalwindow', 'roundwindow', 'cochlea', 'basilar', 'scalamedia', 'reissner', 'haircells', 'innerhc', 'outerhc', 'stereocilia', 'tiplinks', 'metchannel', 'kentry', 'hcdepol', 'ribbonsyn', 'organofcorti', 'spiralganglion', 'modiolus', 'tectorial', 'helicotrema', 'stria', 'endolymph', 'perilymph', 'vestibule', 'utricle', 'saccule', 'otoliths', 'canalloops', 'ampulla', 'crista', 'cupula', 'eustachian', 'balance', 'brain'],
  mouth: ['teeth', 'enamel', 'dentin', 'denttubules', 'pulp', 'odontoblast', 'predentin', 'mineralfront', 'hapcrystal', 'fluorapat', 'gingiva', 'periodontal', 'cementum', 'tongue', 'taste', 'palate', 'uvula', 'chew', 'masseter', 'buccinator', 'temporalis', 'chorda', 'scm', 'swallow', 'epiglottis', 'saliva', 'glands', 'parotid', 'submandibular', 'sublingual', 'tonsils', 'adenoids'],
  brain: ['sensory', 'olfactorytract', 'olfactorybulb', 'brainstem', 'midbrain', 'colliculus', 'incolliculus', 'lemniscus', 'llnuclei', 'ildmap', 'nigra', 'rednucleus', 'pons', 'medulla', 'meninges', 'dura', 'falx', 'tentorium', 'sagittalsinus', 'arachnoidgran', 'arachnoid', 'pia', 'choroidplexus', 'csf', 'aqueduct', 'fourthventricle', 'magendie', 'luschka', 'cisternamagna', 'thalamus', 'hypothalamus', 'hemispheres', 'corpus', 'zaps', 'memory', 'pineal', 'cerebellum', 'balance'],
}

export function headSubTier(part: Part, sub: string | null) {
  if (!sub) return 0
  const ladder = HEAD_SUB_LADDER[part]
  if (!ladder?.length) return 1
  const i = ladder.indexOf(sub)
  if (i < 0) return 0.7
  return (i + 1) / ladder.length
}

export function headNextSub(part: Part, sub: string | null): string | null {
  const ladder = HEAD_SUB_LADDER[part]
  if (!ladder?.length) return null
  if (!sub) return ladder[0] ?? null
  const i = ladder.indexOf(sub)
  if (i < 0 || i >= ladder.length - 1) return null
  return ladder[i + 1] ?? null
}

export function zoomLadderFor(part: Part): readonly string[] | null {
  if (part === 'arm') return ARM_ZOOM_LADDER
  if (part === 'tummy') return TUMMY_ZOOM_LADDER
  if (part === 'lungs') return LUNGS_ZOOM_LADDER
  if (part === 'heart') return HEART_ZOOM_LADDER
  if (part === 'kidneys') return KIDNEY_ZOOM_LADDER
  return HEAD_SUB_LADDER[part] ?? null
}

/**
 * Chips shown at the current zoom layer.
 * First open → top rungs only; with a sub → that rung + one deeper invite.
 */
export function layerVisibleSubs(part: Part, sub: string | null): string[] | null {
  const ladder = zoomLadderFor(part)
  if (!ladder?.length) return null
  if (!sub) return [...ladder.slice(0, Math.min(3, ladder.length))]
  const i = ladder.indexOf(sub)
  if (i < 0) return [sub, ladder[0]!]
  const out = [ladder[i]!]
  if (i + 1 < ladder.length) out.push(ladder[i + 1]!)
  return out
}

export function layerNextSub(part: Part, sub: string | null): string | null {
  const ladder = zoomLadderFor(part)
  if (!ladder?.length) return headNextSub(part, sub) ?? armNextSub(sub)
  if (!sub) return ladder[0] ?? null
  const i = ladder.indexOf(sub)
  if (i < 0 || i >= ladder.length - 1) return null
  return ladder[i + 1] ?? null
}

/** First sentence only — light copy per layer. */
export function layerBrief(text: string) {
  const m = text.match(/^[^.!?]+[.!?]/)
  if (m) return m[0].trim()
  return text.length > 140 ? `${text.slice(0, 137).trim()}…` : text
}

/** Peel 0.48 → 1.0 as you open deeper head chips. */
export function headPeelDepth(part: Part, sub: string | null) {
  if (!HEAD_PARTS.includes(part)) return 1
  if (!sub) return part === 'brain' ? 0.6 : 0.48
  return 0.52 + headSubTier(part, sub) * 0.48
}

/** Chest / gut / kidney chip order — peel deepens with each layer. */
export const TOUR_SUB_LADDER: Partial<Record<Part, readonly string[]>> = {
  lungs: [
    'smell',
    'nares',
    'turbinates',
    'sinuses',
    'ethmoid',
    'frontal',
    'maxillary',
    'sphenoid',
    'septum',
    'vomer',
    'cribriform',
    'olfactorytract',
    'airways',
    'larynx',
    'sacs',
    'diaphragm',
  ],
  tummy: ['stomach', 'gut', 'liver', 'bile', 'pancreas'],
  kidneys: ['filter', 'nephron', 'adh', 'bladder', 'out'],
}

export function tourSubTier(part: Part, sub: string | null) {
  if (!sub) return 0
  const ladder = TOUR_SUB_LADDER[part] ?? HEAD_SUB_LADDER[part]
  if (!ladder?.length) return 1
  const i = ladder.indexOf(sub)
  if (i < 0) return 0.65
  return (i + 1) / ladder.length
}

export function tourNextSub(part: Part, sub: string | null): string | null {
  if (part === 'arm') return armNextSub(sub)
  const ladder = TOUR_SUB_LADDER[part] ?? HEAD_SUB_LADDER[part]
  if (!ladder?.length) return null
  if (!sub) return ladder[0] ?? null
  const i = ladder.indexOf(sub)
  if (i < 0 || i >= ladder.length - 1) return null
  return ladder[i + 1] ?? null
}

/** Layered peel: head senses, lungs/tummy/kidneys ladders, arm rungs. */
export function tourPeelDepth(part: Part, sub: string | null) {
  if (part === 'arm') return armPeelDepth(sub)
  if (HEAD_PARTS.includes(part)) return headPeelDepth(part, sub)
  const ladder = zoomLadderFor(part) ?? TOUR_SUB_LADDER[part]
  if (!ladder?.length) return 1
  if (!sub) return 0.5
  const i = ladder.indexOf(sub)
  const tier = i < 0 ? 0.65 : (i + 1) / ladder.length
  return 0.52 + tier * 0.48
}

export function headFocusDistScale(part: Part, sub: string | null) {
  if (!HEAD_PARTS.includes(part)) return 1
  return 1.2 - headPeelDepth(part, sub) * 0.58
}

export function focusFor(part: Part, side: 1 | -1, sub: string | null = null): FocusCfg {
  if (part === 'lungs' && sub === 'smell') return { target: [0, 2.74, 0.32], dist: 0.85, dir: [0.25, 0.06, 0.96], cutOff: 0, cut: [0, 2.72, 0.35] }
  if (part === 'brain' && sub === 'sensory') return { target: [0, 2.88, 0.1], dist: 1.35, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [0, 2.84, 0.15] }
  if (part === 'eye' && sub === 'chiasm') return { target: [0, 2.88, 0.12], dist: 0.95, dir: [0.35, 0.08, 0.93], cutOff: 0, cut: [0, 2.86, 0.14] }
  if (part === 'eye' && sub === 'tears') return { target: [0.1, 2.84, 0.38], dist: 0.72, dir: [0.45, 0.08, 0.9], cutOff: 0, cut: [0.08, 2.83, 0.36] }
  if (part === 'lungs' && sub === 'sinuses') return { target: [0.06, 2.78, 0.28], dist: 0.88, dir: [0.3, 0.08, 0.94], cutOff: 0, cut: [0.04, 2.76, 0.3] }
  if (part === 'ears' && sub === 'ossicles') return { target: [-0.36, 2.8, 0.02], dist: 0.75, dir: [0.6, 0.1, 0.8], cutOff: 0, cut: [-0.34, 2.8, 0.0] }
  if (part === 'ears' && sub === 'cochlea') return { target: [-0.32, 2.84, -0.04], dist: 0.7, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.3, 2.83, -0.02] }
  if (part === 'ears' && sub === 'vestibule') return { target: [-0.3, 2.86, -0.06], dist: 0.78, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [-0.28, 2.85, -0.04] }
  if (part === 'mouth' && sub === 'glands') return { target: [0.12, 2.7, 0.36], dist: 0.78, dir: [0.35, 0.06, 0.94], cutOff: 0, cut: [0.08, 2.68, 0.38] }
  if (part === 'mouth' && sub === 'tonsils') return { target: [0.02, 2.62, 0.38], dist: 0.82, dir: [0.25, 0.05, 0.96], cutOff: 0, cut: [0, 2.64, 0.4] }
  if (part === 'skin' && sub === 'face') return { target: [0.08, 2.78, 0.35], dist: 0.9, dir: [0.3, 0.08, 0.94], cutOff: 0, cut: [0.06, 2.76, 0.36] }
  if (part === 'ears' && sub === 'canal') return { target: [-0.38, 2.81, 0.0], dist: 0.72, dir: [0.65, 0.1, 0.75], cutOff: 0, cut: [-0.36, 2.8, 0.02] }
  if (part === 'hormones' && sub === 'pituitary') return { target: [0.04, 2.9, 0.08], dist: 1.1, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0.02, 2.88, 0.1] }
  if (part === 'hormones' && sub === 'thyroid') return { target: [0, 2.54, 0.32], dist: 1.0, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0, 2.52, 0.34] }
  if (part === 'bones' && sub === 'jaw') return { target: [0, 2.64, 0.38], dist: 0.8, dir: [0.3, 0.06, 0.95], cutOff: 0, cut: [0, 2.62, 0.4] }
  if (part === 'nerves' && sub === 'trigeminal') return { target: [0.1, 2.82, 0.2], dist: 1.0, dir: [0.45, 0.1, 0.88], cutOff: 0, cut: [0.06, 2.84, 0.16] }
  if (part === 'eye' && sub === 'fovea') return { target: [0.14, 2.84, 0.36], dist: 0.7, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.12, 2.83, 0.35] }
  if (part === 'brain' && sub === 'cerebellum') return { target: [0.06, 2.86, -0.12], dist: 1.05, dir: [0.4, 0.12, 0.9], cutOff: 0, cut: [0.08, 2.88, -0.08] }
  if (part === 'mouth' && sub === 'taste') return { target: [0.04, 2.64, 0.42], dist: 0.68, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.02, 2.63, 0.44] }
  if (part === 'mouth' && sub === 'palate') return { target: [0, 2.72, 0.34], dist: 0.75, dir: [0.22, 0.12, 0.97], cutOff: 0, cut: [0, 2.7, 0.36] }
  if (part === 'mouth' && sub === 'swallow') return { target: [0.02, 2.56, 0.32], dist: 0.88, dir: [0.18, -0.08, 0.98], cutOff: 0, cut: [0, 2.58, 0.34] }
  if (part === 'nerves' && sub === 'oculomotor') return { target: [0.12, 2.84, 0.32], dist: 0.92, dir: [0.42, 0.1, 0.9], cutOff: 0, cut: [0.1, 2.83, 0.34] }
  if (part === 'eye' && sub === 'lacrimal') return { target: [0.16, 2.86, 0.38], dist: 0.72, dir: [0.5, 0.08, 0.86], cutOff: 0, cut: [0.14, 2.85, 0.37] }
  if (part === 'mouth' && sub === 'epiglottis') return { target: [0.02, 2.58, 0.3], dist: 0.85, dir: [0.2, -0.05, 0.98], cutOff: 0, cut: [0, 2.6, 0.32] }
  if (part === 'nerves' && sub === 'facial') return { target: [0.08, 2.82, 0.28], dist: 0.95, dir: [0.38, 0.1, 0.92], cutOff: 0, cut: [0.06, 2.83, 0.3] }
  if (part === 'brain' && sub === 'thalamus') return { target: [0.04, 2.92, 0.05], dist: 1.15, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0.02, 2.9, 0.08] }
  if (part === 'blood' && sub === 'carotid') return { target: [0.1, 2.58, 0.2], dist: 1.05, dir: [0.35, 0.02, 0.94], cutOff: 0, cut: [0.08, 2.56, 0.22] }
  if (part === 'lungs' && sub === 'larynx') return { target: [0.02, 2.54, 0.28], dist: 0.88, dir: [0.2, -0.02, 0.98], cutOff: 0, cut: [0, 2.55, 0.3] }
  if (part === 'ears' && sub === 'eustachian') return { target: [-0.32, 2.78, 0.08], dist: 0.8, dir: [0.55, 0.1, 0.83], cutOff: 0, cut: [-0.3, 2.76, 0.1] }
  if (part === 'blood' && sub === 'jugular') return { target: [-0.1, 2.56, 0.18], dist: 1.05, dir: [0.35, 0.02, 0.94], cutOff: 0, cut: [-0.08, 2.55, 0.2] }
  if (part === 'eye' && sub === 'meibomian') return { target: [0.12, 2.845, 0.4], dist: 0.68, dir: [0.4, 0.08, 0.92], cutOff: 0, cut: [0.1, 2.84, 0.39] }
  if (part === 'nerves' && sub === 'hypoglossal') return { target: [0.04, 2.64, 0.4], dist: 0.78, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.02, 2.63, 0.42] }
  if (part === 'lungs' && sub === 'turbinates') return { target: [0.04, 2.76, 0.34], dist: 0.82, dir: [0.28, 0.08, 0.95], cutOff: 0, cut: [0.02, 2.74, 0.36] }
  if (part === 'mouth' && sub === 'adenoids') return { target: [0, 2.68, 0.32], dist: 0.88, dir: [0.2, 0.08, 0.97], cutOff: 0, cut: [0, 2.7, 0.34] }
  if (part === 'eye' && sub === 'opticnerve') return { target: [0.1, 2.86, 0.22], dist: 0.88, dir: [0.4, 0.1, 0.9], cutOff: 0, cut: [0.08, 2.85, 0.24] }
  if (part === 'nerves' && sub === 'vagus') return { target: [0.06, 2.9, 0.02], dist: 1.05, dir: [0.42, 0.12, 0.9], cutOff: 0, cut: [0.04, 2.88, 0.04] }
  if (part === 'brain' && sub === 'meninges') return { target: [0.02, 2.94, 0.02], dist: 1.2, dir: [0.5, 0.14, 0.85], cutOff: 0, cut: [0, 2.92, 0.04] }
  if (part === 'lungs' && sub === 'septum') return { target: [0, 2.74, 0.33], dist: 0.8, dir: [0.22, 0.08, 0.97], cutOff: 0, cut: [0, 2.72, 0.35] }
  if (part === 'mouth' && sub === 'uvula') return { target: [0, 2.62, 0.36], dist: 0.8, dir: [0.2, 0.04, 0.98], cutOff: 0, cut: [0, 2.64, 0.38] }
  if (part === 'nerves' && sub === 'glossopharyngeal') return { target: [0.07, 2.82, 0.16], dist: 0.95, dir: [0.38, 0.1, 0.92], cutOff: 0, cut: [0.05, 2.83, 0.18] }
  if (part === 'brain' && sub === 'hypothalamus') return { target: [0.03, 2.9, 0.04], dist: 1.12, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0.01, 2.88, 0.06] }
  if (part === 'brain' && sub === 'pineal') return { target: [0, 2.93, -0.02], dist: 1.15, dir: [0.45, 0.14, 0.88], cutOff: 0, cut: [0, 2.91, 0] }
  if (part === 'ears' && sub === 'roundwindow') return { target: [-0.34, 2.82, -0.05], dist: 0.74, dir: [0.58, 0.1, 0.8], cutOff: 0, cut: [-0.32, 2.81, -0.03] }
  if (part === 'eye' && sub === 'sclera') return { target: [0.15, 2.84, 0.42], dist: 0.75, dir: [0.45, 0.08, 0.9], cutOff: 0, cut: [0.14, 2.83, 0.4] }
  if (part === 'eye' && sub === 'ciliary') return { target: [0.12, 2.855, 0.38], dist: 0.72, dir: [0.42, 0.1, 0.9], cutOff: 0, cut: [0.1, 2.84, 0.37] }
  if (part === 'ears' && sub === 'ovalwindow') return { target: [-0.33, 2.83, -0.04], dist: 0.72, dir: [0.58, 0.1, 0.8], cutOff: 0, cut: [-0.31, 2.82, -0.02] }
  if (part === 'ears' && sub === 'mastoid') return { target: [-0.42, 2.78, -0.08], dist: 0.78, dir: [0.65, 0.12, 0.75], cutOff: 0, cut: [-0.4, 2.77, -0.06] }
  if (part === 'nerves' && sub === 'accessory') return { target: [0.05, 2.88, -0.02], dist: 1.0, dir: [0.4, 0.12, 0.9], cutOff: 0, cut: [0.03, 2.87, 0] }
  if (part === 'brain' && sub === 'brainstem') return { target: [0, 2.92, -0.02], dist: 1.1, dir: [0.45, 0.12, 0.88], cutOff: 0, cut: [0, 2.9, 0] }
  if (part === 'blood' && sub === 'willis') return { target: [0.06, 2.86, 0.08], dist: 1.08, dir: [0.42, 0.12, 0.9], cutOff: 0, cut: [0.04, 2.85, 0.1] }
  if (part === 'mouth' && sub === 'buccinator') return { target: [0.18, 2.72, 0.36], dist: 0.78, dir: [0.38, 0.06, 0.92], cutOff: 0, cut: [0.14, 2.7, 0.38] }
  if (part === 'eye' && sub === 'iris') return { target: [0.16, 2.85, 0.4], dist: 0.7, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.15, 2.84, 0.39] }
  if (part === 'ears' && sub === 'stapedius') return { target: [-0.35, 2.81, -0.03], dist: 0.72, dir: [0.6, 0.1, 0.78], cutOff: 0, cut: [-0.33, 2.8, -0.01] }
  if (part === 'nerves' && sub === 'trochlear') return { target: [0.13, 2.86, 0.3], dist: 0.88, dir: [0.42, 0.1, 0.9], cutOff: 0, cut: [0.11, 2.85, 0.32] }
  if (part === 'brain' && sub === 'corpus') return { target: [0.02, 2.96, 0.04], dist: 1.15, dir: [0.5, 0.14, 0.85], cutOff: 0, cut: [0, 2.94, 0.06] }
  if (part === 'lungs' && sub === 'cribriform') return { target: [0.02, 2.8, 0.2], dist: 0.92, dir: [0.35, 0.1, 0.93], cutOff: 0, cut: [0, 2.78, 0.22] }
  if (part === 'bones' && sub === 'foramen') return { target: [0, 2.88, -0.08], dist: 1.05, dir: [0.4, 0.12, 0.9], cutOff: 0, cut: [0, 2.86, -0.06] }
  if (part === 'mouth' && sub === 'temporalis') return { target: [0.2, 2.86, 0.2], dist: 0.85, dir: [0.45, 0.1, 0.88], cutOff: 0, cut: [0.16, 2.84, 0.22] }
  if (part === 'mouth' && sub === 'chorda') return { target: [-0.34, 2.81, -0.02], dist: 0.78, dir: [0.58, 0.1, 0.8], cutOff: 0, cut: [-0.32, 2.8, 0] }
  if (part === 'mouth' && sub === 'masseter') return { target: [0.22, 2.7, 0.34], dist: 0.8, dir: [0.4, 0.06, 0.92], cutOff: 0, cut: [0.18, 2.68, 0.36] }
  if (part === 'ears' && sub === 'tensortympani') return { target: [-0.36, 2.8, 0.0], dist: 0.74, dir: [0.6, 0.1, 0.78], cutOff: 0, cut: [-0.34, 2.79, 0.02] }
  if (part === 'nerves' && sub === 'abducens') return { target: [0.14, 2.86, 0.32], dist: 0.9, dir: [0.42, 0.1, 0.9], cutOff: 0, cut: [0.12, 2.85, 0.34] }
  if (part === 'lungs' && sub === 'ethmoid') return { target: [0.04, 2.77, 0.26], dist: 0.85, dir: [0.32, 0.08, 0.94], cutOff: 0, cut: [0.02, 2.75, 0.28] }
  if (part === 'bones' && sub === 'zygomatic') return { target: [0.22, 2.8, 0.14], dist: 0.88, dir: [0.48, 0.1, 0.87], cutOff: 0, cut: [0.18, 2.78, 0.16] }
  if (part === 'mouth' && sub === 'scm') return { target: [0.1, 2.58, 0.18], dist: 1.0, dir: [0.35, 0.02, 0.94], cutOff: 0, cut: [0.08, 2.56, 0.2] }
  if (part === 'brain' && sub === 'olfactorytract') return { target: [0.06, 2.94, 0.12], dist: 1.12, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0.04, 2.92, 0.14] }
  if (part === 'eye' && sub === 'vitreous') return { target: [0.14, 2.84, 0.36], dist: 0.78, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.12, 2.83, 0.35] }
  if (part === 'eye' && sub === 'nasolacrimal') return { target: [0.08, 2.845, 0.35], dist: 0.72, dir: [0.38, 0.08, 0.92], cutOff: 0, cut: [0.06, 2.84, 0.36] }
  if (part === 'mouth' && sub === 'parotid') return { target: [-0.44, 2.76, 0.14], dist: 0.82, dir: [0.55, 0.08, 0.83], cutOff: 0, cut: [-0.42, 2.74, 0.16] }
  if (part === 'ears' && sub === 'malleus') return { target: [-0.37, 2.805, -0.02], dist: 0.72, dir: [0.6, 0.1, 0.78], cutOff: 0, cut: [-0.35, 2.804, 0] }
  if (part === 'ears' && sub === 'stapes') return { target: [-0.332, 2.824, -0.05], dist: 0.7, dir: [0.58, 0.12, 0.8], cutOff: 0, cut: [-0.33, 2.822, -0.03] }
  if (part === 'ears' && sub === 'incus') return { target: [-0.35, 2.812, -0.04], dist: 0.72, dir: [0.6, 0.1, 0.78], cutOff: 0, cut: [-0.34, 2.81, -0.02] }
  if (part === 'mouth' && sub === 'submandibular') return { target: [0.08, 2.6, 0.34], dist: 0.85, dir: [0.3, -0.02, 0.95], cutOff: 0, cut: [0.06, 2.58, 0.36] }
  if (part === 'lungs' && sub === 'frontal') return { target: [0.06, 2.85, 0.24], dist: 0.9, dir: [0.35, 0.12, 0.93], cutOff: 0, cut: [0.04, 2.83, 0.26] }
  if (part === 'eye' && sub === 'aqueous') return { target: [0.12, 2.852, 0.37], dist: 0.7, dir: [0.4, 0.08, 0.92], cutOff: 0, cut: [0.1, 2.85, 0.36] }
  if (part === 'mouth' && sub === 'sublingual') return { target: [0.02, 2.63, 0.42], dist: 0.72, dir: [0.25, 0.05, 0.96], cutOff: 0, cut: [0, 2.62, 0.44] }
  if (part === 'brain' && sub === 'olfactorybulb') return { target: [0.04, 2.93, 0.14], dist: 1.1, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0.02, 2.91, 0.16] }
  if (part === 'ears' && sub === 'cerumen') return { target: [-0.39, 2.802, 0.01], dist: 0.74, dir: [0.62, 0.1, 0.78], cutOff: 0, cut: [-0.37, 2.801, 0.02] }
  if (part === 'lungs' && sub === 'maxillary') return { target: [0.1, 2.76, 0.3], dist: 0.86, dir: [0.32, 0.06, 0.94], cutOff: 0, cut: [0.08, 2.74, 0.32] }
  if (part === 'ears' && sub === 'pinna') return { target: [0.4, 2.8, 0.02], dist: 0.78, dir: [0.55, 0.1, 0.83], cutOff: 0, cut: [0.38, 2.79, 0.04] }
  if (part === 'eye' && sub === 'choroid') return { target: [0.15, 2.84, 0.32], dist: 0.76, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.13, 2.83, 0.34] }
  if (part === 'lungs' && sub === 'sphenoid') return { target: [0.02, 2.82, 0.16], dist: 0.95, dir: [0.38, 0.1, 0.92], cutOff: 0, cut: [0, 2.8, 0.18] }
  if (part === 'bones' && sub === 'hyoid') return { target: [0, 2.56, 0.28], dist: 0.9, dir: [0.22, -0.02, 0.98], cutOff: 0, cut: [0, 2.55, 0.3] }
  if (part === 'bones' && sub === 'tmj') return { target: [0.08, 2.66, 0.36], dist: 0.82, dir: [0.32, 0.06, 0.95], cutOff: 0, cut: [0.06, 2.64, 0.38] }
  if (part === 'ears' && sub === 'tragus') return { target: [0.39, 2.805, 0.04], dist: 0.74, dir: [0.58, 0.1, 0.8], cutOff: 0, cut: [0.37, 2.804, 0.05] }
  if (part === 'ears' && sub === 'tympanic') return { target: [-0.38, 2.8, -0.02], dist: 0.72, dir: [0.62, 0.1, 0.78], cutOff: 0, cut: [-0.36, 2.799, 0] }
  if (part === 'ears' && sub === 'utricle') return { target: [-0.3, 2.87, -0.06], dist: 0.78, dir: [0.52, 0.12, 0.84], cutOff: 0, cut: [-0.28, 2.86, -0.04] }
  if (part === 'ears' && sub === 'saccule') return { target: [-0.29, 2.865, -0.055], dist: 0.76, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [-0.27, 2.855, -0.04] }
  if (part === 'lungs' && sub === 'vomer') return { target: [0, 2.72, 0.3], dist: 0.82, dir: [0.22, 0.06, 0.97], cutOff: 0, cut: [0, 2.71, 0.32] }
  if (part === 'eye' && sub === 'schlemm') return { target: [0.17, 2.848, 0.4], dist: 0.72, dir: [0.45, 0.08, 0.9], cutOff: 0, cut: [0.15, 2.846, 0.39] }
  if (part === 'eye' && sub === 'macula') return { target: [0.14, 2.85, 0.35], dist: 0.7, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.12, 2.849, 0.34] }
  if (part === 'ears' && sub === 'endolymph') return { target: [-0.33, 2.84, -0.045], dist: 0.72, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.83, -0.03] }
  if (part === 'eye' && sub === 'limbus') return { target: [0.17, 2.842, 0.41], dist: 0.74, dir: [0.45, 0.08, 0.9], cutOff: 0, cut: [0.15, 2.841, 0.4] }
  if (part === 'eye' && sub === 'rpe') return { target: [0.15, 2.845, 0.33], dist: 0.76, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.13, 2.844, 0.32] }
  if (part === 'ears' && sub === 'perilymph') return { target: [-0.335, 2.835, -0.05], dist: 0.72, dir: [0.56, 0.12, 0.81], cutOff: 0, cut: [-0.32, 2.83, -0.04] }
  if (part === 'ears' && sub === 'tympaniccavity') return { target: [-0.36, 2.81, -0.01], dist: 0.76, dir: [0.6, 0.1, 0.78], cutOff: 0, cut: [-0.34, 2.805, 0.01] }
  if (part === 'ears' && sub === 'otoliths') return { target: [-0.295, 2.875, -0.065], dist: 0.76, dir: [0.52, 0.12, 0.84], cutOff: 0, cut: [-0.28, 2.865, -0.05] }
  if (part === 'ears' && sub === 'haircells') return { target: [-0.328, 2.838, -0.042], dist: 0.7, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.832, -0.038] }
  if (part === 'ears' && sub === 'canalloops') return { target: [-0.27, 2.89, -0.07], dist: 0.8, dir: [0.48, 0.14, 0.86], cutOff: 0, cut: [-0.25, 2.885, -0.06] }
  if (part === 'brain' && sub === 'csf') return { target: [0, 2.93, 0.03], dist: 1.05, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.92, 0.05] }
  if (part === 'eye' && sub === 'conjunctiva') return { target: [0.18, 2.855, 0.44], dist: 0.72, dir: [0.4, 0.08, 0.92], cutOff: 0, cut: [0.16, 2.854, 0.43] }
  if (part === 'eye' && sub === 'opticdisc') return { target: [0.12, 2.86, 0.28], dist: 0.74, dir: [0.38, 0.08, 0.92], cutOff: 0, cut: [0.1, 2.858, 0.27] }
  if (part === 'ears' && sub === 'stria') return { target: [-0.325, 2.832, -0.04], dist: 0.7, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.828, -0.038] }
  if (part === 'ears' && sub === 'cupula') return { target: [-0.265, 2.892, -0.072], dist: 0.78, dir: [0.5, 0.14, 0.86], cutOff: 0, cut: [-0.25, 2.888, -0.06] }
  if (part === 'eye' && sub === 'zonules') return { target: [0.13, 2.848, 0.38], dist: 0.74, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.11, 2.846, 0.37] }
  if (part === 'bones' && sub === 'sella') return { target: [0.03, 2.9, 0.1], dist: 1.02, dir: [0.46, 0.12, 0.88], cutOff: 0, cut: [0.02, 2.89, 0.09] }
  if (part === 'ears' && sub === 'organofcorti') return { target: [-0.326, 2.836, -0.041], dist: 0.7, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.832, -0.039] }
  if (part === 'mouth' && sub === 'gingiva') return { target: [0.06, 2.68, 0.46], dist: 0.74, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.04, 2.67, 0.47] }
  if (part === 'lungs' && sub === 'nares') return { target: [0, 2.74, 0.42], dist: 0.76, dir: [0.22, 0.06, 0.97], cutOff: 0, cut: [0, 2.73, 0.43] }
  if (part === 'eye' && sub === 'caruncle') return { target: [0.08, 2.848, 0.38], dist: 0.72, dir: [0.38, 0.08, 0.92], cutOff: 0, cut: [0.06, 2.846, 0.37] }
  if (part === 'ears' && sub === 'ampulla') return { target: [-0.262, 2.888, -0.068], dist: 0.78, dir: [0.5, 0.14, 0.86], cutOff: 0, cut: [-0.25, 2.884, -0.06] }
  if (part === 'brain' && sub === 'dura') return { target: [0, 2.945, 0.05], dist: 1.06, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.94, 0.06] }
  if (part === 'lungs' && sub === 'vocalfolds') return { target: [0, 2.545, 0.285], dist: 0.78, dir: [0.2, 0.08, 0.98], cutOff: 0, cut: [0, 2.54, 0.29] }
  if (part === 'mouth' && sub === 'dentin') return { target: [0.05, 2.678, 0.425], dist: 0.72, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.04, 2.67, 0.43] }
  if (part === 'ears' && sub === 'tectorial') return { target: [-0.326, 2.838, -0.04], dist: 0.68, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.834, -0.038] }
  if (part === 'brain' && sub === 'arachnoid') return { target: [0, 2.938, 0.045], dist: 1.04, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.935, 0.05] }
  if (part === 'lungs' && sub === 'bronchioles') return { target: [0.12, 2.05, 0.18], dist: 1.35, dir: [0.15, 0.1, 0.98], cutOff: 0, cut: [0.1, 2.0, 0.16] }
  if (part === 'mouth' && sub === 'pulp') return { target: [0.05, 2.675, 0.42], dist: 0.7, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.04, 2.67, 0.425] }
  if (part === 'ears' && sub === 'crista') return { target: [-0.263, 2.89, -0.07], dist: 0.76, dir: [0.5, 0.14, 0.86], cutOff: 0, cut: [-0.252, 2.886, -0.062] }
  if (part === 'brain' && sub === 'pia') return { target: [0, 2.932, 0.04], dist: 1.02, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.93, 0.045] }
  if (part === 'lungs' && sub === 'alveolarduct') return { target: [0.28, 1.88, 0.2], dist: 1.2, dir: [0.18, 0.1, 0.98], cutOff: 0, cut: [0.25, 1.85, 0.18] }
  if (part === 'ears' && sub === 'basilar') return { target: [-0.327, 2.834, -0.042], dist: 0.68, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.312, 2.83, -0.04] }
  if (part === 'mouth' && sub === 'periodontal') return { target: [0.055, 2.67, 0.45], dist: 0.72, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.045, 2.665, 0.455] }
  if (part === 'brain' && sub === 'choroidplexus') return { target: [0.02, 2.925, 0.035], dist: 1.0, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0.01, 2.922, 0.04] }
  if (part === 'eye' && sub === 'lenscapsule') return { target: [0.14, 2.845, 0.36], dist: 0.72, dir: [0.42, 0.08, 0.9], cutOff: 0, cut: [0.12, 2.843, 0.35] }
  if (part === 'ears' && sub === 'helicotrema') return { target: [-0.318, 2.842, -0.038], dist: 0.68, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.305, 2.838, -0.036] }
  if (part === 'mouth' && sub === 'cementum') return { target: [0.05, 2.665, 0.44], dist: 0.7, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.04, 2.66, 0.445] }
  if (part === 'brain' && sub === 'medulla') return { target: [0, 2.895, -0.03], dist: 1.0, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.89, -0.02] }
  if (part === 'lungs' && sub === 'surfactant') return { target: [0.42, 1.72, 0.22], dist: 1.15, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.4, 1.7, 0.2] }
  if (part === 'ears' && sub === 'scalamedia') return { target: [-0.329, 2.835, -0.043], dist: 0.68, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.315, 2.831, -0.041] }
  if (part === 'brain' && sub === 'aqueduct') return { target: [0, 2.915, 0.0], dist: 1.0, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.91, 0.02] }
  if (part === 'brain' && sub === 'pons') return { target: [0, 2.905, -0.02], dist: 1.0, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.9, -0.01] }
  if (part === 'lungs' && sub === 'type2') return { target: [0.4, 1.7, 0.24], dist: 1.1, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.38, 1.68, 0.22] }
  if (part === 'ears' && sub === 'reissner') return { target: [-0.328, 2.837, -0.042], dist: 0.66, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.314, 2.833, -0.04] }
  if (part === 'brain' && sub === 'falx') return { target: [0, 2.96, 0.02], dist: 1.05, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.95, 0.04] }
  if (part === 'brain' && sub === 'midbrain') return { target: [0, 2.92, -0.01], dist: 1.0, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.915, 0.0] }
  if (part === 'lungs' && sub === 'type1') return { target: [0.43, 1.74, 0.21], dist: 1.1, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.41, 1.72, 0.19] }
  if (part === 'ears' && sub === 'spiralganglion') return { target: [-0.322, 2.836, -0.045], dist: 0.66, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.31, 2.832, -0.043] }
  if (part === 'brain' && sub === 'sagittalsinus') return { target: [0, 3.0, 0.0], dist: 1.05, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.97, 0.02] }
  if (part === 'brain' && sub === 'fourthventricle') return { target: [0, 2.9, -0.04], dist: 1.0, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.895, -0.02] }
  if (part === 'lungs' && sub === 'macrophage') return { target: [0.44, 1.73, 0.23], dist: 1.08, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.42, 1.71, 0.21] }
  if (part === 'ears' && sub === 'modiolus') return { target: [-0.32, 2.834, -0.048], dist: 0.64, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.308, 2.83, -0.046] }
  if (part === 'brain' && sub === 'arachnoidgran') return { target: [0, 3.01, 0.01], dist: 1.0, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.99, 0.02] }
  if (part === 'brain' && sub === 'magendie') return { target: [0, 2.888, -0.05], dist: 0.98, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.885, -0.035] }
  if (part === 'lungs' && sub === 'lamellar') return { target: [0.395, 1.695, 0.25], dist: 1.05, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.375, 1.675, 0.23] }
  if (part === 'ears' && sub === 'innerhc') return { target: [-0.327, 2.837, -0.041], dist: 0.64, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.315, 2.833, -0.039] }
  if (part === 'brain' && sub === 'tentorium') return { target: [0, 2.93, -0.06], dist: 1.05, dir: [0.48, 0.12, 0.86], cutOff: 0, cut: [0, 2.92, -0.04] }
  if (part === 'brain' && sub === 'cisternamagna') return { target: [0, 2.875, -0.06], dist: 0.96, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.87, -0.045] }
  if (part === 'lungs' && sub === 'bloodair') return { target: [0.435, 1.745, 0.215], dist: 1.05, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.415, 1.725, 0.195] }
  if (part === 'ears' && sub === 'outerhc') return { target: [-0.325, 2.838, -0.04], dist: 0.64, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.313, 2.834, -0.038] }
  if (part === 'brain' && sub === 'luschka') return { target: [0.025, 2.895, -0.045], dist: 0.98, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0.01, 2.89, -0.03] }
  if (part === 'brain' && sub === 'nigra') return { target: [0.015, 2.918, -0.015], dist: 0.98, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.915, -0.005] }
  if (part === 'lungs' && sub === 'endothelium') return { target: [0.438, 1.748, 0.218], dist: 1.02, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.418, 1.728, 0.198] }
  if (part === 'ears' && sub === 'stereocilia') return { target: [-0.326, 2.839, -0.039], dist: 0.62, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.314, 2.835, -0.037] }
  if (part === 'mouth' && sub === 'odontoblast') return { target: [0.048, 2.676, 0.422], dist: 0.68, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.038, 2.671, 0.427] }
  if (part === 'brain' && sub === 'rednucleus') return { target: [-0.012, 2.916, -0.012], dist: 0.98, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.912, -0.005] }
  if (part === 'lungs' && sub === 'basement') return { target: [0.436, 1.746, 0.216], dist: 1.0, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.416, 1.726, 0.196] }
  if (part === 'ears' && sub === 'tiplinks') return { target: [-0.3255, 2.84, -0.0385], dist: 0.6, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.3135, 2.836, -0.0365] }
  if (part === 'mouth' && sub === 'denttubules') return { target: [0.052, 2.677, 0.428], dist: 0.66, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.042, 2.672, 0.433] }
  if (part === 'brain' && sub === 'colliculus') return { target: [0, 2.925, -0.005], dist: 0.98, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.92, 0.0] }
  if (part === 'lungs' && sub === 'pericyte') return { target: [0.44, 1.75, 0.22], dist: 1.0, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.42, 1.73, 0.2] }
  if (part === 'ears' && sub === 'metchannel') return { target: [-0.325, 2.841, -0.038], dist: 0.58, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.313, 2.837, -0.036] }
  if (part === 'mouth' && sub === 'predentin') return { target: [0.049, 2.677, 0.424], dist: 0.66, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.039, 2.672, 0.429] }
  if (part === 'brain' && sub === 'incolliculus') return { target: [0, 2.918, -0.008], dist: 0.96, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0, 2.915, -0.002] }
  if (part === 'lungs' && sub === 'tightjunc') return { target: [0.442, 1.752, 0.222], dist: 0.98, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.422, 1.732, 0.202] }
  if (part === 'ears' && sub === 'kentry') return { target: [-0.3245, 2.842, -0.0375], dist: 0.56, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.3125, 2.838, -0.0355] }
  if (part === 'mouth' && sub === 'mineralfront') return { target: [0.05, 2.678, 0.426], dist: 0.64, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.04, 2.673, 0.431] }
  if (part === 'brain' && sub === 'lemniscus') return { target: [0.02, 2.912, -0.01], dist: 0.94, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0.01, 2.908, -0.004] }
  if (part === 'lungs' && sub === 'claudin') return { target: [0.444, 1.754, 0.224], dist: 0.96, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.424, 1.734, 0.204] }
  if (part === 'ears' && sub === 'hcdepol') return { target: [-0.324, 2.843, -0.037], dist: 0.54, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.312, 2.839, -0.035] }
  if (part === 'mouth' && sub === 'hapcrystal') return { target: [0.051, 2.679, 0.428], dist: 0.62, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.041, 2.674, 0.433] }
  if (part === 'brain' && sub === 'llnuclei') return { target: [0.025, 2.908, -0.012], dist: 0.92, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0.015, 2.904, -0.006] }
  if (part === 'lungs' && sub === 'occludin') return { target: [0.446, 1.756, 0.226], dist: 0.94, dir: [0.2, 0.1, 0.97], cutOff: 0, cut: [0.426, 1.736, 0.206] }
  if (part === 'ears' && sub === 'ribbonsyn') return { target: [-0.3235, 2.844, -0.0365], dist: 0.52, dir: [0.55, 0.12, 0.82], cutOff: 0, cut: [-0.3115, 2.84, -0.0345] }
  if (part === 'mouth' && sub === 'fluorapat') return { target: [0.052, 2.68, 0.43], dist: 0.6, dir: [0.28, 0.06, 0.96], cutOff: 0, cut: [0.042, 2.675, 0.435] }
  if (part === 'brain' && sub === 'ildmap') return { target: [0.03, 2.905, -0.014], dist: 0.9, dir: [0.5, 0.12, 0.85], cutOff: 0, cut: [0.02, 2.901, -0.008] }
  let cfg: FocusCfg
  switch (part) {
    case 'heart': cfg = { target: [0.1, 1.98, 0.1], dist: 1.5, dir: [0.1, 0.08, 1], cutOff: 0 }; break
    case 'blood': cfg = { target: [0.05, 1.85, 0.15], dist: 2.3, dir: [0.12, 0.08, 1], cutOff: 0 }; break
    case 'nerves': cfg = { target: [0, 2.15, 0], dist: 2.0, dir: [0.2, 0.12, 0.95], cutOff: 0 }; break
    case 'hormones': cfg = { target: [0, 2.1, 0.05], dist: 2.1, dir: [0.1, 0.1, 0.98], cutOff: 0 }; break
    case 'lungs': cfg = { target: [0, 1.98, 0.05], dist: 2.2, dir: [0, 0.1, 1], cutOff: 0 }; break
    case 'eye': cfg = { target: [0.14, 2.8, 0.34], dist: 0.72, dir: [0.38, 0.08, 0.92], cutOff: 0, cut: [0.15, 2.8, 0.31] }; break
    case 'ears': cfg = { target: [0, 2.86, 0.05], dist: 1.05, dir: [0.5, 0.1, 0.85], cutOff: 0, cut: [0, 2.84, 0.08] }; break
    case 'mouth': cfg = { target: [0, 2.72, 0.38], dist: 0.72, dir: [0.2, 0.05, 0.98], cutOff: 0, cut: [0, 2.7, 0.4] }; break
    case 'brain': cfg = { target: [0, 2.9, 0], dist: 1.9, dir: [0.7, 0.15, 0.7], cutOff: 0 }; break
    case 'tummy': cfg = { target: [0, 1.55, 0.05], dist: 1.7, dir: [0, 0.1, 1], cutOff: 0 }; break
    case 'arm': cfg = { target: [side * 0.7, 1.58, 0.05], dist: 2.0, dir: [side * 0.88, 0.08, 0.47], cutOff: 0 }; break
    case 'muscles': cfg = { target: [0, 1.75, 0.12], dist: 2.0, dir: [0.12, 0.08, 0.98], cutOff: 0 }; break
    case 'bones': cfg = { target: [0, 1.85, 0], dist: 2.4, dir: [0.15, 0.1, 1], cutOff: 0 }; break
    case 'kidneys': cfg = { target: [0, 1.45, -0.05], dist: 1.85, dir: [0, 0.12, 0.98], cutOff: 0 }; break
    case 'skin': cfg = { target: [0.08, 1.78, 0.2], dist: 1.65, dir: [0.15, 0.08, 0.98], cutOff: 0 }; break
    default: cfg = { target: [0, 1.65, 0], dist: 6.0, dir: [0.12, 0.08, 1], cutOff: 0 }
  }
  if (!HEAD_PARTS.includes(part)) return cfg
  let target: [number, number, number] = [...cfg.target]
  if (part === 'eye' && sub === 'lens') target = [0.15, 2.81, 0.3]
  if (part === 'eye' && sub === 'retina') target = [0.14, 2.79, 0.26]
  if (part === 'ears' && (sub === 'cochlea' || sub === 'balance')) target = [0, 2.83, -0.02]
  if (part === 'mouth' && (sub === 'chew' || sub === 'saliva')) target = [0, 2.7, 0.36]
  const scale = headFocusDistScale(part, sub)
  return { ...cfg, target, dist: cfg.dist * scale }
}

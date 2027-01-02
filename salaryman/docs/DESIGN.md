# Papercraft Salaryman: the design

This is the working design for the rebuild, read through **MDA** (Hunicke, LeBlanc, Zubek). The designer builds
**mechanics → dynamics → aesthetics**: rules, then what those rules do when someone plays, then what the player feels.
The player meets them the other way round. So each element below is written in build order and checked in play order.

**Direction since pass 3 (the owner's steer):** a stop does not walk the visitor through project details, the tech
stack or what he built. It only has to match the *theme* of the company: Blibli.com is shopping. The details live on
the one-page version.

**Two works (pass 11, the owner's steer):** Radjastone has left the portfolio, so it has left the game. The line is
Blibli.com → Moperty → home. The visit is one thought in three beats: he buys a lamp, he gets a key, and at the end of
the day they make a home.

Creative direction came from a Fable 5.2 consultation (high effort). Calls the lead made on top of it are marked
**Lead**. Units are metres in the three.js scene. Fable's original numbers were in the old game's units and have been
converted at about 55 old units to 1 m.

## 1. The game as a whole

### Target aesthetics

| Aesthetic | What it means here | Aesthetic statement (the test) |
|---|---|---|
| **Discovery** (first) | Finding out how each place plays: its toys (the marked mechanisms), its rule (one thing true everywhere in it) and its surprise (one unmarked set piece). The kind of place says where he worked | "I poked the shop, it did something I did not expect, and I know where he worked." |
| **Sensation** (first) | Paper that snaps, flutters and swings, and a train whose inertia moves everything at once | "I can almost feel the card stock, and the train moves me." |
| **Challenge** (mini, for the first visit) | Commuter micro-skills: catch the doors, hold on, let go on time, don't miss your stop, notice the odd thing. All of it is telegraphed and soft-fail, and each fail is a gag | "I only just made it, and I was better at it by the third ride." |

Narrative is not aimed at, but the visit has a shape: one working day, from morning to night, whose two stops pay off at
his front door (§2.12). Fantasy, fellowship,
expression and submission are not aimed at either.

**Where the Challenge lives (changed in pass 14, the owner's request).** Exploring is never timed or hurried. The strap
on the train and each toy at a stop are small trials he chooses to start, and they can be lost (§2.13). Losing costs a
star and nothing else: no way on is ever shut, and it is always a little funny.

### Core loop: two textures in turn

| Phase | Length | Texture | Aesthetic |
|---|---|---|---|
| **Ride** | about 8.5 s | Kinetic and timed: chime, pull-away, cruise, chime, brake, doors | Sensation and Challenge |
| **Stop** | 30–75 s | Calm and untimed: walk a one-way place, try its toys (each one won cuts a star in the ticket), then re-board at the far end | Discovery, then Challenge |

The train runs the line by itself: **Blibli.com → Moperty → Alvaro L. (terminus)**. The player never
picks from a menu. Stations come to them, and the only choice is to get off or stay on.

### A first visit, minute by minute

| Time | Beat |
|---|---|
| 0:00–0:20 | Platform on the handheld, morning. The station sign already says who and what. Gate, ticket, the train arrives as wind and waits, board |
| 0:20–0:23 | **Dock.** The console drops into the dock and the screen opens to the window |
| 0:23–0:33 | Ride 1. He is thrown, which teaches "hold on". The ad panel says hello. "Next stop: Blibli.com" comes up in the windows |
| 0:33–1:50 | Blibli.com |
| 1:50–2:00 | Ride 2, noon light. A Blibli poster and souvenir now ride in the car. A second try at the strap |
| 2:00–2:40 | Moperty |
| 2:40–2:50 | Ride 3, evening rush: bag and key on the seats, a full car to land a let-go in front of |
| 2:50–3:15 | Terminus: the home platform at night. The gate takes the ticket, the lamps go out, his own lamp comes on, the console undocks, and his business card is on the handheld |

### The hurry path (a recruiter, under 60 s, cannot fail)

- **0 s, no input:** the station sign reads "Alvaro L. · Web Frontend Developer".
- **0 s, one click:** "In a hurry? One-page version" under the console opens a static page built from the same content.
  It is the only chrome outside the fiction, and it stays.
- **About 7 s:** A at the gate prints the ticket (name and trade). **X** (or a tap on the ticket) flips it to the
  contact side, and it stays reachable for the rest of the game.
- **About 35 s:** standing in the first project with only → and A. A missed train costs at most 6 s, and the first
  station's doors wait for him.

## 2. Game design elements

Each element is built bottom-up. Its sheet says what it is made of (M), what players do with it (D), what that is
meant to feel like (A), and how that is checked.

### 2.1 Verbs and controls

- **M:** walk left and right on **one lane** at 4.4 m/s. Depth is set dressing only (Fable cut z-walking. **Lead:**
  agreed; it halves the control and collision work and makes touch trivial). **A** works the mechanism in reach (1.3 m);
  with nothing in reach it jumps (apex about 1.1 m held, 0.75 m on a tap, 0.55 s; the cut on release waits 0.11 s so a
  tap still rings the bell; 1.6 m would put a 1.5 m salaryman's head through the strap rail). **X** flips the ticket. **B / Esc** closes
  what is open; with nothing open he shrugs. **Y** goes straight to the ticket's contact side (§2.7's "a single
  button"). Before the gate has printed a ticket, X and Y make the gate reader's tab wiggle: that is where tickets come
  from. The **right stick** (Q/E/R/F) is free juice: he tips up to 0.22 rad and stretches or slouches, stepped at 12 fps,
  and in Blibli the bag tower sways with him. Nothing is punched or told by it.
- **M, the console (pass 7, the owner's layout):** left joy-con: stick on top, then X (cream, "TICKET") and Y (cream,
  "CONTACT"); right joy-con: A (coral, the largest, outer and higher), B (dark, "BACK"), then the right stick. The left
  hand is the ticket (card-stock buttons bring up card stock), the right hand is the world. The − and + are gone: they
  looked pressable and did nothing. The departure board's A is the same coral disc. Rejected for the spare controls
  (Fable 5.2): lean as a skill (touch has no stick once docked, and it would give the strap beat a second answer), a
  camera peek (breaks one glance for caption and mechanism), a wave (Expression, which is not aimed at), B as a second
  jump, mute on a face button. Touch: tap a spot to walk there; tap an object to walk to it and work it. Mechanisms stand at least 3 m
  apart, so A is never ambiguous.
- **D:** a non-gamer holds → and taps A. A gamer jumps at everything, which the secrets reward.
- **A:** no control challenge, so the Challenge can live in timing. **Check:** 5 of 5 cold testers move and act within
  8 s with no key legend on screen.

### 2.2 Interaction grammar: a movable book, with juice

- **M:** every interactive object is one of five paper mechanisms: **pull-tab, flap, wheel, slot, pop-up**. Each has a
  visible tab in one accent colour (coral). Working one has four phases:
  1. **Anticipation:** the tab wiggles for 0.3 s every 2.5 s while he is within 3.6 m.
  2. **Snap:** 80–250 ms, stepped like stop-motion.
  3. **Settle:** a 400 ms overshoot wobble.
  4. **Caption:** a stub slides out in first person, at most 9 words, for 3 s, and the ticket is punched (the first time).
- Captions replace every letter. They are his dry aside as someone in the place, first person, present tense, never
  a CV line; at most one per stop winks at his having worked there. One per mechanism, first use only; they ride
  over his head for 1.2 s + 0.35 s a word and come after the settle. Unmarked touchables stay as free juice and are
  not recorded.
- **D:** the affordance is learnt once at the gate and recognised everywhere. Players work mechanisms again because each
  state is different.
- **A:** Sensation (snap, sound) and Discovery (the change of state is the surprise). **Check:** after play, testers
  name the kind of place for each stop and at least 2 of its toys unprompted. Nobody is asked to recall a fact about
  the work.

### 2.3 Platform: the handheld opening

- **M:** fixed camera, one screen, and four things: the station sign, the departure board (the only tutorial voice), the
  gate and the train door. A sleeping commuter with a newspaper is the platform's secret. The shut gate blocks him; A
  opens it, prints the ticket and calls the train, which arrives 2.5 s later with wind and waits for him (pass 13).
- **D:** blocked, then A, then wind, then board when he likes.
- **A:** teaches both verbs with a reason; and the first Sensation (wind). **Check:**
  median time to board is under 20 s.

### 2.4 Dock and undock

- **M:** boarding plays an uninterruptible 2.2 s transition: the console drops into the dock, the screen scales to full
  bleed, one clack and a camera knock. Under reduced motion it is a 300 ms cross-fade. At the terminus it runs in reverse.
- **D:** it happens once each way, so it stays special.
- **A:** the peak of Sensation and Discovery ("the game is bigger than its screen"). **Check:** an audible reaction on
  the first dock.

### 2.5 The train: hub and navigation

- **M, the ride:** chime 0.8 s, accelerate 1.2 s, cruise 4 s, chime 0.8 s, brake about 1.1 s (a × 1.1), then the doors
  open. Unheld, the pull slides him half the car (7.4 m) into the end wall.
- **M, the dwell (pass 13):** the doors open and stay open. The train leaves when he comes back from the stop, or when
  he picks another stop on the ticket; nothing counts down.
- **M, the strip map (pass 3: the express slider is cut):** a passive strip map over the doors shows where the train
  is on the line. The slider would have saved about 28 s, and only for someone already on the way out; the hurry
  path has the one-page version and the ticket's contact side.
- **M, choosing a stop (pass 9, the owner's request):** the ticket's station rows are the line. A coral rider stands on
  the row of the stop the train is heading for; ↑/↓ (or a tap on a row) moves it, A (or a second tap, on "GO") rides
  there. The train then runs express: the pull-away, the brace and the brake are unchanged, the stops between cross the
  windows as lit walls with their names ("Passing …" on the door sign), and the cruise stretches to at most 5.5 s.
  Every stop has an address (`#blibli`, `#moperty`, …): a link starts docked, ticket in hand, two seconds from the
  stop on the express. The strip map stays passive.
- **M, the car changes as the day goes on:** the light steps from morning to night; two empty ad frames fill, one
  poster per project visited; a souvenir from each stop rides the luggage rack and obeys the inertia. On ride 1 only,
  the ad panel cycles three intro lines by itself.
- **D:** the hurry player never navigates. Wanderers play with the physics for the 8 s of the
  ride, the one stretch of the game with its own clock, and then stand at an open door for as long as they like.
- **A:** Sensation (inertia), Challenge (holding on), Discovery (the station coming up in the
  windows before the doors open). **Check:** nobody asks "where do I go?".

### 2.6 Project scenes: the shared rules

- **M:** one continuous side-scroll per project, with no sub-rooms and **one way through**: he gets off at the left,
  and the way back to the train is at the right end. Untimed and unfailable. Each has 3–7 marked mechanisms, one
  unmarked secret, and one "visit the site" object that opens a new tab and is not punched. An establishing tag
  appears on arrival and carries the stop's one fact (the company and what it is). Jump secrets stand at least 2 m
  from any mechanism, so A never opens a tab when the player meant to jump. Widths: Blibli 58 m, Moperty 52 m. Each marked toy is a trial that can be lost (§2.13).
- **M, his pace (pass 13):** nothing works, moves on or turns by itself; a stop is still until he presses A. A show is over in at most 2 s, and the walk to the next toy takes at least a quarter longer
  than what plays after he has won (`tests/pace.mjs` fails otherwise).
- **D:** walking right naturally meets everything; how much of it happens is up to him.
- **A:** Discovery first. **Check:** more than 70% of marked mechanisms are worked without prompting.

### 2.7 The ticket: progression, meta and contact in one object (the signature)

- **M (pass 14):** the gate prints a ticket. The front is the line, with a row of star outlines per station; the back is
  his contact. **Only something he wins cuts a star**, with the ka-chunk; tapping in, looking and losing earn nothing.
  13 stars: Line 2 (hold a strap, land at the doors), Blibli 6, Moperty 5. They fill from the left in the order won, so
  the row says how many are left and never which. Docked, the HUD is the ticket's corner (the current station's row)
  plus the in-world A prompt. "Ride again" starts a new day with the same stars.
- **D:** an empty star outline sends players looking. The flip makes contact a single button from second 7.
- **A:** it collapses stamps, stars, the pass and the contact letter into one prop, and it is the pun people remember:
  you rode his commute and left holding his card.

### 2.8 Camera

- **M:** fixed in handheld mode. Docked, the car fits one screen (on a phone held upright the view keeps its width
  and follows him). At the terminus the camera closes in at tap-out with the game's only yaw toward the doorway, holds
  for the wave and the lamps going out, and pulls back as the console comes out. Scenes follow with a 2.2 m lead in the direction he
  faces. Working a mechanism pushes in 1.12× for 0.6 s. A knock on a brake, a landing or a punch.
- **A:** Sensation. It keeps the caption and the mechanism in one glance.

### 2.9 Audio

- **M:** synthesised, in families that each mean one thing (pass 4): *paper* (him and what he touches), *train* (a
  lurch and rising whine on the pull, a squeal on the brake, a rumble with an idle hum, rail-joint knocks every 4.2 m),
  *three sine notes 0.2 s apart* (brace: they end as the force starts), *square ticks* (doors closing, platform and
  car), the *reader beep* (the gate), *shop* plinks and scanner beeps, and the signature *ka-chunk* (click, 70 ms gap,
  thud, chad flutter), which means a hole in the ticket and nothing else; the star adds an arpeggio. It lands 160 ms
  after the toy's snap, with a 50 ms held frame and a downward knock. Every sound under 300 Hz has a partner above
  400 Hz for phone speakers. The dock clacks; the ending resolves the line's last jingle (G) to a held C.
  Haptics: a pulse per brace note, the pull, the brake, the stop, the dock, the punch. They are not silenced by mute
  (with sound off they are the second channel) and are never the only channel. Mute: the console's volume key, a ♪ key
  at the screen's corner once docked, or M.
- **M, the mix (pass 7):** levels live in one table, `src/game/mix.ts`, in dB per tag (an sfx entry, a bed, or a
  place's own sounds), balanced against a ladder under the punch: train, brace and dock 3–7 dB under; the reader, the
  toys and paper 6–11 dB under; ticks 11 dB under (8 in the last second); steps, scuffs, creaks and the prompt 15–19 dB
  under. Levels are trimmed there, never by moving a sound's timing. The listening harness (`listen.html` on the dev
  server, `tests/listen.mjs` to record and measure) plays every family and every beat of a recorded run through the
  game's own synth and master chain.
- **A:** Sensation. The jingles make an arrival feel discovered.

### 2.10 UI and HUD

- **M:** in handheld mode the console is the HUD: its buttons are the touch controls and go down with the keys. Docked,
  there is one HUD element (the ticket corner) and the in-world prompt. Touch is direct, with no on-screen controller.
- **A:** nothing stands between the eye and the paper.

### 2.11 The challenge beats

| # | Beat | Tension | Release | Soft fail | Fair hint |
|---|---|---|---|---|---|
| 1 | *Make the doors: cut in pass 13. The train waits* | | | | |
| 2 | **Hold on** (each pull-away and brake): one A (or a tap anywhere) grabs the nearest strap within 1.45 m and holds until the train settles. The window opens as the doors close and 0.6 s before the arrival chime | Chime, the rings turn coral and kick, standees rise and reach up | He swings out and dismounts; the standees cheer; a Line hole, the first time; "Held on. Like a local." | He slides the car, crumples on the end wall, holds the pose, the passengers look; the first time, "Note to self: grab a strap." No time lost | Ride 1 is meant to be failed; from ride 2, until he has held once, the nearest strap shows "A Hold on" |
| 2b | **Let go** (pass 11; hanging, as the train stops): A from 0.45 s before the stop to 0.3 s after | The squeal, the pop-up standing up, his ring turning coral | The last of the swing carries him down the car to the doors, which stand open; the whole car cheers; the Line star, the first time | Too soon: "Too soon", he keeps his grip and drops as before. One try a stop. Not trying costs nothing | "A Let go" on his strap until he has landed one; after that only the ring |
| 3 | *Don't miss your stop: cut in pass 13. The doors stay open* | | | | |
| 4 | **The odd one out**: one secret per place, each found another way (a jump under the bell; a cat to sneak up on) | One star left on the row | A set piece bigger than any toy | None | None since pass 14: the row's count is the only hint |
| 5 | **Rush hour** (ride 3, the last; smallest version, after beat 2 is proven): six extra standees ripple with the pull and cushion him; no new input | Crowded | He bursts out at the terminus | The crowd cushions the throw | The crowd parts toward the lit door |

Beats 2 and 2b are the mastery arc over three rides: thrown on ride 1, holding on ride 2, landing at the doors on ride 3
in front of a full car.

### 2.12 Ending and contact

- **M:** the terminus is the home platform at night. The gate takes the ticket and the console undocks. The handheld
  shows the business card: name, trade, four links, the ticket's punch pattern as a labelled strip, "Ride again", and
  with all 13 stars a gold edge. At tap-out the ticket shows its front and turns over to his contact side before the
  console comes out. The card focuses the Email link, and Enter or Space work on it. Contact is never gated.
- **M, what comes home (pass 11):** the doorway is the front of a house with one dark window. If he took No. 7's key,
  the house has an indigo eave and a 7 by the door, and the key swings on his belt. If he paid at Blibli's till, the lamp
  he picked stands on the sill, in his colour. After the station's lamps go out one by one there is 0.35 s of dark, then
  his lamp comes on: "A lamp, a key, a home. Good day." The lamp alone, the key alone, and neither each have an ending;
  neither is the plain warm doorway, and nothing says what was missed.
- **D:** two toys worked minutes ago turn out to have mattered. A second visit has a reason: another colour.
- **A:** the release, and the moment a visitor gets in touch.

### 2.13 Trials: toys that can be lost (pass 14)

- **M:** A on a toy starts its trial. He steps to his mark, the camera leans in, and the buttons come up at the bottom
  corners as the two halves of a Joy-Con: X and A (two hands), or X over Y and A over B. Keys are the same letters
  (Space is also A; with two buttons ← → work too); on a phone the buttons are under the thumbs, and with two buttons
  each half of the screen is that hand. The toy asks for presses until it is won or lost, then gives him back.
- **M, legible, still no clues (pass 15):** a toy is a thing he would do with his hands, and the buttons are the hands
  (X left, A right). What a press did must be there to see afterwards, and a right press and a wrong one must not look
  alike. The scene carries this; no text explains it.
- **M, hands at rest (pass 15):** a toy may end while his thumbs are still going. Until they have paused for 0.6 s (at
  most 2.5 s) a leftover press or tap does nothing: no ticket, no jump, no second try by accident.
- **M, no clues:** the prompt names the act ("Wind it up"), never the rule. A loss has a falling note, a sag and a dry
  line, and does not say why. What can be known is in the scene: a lit bulb, a lean, a poster, two arms on a post.
- **M, one try or many:** where losing leaves a mess (the cans on the floor, the toy gone, the house sold, the key
  bent) the toy is spent for that visit. A stop is built afresh each visit, so the train is the retry.
- **D:** exploring has no clock (pass 13 stands). Time starts only when he presses A, and five of nine never hurry him before he acts.
  The first play is for finding out; the second is for the star.
- **A:** Challenge, second to Discovery: most first losses are about not knowing the rule yet. **Check:** testers lose
  at least two toys on a first ride, and at least one in three rides back for a star.

## 3. Project scenes

The metaphors stay between "too literal" (a phone showing the app) and "too far" (a birdhouse tree for a property app).
The tech stack is never in a scene.

### Blibli.com: the shop that fills your bag (pass 3)

A paper shop floor, 58 m. **Its rule:** what he wins ends up in the blue bag on his arm, and what he pays for beats
him to the train. The greeter at the door bows and the bag hops onto his arm. Things stand in a tower out of the bag
that leans against his acceleration and floats apart when he jumps. Each of the five movable-book mechanisms appears
once, so the shop is also the showcase of the grammar. Text on paper is shop print only: the "blibli" fascia, price
tags in rupiah, "SALE". Souvenir: the sealed bag, with its receipt, on the car seat, only if he paid (the courier took it); it hops onto the seat the first time.

| # | x (m) | Toy | Trial | Won | Lost |
|---|---|---|---|---|---|
| 1 | 5 | Lamp carousel | **Timing**, 2 buttons: it spins once a second and is lit for 0.31 s of it. X changes the colour, A takes it | The boxed lamp in the bag; its colour lights his window at the end. "Just looking. Fine, I'll take one." | A dud. Try again |
| 2 | 15 | Can pyramid | **Steadying**, 2 buttons held, like pulling a block from a tower: A (right hand) eases the plum can out of the bottom row and stops when let go. Three times the pile rattles: let go and hold it with X (left hand) until it is quiet | The bottom can. "I only wanted the bottom one." | Pulled through a rattle for about half a second, or left rattling: all over the floor, one on his head, and it stays there. **One try** |
| 3 | 25.5 | Fitting room | **Looking**, 4 buttons, no clock: a poster outside shows a look and turns over when the curtain drops. X, Y, B take glasses, cap, bow off their hooks; A steps out | "Tag stays on. That's the look." | He wears the wrong thing until he tries again; new poster |
| 4 | 36 | Surprise box | **Nerve**, 2 buttons: each A winds it a note higher, at his pace; after 4 to 8 it springs and X catches the toy within 0.54 s | The toy on his tower. "Didn't need it. Caught it anyway." | Off his head and across the shop. **One try** |
| 5 | 46 | The till | **Memory**, 4 buttons: they light and sing a code of five, once; he gives it back at his pace | The receipt, the sealed bag, the courier; the bag is on the car seat. "It'll beat me to the train." | Declined; another code |
| ★ | 52 | Sale bell | A jump under it: a wave of SALE flags drops right to left, prices are struck through, a stampede of shoppers pours in from the trains and back out with bags, coupons flutter, the shelves restock | "Flash sale! Who rang that? Oh. Me." | |

Unmarked: four stocked shelves, two shoppers, and the greeter's one bow as he comes in.
Arrival tag: "Blibli.com · Indonesia's big online store. I worked here as a front-end developer."

### Moperty: the street where homes go fast (pass 10)

His hometown street as a pop-up page, 52 m. The houses stand from the start (pass 13);
every one has a board out front in rupiah (FOR SALE crimson, FOR RENT mint). A green street plate, "Jl. Moperty", is its
fascia. **Its rule:** no board stays up for long. Whatever he looks at is taken under his nose (a cream SOLD strip slaps
the board), until the last house, whose key leaves with him. Blibli keeps its state on him (the bag fills, the till
cashes in); here the state is the wake behind him: a running gag in three beats, then a reversal. **Aesthetic
statement:** "I went house-hunting on his street, lost two houses in front of me, and left holding a key." Souvenir:
No. 7's key, with its house-shaped tag, on the car seat, only if he took it (it hops on as the doors shut).

| # | x | Toy | Trial | Won | Lost |
|---|---|---|---|---|---|
| 1 | 5.6 | Listing post | **Sorting**, 2 buttons: a pack of six house cards on a pin between two open boxes, FOR RENT (X, left) and FOR SALE (A, right). The card flies into the box and stays there, sticking out. Three cards wear the boxes' words and colours and wait; three show only a price, by the month or year or for good, and slip off the pin in 2.6, 2.2 and 1.9 s | A ripple runs down the street: every board flips, every house hops. "Sale or rent. My salary says rent." | The wrong box throws the card out on the ground; the pack comes back, another deal |
| 2 | 15 | No. 3 | **Quick eyes**, 4 buttons: hide and seek with the family. Four windows stand as the buttons do; seven faces, 1.15 down to 0.61 s | All four at their windows. "Found you all. It's your house now." | Shutters slam, SOLD. **One try** |
| 3 | 26.3 | The empty lot | **A steady hand**, 2 buttons held: X raises the left side of a house out of the ground, A the right, which is quicker; let go within 0.2 m of level | It stands, and is sold; truck, boxes, sofa. "Blink and it's sold. I blinked." | It goes back down; the next house |
| 4 | 38 | No. 7's lock | **Patience**, 2 buttons, no clock: five pins, each a turn left or right; a wrong turn drops them all and bends the key, the sixth breaks it. Remembering always wins | The door, the porch light, the key on his belt and in the ending. "Got this one first. I run the listings." | Bent key, somebody else's strip. **One try** |
| ★ | 45 | The cat under the street lamp | **Stalking**, by walking only, no prompt: it sits with its back to him; its ears go up for 0.72 s, then it looks round. Move while it looks and it is over the wall; it comes back once he has been well away. It always looks at least once before it lets him close | It jumps for the moon tag on the lamp's cord: dusk slides across behind the roofs in six 83 ms steps, the windows light right to left, a food cart rolls in with its lantern. "I always check a street after dark." | Gone over the wall |

People: the agent (short, keen, indigo shirt, keys on her belt) bows at the start and goes on to the next house after he has worked one,
or catches up if he passes her, keys jingling; she pops up with the lot and cheers at No. 7. A family of three at No. 3, two movers at
the lot, a cart vendor at dusk. Sound: keys (pings at 2.8–4.5 kHz) mean "home"; knocks and the latch are wood; the strip
is a fwip and a mid knock (never a low thud, which is the punch's); a sparse street bed (birds, a far tok-tok).
Arrival tag: "Moperty · Homes for sale and for rent around my hometown. My own product." The station pop-up's front
sheet is a low hometown wall with gate posts and pots, two boards (one struck SOLD) and a moving truck.

## 4. Build order (greybox first, then art)

| Milestone | Build | Playtest questions |
|---|---|---|
| **M0** Commute loop | Platform, gate, door timer, dock, car with inertia and straps, auto-arrival, an empty stop with an exit at the right end, the next ride | Is the median time to the first stop under 35 s? Does anyone get stuck? Is the throw funny? Do half grab a strap by ride 3 without being told? Does anyone feel punished by the doors? |
| **M1** Mechanism grammar | The five mechanisms with snap, sound, caption and punch | Is the tab spotted without a prompt? Is the caption read? Does one A ever do the wrong thing? |
| **M2** Blibli greybox | All its mechanisms in labelled boxes | Does anyone say "shop" or "online store" unprompted? Do they connect the courier with the bag on the seat? Do 70% work 4 of 5 toys? Does anyone jump for the bell before the glint? |
| **M3** Ticket, hub changes, terminus | Holes, the flip for contact, light steps, posters, the undocked ending | Is the car's change noticed? Does an empty star send players looking? Is his email found in under 15 s? |
| **M4** Moperty | The scene, plus beats 3 and 4 | Does the front-and-back house read without explanation? Is missing a stop funny or annoying? |
| **M5** Art where design leans on it | Ticket; tab colour; station pop-up; the edge-on squeeze and crumple; then the rest | Are affordances as clear as in the greybox? |
| **M6** Fallbacks | One-page version, reduced motion, touch, audio polish | Is the hurry path under 60 s on a phone with sound off? |

**Kill criterion:** if the M0 rhythm of ride and stop is not fun in boxes, it is fixed before anything else.

## 5. Cut from the old game

Stamps, stars, the pass card and "0 of 16" are replaced by the ticket. The find/touchable taxonomy goes. The key legend
and the corner buttons move onto the console. Flipping the door sign with B and the line-map toys go. Letters,
including contact, go. Tech-stack boxes go. Blibli's three rooms and their back-tracking become one scene. z-walking
goes. "B asks before leaving" and "nothing is timed" go: the doors are the timer, and leaving is walking out. The can
and the "whole carriage" find go. The two lines become segment colours on one loop.

## 6. Iteration log

Each pass records what was changed, why, and what play showed. Newest last.

### Pass 1: M0, the commute loop in greybox

Built: the platform (gate, departure board, arriving train, an 8 s door countdown), the dock, the car (ride phases,
inertia, ten straps, two standees who grab first, seated passengers who jolt, an end wall that crumples him), a
greybox stop with placeholder mechanisms and a way back at the right end, and the ticket (printed at the gate, a
corner per place, flips for contact).

Scripted play (`tests/play.mjs`) gave the first numbers:

| Measure | Target | First pass | Change | Now |
|---|---|---|---|---|
| Time to the first stop, hurry path | under 35 s | 22.9 s | none | 22.9 s |
| Slide when he does not hold on, ride 1 | about 5.5 m | 2.9 m | `RIDE.throw` 2.6 → 4.6 | 5.5 m: he ends against the end wall |
| A during the chime, standing at the doors | grabs a strap | jumped instead | straps had a 4.4 m gap at the doors; strap at ±1.1 m added, reach 1.1 → 1.45 m, sign over the doors narrowed so straps clear it | grabs |
| Missed stop | doors close after 6 + 2 s and the train goes on | as intended | none | — |

Also fixed: the page-turn leaves showed at the screen edges when they should have been hidden; the station wall outside
the windows showed past the car's end walls (now clipped to the car).

### Pass 2: M1 to M4, the grammar, the three scenes, the day, the ending

Built: the mechanism grammar (`src/game/mech.ts`: a coral tab that wiggles every 2.5 s within 3.6 m, a 12 fps stepped
snap, an overshoot settle, a caption, a punch); the three project scenes on a shared one-way station builder
(`src/scenes/station.ts`); the car changing with the day; the terminus and the undocked business card; the one-page
version (`one-page.html`, built from the same content, the only place the tech stack appears).

Calls made by the lead in this pass, and why:

- **The day shows on a clock, not in the car's light.** The art checklist says underground places have no time of day.
  The car instead shows the day through a wall clock that moves on with each ride, the three poster frames filling,
  and souvenirs (a shopping bag, a key tag, a stone tile) that ride on the free end of a seat and slide with the
  train's inertia. The evening belongs to an outdoor place: Moperty's street lamp.
- **Low blocks are steps.** Radjastone's rough block stood in the only lane, so a player who just holds → got stuck,
  and getting stuck is Challenge the design does not want. Blocks up to 0.5 m are now walked up onto; jumping on one
  is the secret, not the way past.
- **The secret's glint** comes on once a stop's marked holes are all punched, as the design asked.
- **Every fact is punched once.** Two routes can tell the same fact (Blibli's panel tab and its ALL AT ONCE lever both
  tell "incremental beats big bang"), and the hole is punched by whichever comes first.

Scripted checks (`tests/scene.mjs <station>`): Blibli 8 of 8 marked holes, Moperty 3 of 3, Radjastone 3 of 3,
walking right and pressing A at each prompt. The terminus runs through tap-out, undock and the card.

### Pass 3: the owner's steer, a player-side review, and the fixes

**Steer.** Scenes match the company's theme, not its project details. Blibli was rebuilt as a shop (§3); the
engineering-lesson mechanisms (lazy loading, incremental release, rotated uploads, review filters, gallery ratios)
were cut. The one-page version stays the only home of work detail.

**Review.** Fable 5.2 (high) played the greybox through Playwright, A→D→M, and ranked fixes
(platform, dock, rides, hold-on, terminus, hurry path, phones). Verdicts on the open calls:

| Call | Verdict |
|---|---|
| Express tab | Cut the slider; a passive strip map later (it saved about 28 s, only for someone leaving) |
| Rush hour | Smallest version only (six standees that cushion him), after hold-on is proven; deferred |
| Blibli's 8 + secret | Too many: 46.5 s, 13 presses, 57% of round holes worked. 5 + secret |
| Captions | Mostly unread in the frame (hidden, occluded, flat 3.2 s). His dry aside, timed by length, over his head |
| Hold-on fair? | The window was right (2.0 s); the teaching and the input were not |

Changes, and what re-measuring showed:

| Measure | Before | Change | After |
|---|---|---|---|
| Masher grabs a strap (20 rides) | 9 / 20 | A no longer lets go; window opens as the doors close | 20 / 20 |
| Single A from 0.1 s to 3.2 s after the doors start closing | grabs only from 0.68 s | as above | every press grabs |
| Learning to hold | no tell, no fail line | coral rings that kick, standees that reach, "Note to self: grab a strap.", an "A Hold on" pin from ride 2 until the first hold | — |
| Dock | 17 of 52 frames blank; ride 1 chimes under the black | draw inside `resize()`, ease-in grow, ride 1 waits 0.9 s | car visible through the grow, doors still open when it is full size |
| Touch strap grab | impossible | a tap anywhere in the window grabs | hangs |
| Touch jump apex | 0.20 m | a tap-jump is full height | full |
| Portrait phone, docked | hero off screen | view keeps its width down to a square; camera follows him in narrow views; a "turn sideways" note | hero at x 194 of 390 |
| End card on phones | two links cut off, 10 px | card and ticket take the viewport, 44 px rows, 16 px type | no overflow, all four links 44 px |
| "Get off" prompt at rest | missing | reach 1.25 → 2.6 m | shows |
| Missed train | about 11 s | next train 5 → 2.5 s, gentler departing gust | — |
| Bell secret | A opened blibli.com from most of its width | bell 3 m from the till, 2.4 m from the Visit stand | rings across its width |
| Keys on the end card | dead | Enter and Space pass through on links and buttons; Email focused | Enter on "Ride again" reloads |

Scripted checks after the pass: `tests/scene.mjs blibli` punches 5 of 5 and the bell's star; `tests/play.mjs` reaches
Blibli at 27.8 s of wall-clock time under software rendering (the review measured 17.95 game seconds before the pass;
the train is now called 1 s later and ride 1 waits 0.9 s for the dock), inside the 35 s target, with no errors.

### Pass 4: dynamics and Sensation

A Fable 5.2 (xhigh) plan, judged by instrumenting every sound, haptic, shake and nudge against the game clock. What it
found, and what was built:

| Found | Built |
|---|---|
| The train made no sound a phone could play; two rail knocks a ride | lurch + rising whine on the pull, squeal on the brake, door ticks as they close, an idle hum, knocks every 4.2 m with a click partner; on the platform, wind and rail beds that follow the arriving train, a squeal as it stops, litter that blows past |
| Shake moved the picture 2 px at most | gains ×3.6, capped at 0.6; the crumple, the cans, the stop and the dock now read; a 50 ms held frame on each punch, 83 ms on the crumple |
| The punch was a 110 Hz thud on the toy's own frame; the till played it twice; tap-out had none | one ka-chunk, 160 ms after the snap, everywhere a hole is made; the gate's ka-chunk keeps the ticket at tap-out |
| The brace chime rang 0.46 s into the pull, and the dwell-end warning reused it | the notes end as the force starts; the dwell end is ticks, so the chime means only "brace" |
| Dock, undock and card nearly mute | whirr, clack, knock and a long whoosh at the dock, the LED's ding; reverse whoosh and clack at the undock; paper at the card |
| Reduced motion collapsed every timeline into one frame (17 sounds at once) and made the camera faster | timelines keep their length and cut to the end pose; the camera eases at the normal rate with no lead; page turn and dock fade; straps and passengers hold a lean instead of swinging; tunnel lamps slow; the tab brightens instead of wiggling |
| Sound-off players lost the door warnings and could not mute once docked | a bar over the car doors (amber pulses for brace, coral four a second for closing) and over the platform door (lit on each tick); the "Get off" prompt pulses while the doors close; "…that was my stop." the first time he misses one; ♪ key and M |
| The terminus was lit from behind the paper, still and silent | lamps in front of the paper, a skyline when the last train leaves, a newspaper blown off the bench, crickets, a flickering lamp, a warm doorway; at tap-out a close shot with a slight yaw, a wave, the lamps out one by one, a pull-back, then the card; the ticket is taken at the upper left instead of covering it |

Also: a slide scuffs instead of stepping; a strap creaks as it swings and claps follow a held ride; the courier has its
own horn and putter; flags pop on a rising scale; the stampede is heard and felt; prompts tick instead of popping.
Dwell 6 → 4 s.

Measured after: under reduced motion the can pyramid spreads its sounds over its normal 2.7 s, and a turn moves the
camera 0.35 m in 150 ms (was 4.7 m). `tests/play.mjs` reaches Blibli at 23.8 s, `tests/scene.mjs blibli` punches 5 of 5
and the star, a tap grabs a strap on a phone, all with no errors. Still to do: one listening pass on a laptop and a
phone, expecting to trim levels rather than timings.


### Pass 5: M6, the hurry path on a phone with sound off

Scripted as a first-time visitor on an iPhone 13 viewport, taps only, muted before load (`hurry.mjs` in the session's
scratch; the steps: tap the gate, tap the ticket corner, tap the ticket to flip it, tap the doors, ride, tap the doors).

| Measure | Target | Portrait | Landscape |
|---|---|---|---|
| Name and trade on screen, no input | 0 s | yes (the station sign) | yes |
| Contact side of the ticket, Email link tappable (44 px) | about 7 s | 7.5 s | 8.6 s |
| Standing in Blibli | under 60 s | 25.2 s | 27.2 s |
| Page errors | none | none | none |

Found and fixed: in portrait the console was wider than the phone and cut off A, B and X (the console's height is now
`min(62vh, 38vw)`, so the whole console fits). The one-page link was a 17 px target and is 43 px on touch screens. The
one-page version itself fits a phone with no sideways scroll and puts contact first. Every audio warning has a visual
twin since pass 4, and haptics carry the punch and the brace where the phone supports them.

### Pass 6: M5, paper art where the design leans on it

From a Fable 5.2 (xhigh) art spec, prototyped in the running page before it was built. The art guide (the Paper Diorama
Checklist) is reference only; its "telling the project" rules bind. Where it conflicts with the owner's steer, the
steer wins: scenes carry the company's theme rather than one fact per interaction (its 7.2), and the terminus is
at night (its 1.4).

| Item | Job | What it is now |
|---|---|---|
| Coral | One meaning | Coral is only on what A works: tabs, gate paddles, strap rings in the hold window, the door bars, the prompt, the ticket. Wall bands and the train stripe are mint, the car's trim dark, the shop's reds crimson, the terminus's line colour mint |
| The tab | Discovery: one mark that says "this does something" | A movable book's pull-tab: a coral tongue with a round end and two cream chevrons, out of a dark slot with a cream lip, tilted 12° so it lights and casts. It previews its verb (out, in, out, in, 83 ms each) and jumps out one frame on use. 40 × 51 px at 1280×720 (was 31 × 25). Tabs never stand where he stands; the gate's reader carries the first one |
| The ticket | Sensation: card stock you can feel; the contact card worth keeping | One die-cut SVG sheet in two inks: a coral header and tear-off stub ("FLIP"), a clipped corner, a nick at the perforation, fibre grain, a lip for its thickness. Holes are really cut, so the scene shows through. The punch is poses: the sheet dips under a jaw, the hole is cut on the next frame, the chad falls turning, the sheet springs back. The corner HUD is a torn piece of the same card. The back is the sheet turned over. The gate bites it at tap-out. The end card is heavier white stock with a coral edge, and the day's ticket is tucked under it as a stub with its real holes |
| The station pop-up | Discovery: the place announces itself before the doors open | Two cut sheets hinged behind the car stand up over the roofline as it brakes (the back first, the front upright on the stop) and fold on the pull-away: a shop front with a striped awning, then bags and parcels; houses with sale and rent boards; a stone yard; the town at night. The car's sign is the caption. The station lights itself and its columns cross the windows as it slides in |
| The edge-on squeeze | Challenge's release: "I only just made it" | A real turn about his vertical axis. With time to spare he half-turns in 380 ms. With the doors closing: six frames of 83 ms in which he becomes the white line of his own card, the doors pinch on it, and he is through. His shadow stays figure-shaped |
| The crumple | The soft fail as a gag | His sheet is six columns of real geometry that fold into pleats against the wall, so the sun bands them; it holds, springs open, and the creases stay for two seconds. He no longer goes half into the wall |

Not yet done, in order (the "rest"): the hero to the guide's §6.2 (a bored salaryman with a suit, a loosened tie, a
briefcase and heavy lids; this reverses an earlier choice of the spiky-crop figure, so it waits for the owner),
people as one family in three builds with their own expressions, the car interior as relief, the shop's objects as
folded volumes turned to the camera, then the platform and terminus pieces. Also from the spec, not built: the ticket
feeding out of the gate's reader at print time.


### Pass 7: the owner's console, a listening pass, and a second player-side review

**Owner's calls.** Keep the spiky-crop hero. Trim the one-page Blibli entry to its role and two sentences (no stack).
The art guide is reference only; what was removed from it is not a concern. The console gets the owner's layout: left
joy-con stick, X, Y; right joy-con A, B, a right stick (§2.1). The till's line is the lead's to iterate.

**The console (Fable 5.2, xhigh).** Y goes straight to the contact side; X keeps "bring up, flip, put away". The right
stick is free juice (he tips and stretches; the bag tower sways). Dead presses answer: B with nothing open shrugs, X or
Y before the gate wiggles the reader's tab. A is the one saturated button and the largest. The board's A is a coral
disc. A phone starts as touch, so the board names taps from the first frame.

**Listening.** `listen.html` plays every family and every recorded beat through the game's own synth and master chain;
`tests/listen.mjs` records a scripted first visit (?rec writes down every sound with a tag) and measures it offline:
the loudest 100 ms against the punch, and what a phone speaker loses below 400 Hz. The first measurement was wrong for
short sounds (the master compressor starts from rest and ducked anything at time zero); renders now start 0.5 s in.

| Measured | Before | Change | After |
|---|---|---|---|
| Brace chime vs punch | −2 dB over its place | trim −1.8 dB | −4.1 (target −4) |
| Door ticks | 6 dB over (closing) | trim | −10.6, last second −7.3 (targets −11, −8) |
| His steps, the prompt | 4–6 dB over | trims | −17, −15.5 |
| Clack, crumple, paper | 3–6 dB over | trims | within 1.3 dB |
| Phone loss: punch / doors / bonk | 10–16 dB | partners above 400 Hz (the chunk an octave and a fifth up, a high door hiss, a mid bonk) | 9 / 7.8 / 10 dB |
| Every family | — | — | within 2 dB of the ladder |

In context the ladder holds: the punch tops every beat, the train and brace sit 3–5 dB under it, the toys 7–9, his steps
about 16. Only the idle rumble loses more than 10 dB on a phone, which is ambience. Still to do: one listen on a laptop
and a phone, by ear.

**Review (Fable 5.2, high, through Playwright).** The pop-up is the best beat in the car; the terminus is strong; the
shop reads as a shop in about a second; the ticket's big card is excellent. Fixes applied:

| Found | Change | Measured after |
|---|---|---|
| P0: taps on the big ticket walked him or jumped him (the tap test looked for a class nothing had) | taps on `.ticket-big` and the end card stay there | flip and close on a phone: he does not move |
| P0: on a phone held upright the stop's tag and his lines ran off the screen and covered the fascia | every pin is kept 8 px inside the screen; tags and lines wrap (86 vw at most); the tag sits at 4.4 m | the whole line shows, clear of the fascia |
| P0: upright phone, in the hands: a 240 px screen, 15–22 px buttons | the screen takes 96 vw (350 × 187 px), the joy-cons sit side by side under it; the sign's trade line is larger | buttons 45–60 px, sticks 49–67 px |
| P1: the bag never reached the train in the player's mind | the bag leaves his arm when the courier takes it; a 0.5 × 0.6 m bag with handles, its print and the receipt rides the seat only if he paid, and hops on as the doors shut | seen on ride 2 |
| P1: masher trapped in the fitting room | re-arms only once he is out of reach, or 0.9 s after the change | — |
| P1: a runner got 1 of 5 | reach 1.3 → 1.7 m for the lamp, cans and till | — |
| P1: ride 2 began under the page turn | until he has held once, ride from a stop waits 0.6 s; the hint stays until he has held a brake | strap held on ride 2 in the scripted run |
| P1: the sale wave was off screen | the camera pulls back to 22 m over x 29 for 2.6 s; flags at seven places including either side of the bell | — |
| P1: the bell looked like a lamp | a crimson SALE tag on its tassel; the courier clips it on the way out (a quiet ding) | — |
| P1: the crumple read as "goes thin" | zigzag ×4, the first pose held 0.6 s, alternate pleats 18% lighter | — |
| P1: no push-in | working a toy leans the camera in ×1.12 for 0.6 s (2.7 s for the cans); none under reduced motion | — |
| P2 | the turn-sideways note only in the car, 4 s; a tap dot instead of "A" on touch; the price tag doubled; shelves stock up from 7 m; under reduced motion the pop-up is there 0.3 s before the stop; the gate's tab answers X or Y at 1.5× | — |

Coral audit, again: the station sign's underline was coral, 1.5 m over the first tab; it is ink now, here and at the
terminus. Idle strap rings are cream; they turn coral only in the hold window.

M6 re-checked on an iPhone 13 upright, taps only, sound off: contact side 5.5 s, standing in Blibli 24.4 s (24.7 s
under reduced motion), no errors. `tests/scene.mjs blibli`: 5 of 5 and the star. `tests/play.mjs`: Blibli at 24.1 s.

### Pass 8: the rest of M5, and two P2 beats

From a Fable 5.2 (xhigh) art plan ranked by design value per hour. The hero keeps his look (the owner's call).

| Item | Job | What it is now |
|---|---|---|
| The ticket's birth | Sensation at second 7 of the hurry path | It feeds out of the gate's reader on its side, coral stub first, a quarter per 83 ms step with the printer's chatter, then lifts and turns flat to be read; the tab he pressed comes out as its stub |
| The hero's finish | The family's template | Three blacks in the jacket (lapels and the near sleeve paler, the hem darker), the tee's hem a step greyer, three paler slivers in the crop, a two-step fade behind, the near ear, a highlight in each eye. No outline, nothing about his face or shape changed |
| People | Challenge: they are the strap's tell, its reward and the crumple's audience | One family (`src/game/people.ts`): one 0.52 m head on three builds (short 1.15 m, average 1.32, big 1.42; nobody reaches his 1.5), detail in tones of each shirt, four cuts of hair, faces in the guide's style. Five temperaments; the moment picks the face: in the hold window the standees set their jaw, raise an arm and hang from their rings; after a held ride the cheerful and the keen wave; after a crumple everyone but the sleeper turns to look. The platform's sleeper is one of them, a newspaper open on his lap. No warm reds or oranges in the crowd |
| The car as relief | Sensation: the first full-bleed picture after the dock | Window frames 0.10 m proud with sills (no glass), seats as a kickboard, four cushions and four backs leaned 8° with end panels, a door portal with a dark window and a rubber edge on each leaf, an ad cove leaning out 12° on a ledge, the posters' marks as cut shapes (a bag, a house, a stone). Idle strap rings are cream; tunnel lamps at window height |
| The shop's toys | Discovery: each toy shows two faces | `fold()`: a box whose faces are tones of its colour, turned to the camera (the lamp's pedestal 20°, the cans' table 15°, the register and the greeter's stand). The lamp turns over like a card in three poses and comes round in the next colour; the till's receipt is fed up out of the register; the till has its own reader tab; the scanner's beam is mint, the toy's orange is ochre, the bell six-sided paper |
| Platform and terminus | Readability of the first and last shots | The sign's underline is ink, its trade line larger; the stairs nobody could see are gone. The terminus doorway stands proud: a frame, a step and the leaf ajar in the warm light |

**Strip map (P2).** Over the car doors, under the next-stop sign: the line as four dots, the next stop lit in amber, a
cream pill that runs from the last stop to the next through the ride. Passive: no input, no choice.

**Rush hour (P2, beat 5 in its smallest form).** On the ride to the terminus six more standees ride along. They ripple
with the pull, and a thrown hero bumps into them and loses 70% of his speed each time, so an unheld ride ends without a
crumple. At the terminus they part toward the lit door. Measured: unheld, he no longer crumples on ride 4.

**A rusher's second punch (P2, Fable 5.2 xhigh).** Nothing moved. If he walks past the lamp carousel and its prompt
closes unpressed, the wheel turns by itself and the lamp follows him into the bag, quietly (no burst), so the surprise
box stays the surprise. The hole is cut by A or the walk-past, whichever comes first. Measured: a player who only holds
→ gets 2 of 5 (the lamp, the box), §2.6's floor; a player who presses A at each prompt still gets 5 of 5 and the star.
Rejected: ticking on approach (the first A after the gate would repeat what he just saw), moving the box to the door
(a surprise with no baseline, under the arrival tag).

**The undock's dead air (P2).** Removed, not kept as a beat: the lamps going out one by one are already the
lights-out. The screen leaves the dock with the console (no delay), an empty slot shows the terminus's night instead of
black, and the card lands 250 ms after the clack as the console overshoots (0.65 s sooner). Under reduced motion it is
a 300 ms fade out, the clack, and a fade in with the card already on it.

M6 re-checked after the pass, iPhone 13 upright, taps only, sound off: contact side 5.8 s, standing in Blibli 25.4 s
(24.9 s under reduced motion), no errors. `tests/play.mjs`: Blibli at 24.6 s, a strap held on ride 2.
`tests/scene.mjs blibli`: 5 of 5 and the star.

**Still open.** A listen by ear on a laptop and a phone (`listen.html`); the passers-by in Moperty and Radjastone use
the new family but those scenes are otherwise untouched (out of scope); the shop toys' larger moving parts from the art
plan (a fitting-room concertina, the box's zig-zag spring) are not built.

### Pass 9: choosing a stop (the owner's request)

**Need.** The game is one continuous journey, and that is its point for a first visit. But someone who arrives wanting
one scene (a returning visitor, someone sent a link, the owner showing it) had to ride from the start, and the cost grows
with every company added: at 8 stops the 7th would be about 2 minutes away.

**Design (Fable 5.2, xhigh).** What changed since pass 3 cut the express slider: then there were 3 stops and the saving
was about 28 s for someone leaving; now the cost is linear in the number of stops and the new intent is arriving with a
destination, which the one-page version cannot serve (it cannot show a scene). What has not changed: the car is the
wrong place for the control (the strip map is about 130 × 21 px and is only reached after 22 s), so it stays a display.

| Element | M | D | A |
|---|---|---|---|
| The ticket's rows | A coral rider (the movable-book pull-tab) on the row of the stop the train is heading for; ↑/↓ or a tap moves it; A or a second tap ("GO ▸") rides there; B puts it away; X and Y unchanged. A terminus row (no holes) closes the line. Rows are 46 units apart on a touch screen (43 px targets on a phone) | The empty hole outlines are the reason to go back; the motive and the control share a row | Discovery stays: you choose where to look, never what you find |
| The express ride | Same closing, chime, pull-away, brace and brake (the hold-on lesson is untouched); cruise max(4, 1.9 + 0.9·k) s for k stops passed (≤ 5.5 s); each passed stop crosses the windows in 1.0 s as a lit wall in its colour with a cream name plate, a whoosh and a buzz; the sign reads "Express to …", then "Passing …" for 0.6 s (the sound-off twin); tunnel lamps run at ×8 | Picked on the platform: the board flaps to "To Moperty · EXP". Picked while moving: re-routed before the arrival chime. Picked at a stop: the doors tick for 0.5 s and close. Picked while braking: it leaves 1.2 s after the doors open | Sensation: speed you can see; the skipped stops are glimpsed, so the line is still felt |
| Skipped stops | No holes, posters or souvenirs; they show hollow on the strip map | The ticket keeps saying what is still there to find | Honest progress |
| Links | `#<stop>` starts docked, ticket in hand, on the express with 2 s to go: the last passed plate crosses, chime, brake (thrown, lesson one), the pop-up, the doors (they wait at a first stop). The address follows him: standing in a stop, the URL is that stop's; in the car or on the platform it is plain. The one-page version links each company to its stop ("Ride to this stop ▸") | Shareable and bookmarkable; the arrival beat (the pop-up) is kept | — |

Rejected (Fable): the departure board as the control (platform only, tiny on a phone, and it is the tutorial voice);
the strip map or a slider as the control (car only, too small); a ticket machine before the gate (the game's first tab
would be the skip); a stop menu (more chrome); a link straight into the stop (no arrival, no hold-on; four seconds buy
both); leaving a stop mid-scene (leaving is walking out); gifted holes for passed stops; locking the skip until one
full ride.

Measured: a link to `#radjastone` stands at Radjastone 5.9 s after the page starts loading, Moperty's plate crossing on
the way, and the address is `#radjastone` once he is in the showroom. Picked mid-ride (X, ↓↓, A): passes Blibli and
Moperty and stands at Radjastone with its own pop-up. Picked on the platform: the board reads "To Moperty · EXP", the
train passes Blibli. On an iPhone upright: corner, a row (270 × 43 px), the same row again: express set. Regression:
`tests/scene.mjs blibli` 5 of 5 and the star, `tests/play.mjs` Blibli at 24.2 s and a strap held on ride 2.

Not built yet (P1/P2 in the consult): remembering a returning visitor's ticket (holes, visited) across visits; the
end card's stub rows as links; the clock by station rather than by ride count; a passed stop's pop-up half-rising and
blown flat; the pill running right to left for an earlier stop.

Found while re-checking M6: the invisible row buttons stayed live when the ticket was put away and swallowed taps in
the middle of the screen (on a phone he could not get off the train). They now exist only while the front is up.
M6 after the pass, iPhone 13 upright, taps only, sound off: contact side 5.7 s, standing in Blibli 25.2 s (5.8 s and
25.2 s under reduced motion), no errors.

### Pass 10: Moperty, rebuilt on its theme

**Why.** Moperty was still the pass-2 greybox, where every toy carried a project fact (a plot that went sketch →
front → back: "I designed it, built the front, built the back"; a road sign: "People had to find it, so I did the SEO").
That is the CV tour the owner's steer ruled out in pass 3. Measured before: a scripted walk punched 2 of 3 (the plot
needed three pulls for one hole), the lamp's star was not reached, and FOR SALE boards and the plot's wiring were coral.

**Design (Fable 5.2, xhigh), M → D → A.** The place is house-hunting on his hometown street; the rule is that no board
stays up long (§3). Kept and changed: the listing wheel (crimson and mint boards, the ripple, a walk-past turn, a
new line), the fold-flat houses, the lamp (now a cord with a moon tag at 25 m, stepped, persistent, reachable). Cut:
the build plot (its image of a house rising from the ground survives as the lot) and the road sign (its walk-in people
became the family and the movers). The row grows from 3 + 1 to 4 + 1. Rejected: a key for every house posted back at a
key box (the bag and the till again); sale/rent as the rule (a feature, and only a recolour); a fifth toy, a truck
pull-tab (over the 40 s budget; first in line if the street plays thin); the agent following at his heel (she would
cover tabs and captions); map pins, a phone or a search bar (too literal); birdhouses to let (too far); a bank slot
(text, a second till); dusk carried into the car (the clock owns the day); a SOLD stamp with a thud (it would borrow
the ka-chunk). No challenge beat is added: racing the family to the door would turn the gag into a fail state.

Measured after: `tests/scene.mjs moperty` 4 of 4 and the star, no errors. A pure rusher (holds → only) gets 2 of 4
(the wheel, the lot). After No. 7 the key is on his belt, leaves it on exit, and rides the car seat (moved clear of the
big standee and stood against the seat back after the first look hid it).

**Review (Fable 5.2, high, through Playwright: keys, a rusher, an A-masher, an upright phone, reduced motion).** The
theme lands once he walks (boards in rupiah, a family with boxes, a truck, a key); No. 3 works; tabs are clear; no input
traps; the secret is fair and reachable by every kind of jump. Fixes applied:

| Found | Change |
|---|---|
| P0: under reduced motion the back-row houses never stood (an eased value never reached 1, and stepped poses only show the end) | the value snaps when within 0.02; this also freed houses the wheel left at a lean |
| P0: No. 7's reversal was not seen: its board sat under his feet, overlapped a neighbour's, his mark read as a splat | the board stands at the house's right, 1.2 × 0.75 m; his strip is indigo with a cream word and his spiky head at 0.2 of its height; the camera leans in for 1.2 s as it lands; the neighbour moved from 19.2 to 18.8 m |
| P0: the lot told the joke before it happened (the line at 0.4 s, SOLD at 2.7 s) and hid it behind him | the strip slaps 0.5 s after the house stands, then his line; the truck and movers are the aftermath; it springs while he is 3 m away so he stops in front of it; the sofa bonks the door, not the corner |
| P1: the truck parked over No. 7 | it stops at x + 2.6 |
| P1: the wheel contradicted itself (FOR RENT showed only sale boards; turns 2 and 3 looked like nothing; the caption covered the sign) | the street only re-stands houses the wheel shows; the sign is higher (2.45 m); the only near rent house moved to 8.3 m with its board in clear view; ripple 14 → 10 m/s; the stand-back follows him, 2.2 s |
| P1: stand-backs lost the hero (and, upright on a phone, the lamp and the cart) | the wheel's stand-back is framed from his position; the lamp's is centred on 22.5 m at 21 m (24.5 m at 22 m on a narrow screen) |
| P1: the agent stood behind the boards, where the strips slap | posts 13.2, 18.6, 24.3; at each slap she hops toward the board and points on to the next house for 0.8 s |
| P1: the first frame had no house and no board | the two nearest houses stand as he steps off (0.4 s, 0.65 s); unmarked hometown dressing: low rendered walls with gate posts and potted plants, washing on a line, a parked scooter |
| P1: SOLD unreadable on a phone (6.5 px, cream on cream) | boards 1.15 × 0.72 m, the strip yellow with ink letters at 0.34 of its height |
| P2 | his head in No. 3's windows is larger and centred, and his shadow hides while he is inside; the belt key hangs lower and longer; the seat key is 0.7 m |

Measured after: `tests/scene.mjs moperty` 4 of 4 and the star; a rusher 2 of 4; under reduced motion the houses stand;
`tests/play.mjs` Blibli at 23.9 s with a strap held on ride 2; no errors. Not done from the review: clicking with a
mouse on a toy (rather than its prompt) only walks him there, because the prompt points sit 0.5–0.9 m above the
objects; under reduced motion No. 3's family appears at the door rather than walking in.

### Pass 11: two works, one line home

**Steer.** Radjastone is out of the portfolio; focus on the two works and keep refining. This pass starts from the MDA
review of 26 December: strong Sensation, good Discovery, almost no Challenge, and several moments that mislead. It was
designed and checked by the lead, with no Fable consultation. Mentions of Radjastone in passes 1 to 10 are history.

**What two stops change.** A third stop used to sit between the best reversal (No. 7) and the ending. Without it the line
is short enough to be one story, so the design uses that rather than filling the gap: each work gives him one object, and
both are used at his door. Considered and rejected: a third stop of another kind (filler, and the ticket would promise a
third work); more toys per stop (Blibli was already cut from 8 to 5 for running long); a longer ride (the hub must not
stall).

| Found | Change |
|---|---|
| The ending did not refer to anything he had done | The lamp he picked and No. 7's key make the last doorway his home (§2.12) |
| The strap worked on any press, and had nothing to get better at | Letting go on time (§2.11, beat 2b). It pays in kind: he is at the doors, and they are open |
| Mashing must keep working for holding on (pass 3), but must not win the new beat | One try a stop: the first press of a masher comes too early and spends it |
| A missed stop put one of the two works behind him | The doors open again, once, at a stop he has not seen |
| A click low on a toy only walked him there | A tap anywhere on a toy, from its foot to its prompt, uses it; the floor is still a walk |
| The ticket offered rides at the terminus and nothing came | No stop picker there |
| His next line cut off the last (the lot's after 1.7 of 3.3 s) | One line at a time; the newest waits for the last to be read |
| One throw crumpled him up to three times | Once per throw |
| Holding → on the platform walked past the train door | A rail closes the lane just past it |

Measured (`tests/strap.mjs`, the clock stepped by hand; three places in the car): a press 0.4, 0.2 or 0 s before the
stop, or 0.2 or 0.28 s after it, lands him at the doors every time; 0.5 s before or earlier, and 0.4 s after, never does.
Mashing at 2, 3, 5 and 8 presses a second, ten rides each: holds 40 of 40, lands 0 of 40. One throw, one crumple. An
unvisited stop reopens after 6 s and is left after 6 more. `tests/scene.mjs`: Blibli 5 of 5 and the star, Moperty 4 of 4
and the star. A click 0.45 m up works every toy, stand and way back at both stops. All with no page errors.

**Still open.** Whether a person notices the coral ring and lands one by ride 3: 0.75 s is a guess until someone plays.
Nothing in this pass has been heard by ear or tried on a real phone.

### Pass 12: filling the stage

The review found the stops emptier than the train: small objects before a large bare wall, a band of nothing under the
floor, and on a phone held upright more than half the screen empty. Lead's design, no Fable consultation.

| Item | Job | What it is now |
|---|---|---|
| The book's edge (every stop) | Sensation: the place is a paper object with a thickness | Under the floor's edge, five layers of page stock, the cover in the stop's trim, and the desk it lies on |
| The upright phone (every stop) | He is the subject, not a speck in the middle | The camera comes closer (16.5 → 13.5 m) and looks higher, so he stands low and about a fifth larger and the place rises over him. Wide screens keep their framing |
| Blibli's departments | Discovery: the kind of shop reads before any toy is touched | Five niches in relief, one behind each toy (home, food, clothes, toys, parcels), goods as silhouettes, and a picture sign hung over each |
| Blibli's gallery | Something above for the phone; the sale felt upstairs too | A slab, a rail and shoppers over more departments. They cheer when the bell rings. On a wide screen only the rail shows, so the shoppers appear only when the camera stands back for the sale |
| Moperty's town | His hometown, not a colour | Two ridges of hills, far roofs and palms, drifting clouds and a kite on a string, all behind the dusk sheet, which is now tall enough for a phone |

Rule for all of it: pale tones, no coral, no cast shadows and nothing that looks workable, so the toys stay the
brightest things on the floor. Still open: frame rate on a real phone (a stop now draws up to about 200 things a frame,
from about 120).

### Pass 13: his own pace

The owner played it. The gameplay is fun; but players must be able to set their own pace while exploring, the shows
were as long as the gaps between toys or longer, and the fix they asked for is fewer automatic interactions and
animation only on what the player triggers. Designed and checked by the lead, with no Fable consultation.

**Measured first** (`tests/pace.mjs`: seconds until a toy can be used again, against the walk to the next at 4.4 m/s).
Five of nine shows ran longer than the walk, and four things went off unasked (the lamp, the surprise box, the listing
wheel, the empty lot).

| Toy | Show before | Walk before | Show now | Walk now |
|---|---|---|---|---|
| Lamp | 0 | 1.44 | 0 | 2.24 |
| Cans | 2.85 | 1.70 | 1.88 | 2.61 |
| Fitting room | 2.10 | 1.41 | 1.60 | 2.32 |
| Surprise box | 1.33 | 1.43 | 0.62 | 2.34 |
| Till | 1.97 | 1.23 | 1.60 | 2.14 |
| Listing wheel | 0.22 | 1.42 | 0.22 | 2.28 |
| No. 3 | 2.92 | 1.30 | 1.77 | 2.66 |
| Empty lot | 4.92 | 1.18 | 1.93 | 2.55 |
| No. 7 | 1.08 | 1.61 | 1.08 | 2.70 |

| Was | Now |
|---|---|
| The lamp, the box, the listing wheel and the lot went off as he walked by | Only on A. A player who only walks sees a still street, and that is their choice |
| Shelves stocked themselves, houses stood up, shoppers strolled, clouds and the kite drifted | They are there when he arrives and stay still |
| The agent ran ahead and pulled him along | She moves on after he has worked something, or catches up if he passes her |
| The platform train left after 8 s, with a countdown, ticks and a lamp | It waits, and the board says so |
| The doors at a stop shut after 6 s | They stay open until he gets off or picks another stop on the ticket |

This cuts challenge beats 1 and 3 (§2.11), which existed only to hurry him, and the "rusher's punches" of passes 9 and
10. Holding on and letting go stay: they are the ride's own fun and cost nothing to miss. The ride keeps its clock (8 s),
because the strap beats live in it.

After: nothing goes off unasked at either stop; `tests/scene.mjs` 5 of 5 and the star, 4 of 4 and the star; the whole
line plays through; mashing still holds 10 of 10 and lands 0 of 10; a minute at an open door and the train is still
there. No page errors. **Still open:** whether the longer walks (2.1 to 2.7 s) feel roomy or empty to a person.

### Pass 14: toys that can be lost

The owner asked whether every toy was one button and always worked. It was, but for the strap. They want the strap's kind
of challenge in the scenes: two or four buttons, not always a success, a ticket where only successes earn a star, some
toys with no second try, and no clues, so the count of stars sends the curious back on the train. Lead's design (§2.13,
§2.7, §3), no Fable consultation.

**Nine toys, nine kinds of skill,** so knowing one does not solve the next: timing, steadying, looking, nerve, memory,
sorting, quick eyes, a steady hand, patience. Four buttons where the scene has four of something (windows, hooks, keys),
two where it has two sides.

**Went with it:** the glint on the last secret and the "Let go" prompt (clues); the round holes; toys that could be worked
over and over. **Stayed:** "Hold on" on the strap from ride 2, because it says the straps can be used at all.

**Found on the way:** Ride again reloaded the page, which would have emptied the ticket; it now starts a new day in
place. The old stop was never freed from the graphics card, which matters now that riding back is the point.

Measured (`tests/trials.mjs`, the clock stepped, 20 plays each; "person" knows the rule and reacts in 330 ms, "slow" in
520 ms):

| Toy | Person | Slow | Mashing | Doing nothing |
|---|---|---|---|---|
| Lamp | 100% | 95% | 5% | waits |
| Cans | 100% | 45% | 5% | lost |
| Fitting room | 100% | 100% | 0% | waits |
| Box | 100% | 80% | 0% | waits |
| Till | 100% | 100% | 0% | waits |
| Listing post | 100% | 100% | 0% | lost |
| No. 3 | 100% | 100% | 0% | lost |
| Lot | 100% | 90% | 0% | waits |
| No. 7 | 100% | 100% | 10% | waits |

These players know the rules, so the numbers say each toy is fair once understood, not how often a newcomer wins. **Still
open:** whether people work the rules out without being told, whether a one-try loss feels funny or unfair, and all of
it on a real phone and by ear.

### Pass 15: objects and hands

The owner played pass 14 and could not solve the listing post even knowing its rule, kept opening the ticket when a toy
ended under a mashing thumb, found the two secrets to be the same jump, and asked what real action the can pyramid's
"press the falling side" stood for. Lead's design, no Fable consultation. The can pyramid's new form was the project
chat's suggestion and the owner has not confirmed it; it is a commit of its own, so it can be taken back alone.

| Found by playing it | Change |
|---|---|
| The listing post had no bug: pressing by its rule won it every time. But a right press only dealt the next sign in the same place, so it read as X and A swapping FOR RENT and FOR SALE. Nothing was sorted, and nothing was a card | A pack, two boxes, and every card stays where he put it |
| A right press and a wrong one both turned the sign over | The wrong box throws the card out on the ground |
| The last three signs ran out on an unseen clock | They slip off their pin, and the fall is the clock |
| X opened the ticket as soon as any of the nine toys ended | Hands at rest (§2.13), for every button and for taps |
| Both secrets were a jump under a thing that hangs | Blibli keeps the jump; Moperty's is a cat |
| Nobody steadies a pile by pressing the side it falls to, and the can he came for left first | One hand pulls, the other holds |

On a narrow phone the cat used to notice him from off the screen, so what it can see is now what he can see.

Measured, the clock stepped (`tests/trials.mjs`, 20 plays; `tests/secrets.mjs`, 30): the listing post is won by both the
person (330 ms) and the slow player (520 ms), by mashing never. Cans: person 100%, slow 35%, mashing never. The cat:
walking straight up to it never works; stopping at the ears, 100%; stopping late, 100% on a wide screen and 43% on a
phone. After every toy, each of the four buttons mashed for two seconds opens nothing. By touch, in the phone build:
cans, listing post and cat won. **Still open:** whether people notice the cat at all, and whether the plum can reads as the
one to pull.

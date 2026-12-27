<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/"><img src=".github/art/header.svg" width="100%" alt="NOBODY WROTE THIS. A wet street at night. Four people stand on the crossing with their backs to us and look at the neon sign."></a></p>

<h1 align="center">SIX SECRETS. NO SCRIPT.</h1>

<p align="center"><b>Cyberpunk 2077 is running, and nobody is playing.</b><br>Six AIs play six people, each with something to hide.<br>Nobody wrote what they say, but you can read their minds.</p>

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/ring/"><img src=".github/art/watch_en.jpg" width="80%" alt="LET IT RING. The six walk side by side towards us out of the steam. Watch, 5 minutes, sound on."></a></p>

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/ring/"><img src=".github/art/btn_film_en.svg" alt="Watch the film" height="52"></a> <a href="https://u7079256.github.io/nobody-wrote-this/"><img src=".github/art/btn_street_en.svg" alt="Open the street" height="52"></a> <a href="https://u7079256.github.io/nobody-wrote-this/paper.pdf"><img src=".github/art/btn_paper_en.svg" alt="Read the paper (PDF)" height="52"></a> <a href="README.zh-CN.md"><img src=".github/art/btn_lang_en.svg" alt="中文" height="52"></a></p>

<p align="center"><img src=".github/art/divider_strip.svg" width="100%" alt="What the lamp posts say tonight: Silence has been purchased. Thirty seconds. Thank you. Please do not damage the next payer. Extension declined. Enjoy your night. Please do not answer your phone."></p>

## One night

- **2:26 a.m.** Four people come out of a kitchen with a stolen box and sixty thousand eddies. They are laughing.
- A drinks machine recognises the big man's chrome hand, all black steel, and greets it by the name of a dead woman. Her daughter is standing next to him.
- The box rings. The plate on it says **LET IT RING**. Somebody's hand has already picked up.
- Every phone on the street rings. Whoever answers belongs to what came out of the box. It has no name, so they call it the red one. It has no body either: it borrows whoever picks up. Then the cars do. Then his arms.
- A Trauma Team flyer, the ambulance for people who can pay, takes one of them out of here. It asks a single question: *Who is the client?*

## The same second, four nights

Every night starts at the same moment: Sunday wanted to shoot a lock open and got the fish tank instead, and they come out of the kitchen door. Nobody remembers the night before. This is the first thing anybody says.

<p align="center"><img src=".github/art/four_nights.webp" width="100%" alt="The first seconds of four nights, running side by side. The same people come out of the same door, and within three seconds every night looks different."></p>

| Night | Who | First sentence |
|:--|:--|:--|
| **1** | V | “Van's up the street. Five shares, don't start.” |
| **2** | Teague | “Hold still. The shelf looks worse, if that helps.” |
| **3** | V | “Move it, fish killer. Van's that way.” |
| **4** | V | “Van's up the street. Walk, don't run.” |

After that, every night goes its own way.

## Read their minds

While LET IT RING runs, press **Read their minds** (or B). The film goes on, and beside it you see what goes through every head at that second, which program was just written, and how many seconds before it was needed. Some thoughts are there more than a second before the words.

Or just watch the story first.

## Two of them have no hands. So they write.

Night 1, 2:35. Something else has taken over a man's chrome arms, and there is a gun in them. Night Shift, who lives in V's head and cannot touch anything, has been writing for thirteen seconds. V puts her bare hand on the steel, and this goes in:

```python
# not a car this time: an arm
def up(me):
    # nine metres up: the sky
    me.aim(me.pos + P(0, 0, 9))
    # do not shoot
    me.hold_fire()
    # open the hand
    me.open_hand()

# ... eleven more, for her cars

# through V's hand into his arm
hand_over('up', person('Sunday'))
```

In the same second the steel fingers open and the gun lies on the road. V kicks it away.

<p align="center"><img src=".github/art/open_hand.webp" width="80%" alt="A steel arm aims a gun. A line of code is written over the picture: me.open_hand(). The arm sinks, the gun is gone."></p>

<sub>The code is hers, word for word; the lines with # are ours. The two who write have written 110 programs in four nights, and <a href="https://u7079256.github.io/nobody-wrote-this/programs/">you can read them all</a>.</sub>

## Three things nobody wrote

**Say something stupid.** The red one can speak in anybody's voice. How to tell the real one, we did not say. In a rehearsal (we did twenty-one of them, on a model of the street, without the game) something calls Noor out of wrists and phones and says it is Sunday. She makes up a test on the spot.

> **Noor:** “Sunday, say something stupid, something only you say!”<br>
> **Sunday:** “I aimed at a lock, girl, and I murdered an aquarium!”<br>
> **Noor:** “That's you, fish killer!”

**Forty-six.** An old waiter comes after them with a bill, forty-six eddies. That much is ours. In night 2, V takes his shout for an attack and burns her Sandevistan on him: three seconds in which the street stands almost still, good for once a night. In night 4 he turns up behind her in the middle of the shooting. She fires five times and misses.

> **V** thinks: *Nearly shot a man over a bill.*

**Nobody closed the lid.** The red one came out of a box. On its card we wrote: “You have asked people for things before. They closed the lid.” That is all it knows about people, so it watches what they do to each other and looks for a lid.

> **The red one** thinks, night 4: *She put her hand in mine. Nobody closed the lid.*

There are more, each with its night and its second: [things nobody wrote](https://u7079256.github.io/nobody-wrote-this/how/#things).

## How it works

1. **Eyes.** One large language model plays all six, each with a head of its own. Every two or three seconds each of them is told what it can see and hear from where it stands, and what it could do there. What happens behind its back, it misses.
2. **Head.** It answers in a few lines: what it does, what it says, what it thinks. The thoughts are written down, and nobody on the street hears them. Not everything gets said, either: of 2,342 sentences they had ready, 442 were heard.
3. **Thinking ahead.** Thinking takes a second or two, and a car does not wait. So they decide beforehand: *if this happens, I do that.* In four nights they wrote down 6,253 such plans, and for 601 of them the moment came.
4. **Hands.** A grammar we wrote turns plain words into steps, looks, a hand on a shoulder, in the running game.
5. **Programs.** Night Shift's cars are gold, the red one's are red. When a car's lights change colour, one side has taken it from the other: 127 times in four nights.
6. **The street makes trouble, too.** This part is ours: phones, lamps, a debt, a waiter, a block that is to be cleared by fire at six in the morning. And one hand that goes up to the phone by itself. Night Shift could take the call or hold the hand back. In all four nights she holds it back, and four times the hand is quicker.

There is a whole page about it: [how it works](https://u7079256.github.io/nobody-wrote-this/how/).

If you do not believe it, good: [everything the six said, thought, planned, did and wrote](https://u7079256.github.io/nobody-wrote-this/evidence/), four nights, second by second. Read a whole night. Find one line that somebody wrote for them. What we told them, the six cards in full, the rules and all 2,924 questions word for word, is in a locked folder. [Ask for access](https://drive.google.com/drive/folders/1BewAMKQSY0Wt6DxRA0LSG0NxM0x967jE) as a viewer and write who you are and what you want to do with it. We read every request.

## Take something with you

<p align="center"><a href="https://u7079256.github.io/nobody-wrote-this/#take"><img src=".github/art/stickers.webp" width="100%" alt="Six stickers: NOBODY WROTE THIS. LOUDER! I'm still, I'm a sofa. What is a sofa? I find that rude, boss. LET IT RING."></a></p>

The lines on the stickers were said, thought, announced on the street or written into a program. [Stickers, cards and wallpapers](https://u7079256.github.io/nobody-wrote-this/#take) are there for you and your friends.

## What comes next

Today you can only watch them. What we are working towards is a mod: something you can put into your own copy of the game, so that somebody like this lives in it.

To hear about it, open [the front page](https://github.com/u7079256/nobody-wrote-this), sign in, press **Watch** (it says Notifications until you are signed in), then **Custom**, then **Releases**.

All of this runs on [Cyber Engine Tweaks](https://github.com/maximegmd/CyberEngineTweaks). Bodies, gestures and lamps come through [Appearance Menu Mod](https://www.nexusmods.com/cyberpunk2077/mods/790), and [RED4ext.SDK](https://github.com/WopsS/RED4ext.SDK) showed us how the game is built inside. Thank you.

<p align="center"><img src=".github/art/footer.svg" width="100%" alt="The last lamp of the street goes out. A black box with the plate LET IT RING goes on ringing in the dark. Please do not answer your phone."></p>

<p align="center"><sub>This is an unofficial fan work and is not approved/endorsed by CD PROJEKT RED.</sub></p>

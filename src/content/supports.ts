// Support conversations. Each pair has up to three ranks (C, B, A) of scene scripts.
// Points come from fighting side by side; thresholds in game/progress.ts.

import { pairKey } from '@/game/cond';

export interface SupportDef {
  a: string;
  b: string;
  ranks: string[];
}

export const SUPPORTS: SupportDef[] = [
  {
    a: 'rowan',
    b: 'mira',
    ranks: [
      `
@bg fort_dawn
mira (smirk): You're doing the thing again.
rowan: What thing?
mira: The jaw thing. Where you clench it like you're holding a sword in your teeth. You did it at ten when the miller's dog bit you, and you're doing it now.
rowan (sad): I keep thinking about those children in the cart.
mira: So do I. That's why I'm sitting here eating your bread instead of mine. Company.
rowan (happy): That's my bread?
mira (happy): It was. Keep up, Captain.
`,
      `
@bg village
rowan: You keep looking north.
mira (sad): Davin went that way. A year ago this spring. Said he was going to find work in the timber camps.
mira: He never wrote. Not once. Davin, who wrote me a poem about a goose when he was six.
rowan: He might have had reasons.
mira (angry): Everyone has reasons, Rowan. That's what people say when they've run out of excuses.
mira (sad): ...Sorry. Not your fault.
rowan (determined): When this is over, we'll go and find him. Both of us. That's a promise.
mira (smirk): A Rowan promise. Those are expensive.
`,
      `
@bg camp_night
mira: Can I ask you something, and you won't make the jaw face?
rowan: No promises.
mira (happy): Ha. When you swore your oath. At fourteen. Did you know what you were swearing to?
rowan: I knew who. The king. The Greywatch. Brann.
mira: And now the king is dead and the Greywatch is a pile of stones and Brann is... Brann.
rowan (sad): I know.
mira (determined): So here's mine, since you like oaths so much. I'm not sworn to any king. I'm sworn to you, you stubborn wall-checking idiot. Wherever you go. Don't argue.
rowan (happy): I wasn't going to.
mira (smirk): First time for everything.
`,
    ],
  },
  {
    a: 'rowan',
    b: 'brann',
    ranks: [
      `
@bg fort_dusk
brann: You held your line well today.
rowan (surprised): You noticed?
brann (smirk): I notice everything. I just don't say most of it, because then you'd get a big head and stop checking the wall.
rowan: I learned from the best.
brann: You learned from the oldest. Not the same thing.
`,
      `
@bg camp_night
brann: Your mother used to sing when she cooked. Did you know that?
rowan (surprised): You knew her? You never said.
brann (sad): Aenor. Not well. She and your father kept to themselves, down in Hollowford. She sang in a language I didn't know, northern, all long vowels. Your father said it was a lullaby.
rowan: I don't remember.
brann: You were eight. The fever took them both in a week. I signed you into the garrison myself because there was nobody else to do it.
rowan: I've never thanked you for that.
brann (smirk): Don't start now. I'll have to pretend I've got something in my eye.
`,
      `
@bg fort_night
brann: Thirty years on this wall, Rowan. I've buried a hundred and twelve of my soldiers. I know every name.
rowan (sad): I know. You say them, on the first night of winter.
brann (determined): Listen to me. When it's my turn, don't you dare stand at the grave making speeches. You go and do the next thing. That's what the dead want. Not grief. The next thing done well.
rowan: That's not fair.
brann (happy): No. But it's true, and you're old enough for both now.
`,
    ],
  },
  {
    a: 'gareth',
    b: 'tobias',
    ranks: [
      `
@bg depot_night
tobias (surprised): You're bleeding again. Sit. Sit! I've got the staff right here.
gareth: It is a scratch.
tobias: It's a hole. Scratches don't have depth. Hold still. Mend.
gareth (happy): ...Better. Thank you, Tobias.
tobias (happy): See? Prayer works. Mostly when it's a staff.
`,
      `
@bg camp_night
tobias: Sir Gareth? Why did they really send you to the depot?
gareth (sad): I was ordered to hang a deserter. A boy of seventeen who ran from his first battle.
gareth: I said no. A knight's oath is to protect the realm, and he was part of it.
tobias: And they punished you for that?
gareth: They said I had broken my oath of obedience. Perhaps I had. I have prayed on it every night since.
tobias (determined): Well I don't need to pray on it. You were right.
`,
      `
@bg chapel
gareth: You were very brave today.
tobias (sad): I was terrified. I nearly dropped the staff twice.
gareth (happy): That is what brave is. Nobody is brave who isn't afraid; they are only foolish.
tobias (happy): Then I'm the bravest person in the army.
gareth (smirk): Let us not get carried away.
`,
    ],
  },
  {
    a: 'mira',
    b: 'corwin',
    ranks: [
      `
@bg village
corwin (smirk): You're staring at my purse, huntress.
mira: It's my purse. It was on my belt this morning.
corwin (surprised): Was it? How extraordinary. Things just... come to me.
mira (angry): Give.
corwin (happy): For you? Anything. Here. I even polished the buckle.
`,
      `
@bg camp_night
mira: Corwin. Were you really in the stocks in Hollowford?
corwin: Unjustly. A misunderstanding about a chicken.
mira (smirk): There's no misunderstanding about a chicken. You either took it or you didn't.
corwin: I liberated it. There's a difference. It was going to be soup.
mira (happy): You saved a chicken.
corwin (sad): And it pecked me. That's gratitude for you.
`,
      `
@bg fort_night
corwin: You remind me of someone. My sister. She used to look at me exactly like that — like I was a puzzle she could solve if she kicked it hard enough.
mira: Did she ever solve you?
corwin (sad): She died. Winter fever, when I was twelve. After that I stopped wanting to be solved.
mira: I'm sorry.
corwin (smirk): Don't be. You're doing a very good impression. I find I don't mind it.
`,
    ],
  },
  {
    a: 'rowan',
    b: 'gareth',
    ranks: [
      `
@bg depot_night
gareth: Captain. May I ask what you swear by? When you swear.
rowan: By the Thorn, like everyone.
gareth: I swear by my mother's name. It feels more binding. The Thorn has never once mended my socks.
rowan (happy): Was that a joke, Sir Gareth?
gareth (smirk): A small one. I am out of practice.
`,
      `
@bg camp_night
gareth: Do you think an oath can be wrong, Captain?
rowan: I think a person can be wrong to swear one.
gareth (sad): And having sworn it? Is a wrong oath still binding?
rowan (determined): I don't know. I hope I never have to find out.
gareth: I hope so too. But I fear we will both find out soon.
`,
      `
@bg chapel
gareth (determined): I have decided something. My oath was to the realm. Not to a throne, not to a Regent. To the people of Ardane, the ones who till and fish and freeze on the border.
gareth: Wherever you lead, if it is toward them, I will follow. I wanted you to hear me say it.
rowan: Gareth...
gareth (smirk): Do not make the jaw face. Mira warned me about the jaw face.
`,
    ],
  },
  {
    a: 'lyra',
    b: 'elinor',
    ranks: [
      `
@bg camp_night
> Lyra is brushing Pell's feathers by the fire, talking to him in a low, steady murmur.
lyra: ...and then she said, "It's only a very large scratch," and you believed her. You great soft thing. You'd believe anything she told you.
elinor (smirk): He'd be right to. I'm extremely trustworthy.
lyra (surprised): Highness! How long have you been standing there?
elinor: Since "great soft thing." Please don't stop. I'd like to know what else the two of you say about me.
lyra (sad): Mostly that you don't sleep. Pell notices. He's a very noticing griffon.
elinor: And his rider?
lyra: ...His rider doesn't sleep either. Every time I close my eyes I'm back at that window.
elinor (sad): So am I. Then let's sit up together, the two of us. Pell can keep watch over both.
lyra (happy): He'd like that. He likes having a job.
`,
      `
@bg forest
elinor: Lyra, may I ask you something I should have asked at the very start?
lyra: Of course, Highness.
elinor: Why did you come to my window that night? You were the youngest rider in the Wing. Nobody would have blamed you for staying in the roost.
lyra (sad): Your father pinned my wings on himself, last midsummer. He said, "Fly true, Fenwick." He knew my name. Kings don't know couriers' names.
elinor (sad): He knew everyone's. It drove the stewards to distraction.
lyra: So when the bells started, and people were shouting your name the way they were shouting it... I thought, he'd want somebody to fly true. And everyone else was waiting to be told.
elinor (happy): You came through that window like a falling chimney.
lyra (smirk): Pell had never landed on a sill before. He thought it was a very small roof.
elinor: I've never thanked you properly. You saved my life.
lyra (happy): You held on, Highness. That's all a passenger has to do. Half the post I've carried couldn't manage that.
`,
      `
@bg road_south
elinor (determined): Lyra. I want to release you.
lyra (surprised): From what? Pell's harness? He'd love that. He'd eat the buckles.
elinor: From your oath. You swore to carry the king's letters, and the king is dead. I'm a fugitive in a torn cloak. You don't owe me one mile more.
lyra: With respect, Highness, you've got it wrong. I didn't swear to the letters.
lyra (determined): The Wing swears to the road. "Wherever the true word must go, the Wing goes with it." You're the true word now. So I go where you go.
elinor (sad): That could be a very long way. And not a pleasant one.
lyra (smirk): Pell's flown worse. He once flew through a hailstorm for a tax notice.
elinor (happy): ...Then I'll stop calling you "courier." Will you stop calling me "Highness"?
lyra: Absolutely not. They'd throw me out of the Wing.
lyra (happy): ...Maybe when nobody's listening. Elinor.
elinor (happy): That will do. That will do very well.
`,
    ],
  },
  {
    a: 'mira',
    b: 'yssa',
    ranks: [
      `
@bg camp_night
yssa: You are staring, archer. If you mean to shoot me, do it from the front. It is more honest.
mira (angry): I'm not going to shoot you. I'm deciding whether I'd like to.
yssa (smirk): And?
mira: My brother went north last spring with a party of white-haired traders. Your people. He never wrote, not once. So I've spent a whole year hating the clans, and now one of you is sitting at our fire eating our porridge.
yssa: It is very bad porridge.
mira (angry): That's not the point!
yssa: The Vor did not steal your brother, southlander. We do not steal southern boys. They eat too much and they cannot ski.
mira: ...That was almost funny.
yssa (smirk): Almost is as far as I go, until I know a person.
`,
      `
@bg snowfield
yssa: Your brother. Red hair like yours? Freckles? Talks as if the words are chasing him?
mira (surprised): You've met Davin?
yssa: At the autumn moot. He asked me eleven questions about the white snow before I had finished my bread. I counted.
mira (happy): That's him. That's exactly him.
yssa: Our scouts laughed at him. He could not ski, he could not cook, and he said "Vor" like a goat sneezing.
yssa (sad): But when the burial parties went out, he went with them. Every time, when nobody else would. He did not complain. Well. He complained. But he went.
mira (sad): ...He never told us any of that. He never told us anything.
yssa: Some things do not fit in a letter. Perhaps he tried, and could not make them fit.
mira: You're being kind. I didn't think you did that.
yssa (smirk): Do not tell anyone. I have a reputation.
`,
      `
@bg road_forest
mira: Can I tell you something? I'm not angry at Davin any more. I think I was angry because he was braver than me.
yssa: Braver?
mira: He saw something wrong and went to mend it. I stayed home shooting at reeds and telling myself the north wasn't my business.
yssa (sad): My brother is the same. When we were children, Kaelen walked out onto the spring ice to prove it would hold. It did not. I pulled him out by his hair.
yssa: That is Kaelen. Always out on the ice, and me on the bank with a rope, shouting.
mira (happy): That's it. That's exactly it. The sisters left on the bank.
yssa: Among the Vor, two people who curse the same kind of fool share a cup. Here.
mira: What is this? It smells like a boot.
yssa (happy): Pine spirit. To stubborn fools, and the sisters who hold the rope.
mira (happy): To the rope. ...Oh, Thorn, that's awful. Pour me another.
`,
    ],
  },
  {
    a: 'sera',
    b: 'corwin',
    ranks: [
      `
@bg camp_night
> Corwin drifts past Sera's bedroll, all elbows and good cheer.
sera: Put it back.
corwin (surprised): Put what back? I'm merely admiring the evening.
sera: The little knife from my left boot. You took it on the way past. Your hands are good. Your feet are loud.
corwin (smirk): Loud? I've been called a great many things, madam. Never loud.
sera: You walk like a man who wants to be noticed walking quietly.
corwin: ...That is unkind, and extremely accurate. Here. Your knife. I'd have polished it, but it looked as though it might bite.
sera (smirk): It does.
`,
      `
@bg road_south
corwin: Have I ever told you that I'm the third son of the Duke of Saltmere?
sera: Last week your father was a sea captain. On Tuesday you were raised by nuns.
corwin (happy): You listen! Nobody listens to me. It's very flattering.
sera: Listening was my trade. So who taught you the hands? Not nuns.
corwin: An old woman in the Ashby market called Tansy. She could take the rings off your fingers while she shook your hand. She died owing me four silver.
sera: That one's true.
corwin (surprised): How can you possibly tell?
sera: You didn't make it better. Liars always make it better. Nobody invents being cheated out of four silver.
corwin (sad): ...Four silver and a very good hat. I've never forgiven her for the hat.
sera (smirk): There. That's true too.
`,
      `
@bg depot_night
corwin: A proposal, between professionals. One true thing each. Never repeated, never sold.
sera: Why?
corwin: Because I've been a dozen men and you've been at least two women, and I suspect neither of us has said anything true in years without charging for it.
sera: ...Fine. You first.
corwin: I was born on the last night of winter. I have never told a soul. It's an exceptionally gloomy night to be born on, and I resent it.
sera (smirk): That's a terrible secret.
corwin: It's the only thing I own that I didn't steal. Your turn.
sera (sad): All my years in the Silent Order, I never missed. Not once. I used to be proud of that. Now I count them instead, at night, when I can't sleep.
corwin (sad): ...Ah.
corwin: Well. If you ever lose count, wake me. I'm a shocking liar, but I can add.
sera (happy): The last night of winter. I'll remember.
`,
    ],
  },
  {
    a: 'brann',
    b: 'gareth',
    ranks: [
      `
@bg fort_dawn
> Dawn. Gareth kneels in the frost at the foot of the wall, praying. Brann watches him a while before he speaks.
brann: You'll ruin your knees, Blackwood. Take it from a man who's ruined both.
gareth: The cold is part of the prayer, Commander.
brann: Is it. And what are you praying for, out here at this hour?
gareth: Forgiveness. Guidance. That the Thorn may keep the wall.
brann (smirk): The Thorn's never kept this wall once in thirty years. Soldiers keep it. Cold, hungry, badly fed soldiers.
gareth (surprised): That is very nearly blasphemy, Commander.
brann: It's very nearly breakfast, is what it is. Up you get. Pray by the fire. I'm told the Thorn can hear through walls.
gareth (happy): ...I will grant that the Thorn has never stated a preference.
`,
      `
@bg depot_night
brann: Blackwood. Your record came north with you. "Refused a lawful order of execution." I'd rather hear it from you.
gareth (sad): A boy of seventeen ran from his first battle. They found him two days later, asleep in a barn, and they gave me the rope.
gareth: I could not do it. I knelt in the yard instead, in front of the whole company, until somebody took the rope out of my hands.
brann: The Kneeling Knight. I'd heard the name. Never knew where it came from.
brann (sad): I hanged a deserter once. Twenty-six years ago, on the Greywatch. I was about your age, and I did what I was told.
brann: Tam Ellery. Sixteen. He'd run home because his mother was sick.
gareth: You remember his name.
brann: I say it with the others, every first night of winter. He's the only one on the list I put there myself.
brann (determined): You did right, Blackwood. I've had twenty-six years to be sure of it. Take my word, and save yourself the time.
gareth (sad): ...Thank you, Commander. I will try.
`,
      `
@bg fort_night
brann: Blackwood. When this business is done, however it ends — where will you go?
gareth: Wherever the Thornguard sends me, I suppose. If they will have me back.
brann: Hm. The Greywatch has a vacancy. Several, if I'm honest. The pay's an insult, the food's worse, and the wind comes through the walls like it's owed money.
gareth (surprised): You are offering me a post?
brann: I'm offering you a wall. A knight who knows when to say no is worth ten who don't. I'd sleep easier with you on it.
gareth (sad): I am a disgraced man, Commander. My name is mud in Highcrest.
brann (smirk): Good. Highcrest has never once known who's worth keeping.
brann: We'll sort the oath out later. You've a habit of keeping the right ones.
gareth (happy): ...I will think on it. And pray on it. By the fire, as instructed.
brann (happy): That's the spirit.
`,
    ],
  },
  {
    a: 'rowan',
    b: 'sera',
    ranks: [
      `
@bg road_south
rowan: You always sit with your back to something. A tree, a cart, a wall.
sera: And you never do. It's a wonder you've lived to twenty-two.
rowan (surprised): How do you know how old I am?
sera: Mira talks. You hate turnips, you check the sentries twice before you sleep, and you hum when you sharpen your sword.
rowan: I don't hum.
sera (smirk): You hum. Badly. Old habit of mine, learning people. I don't do it to hurt anyone. Not any more.
rowan: "Not any more"?
sera: That's all you get today, Captain.
`,
      `
@bg road_forest
sera: Captain. You talked me off a contract in the snow, with a sword in my hand, and you've never once asked where I learned to use it.
rowan: I thought you'd tell me if you wanted to.
sera: That's either very decent or very stupid.
rowan (smirk): Brann would say it's both.
sera: The Silent Order. The crown's quiet knives. I was one of them from when I was a girl until six years ago.
rowan: ...I'd guessed. Not the name. The rest.
sera: Then let me say it plainly, so it's said. I've killed people for the crown you're sworn to. People who never saw me coming. That's who is sleeping in your camp.
rowan (determined): I know who's sleeping in my camp. Someone who took a contract to guard children, and kept it.
sera (surprised): ...You really are that honest. I'd hoped it was an act. It would have been easier.
`,
      `
@bg camp_night
> Night. Sera sits down at the fire beside Rowan — with her back to the dark trees.
rowan (surprised): Sera. Your back's to the woods.
sera: I'd noticed.
rowan: You never do that.
sera: Not since I was a girl. Not in a tavern, not in a church. Not asleep.
sera: But you're facing the trees tonight. So I don't have to.
rowan: ...That might be the kindest thing anyone's ever said to me.
sera (smirk): Don't let it go to your head. You still hum.
sera: One more thing, while I'm being soft. If I ever have something to tell you that you won't like, I'll say it to your face. No knives. No notes. That's my oath, if you want one. I don't swear many.
rowan (determined): I'll take it. And I'll keep facing the trees.
`,
    ],
  },
  {
    a: 'rowan',
    b: 'elinor',
    ranks: [
      `
@bg chapel
elinor: You keep looking at me as though I'm a riddle, Captain.
rowan: I'm sorry, Highness. I don't mean to.
elinor: Don't apologise. I'd much rather be a riddle than a verdict. Most people look at me like a verdict.
rowan: I swore my oath at fourteen. To the crown — to your father, and to his heir. I never thought those two could pull in different directions.
elinor: And now the heir is wanted for the murder of the king. That must make for a very confusing prayer.
rowan (sad): It does.
elinor (determined): Then here's a bargain. Don't believe me. Not yet. Watch what I do and decide for yourself. I'd rather have a captain who's sure than one who's merely loyal.
rowan: Most people want both.
elinor (smirk): Most people haven't been accused of regicide. It sharpens one's priorities wonderfully.
`,
      `
@bg camp_night
elinor: May I tell you about him? My father. Everyone in Highcrest knew the king. Hardly anyone knew him.
rowan: I'd like that.
elinor (happy): He was hopeless at being a king. He cancelled audiences to read. He once kept a very important duke waiting three hours because he'd found a misprint in a map.
elinor (sad): We used to sit in the library until the candles went out. That's where he showed me Isolde's journals. He was so frightened, Rowan. I'd never seen him frightened before.
rowan: Of what was in them?
elinor: Of what it would cost to do the right thing. He knew exactly what it would cost. He meant to do it anyway.
rowan (sad): I've been trying to think what I'd have done, in his place.
elinor: And?
rowan: I don't know. I've only ever kept oaths. I've never had to unmake one.
elinor (sad): I hope you never have to. But if you do, I hope someone sits up with you until the candles go out.
`,
      `
@bg road_forest
elinor (determined): Rowan. I've decided something, and I'd like you not to argue.
rowan: In my experience, that's how people begin right before they do something reckless.
elinor (smirk): Your experience is very sound. I've decided I believe you. Not your oath. You.
elinor: Everyone in my life has sworn something to me. Tutors, guards, half the court. Most of them are in Highcrest now, swearing the same words to Lord Varic. Oaths come cheap in Highcrest.
elinor (sad): But you've never once told me a comfortable lie. Not even when it would have been kinder.
rowan (determined): Elinor — Highness — whatever happens, I swear I'll—
elinor: Don't. Please. Don't swear me anything. I couldn't bear to be one more thorn in the chain.
rowan: ...Then I won't swear. I'll just stay.
elinor (happy): And that isn't an oath?
rowan (smirk): No. It's worse. It's true.
> For a moment she says nothing at all. Then she takes his hand, briefly, and lets it go.
`,
    ],
  },
  {
    a: 'rowan',
    b: 'yssa',
    ranks: [
      `
@bg snowfield
yssa: You wear it outside your armour. The stone.
rowan: My mother's pendant? I always have.
yssa: It is not a pendant, cousin. It is a wyrd-stone. No Vor would wear one for show. You might as well wear your own heart on a string.
rowan: I didn't know. Nobody ever told me what it was.
yssa (angry): No. Because she left, and took it with her, and the clan cut her name out of every song. So there was nobody left to tell you.
yssa (sad): ...Forgive me. That anger is older than I am, and none of it is yours.
rowan: Should I give it back? To the Vor?
yssa (surprised): Give it— no. It went with her. Now it goes with you. Only wear it under your shirt, where a Choir priest will not see it and ask questions.
rowan (smirk): Is that a cousin's advice?
yssa (smirk): A wyrd-speaker's. The cousin is still deciding about you.
`,
      `
@bg fort_night
rowan: Yssa. Can I tell you something strange?
yssa: You are a southlander with a speaker's stone who calls a Vor his cousin. You are already strange. Go on.
rowan: Sometimes, at night, when it's very quiet, I hear singing. Under the ground. I always thought it was the wind in the wall.
> Yssa goes very still.
yssa: What does it sound like?
rowan: Low. Slow. Like someone humming in another room, a long way off. I've never told anyone.
yssa (surprised): Hum it.
> Rowan hums, badly. Yssa closes her eyes.
yssa (sad): That is the deep-song. Our grandmother sang it every Midwinter, and listened for an answer her whole life. She never heard one.
yssa (determined): Do not tell a priest, cousin. Not yours, not any. When you hear it again, tell me. Only me.
rowan: Why?
yssa: Because I do not yet know whether it is a gift or a warning. And neither do you.
`,
      `
@bg camp_night
yssa: Cousin. Tonight, at the fire, I said her name.
rowan: Whose?
yssa: Aenor's. Aloud, in front of everyone. "Aenor of the Vor, speaker, who went south." No one of our blood has said it in twenty-five years.
rowan (surprised): Why now?
yssa: Because we were wrong about her. We said she threw her clan away for a southern soldier. She threw nothing away. She carried it — into a mill village, into a soldier's house, into you.
yssa (sad): She kept the stone. She kept the song. She kept faith with the Vor in the only way she had left.
rowan (sad): I wish I remembered her better.
yssa (happy): Then I will remember her for both of us, and tell you, a little at a time. It will take years. You will be very bored.
rowan (happy): I'll risk it. ...Cousin.
yssa (smirk): Hm. It sounds better when you say it on purpose.
`,
    ],
  },
  {
    a: 'tobias',
    b: 'elinor',
    ranks: [
      `
@bg forest
tobias (surprised): Highness! I didn't see you — I was — these are bandages. I'm rolling bandages. Sorry.
elinor (happy): You needn't apologise for bandages, Tobias.
tobias: I called you a heretic. At the fire. I've been meaning to say sorry for days, and I keep losing my nerve.
elinor: You called it heresy. That isn't the same thing. And by everything the Choir taught you, it is heresy.
tobias (sad): That's what frightens me. You said it so calmly. Like reading out a recipe. And it didn't sound like heresy. It sounded true.
elinor: True things usually sound calm, I've found. It's the lies that have to shout.
tobias: ...Could I roll you some bandages too? For later. Not that you'll need them. I hope you won't need them.
elinor (smirk): Two, please. I'm told I'm very accident-prone when fleeing for my life.
`,
      `
@bg camp_night
tobias: Highness? If the Covenant is a chain... and Oathfire comes from the thing inside the chain...
elinor: Yes?
tobias (sad): Then when I heal someone, where does the light come from? Have I been taking it from something? Every time?
elinor (sad): I don't know, Tobias. I've read every page I could find, and I don't know.
tobias: And if your father had broken the chain... would my staff still work?
elinor: ...I think not. I think that was the price, and he knew it.
tobias (hurt): Oh.
elinor: I'm sorry. You asked, and I'd rather not lie to you. You've never lied to me.
tobias (determined): No — I'm glad. If it's been taken, I want to know who from. You can't say sorry to someone if you don't know their name.
elinor (surprised): ...That is the most priestly thing I've heard anyone say in a year.
`,
      `
@bg chapel
tobias: Highness, may I ask the question nobody asks you?
elinor: That depends which one. People ask me a great many questions with their eyes.
tobias (sad): Do you think it was us? The Choir. Do you think we killed your father?
elinor: I saw a priest of the Choir in the corridor that night, walking away. That's all I know for certain. I've tried very hard not to make it into more than it is.
elinor (sad): Some nights I hate the whole Choir. Every robe, every hymn. And then you fuss over my bandages and pray for Pell's wing, and I can't.
tobias: I'm glad you can't. But if somebody in a robe did that... then I don't want to wear the robe for the same reasons he did.
tobias (determined): So I've decided. Whatever happened, I'm going to be a priest anyway. The kind who sits up with sick people and never asks what oath they swore.
elinor (happy): I think that's the only kind worth being.
tobias (happy): Will you pray with me, then? You don't have to believe anything. You only have to sit there.
elinor (happy): That, I can do.
`,
    ],
  },
  {
    a: 'mira',
    b: 'lyra',
    ranks: [
      `
@bg forest
lyra (angry): Stop that.
mira (surprised): Stop what?
lyra: Looking at Pell like that. You're doing it again. You're working out where the arrow goes.
mira: I'm admiring him! He's beautiful. Look at the span on those wings.
lyra: You looked at his wings and then you looked at your quiver. I saw you. Pell saw you.
mira (smirk): All right. Just behind the left wing joint, where the harness doesn't cover. But only in theory!
lyra (angry): Pell, don't listen to her. She's a monster.
mira (happy): I'm a very friendly monster. I'd tell you first.
lyra (sad): ...That's somehow worse.
`,
      `
@bg road_south
mira: You know you say goodnight to Pell every night? Out loud. For about a quarter of an hour.
lyra (surprised): You heard that?
mira: Everybody hears that. Half the camp thinks you're praying. They've been very respectful about it.
lyra (sad): Oh, Thorn. ...It's easier, talking to Pell. He doesn't think I'm too young, or too loud, or too much. He just listens and eats things.
lyra: At the Eyrie the other riders were all older. They talked about horses and taxes and their sweethearts. I talked to the griffons.
mira: In Hollowford I talked to a goose for two whole summers. Davin wrote a poem about it.
lyra (happy): Did the goose like it?
mira (happy): The goose bit him. Look — you can talk to me, you know. I won't think you're too much. I'm too much myself. Ask anyone.
lyra: ...Even about griffons? I know a lot about griffons.
mira (smirk): Especially about griffons. Know your enemy.
lyra (angry): Mira!
`,
      `
@bg camp_night
mira (determined): Lyra. Pell. I've something to say, and I want you both to hear it.
lyra: Pell's listening. He's pretending not to, but that's how he listens.
mira: I, Mira Vance of Hollowford, swear by my bowstring that I will never, ever shoot Pell. Not in theory. Not even a little.
lyra (surprised): You swore it? A real oath?
mira (smirk): I don't swear many. Rowan swears enough for the whole army.
lyra (happy): Pell, did you hear? ...He says he wants it in writing.
mira: He can't read!
lyra (smirk): He says that's why. He wants something to sit on.
lyra (happy): Thank you, Mira. Truly. ...Goodnight, Mira. Goodnight, Pell.
mira (surprised): Wait. I came before the griffon.
lyra (smirk): Alphabetical. Don't get ideas.
mira (happy): Too late. I've got all the ideas.
`,
    ],
  },
];

export const SUPPORT_PAIRS: string[] = SUPPORTS.map((s) => pairKey(s.a, s.b));

export function supportFor(a: string, b: string): SupportDef | undefined {
  const k = pairKey(a, b);
  return SUPPORTS.find((s) => pairKey(s.a, s.b) === k);
}

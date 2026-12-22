"use strict";
const { w } = require("./helpers");
const q = (t, opts, ans, why) => ({ q: t, opts, ans, why });
const g = (s, opts, ans, why) => ({ s, opts, ans, why });
const r = (t, ex, emoji) => ({ t, ex, emoji });
const step = (label, ...opts) => ({ label, opts });
/* Chapter 8, Word Ladders; Chapter 9, Explain and Persuade; Chapter 10, Poet and Performer (lessons 43 to 59).
   "compose" is a piece she builds by tapping one choice for each line. "spell: true" adds a spelling round of her weakest words. */
module.exports = [
  {
    id: 43, kind: "words", title: "Big, Huge, Enormous", emoji: "🐘", theme: "Word Quest",
    intro: "Words stand on ladders! Big is on the first step. What is at the very top? Let’s climb.",
    badge: { icon: "🪜", name: "Ladder Climber" },
    warm: [["big", "large"], ["small", "little"], ["hot", "burning"], ["cold", "chilly"]],
    say: [1, 2],
    words: [
      w("enormous", "ih-NOR-mus", "Stress the NOR: ih-NOR-mus.", "very, very big (big → huge → enormous)", "🐘",
        "An enormous elephant came down the lane at the head of the wedding procession.",
        "The ___ ship was as long as three football fields.",
        ["Which of these is enormous?", ["A pea", "A shoe", "A mountain"], 2, "Yes! Enormous is even bigger than huge."],
        [["The enormous whale swam under our boat.", "The enormous ant hid under a grain of rice.", "An enormous banyan tree shaded the whole school."], 1, "Ha! Something that hides under a grain of rice is tiny."],
        ["The", "An", "One"], ["cake needed two tables.", "wave crashed on the shore.", "balloon floated over the town."]),
      w("minuscule", "MIN-uh-skyool", "Starts like “minute”: MIN-uh-skyool.", "extremely small (small → tiny → minuscule)", "🔬",
        "On its ear sat a minuscule fly, no bigger than a full stop.",
        "The writing on the grain of rice was so ___ that I needed a magnifying glass.",
        ["What do you need to see something minuscule?", ["A magnifying glass", "An umbrella", "A ladder"], 0, "Yes! Minuscule things are almost too small to see."],
        [["A minuscule spider crawled across the page.", "Dust is made of minuscule bits.", "The minuscule giant could not fit through the door."], 2, "Ha! A giant is huge, not minuscule."],
        ["The", "A", "One"], ["ant carried a crumb.", "seed fell on the soil.", "drop of paint spoiled the picture."]),
      w("scorching", "SKOR-ching", "Two parts: SKOR-ching.", "so hot that it almost burns (warm → hot → scorching)", "🔥",
        "It was a scorching afternoon, and the road burned under our feet.",
        "Nobody walked barefoot on the ___ sand at noon.",
        ["Which day is scorching?", ["A foggy winter morning", "A day in May when the road feels like a tawa", "A rainy evening"], 1, "Yes! Scorching is hotter than hot."],
        [["The scorching ice cubes made my fingers cold.", "We stayed indoors on that scorching day.", "The scorching sun dried the clothes in minutes."], 0, "Ha! Ice cubes are never scorching."],
        ["The", "That", "One"], ["afternoon sent everyone indoors.", "day in May felt endless.", "wind blew from the desert."]),
      w("freezing", "FREE-zing", "FREE-zing. The “z” buzzes.", "so cold that water turns to ice (cool → cold → freezing)", "🥶",
        "Dadi laughed and handed us glasses of freezing lemonade, full of ice.",
        "Her teeth chattered in the ___ wind on the snowy mountain.",
        ["What would you wear on a freezing day?", ["A thin cotton shirt", "Swimming goggles", "A thick wool coat"], 2, "Yes! You need warm clothes when it is freezing."],
        [["The lake had ice on it that freezing morning.", "We sweated all day in the freezing heat.", "He warmed his freezing hands by the fire."], 1, "Ha! Heat can’t be freezing."],
        ["The", "That", "One"], ["night left ice on the car.", "wind made our eyes water.", "rain soaked us to the skin."])
    ]
  },
  {
    id: 44, kind: "words", title: "Happy to Overjoyed", emoji: "🎢", theme: "Word Quest",
    intro: "Feelings have ladders too. From a little smile to jumping for joy, let’s find the perfect word!",
    badge: { icon: "🎢", name: "Feelings Finder" },
    warm: [["happy", "cheerful"], ["sad", "unhappy"], ["angry", "cross"], ["cry", "weep"]],
    say: [1, 3],
    words: [
      w("delighted", "di-LY-tid", "Stress the LY: di-LY-tid.", "very pleased (happy → delighted)", "😊",
        "Ishaan was delighted when his cousins came to stay.",
        "Grandpa was ___ with the card I made for him, and he put it on the wall.",
        ["When might you feel delighted?", ["When you get a lovely surprise", "When you lose your shoe", "When you wait in a long queue"], 0, "Yes! Delighted is stronger than happy."],
        [["She was delighted to see her old friend.", "I was delighted that my favourite cup broke into pieces.", "The delighted baby clapped her hands."], 1, "Ha! Nobody is very pleased when a favourite cup breaks."],
        ["The", "Our", "My"], ["children clapped and cheered.", "winner hugged her coach.", "guests asked for more."]),
      w("furious", "FYOOR-ee-us", "Three parts: FYOOR-ee-us.", "extremely angry (cross → angry → furious)", "😡",
        "Then somebody stepped on his model bridge, and he was furious.",
        "The queen was so ___ that she banged the table and shouted.",
        ["What might a furious person do?", ["Hum a soft tune", "Stamp and shout", "Take a nap"], 1, "Yes! Furious is much stronger than cross."],
        [["The furious bull charged at the gate.", "Mum was furious when she saw the broken window.", "He was so furious that he smiled sweetly and felt calm."], 2, "Ha! A furious person isn’t calm."],
        ["The", "A", "One"], ["goose chased us down the lane.", "customer banged on the counter.", "voice came from the kitchen."]),
      w("miserable", "MIZ-ruh-bul", "Most people say three parts: MIZ-ruh-bul.", "very unhappy (sad → miserable)", "😢",
        "He sat alone under the stairs and felt miserable.",
        "With a bad cold, a wet coat and no lunch, Ria felt thoroughly ___.",
        ["Which day would make you miserable?", ["A picnic with friends", "Your birthday", "A trip that is cancelled by a storm"], 2, "Yes! Miserable is a much stronger word than sad."],
        [["The miserable clown danced with joy because it was his best day ever.", "She felt miserable when her puppy was ill.", "It was a cold, miserable evening."], 0, "Ha! If it is your best day ever, you aren’t miserable."],
        ["The", "One", "That"], ["kitten sat out in the rain.", "boy missed his best friend.", "goat had eaten too many mangoes."]),
      w("ecstatic", "ek-STAT-ik", "Push the STAT: ek-STAT-ik.", "so happy that you could burst (happy → delighted → ecstatic)", "🤩",
        "But when everyone helped him build a bigger bridge, Ishaan was ecstatic!",
        "The fans were ___ when their team won the cup, and they danced all night.",
        ["Who is ecstatic?", ["Someone who has just won the biggest prize", "Someone who has a headache", "Someone who is a bit bored"], 0, "Yes! Ecstatic is at the very top of the happy ladder."],
        [["She was ecstatic when she got the lead part.", "He gave an ecstatic yawn because nothing had happened.", "The ecstatic crowd threw flowers."], 1, "Ha! A bored yawn isn’t ecstatic."],
        ["The", "Our", "Those"], ["fans danced in the street.", "players waved to the crowd.", "winners lifted the cup."])
    ]
  },
  {
    id: 45, kind: "grammar", title: "Word Families", emoji: "🌳", theme: "Word Quest",
    intro: "Act, actor, action, active: they are all one family! Learn one word and you get three more for free.",
    badge: { icon: "🌳", name: "Family Finder" },
    tip: "Find the root first. Then look at the ending: -or and -er are people, -ion is a thing, and -ive describes.",
    warm: [["act", "perform"], ["invent", "create"], ["build", "make"], ["family", "relatives"]],
    rules: [
      r("A family shares one root", "act → actor, action, active", "🌱"),
      r("-or or -er: a person who does it", "act → actor, invent → inventor, sing → singer", "🧑‍🎨"),
      r("-ion: the thing that happens", "act → action, invent → invention, celebrate → celebration", "🎉"),
      r("Drop the silent e before -ion and -ing", "create → creation, creating (not createing)", "✂️")
    ],
    gaps: [
      g("The ___ bowed when the play was over.", ["action", "actor", "active"], 1, "A person who acts is an actor."),
      g("The wheel was a very useful ___.", ["inventor", "invent", "invention"], 2, "The thing that is invented is an invention."),
      g("My grandmother is very ___. She walks five kilometres a day.", ["active", "action", "actor"], 0, "Active describes someone who moves about a lot."),
      g("Our school had a big ___ on Republic Day.", ["celebrate", "celebration", "celebrating"], 1, "The thing that happens is a celebration.")
    ],
    spot: [
      q("Which word is spelt correctly?", ["createing", "creating", "creatting"], 1, "Drop the silent e of create, and then add -ing."),
      q("Which word does NOT belong to the family of “sign”?", ["signal", "signature", "single"], 2, "Single means only one. It just looks a bit like sign.")
    ],
    build: ["The inventor was proud of her invention.", "Every action in the play was funny."],
    say: ["The active actor jumped into action.", "What a wonderful celebration!"]
  },
  {
    id: 46, kind: "grammar", label: "Spelling", title: "Spelling Bee", emoji: "🐝", theme: "Spelling Quest", spell: true,
    intro: "Buzz, buzz! Words you have met are flying around in bits. Can you put the letters back in order?",
    badge: { icon: "🐝", name: "Spelling Bee" },
    tip: "Say the word slowly in parts, and spell one part at a time.",
    warm: [["letter", "symbol"], ["correct", "right"], ["word", "term"], ["quiet", "silent"]],
    rules: [
      r("i before e, except after c (most of the time)", "believe, field, but receive", "🐝"),
      r("One short vowel? Double the last letter", "run → running, hop → hopping, but hope → hoping", "🏃"),
      r("Change y to i after a consonant", "happy → happily, carry → carried, but play → played", "🔁")
    ],
    gaps: [
      g("I can’t ___ that you ate the whole cake!", ["beleive", "believe", "belive"], 1, "i before e: believe."),
      g("The rabbit went ___ across the field.", ["hoping", "hopeing", "hopping"], 2, "Hop has one short vowel, so we double the p. Hoping comes from hope."),
      g("She ___ the heavy bag up the stairs.", ["carried", "carryed", "carred"], 0, "The y comes after a consonant, so it changes to i."),
      g("Did you ___ my letter?", ["recieve", "receive", "receeve"], 1, "Except after c: receive.")
    ],
    spot: [
      q("Which word is spelt correctly?", ["swiming", "swimming", "swimmming"], 1, "Swim has one short vowel, so we double the m once."),
      q("Which word is spelt correctly?", ["playful", "plaiful", "playfull"], 0, "The y comes after a vowel, so it stays. And -ful has only one l.")
    ],
    build: ["The happy puppy was running in circles.", "My friend received a surprising letter."],
    say: ["Believe it or not, I spelt it right.", "The busy bee buzzed happily by."]
  },
  {
    id: 47, kind: "words", title: "On the Move", emoji: "🚶", theme: "Word Quest",
    intro: "Nobody just “walks” in a good story. Let’s find walking words that show us a picture!",
    badge: { icon: "👣", name: "Mover and Shaker" },
    warm: [["walk", "go on foot"], ["quickly", "fast"], ["heavy", "weighty"], ["slow", "unhurried"]],
    say: [1, 3],
    words: [
      w("stroll", "STROHL", "One beat. It rhymes with “roll”.", "to walk slowly in a relaxed way", "🌇",
        "Every evening Dada and Dadi stroll along the lake and share some peanuts.",
        "There is no hurry, so let’s ___ through the park and enjoy the flowers.",
        ["When would you stroll?", ["When you are late for a train", "On a lazy evening by the sea", "When a dog is chasing you"], 1, "Yes! People stroll when they have plenty of time."],
        [["They like to stroll on the beach at sunset.", "We had to stroll at top speed to win the race.", "Let’s stroll round the garden after dinner."], 1, "Ha! You can’t stroll at top speed."],
        ["After dinner we", "On Sundays they", "My grandparents often"], ["along the river.", "through the old market.", "round the lake."]),
      w("stride", "STRYD", "One beat. It rhymes with “ride”.", "to walk with long, confident steps", "🦵",
        "The tall captain would stride out to the middle as if he owned the field.",
        "Giraffes ___ across the grass on their long legs.",
        ["What kind of steps do you take when you stride?", ["Tiny, quiet ones", "Backward ones", "Long, sure ones"], 2, "Yes! Striding means big, confident steps."],
        [["The proud soldiers stride past the crowd.", "The timid mouse began to stride with tiny, shaky steps.", "I saw her stride up to the stage to take her prize."], 1, "Ha! Tiny, shaky steps are not strides."],
        ["The tall players", "Proud winners", "Our two coaches"], ["onto the field.", "across the stage.", "to the front of the line."]),
      w("scurry", "SKUR-ee", "It rhymes with “hurry”.", "to run with quick, short steps", "🐁",
        "When the rain began, the ants would scurry back to their hole.",
        "At the first sound of footsteps, the mice ___ back to their tiny hole.",
        ["Which animal scurries?", ["A mouse", "An elephant", "A snail"], 0, "Yes! Small animals with short legs scurry."],
        [["Crabs scurry across the sand.", "The squirrels scurry up the tree.", "The heavy hippos scurry on their long, slow legs."], 2, "Ha! Hippos are far too heavy to scurry."],
        ["The little crabs", "Two brown mice", "The busy ants"], ["under a rock.", "across the kitchen floor.", "back to their home."]),
      w("trudge", "TRUJ", "One beat. It rhymes with “fudge”.", "to walk slowly with heavy steps because you are tired", "🥾",
        "After the long hike, we had to trudge home through the mud.",
        "With heavy bags and tired feet, the travellers had to ___ up the last hill.",
        ["Why do people trudge?", ["They are full of energy", "They are tired", "They are dancing"], 1, "Yes! You trudge when every step is hard work."],
        [["We had to trudge through the deep snow.", "The happy children trudge lightly and skip like feathers.", "The tired farmers trudge home at dusk."], 1, "Ha! Trudging is heavy, not light and skipping."],
        ["The tired hikers", "After the match, we", "The wet campers"], ["home in the dark.", "through the thick mud.", "up the last hill."])
    ]
  },

  /* ---------- Chapter 9: Explain and Persuade ---------- */
  {
    id: 49, kind: "grammar", title: "Because, So, Although", emoji: "🔗", theme: "Grammar Quest",
    intro: "Short sentences are like loose beads. Linking words are the thread. Let’s make some necklaces!",
    badge: { icon: "🔗", name: "Link Legend" },
    tip: "Because gives the reason. So gives the result. Although brings a surprise.",
    warm: [["reason", "cause"], ["result", "effect"], ["join", "connect"], ["surprise", "shock"]],
    rules: [
      r("because = here is the reason", "We stayed in because it was raining.", "☔"),
      r("so = here is the result", "It was raining, so we stayed in.", "🏠"),
      r("although = here is a surprise", "Although it was raining, we went out!", "😲")
    ],
    gaps: [
      g("I wore a jacket ___ it was cold.", ["because", "so", "although"], 0, "The cold is the reason, so we use because."),
      g("The shop was shut, ___ we went home.", ["because", "so", "although"], 1, "Going home is the result, so we use so."),
      g("___ she was tired, she finished the race.", ["Because", "So", "Although"], 2, "You would expect a tired runner to stop. It is a surprise: although."),
      g("He shared his lunch ___ his friend had forgotten hers.", ["so", "because", "although"], 1, "It tells us why he shared, so we use because.")
    ],
    spot: [
      q("Which sentence makes sense?", ["I drank water although I was thirsty.", "I drank water because I was thirsty.", "I was thirsty because I drank water."], 1, "Being thirsty is the reason for drinking."),
      q("Which sentence makes sense?", ["Although the hill was steep, they reached the top.", "The hill was steep, so it was easy.", "They reached the top because it was too steep to climb."], 0, "A steep hill makes it hard, so reaching the top is a surprise.")
    ],
    build: ["We took umbrellas because the sky was dark.", "Although he was small, he was brave."],
    say: ["The bus was late, so we walked to school.", "Although it was midnight, nobody was sleepy."]
  },
  {
    id: 50, kind: "grammar", label: "Writing", title: "In My Opinion", emoji: "📣", theme: "Writing Quest",
    intro: "Want people to agree with you? Don’t shout! Give good reasons. Today you’ll write your own opinion.",
    badge: { icon: "📣", name: "Opinion Boss" },
    tip: "Say what you think, give two good reasons, and then say it again in a new way.",
    warm: [["think", "believe"], ["reason", "cause"], ["agree", "say yes"], ["firstly", "to start"]],
    rules: [
      r("Start with your opinion", "I think every school should have a garden.", "💭"),
      r("Give your reasons in order", "Firstly, … Secondly, … Finally, …", "🔢"),
      r("A good reason tells why, not just “it’s nice”", "Children learn how food really grows.", "🌱")
    ],
    gaps: [
      g("___, every class needs a pet. That is what I believe.", ["In my opinion", "Once upon a time", "Yesterday"], 0, "“In my opinion” tells the reader that this is what you think."),
      g("Firstly, a pet teaches us to be kind. ___, it makes us happy.", ["Before", "Secondly", "Although"], 1, "After firstly comes secondly."),
      g("We should plant trees ___ they give us shade and clean air.", ["so", "because", "although"], 1, "The shade and clean air are the reasons."),
      g("___, a garden makes a school beautiful, and it teaches us too.", ["In short", "Long ago", "Goodbye"], 0, "“In short” is a good way to end. It sums up your idea.")
    ],
    spot: [
      q("Which is the best reason for having more books in school?", ["Because I said so.", "Because books are books.", "Because everyone can find one they enjoy."], 2, "It tells the reader why more books would help."),
      q("Which sentence is the politest way to disagree?", ["That is a silly idea.", "I see what you mean, but I think differently.", "No, no, no!"], 1, "You can disagree and still be kind.")
    ],
    build: ["In my opinion, every school needs a garden.", "Firstly, books help us to dream."],
    say: ["I think children should choose one lesson a day.", "Finally, it would make everyone smile."],
    compose: { title: "Write your opinion", how: "Tap one choice for each part. Your opinion grows as you tap.", emoji: "📣",
      steps: [
        step("What do you think?", "I think every school should have a big garden.", "I think every town should have a library for children.", "I think every family should cook together once a week."),
        step("Your first reason", "Firstly, it gives everyone a calm and happy place to be.", "Firstly, we learn best when we do things ourselves.", "Firstly, it helps people to work as a team."),
        step("Your second reason", "Secondly, it does not cost very much if we all help.", "Secondly, it is much more fun than sitting in front of a screen.", "Secondly, we would remember it when we are grown up."),
        step("Answer someone who disagrees", "Some people say that there is no time, but one hour is enough.", "Some people say that it is hard work, but good things often are.", "Some people say that nobody would come, but I would be the first!"),
        step("Your big finish", "That is why I hope we can start this very month.", "In short, it is a small idea that can do a lot of good.", "So let’s stop talking about it and begin!")
      ] }
  },
  {
    id: 51, kind: "grammar", label: "Writing", title: "Dear Nani", emoji: "💌", theme: "Writing Quest",
    intro: "A letter is a hug in an envelope. Let’s learn its parts, and then you’ll write one of your own!",
    badge: { icon: "💌", name: "Letter Writer" },
    tip: "A friendly letter has a greeting, some news, a question and a loving goodbye.",
    warm: [["dear", "beloved"], ["news", "information"], ["goodbye", "farewell"], ["write", "note down"]],
    rules: [
      r("Greeting: Dear and the name, then a comma", "Dear Nani,", "👋"),
      r("Body: your news, and a question for them", "I have joined the school choir! How is your garden?", "📝"),
      r("Sign-off: a warm goodbye, a comma, your name", "With lots of love, Ariana", "❤️")
    ],
    gaps: [
      g("___ Dadaji,", ["Bye", "Dear", "Finally"], 1, "A letter begins with Dear and the name."),
      g("With lots of love___ Meera", [",", "?", "!"], 0, "A comma comes after the sign-off, and then your name."),
      g("How ___ your garden? Are the roses out?", ["is", "are", "am"], 0, "One garden: how is your garden?"),
      g("I am writing to ___ you for the lovely book.", ["think", "tank", "thank"], 2, "We thank someone for a present.")
    ],
    spot: [
      q("Which is the best ending for a letter to your grandmother?", ["Yours faithfully,", "With lots of love,", "The End"], 1, "She is family, so a warm ending is best."),
      q("Which part of a letter comes first?", ["The sign-off", "The news", "The greeting"], 2, "First you say hello: Dear…")
    ],
    build: ["Thank you for the beautiful green scarf.", "Please write back to me very soon."],
    say: ["Dear Nani, how are you and your roses?", "I miss your stories and your laddoos."],
    compose: { title: "Write a letter", how: "Tap one choice for each part. Your letter grows as you tap.", emoji: "💌",
      steps: [
        step("Greeting", "Dear Nani,", "Dear Dadaji,", "Dear Uncle,"),
        step("Say thank you, or ask how they are", "Thank you for the parcel. The sweets were gone in one day!", "How are you? I was thinking about you this morning.", "I hope you are well and that your knee is better."),
        step("Your news", "Guess what? I can now read a whole story without stopping.", "Yesterday I made tea for everyone, and nobody made a face!", "I have started a tiny garden, and the first leaf came out today."),
        step("A question for them", "What did you like to do when you were eleven?", "Will you teach me your secret recipe next time?", "Do you still see the peacock on your roof?"),
        step("Sign-off", "With lots of love, Ariana", "Your loving Ariana", "A big hug from Ariana")
      ] }
  },
  {
    id: 52, kind: "grammar", label: "Writing", title: "How to Make Chai", emoji: "☕", theme: "Writing Quest",
    intro: "If the steps are in the wrong order, the milk ends up on the floor! Let’s write clear instructions.",
    badge: { icon: "☕", name: "Clear Explainer" },
    tip: "Start each step with a doing word, and use first, next, then and finally.",
    warm: [["boil", "bubble"], ["pour", "tip out"], ["mix", "stir"], ["add", "put in"]],
    rules: [
      r("Start with a doing word", "Boil the water. (Not: “You could maybe boil…”)", "👉"),
      r("Put the steps in order", "First, next, then, after that, finally", "🔢"),
      r("Say how much and how long", "Add two spoons of sugar. Wait for three minutes.", "⏲️")
    ],
    gaps: [
      g("___ the milk into the pan.", ["Pouring", "Pour", "Poured"], 1, "An instruction starts with the plain doing word: pour."),
      g("First boil the water. ___, add the tea leaves.", ["Next", "Finally", "Before"], 0, "Next tells you the second step."),
      g("Stir the tea for ___.", ["a bit of a while", "some time", "two minutes"], 2, "Good instructions are exact."),
      g("___, pour the chai into cups and serve it hot.", ["First", "Finally", "Before"], 1, "Serving is the last step, so we say finally.")
    ],
    spot: [
      q("Which is the clearest instruction?", ["Do something with the ginger.", "Crush a small piece of ginger.", "Ginger is nice."], 1, "It tells you exactly what to do and how much to use."),
      q("Which order is right for a paper boat?", ["Fold the paper, float the boat, find some paper", "Float the boat, find some paper, fold it", "Find some paper, fold it, float the boat"], 2, "You need the paper first, and you float the boat last.")
    ],
    build: ["Finally, pour the hot chai into cups.", "Add two spoons of sugar and stir."],
    say: ["First, ask a grown-up to light the stove.", "Then crush the ginger and add it."],
    compose: { title: "Write a set of instructions", how: "Tap one choice for each step. Make sure that it all goes together!", emoji: "📝",
      steps: [
        step("What are you explaining?", "How to make a perfect cup of chai", "How to cheer up a sad friend", "How to welcome a new neighbour"),
        step("First", "First, take a deep breath and get everything ready.", "First, wash your hands and roll up your sleeves.", "First, ask a grown-up to help you."),
        step("Next", "Next, warm things up gently and don’t rush.", "Next, add a little sugar, or a kind word.", "Next, listen carefully and stay close by."),
        step("Then", "Then stir slowly for two minutes.", "Then wait, and count to one hundred.", "Then add one more spoon of love."),
        step("Finally", "Finally, serve it with a biscuit and a smile.", "Finally, clean up and put everything back.", "Finally, sit down and enjoy what you have done.")
      ] }
  },
  {
    id: 53, kind: "grammar", label: "Writing", title: "Formal or Friendly?", emoji: "🎩", theme: "Writing Quest",
    intro: "You don’t talk to the principal the way you talk to your best friend. Writing changes its clothes too!",
    badge: { icon: "🎩", name: "Style Switcher" },
    tip: "Ask: who will read this? A friend gets a friendly note. Someone you don’t know well gets a formal one.",
    warm: [["formal", "official"], ["friendly", "chatty"], ["request", "ask for"], ["sorry", "apologetic"]],
    rules: [
      r("Friendly: short forms, jokes and feelings", "Hey Dev! Can’t wait for Sunday!", "🤗"),
      r("Formal: full words and a polite tone", "Dear Sir, I am writing to ask for leave on Monday.", "🎩"),
      r("Formal sign-off: Yours sincerely or Yours faithfully", "Yours sincerely, Ariana", "🖋️")
    ],
    gaps: [
      g("To a friend: “___ you coming to my party?”", ["Are", "I would like to enquire whether", "Kindly inform me if"], 0, "Friends use short, easy words."),
      g("To the principal: “I ___ like to request a day’s leave.”", ["wanna", "would", "gotta"], 1, "“I would like” is polite and formal."),
      g("In a formal letter, we write “cannot” and not “___”.", ["can", "could not", "can’t"], 2, "Short forms such as can’t are for friendly writing."),
      g("A formal letter can end with “___”", ["See ya!", "Yours sincerely,", "Hugs,"], 1, "Yours sincerely is a formal sign-off.")
    ],
    spot: [
      q("Which line belongs in a notice for the whole school?", ["OMG, the hall is shut lol!", "The hall will be closed on Friday.", "Guess what, no hall for us!"], 1, "A notice is formal, clear and short."),
      q("Which line belongs in a note to your best friend?", ["Dear Madam, I regret to inform you…", "Save me the window seat!", "The meeting is hereby postponed."], 1, "It is short, warm and friendly.")
    ],
    build: ["I am writing to thank you for your help.", "The library will be closed on Friday."],
    say: ["Dear Madam, I would like to join the art club.", "Hey, guess what happened today!"],
    compose: { title: "Write a polite request", how: "This letter goes to the principal. Look for the polite choice, or be silly and see how it sounds!", emoji: "🎩",
      steps: [
        step("Greeting", "Dear Madam,", "Dear Sir,", "Hey there, Boss!"),
        step("Why you are writing", "I am writing to ask if we may start a reading club.", "I would like to request a plant for every classroom.", "So, listen, we really want a swimming pool."),
        step("Your reason", "It would help us to learn from one another.", "It would make our school a happier place.", "Because, well, why not?"),
        step("Your promise", "We will look after everything ourselves.", "We will meet only after lessons are over.", "We will try not to break anything big."),
        step("Sign-off", "Thank you for your time. Yours sincerely, Ariana", "I look forward to your reply. Yours faithfully, Ariana", "OK, bye! Ariana")
      ] }
  },

  /* ---------- Chapter 10: Poet and Performer ---------- */
  {
    id: 55, kind: "grammar", label: "Poetry", title: "Rhyme Time", emoji: "🎵", theme: "Poetry Quest",
    intro: "Moon and spoon, light and night: when words sound alike at the end, they sing! Let’s write a rhyme.",
    badge: { icon: "🎵", name: "Rhyme Ranger" },
    tip: "Rhymes are for your ears, not your eyes. Say both words aloud. Do the endings sound the same?",
    warm: [["poem", "verse"], ["beat", "pulse"], ["sing", "chant"], ["end", "finish"]],
    rules: [
      r("Words rhyme when their endings sound the same", "sky and high, bear and hair", "👂"),
      r("The spelling can be different", "blue, shoe, through, two", "🔤"),
      r("Rhythm is the beat you can clap", "The RAIN came DOWN on ALL the TOWN", "👏")
    ],
    gaps: [
      g("The stars came out to light the sky, / and one small owl went gliding ___.", ["past", "by", "down"], 1, "Sky and by end with the same sound."),
      g("Which word rhymes with “bear”? ___", ["ear", "chair", "beer"], 1, "Bear and chair sound the same at the end. Ear only looks like it!"),
      g("I had a goat, I had a sheep, / but now they both are fast ___.", ["asleep", "awake", "running"], 0, "Sheep and asleep rhyme, and it makes sense too."),
      g("Which word does NOT rhyme with “blue”? ___", ["shoe", "through", "now"], 2, "Shoe and through both end with “oo”. Now ends with “ow”.")
    ],
    spot: [
      q("Which pair rhymes?", ["love and move", "cow and low", "rough and stuff"], 2, "Rough sounds like “ruff”, so it rhymes with stuff."),
      q("Which line has the same beat as “The cat sat on the garden wall”?", ["A dog ran down the empty hall", "Dogs run", "The dog was running very quickly down the long and empty hall"], 0, "Clap both lines: each one has four strong beats.")
    ],
    build: ["The moon came up and lit the sea.", "A little bird sang just for me."],
    say: ["The rain came down, the wind blew high.", "A paper boat went sailing by."],
    compose: { title: "Write a rhyming poem", how: "Tap one choice for each line. Lines 1 and 2 rhyme, and so do lines 3 and 4!", emoji: "🎵",
      steps: [
        step("Line 1", "The moon looked down on Chandni Chowk one night,", "A sleepy tiger yawned and scratched one night,", "My kite went up to touch the stars one night,"),
        step("Line 2 (rhymes with night)", "and every roof was painted silver-white.", "and gave the little frogs an awful fright.", "and came back home all covered up in light."),
        step("Line 3", "A tiny cloud came floating down the lane,", "The wind began to hum an old refrain,", "I heard a tapping on my window pane,"),
        step("Line 4 (rhymes with lane)", "and whispered, “I will soon be back again.”", "and off we went to dance out in the rain.", "and all the crickets sang it back again.")
      ] }
  },
  {
    id: 56, kind: "grammar", label: "Poetry", title: "Tongue Twisters", emoji: "👅", theme: "Poetry Quest",
    intro: "Silly Sana sells sixty sour sweets. Can you say it fast? That sound trick is called alliteration!",
    badge: { icon: "👅", name: "Twister Tamer" },
    tip: "Alliteration is when words close together start with the same SOUND. Listen, don’t just look.",
    warm: [["silly", "funny"], ["twist", "turn"], ["repeat", "say again"], ["sound", "noise"]],
    rules: [
      r("Words close together start with the same sound", "Peter picked a peck of pickled peppers.", "🌶️"),
      r("The sound counts, not the letter", "“Clever kids” works. “City cat” does not.", "👂"),
      r("Poets use it to make a mood", "soft sounds: slowly slides the silver stream", "🌊")
    ],
    gaps: [
      g("Big brown bears ___ blueberries.", ["eat", "bite", "like"], 1, "Bite starts with b, like big, brown, bears and blueberries."),
      g("Mina’s ___ monkey munches mangoes.", ["merry", "happy", "little"], 0, "Merry starts with m, like all the others."),
      g("Which word has the same starting sound as “kite”? ___", ["knife", "city", "camel"], 2, "Camel starts with the “k” sound. The k in knife is silent."),
      g("Five funny ___ fanned the fire.", ["parrots", "farmers", "tigers"], 1, "Farmers starts with f, like all the other words.")
    ],
    spot: [
      q("Which sentence has the most alliteration?", ["The dog ran away.", "Seven sleepy snails slid slowly south.", "It was a nice day."], 1, "Almost every word starts with the sound “s”."),
      q("Which one is alliteration to the ear?", ["phantom fish", "gentle goat", "chilly chorus"], 0, "Ph sounds like f. The g’s and the ch’s sound different.")
    ],
    build: ["Seven sleepy snails slid slowly south.", "Busy bees buzz by big blossoms."],
    say: ["Ten tiny tigers took two taxis to Tamil Nadu.", "Cheeky chimps chew cheap chocolate chips."],
    compose: { title: "Build a tongue twister", how: "Tap one choice for each part. Then say it three times, fast!", emoji: "👅",
      steps: [
        step("Who?", "Seven silly squirrels", "Six sleepy sailors", "Some seriously strange snakes"),
        step("Did what?", "secretly stole", "slowly sniffed", "sadly spilled"),
        step("What?", "sixty sticky samosas", "some super spicy soup", "Sana’s sparkling silver spoons"),
        step("Where or when?", "on a stormy Saturday in Surat.", "beside the sunny seashore.", "seven seconds past sunset.")
      ] }
  },
  {
    id: 57, kind: "words", title: "Sizzle and Crackle", emoji: "🍳", theme: "Word Quest",
    intro: "Some words ARE the sound they mean! Close your eyes and listen to today’s words.",
    badge: { icon: "🔊", name: "Sound Catcher" },
    warm: [["sound", "noise"], ["bang", "boom"], ["quiet", "hushed"], ["listen", "hear"]],
    say: [0, 2],
    words: [
      w("sizzle", "SIZ-ul", "Let the z’s buzz: SIZ-ul.", "the hissing sound of food in hot oil", "🍳",
        "The onions hit the hot pan with a loud sizzle.",
        "I heard the ___ of pakoras frying in hot oil.",
        ["Where might you hear a sizzle?", ["In a kitchen", "In an empty cupboard", "Under a pillow"], 0, "Yes! Hot oil and wet food make a sizzle."],
        [["The sizzle of dosas made us hungry.", "I love the sizzle of ice cream as it sits in the freezer.", "The pan gave a sizzle when the egg went in."], 1, "Ha! Ice cream in a freezer doesn’t sizzle. It is far too cold."],
        ["We heard the", "I love the", "Nothing beats the"], ["of jalebis in hot oil.", "of onions in a pan.", "of a dosa on the tawa."]),
      w("crackle", "KRAK-ul", "Start with a crack: KRAK-ul.", "the sharp little snapping sounds of a fire", "🔥",
        "Outside, the campfire began to crackle and throw up sparks.",
        "Dry twigs ___ and snap as they burn.",
        ["What can crackle?", ["A bowl of soup", "A soft blanket", "A wood fire"], 2, "Yes! Dry wood makes little snapping sounds as it burns."],
        [["The logs crackle in the fireplace.", "The silent snowflakes crackle loudly as they land on my nose.", "Old radios sometimes crackle."], 1, "Ha! Snowflakes land without a sound."],
        ["The dry logs", "Burning leaves", "Old radios often"], ["all evening.", "in the dark.", "and pop."]),
      w("rustle", "RUS-ul", "The t is silent, as in “castle”: RUS-ul.", "the soft, dry sound of leaves or paper moving", "🍂",
        "Then we heard a soft rustle in the bushes, and we all sat very still.",
        "The ___ of a sweet wrapper gave away his hiding place.",
        ["What makes a rustle?", ["A brass band", "Dry leaves in the wind", "A car horn"], 1, "Yes! A rustle is light and dry."],
        [["We heard the rustle of silk saris.", "A rustle in the grass made the deer look up.", "The rustle of the aeroplane was so loud that it shook the house."], 2, "Ha! A rustle is soft. An aeroplane roars."],
        ["We heard the", "The dog woke at the", "I like the"], ["of dry leaves.", "of a paper bag.", "of the bamboo at night."]),
      w("thud", "THUD", "Put your tongue between your teeth: TH-ud.", "the dull sound of something heavy falling", "🥥",
        "With a sudden thud, a coconut dropped right beside us!",
        "The heavy sack fell off the truck and landed with a ___.",
        ["What lands with a thud?", ["A feather", "A heavy sack of rice", "A soap bubble"], 1, "Yes! Heavy things thud when they fall."],
        [["The feather hit the floor with a mighty thud.", "The jackfruit fell with a thud.", "I heard a thud when the big book slipped off the shelf."], 0, "Ha! A feather lands without any sound at all."],
        ["We all heard the", "I jumped at the", "The cat ran from the"], ["of a falling coconut.", "of heavy boots.", "of the big book on the floor."])
    ]
  },
  {
    id: 58, kind: "grammar", label: "Poetry", title: "My Heart Is a Drum", emoji: "🥁", theme: "Poetry Quest",
    intro: "A simile says something is LIKE a drum. A metaphor is braver. It says it IS a drum!",
    badge: { icon: "🥁", name: "Metaphor Maker" },
    tip: "Look for like or as. If you see one, it is a simile. If it says that one thing IS another, it is a metaphor.",
    warm: [["compare", "liken"], ["brave", "bold"], ["heart", "core"], ["picture", "image"]],
    rules: [
      r("Simile: uses like or as", "My heart beat like a drum.", "🐆"),
      r("Metaphor: says that one thing IS another", "My heart is a drum.", "🥁"),
      r("It isn’t really true. It paints a picture!", "The classroom was a zoo. (So noisy!)", "🦁")
    ],
    gaps: [
      g("“The moon is a silver coin.” This is a ___.", ["simile", "metaphor"], 1, "It says the moon IS a coin, with no like or as."),
      g("“The road was like a ribbon.” This is a ___.", ["simile", "metaphor"], 0, "It uses like, so it is a simile."),
      g("“Dad is a bear in the morning.” This means that Dad is ___.", ["hairy and lives in a cave", "fond of honey", "grumpy when he wakes up"], 2, "He isn’t really a bear. The picture shows his mood."),
      g("Make it a metaphor: “The clouds ___ sheep in a blue field.”", ["are", "are like", "look like"], 0, "A metaphor says they ARE sheep.")
    ],
    spot: [
      q("Which sentence has a metaphor?", ["The stars are as bright as lamps.", "The stars are lamps in the dark.", "The stars are far away."], 1, "It says the stars ARE lamps. The first one uses “as”."),
      q("“Her words were honey.” What does it mean?", ["Her words were sticky", "She was eating honey", "Her words were sweet and kind"], 2, "Honey is sweet, so the picture tells us that her words were sweet.")
    ],
    build: ["The river is a long silver snake.", "My little brother is a noisy drum."],
    say: ["The moon is a lamp in a dark blue room.", "Hope is a bird that sings in the rain."],
    compose: { title: "Write a poem of pictures", how: "Tap one choice for each line. Every line says that one thing IS another.", emoji: "🥁",
      steps: [
        step("The river", "The river is a silver snake that never goes to sleep.", "The river is a road for boats and dreams.", "The river is a singer with a thousand songs."),
        step("The night", "The night is a blanket full of tiny holes.", "The night is a black cat with a yellow eye.", "The night is a deep, dark well of stars."),
        step("The wind", "The wind is a thief that steals hats and leaves.", "The wind is a horse that nobody can ride.", "The wind is my friend who can’t keep a secret."),
        step("And me", "And I am a lamp, small and bright and awake.", "And I am a kite, waiting for my turn.", "And I am the drum that keeps them all in time.")
      ] }
  },
  {
    id: 59, kind: "words", label: "Poetry", title: "Perform a Poem", emoji: "🎤", theme: "Word Quest",
    intro: "A poem comes alive when you say it aloud. Learn four stage words, and then take a bow!",
    badge: { icon: "🎤", name: "Star Performer" },
    warm: [["stage", "platform"], ["clap", "applaud"], ["loud", "noisy"], ["speak", "talk"]],
    say: [0, 2],
    words: [
      w("rhythm", "RITH-um", "There is no a, e, i, o or u in it! Say RITH-um.", "a steady beat in music or poetry", "🥁",
        "Aarav tapped the rhythm of the poem on his knee.",
        "Clap your hands to the ___ of the drum: one, two, one, two.",
        ["What can you do to a rhythm?", ["Eat it", "Fold it", "Clap along"], 2, "Yes! A rhythm is a beat that you can clap or tap."],
        [["The dancers moved to the rhythm of the tabla.", "She painted the wall with a tin of blue rhythm.", "The train wheels had a steady rhythm."], 1, "Ha! You can hear a rhythm, but you can’t paint with it."],
        ["Tap out the", "I can feel the", "They danced to the"], ["of the drums.", "of the song.", "of the falling rain."]),
      w("verse", "VURS", "One beat. It rhymes with “nurse”.", "a part of a song or poem, or poetry itself", "🎶",
        "He knew the first verse by heart, but the second one was tricky.",
        "We sang the first ___ of the song, and then the chorus.",
        ["Where would you find a verse?", ["In a song", "In a sandwich", "In a shoe"], 0, "Yes! Songs and poems are made of verses."],
        [["She wrote a funny verse for my birthday.", "He sat down on the verse because his legs were tired.", "The last verse of the song is the best."], 1, "Ha! A verse is made of words. You can’t sit on it."],
        ["I love the first", "Please sing the last", "She forgot the second"], ["of the song.", "of that funny poem.", "of the school song."]),
      w("stanza", "STAN-zuh", "Two parts: STAN-zuh.", "a group of lines in a poem, with a gap after it", "📜",
        "Each stanza had four lines, like a little room in a house.",
        "The poem has three groups of four lines, and each group is called a ___.",
        ["What is a stanza like?", ["A single letter", "A paragraph, but in a poem", "The cover of a book"], 1, "Yes! A story has paragraphs, and a poem has stanzas."],
        [["The second stanza is about the sea.", "Leave a line empty after each stanza.", "I put on a warm stanza because it was cold."], 2, "Ha! You can read a stanza, but you can’t wear it."],
        ["Read the first", "I like the last", "Let’s learn the second"], ["of this poem.", "about the moon.", "with a happy voice."]),
      w("recite", "ri-SYT", "It rhymes with “light”: ri-SYT.", "to say a poem aloud from memory", "🎤",
        "On Friday he stood up to recite it to the whole school.",
        "Tara learned the poem by heart so that she could ___ it without a book.",
        ["What do you need if you want to recite a poem?", ["A good memory", "A sharp pencil", "A pair of boots"], 0, "Yes! You say it from memory, so you learn it by heart."],
        [["She will recite a poem at the festival.", "He could recite the whole poem with his eyes shut.", "I will recite the soup until it is hot."], 2, "Ha! You recite words, not soup."],
        ["I am going to", "Dada loves to", "Our class will"], ["a poem about the sea.", "a funny poem.", "it from memory."])
    ],
    passage: { title: "The Monsoon Band", emoji: "🌧️", poem: true,
      text: [
        "The first drop falls upon the tin, / a tiny tap, a tiny din. / The second drop, the third, the four / come knocking at the kitchen door.",
        "The gutter hums, the bucket sings, / the mango tree shakes out its wings, / and down the lane, with splash and stamp, / the frogs march past our garden lamp.",
        "The thunder rolls his heavy drum, / the crows all shout, “The rains have come!” / And I, who should have stayed inside, / run out with both my arms held wide.",
        "So if you hear a band tonight / that has no stage, that has no light, / then open every windowpane / and clap your hands. It’s only rain."
      ],
      quiz: [
        q("What is the band in this poem?", ["A school band", "The sounds of the rain", "A radio"], 1, "Yes! The drops, the gutter, the frogs and the thunder all make music."),
        q("How many stanzas does the poem have?", ["Four", "Two", "Sixteen"], 0, "Right! There are four groups of lines."),
        q("“The thunder rolls his heavy drum” is a picture. What does it tell us?", ["Someone lost a drum", "The thunder is quiet", "The thunder is loud and deep"], 2, "Yes! Thunder sounds like a big, heavy drum."),
        q("Which word rhymes with “inside” in the poem?", ["wide", "come", "drum"], 0, "Right! Inside and wide end with the same sound.")
      ] }
  }
];

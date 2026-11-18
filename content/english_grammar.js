"use strict";
module.exports = [
  {
    id: 10, kind: "grammar", title: "A or An?", emoji: "🍎", theme: "Grammar Quest",
    intro: "Should it be “a apple” or “an apple”? Let’s learn the sound trick that never fails!",
    badge: { icon: "🍎", name: "A-An Ace" },
    tip: "Listen to the first SOUND of the next word, not just the first letter.",
    warm: [["big", "large"], ["fruit", "snack"], ["quick", "speedy"], ["tidy", "neat"]],
    rules: [
      { t: "Use an before a vowel sound (a, e, i, o, u sounds)", ex: "She ate an apple and an orange.", emoji: "🍊" },
      { t: "Use a before a consonant sound", ex: "He bought a mango and a banana.", emoji: "🍌" },
      { t: "Sound beats spelling!", ex: "an hour (silent h), but a university (starts with a “yoo” sound).", emoji: "👂" }
    ],
    gaps: [
      { s: "She saw ___ elephant at the zoo.", opts: ["a", "an"], ans: 1, why: "Elephant starts with the vowel sound “eh”, so we use an." },
      { s: "We waited for ___ hour.", opts: ["a", "an"], ans: 1, why: "The h in hour is silent, so it starts with the vowel sound “ow”. We use an." },
      { s: "My cousin goes to ___ university in Pune.", opts: ["a", "an"], ans: 0, why: "University starts with a “yoo” sound, which is a consonant sound, so we use a." },
      { s: "Please pass me ___ umbrella.", opts: ["a", "an"], ans: 1, why: "Umbrella starts with the vowel sound “uh”, so we use an." }
    ],
    spot: [
      { q: "Which sentence is correct?", opts: ["I want an ice cream.", "I want a ice cream.", "I want an ice creams."], ans: 0, why: "Ice starts with the vowel sound “eye”, so we say an ice cream." },
      { q: "Which sentence is correct?", opts: ["He is an honest boy.", "He is a honest boy.", "He is a onest boy."], ans: 0, why: "The h in honest is silent, so the word starts with the vowel sound “on”. We use an." }
    ],
    build: ["She ate an orange on a hot day.", "An elephant and a monkey played."],
    say: ["An owl sat on a branch.", "I saw an ant and a bee."]
  },
  {
    id: 11, kind: "grammar", title: "Then It Happened", emoji: "⏪", theme: "Grammar Quest",
    intro: "Stories are told in the past. Let’s learn how verbs change when something already happened!",
    badge: { icon: "⏪", name: "Past Pro" },
    tip: "Words like yesterday, last week and ago tell you the verb must be in the past.",
    warm: [["go", "travel"], ["ran", "sprinted"], ["ate", "munched"], ["saw", "spotted"]],
    rules: [
      { t: "Most verbs add -ed in the past", ex: "Yesterday we played cricket.", emoji: "🏏" },
      { t: "Some verbs change completely (irregular)", ex: "go → went, eat → ate, see → saw, run → ran", emoji: "🔀" },
      { t: "Clue words: yesterday, last night, ago", ex: "Last Sunday, we visited Nani.", emoji: "🕰️" }
    ],
    gaps: [
      { s: "Yesterday, we ___ to the market.", opts: ["go", "went", "goed"], ans: 1, why: "Go is irregular. The past tense is went." },
      { s: "Last night, Dad ___ a delicious dal.", opts: ["cooked", "cook", "cooking"], ans: 0, why: "Last night is in the past, so cook becomes cooked." },
      { s: "She ___ her breakfast an hour ago.", opts: ["eated", "ate", "eat"], ans: 1, why: "Eat is irregular. The past tense is ate." },
      { s: "We ___ a rainbow after the rain.", opts: ["saw", "seed", "see"], ans: 0, why: "See is irregular. The past tense is saw." }
    ],
    spot: [
      { q: "Which sentence is correct?", opts: ["Yesterday I runned fast.", "Yesterday I ran fast.", "Yesterday I run fast."], ans: 1, why: "Run is irregular. The past tense is ran." },
      { q: "Which sentence is correct?", opts: ["Last week, we visit the fort.", "Last week, we visiting the fort.", "Last week, we visited the fort."], ans: 2, why: "Last week is in the past, so visit becomes visited." }
    ],
    build: ["Yesterday we went to the beach.", "She ate a mango and smiled."],
    say: ["We played cricket last Sunday.", "I saw a peacock yesterday."]
  },
  {
    id: 16, kind: "grammar", title: "Like a Cheetah", emoji: "🐆", theme: "Grammar Quest",
    intro: "Writers compare things to make pictures in your mind. That trick is called a simile. Let’s try it!",
    badge: { icon: "🐆", name: "Simile Star" },
    tip: "A simile compares two different things using “like” or “as … as”.",
    warm: [["fast", "quick"], ["bright", "shiny"], ["tall", "high"], ["soft", "smooth"]],
    rules: [
      { t: "A simile compares using like", ex: "The runner moved like a cheetah.", emoji: "🐆" },
      { t: "Or it compares using as … as", ex: "The pillow was as soft as a cloud.", emoji: "☁️" },
      { t: "Pick a comparison that paints a picture", ex: "Her laughter was like tinkling bells.", emoji: "🔔" }
    ],
    gaps: [
      { s: "The night sky was as dark as ___.", opts: ["a bowl of curd", "black ink", "a sunny day"], ans: 1, why: "Black ink is very dark, so it makes a clear picture." },
      { s: "Dev was as quiet as a ___.", opts: ["drum", "mouse", "firework"], ans: 1, why: "A mouse is very quiet, so the comparison works." },
      { s: "The baby’s cheeks were ___ ripe tomatoes.", opts: ["like", "as"], ans: 0, why: "We say “like ripe tomatoes”. “As” needs a pair: as red as." },
      { s: "The kitten was as ___ as a feather.", opts: ["heavy", "light", "loud"], ans: 1, why: "A feather is very light, so light fits." }
    ],
    spot: [
      { q: "Which sentence is a simile?", opts: ["The sun is a golden coin.", "The sun shone like a golden coin.", "The sun is hot."], ans: 1, why: "A simile uses “like” or “as” to compare. This one uses like." },
      { q: "Which simile makes the best picture of a very fast bus?", opts: ["The bus was as fast as a snail.", "The bus raced like a rocket.", "The bus was as slow as a tortoise."], ans: 1, why: "A rocket is very fast, so it paints the best picture." }
    ],
    build: ["The cat was as quiet as a shadow.", "He ran like the wind."],
    say: ["She was as busy as a bee.", "The stars twinkled like diamonds."]
  },
  {
    id: 20, kind: "grammar", title: "Prefix Power", emoji: "🧲", theme: "Grammar Quest",
    intro: "Tiny word-parts at the front of a word can change its meaning completely. Let’s meet three super prefixes!",
    badge: { icon: "🧲", name: "Prefix Pro" },
    tip: "A prefix is a small part added to the start of a word. It changes the meaning.",
    warm: [["happy", "glad"], ["lock", "fasten"], ["fair", "just"], ["visible", "seen"]],
    rules: [
      { t: "un- means “not” or “the opposite”", ex: "happy → unhappy, lock → unlock", emoji: "🔓" },
      { t: "re- means “again”", ex: "write → rewrite, play → replay", emoji: "🔁" },
      { t: "dis- means “not” or “the opposite of”", ex: "agree → disagree, appear → disappear", emoji: "💨" }
    ],
    gaps: [
      { s: "The kite was stuck, so the boy had to ___ the knot.", opts: ["untie", "retie", "distie"], ans: 0, why: "Un- reverses tying, so untie means to undo the knot." },
      { s: "My drawing was messy, so I had to ___ it.", opts: ["undraw", "redraw", "disdraw"], ans: 1, why: "Re- means again, so redraw means to draw it again." },
      { s: "The magician made the coin ___.", opts: ["disappear", "reappear", "unappear"], ans: 0, why: "Dis- means opposite of, so disappear is the opposite of appear." },
      { s: "It is ___ to leave a bad mess for others.", opts: ["unkind", "rekind", "diskind"], ans: 0, why: "Un- means not, so unkind means not kind." }
    ],
    spot: [
      { q: "Which word means “to read again”?", opts: ["unread", "reread", "disread"], ans: 1, why: "Re- means again, so reread means to read again." },
      { q: "Which word means the opposite of “like”?", opts: ["unlike", "relike", "dislike"], ans: 2, why: "Dislike is the opposite of like. (Unlike means “not similar”.)" }
    ],
    build: ["Please retell the story again.", "I disagree, but I respect you."],
    say: ["The magician made the card disappear.", "Please unlock the door and replay the song."]
  },
  {
    id: 21, kind: "grammar", title: "Suffix Magic", emoji: "🪄", theme: "Grammar Quest",
    intro: "Tiny word-parts at the END of a word can change its job and its meaning. Let’s learn four magic endings!",
    badge: { icon: "🪄", name: "Suffix Sorcerer" },
    tip: "A suffix is a small part added to the end of a word.",
    warm: [["care", "mind"], ["hope", "wish"], ["slow", "gentle"], ["teach", "train"]],
    rules: [
      { t: "-ful means “full of”", ex: "care → careful, joy → joyful", emoji: "🙂" },
      { t: "-less means “without”", ex: "care → careless, hope → hopeless", emoji: "🚫" },
      { t: "-ly tells us how something is done", ex: "slow → slowly, quick → quickly", emoji: "🐢" },
      { t: "-er often means “a person who”", ex: "teach → teacher, paint → painter", emoji: "🎨" }
    ],
    gaps: [
      { s: "The ___ boy crossed the road with great care.", opts: ["careful", "careless", "carefully"], ans: 0, why: "Careful means full of care. It describes the boy." },
      { s: "The kitten walked ___ across the shelf.", opts: ["quiet", "quietly", "quieter"], ans: 1, why: "-ly tells us how the kitten walked, so we write quietly." },
      { s: "A ___ is a person who paints.", opts: ["paintful", "painter", "paintless"], ans: 1, why: "-er means a person who. A painter paints." },
      { s: "The room was ___, with not one single sound.", opts: ["noisy", "soundless", "soundful"], ans: 1, why: "-less means without, so soundless means without sound." }
    ],
    spot: [
      { q: "Which word means “without any fear”?", opts: ["fearful", "fearless", "fearly"], ans: 1, why: "-less means without, so fearless means without fear." },
      { q: "Which sentence is correct?", opts: ["She sang beautiful.", "She sang beautifully.", "She sang beautifuller."], ans: 1, why: "We need -ly to say how she sang: beautifully." }
    ],
    build: ["The painter worked very carefully.", "She is a joyful and helpful girl."],
    say: ["The helpful teacher spoke slowly.", "The fearless firefighter acted quickly."]
  },
  {
    id: 23, kind: "grammar", title: "Funny Sayings", emoji: "🌧️", theme: "Grammar Quest",
    intro: "Some sayings don’t mean what the words say. “It’s raining cats and dogs” has no cats at all! Let’s decode idioms.",
    badge: { icon: "🌧️", name: "Idiom Interpreter" },
    tip: "An idiom is a saying whose meaning is different from its words. Think about the picture, then the real meaning.",
    warm: [["easy", "simple"], ["rain", "shower"], ["ill", "sick"], ["rare", "unusual"]],
    rules: [
      { t: "A piece of cake = very easy", ex: "The quiz was a piece of cake.", emoji: "🍰" },
      { t: "Under the weather = feeling a little ill", ex: "Dad stayed home because he was under the weather.", emoji: "🤒" },
      { t: "Once in a blue moon = very rarely", ex: "We eat out once in a blue moon.", emoji: "🌙" },
      { t: "Break the ice = start a friendly chat", ex: "A joke helped to break the ice.", emoji: "🧊" }
    ],
    gaps: [
      { s: "“The maths test was a piece of cake.” This means the test was ___.", opts: ["very easy", "very sweet", "very hard"], ans: 0, why: "A piece of cake means something is very easy." },
      { s: "“I’m feeling under the weather.” This means I feel ___.", opts: ["a bit ill", "very wet", "very happy"], ans: 0, why: "Under the weather means feeling a little unwell." },
      { s: "“It rains here once in a blue moon.” This means it rains ___.", opts: ["every day", "very rarely", "only at night"], ans: 1, why: "Once in a blue moon means very rarely." },
      { s: "“She told a joke to break the ice.” This means she ___.", opts: ["broke a block of ice", "made everyone relaxed and chatty", "got very cold"], ans: 1, why: "Breaking the ice means starting a friendly conversation." }
    ],
    spot: [
      { q: "Which saying means “it is raining very heavily”?", opts: ["It’s raining cats and dogs.", "It’s a piece of cake.", "Break the ice."], ans: 0, why: "Raining cats and dogs means raining very hard. (No animals fall!)" },
      { q: "Which sentence uses “once in a blue moon” correctly?", opts: ["I have breakfast once in a blue moon, every morning.", "I see my cousin from Canada once in a blue moon.", "Once in a blue moon, the moon is made of cheese."], ans: 1, why: "It describes something that happens very rarely, like a visit from far away." }
    ],
    build: ["The quiz was a piece of cake.", "He felt a little under the weather."],
    say: ["It’s raining cats and dogs outside.", "A smile can break the ice."]
  },
  {
    id: 25, kind: "grammar", title: "Paragraph Power", emoji: "📄", theme: "Grammar Quest",
    intro: "A paragraph is like a sandwich: a top slice, a tasty middle and a bottom slice. Let’s build great ones!",
    badge: { icon: "📄", name: "Paragraph Pro" },
    tip: "Every sentence in a paragraph must help the main idea.",
    warm: [["begin", "start"], ["finish", "end"], ["idea", "thought"], ["main", "chief"]],
    rules: [
      { t: "Start with a topic sentence", ex: "Elephants are amazing animals.", emoji: "🥪" },
      { t: "Add details in the middle", ex: "They are huge, clever and live in families.", emoji: "🧀" },
      { t: "End with a closing sentence", ex: "That is why we must protect them.", emoji: "🍞" }
    ],
    gaps: [
      { s: "___ It has eight arms, three hearts and can change colour in a flash.", opts: ["The octopus is a very unusual animal.", "I like pizza on Fridays.", "Rain is wet."], ans: 0, why: "The topic sentence tells the main idea, and the details that follow all match it." },
      { s: "My dog loves walks. He loves chasing balls. ___", opts: ["He is the happiest when he is playing outside.", "Tomorrow is a Monday.", "I saw a train."], ans: 0, why: "A closing sentence wraps up the main idea about the dog being happy." },
      { s: "Tea is a popular drink in India. ___ It is served in many homes every morning.", opts: ["Many people have it with biscuits.", "Spaceships are very fast.", "My bag is blue."], ans: 0, why: "Each detail should stay on the topic, which is tea." },
      { s: "Monsoon is my favourite season. ___ I love the smell of wet earth.", opts: ["The cool rain makes everything feel fresh.", "Cricket is played on a pitch.", "Dogs have four legs."], ans: 0, why: "The detail should support the topic, which is the monsoon." }
    ],
    spot: [
      { q: "Which sentence does NOT belong in a paragraph about the beach?", opts: ["The waves splash on the sand.", "We built a sandcastle.", "My maths book has 200 pages."], ans: 2, why: "The maths book has nothing to do with the beach, so it doesn’t belong." },
      { q: "Which is the best topic sentence for a paragraph about a school sports day?", opts: ["Sports day was the most exciting day of the year.", "I like toast.", "The bell rang."], ans: 0, why: "A topic sentence tells the main idea of the whole paragraph." }
    ],
    build: ["Sports day was an exciting day.", "That is why I love the monsoon."],
    say: ["Dogs are loyal and loving pets.", "That is why I love my school."]
  },
  {
    id: 26, kind: "grammar", title: "Strong Beginnings", emoji: "🎣", theme: "Grammar Quest",
    intro: "The first line of a story is a fishing hook. A good one makes your reader want to keep reading!",
    badge: { icon: "🎣", name: "Story Hooker" },
    tip: "Ask yourself: does this first line make me curious?",
    warm: [["open", "begin"], ["catch", "grab"], ["curious", "eager"], ["end", "finish"]],
    rules: [
      { t: "Start with action or a surprise", ex: "The door slammed shut by itself.", emoji: "💥" },
      { t: "Start with a question that makes readers curious", ex: "Have you ever heard a tree whisper?", emoji: "❓" },
      { t: "Avoid a boring start", ex: "Not: “This story is about a girl.”", emoji: "🥱" }
    ],
    gaps: [
      { s: "Which opening hooks you best? ___", opts: ["Suddenly, the lights went out in the whole school.", "This is a story about school.", "School is a place."], ans: 0, why: "A sudden surprise makes you want to know what happens next." },
      { s: "Which opening is a curious question? ___", opts: ["What would you do if your dog started talking?", "My dog is brown.", "I have a dog."], ans: 0, why: "A curious question pulls the reader in." },
      { s: "A story should end with a ___ ending.", opts: ["satisfying", "missing", "blank"], ans: 0, why: "A satisfying ending finishes the story so the reader feels happy and complete." },
      { s: "To end a story, the character might ___.", opts: ["learn something important", "disappear from the page", "start another story"], ans: 0, why: "Learning something gives the story a meaningful ending." }
    ],
    spot: [
      { q: "Which is the better opening line?", opts: ["Once there was a boy.", "The moment Arjun opened the old trunk, a golden light poured out."], ans: 1, why: "It gives action and a mystery. You want to read on!" },
      { q: "Which is the better ending line?", opts: ["And that is the end.", "From that day on, Arjun kept the secret, smiling every time he saw the moon."], ans: 1, why: "It tells us what happened next and gives a warm feeling." }
    ],
    build: ["The door opened all by itself.", "From then on, she was never afraid."],
    say: ["Have you ever heard a tree whisper?", "Suddenly, everything went dark."]
  },
  {
    id: 29, kind: "grammar", title: "Talking in Stories", emoji: "🗣️", theme: "Grammar Quest",
    intro: "Characters need to talk! Let’s learn the punctuation that shows exactly what someone says.",
    badge: { icon: "🗣️", name: "Quote Master" },
    tip: "Spoken words go inside speech marks, and a comma or end mark goes just before the closing mark.",
    warm: [["say", "speak"], ["ask", "inquire"], ["reply", "answer"], ["shout", "call"]],
    rules: [
      { t: "Put the spoken words inside speech marks", ex: "“I’m hungry,” said Tia.", emoji: "💬" },
      { t: "Use a comma, ?, or ! before the closing marks", ex: "“Where are you going?” asked Dad.", emoji: "❓" },
      { t: "Start spoken words with a capital letter", ex: "Meera said, “Let’s go to the park.”", emoji: "🔠" }
    ],
    gaps: [
      { s: "___ said Tia.", opts: ["“I’m hungry,”", "“I’m hungry”,", "I’m hungry,"], ans: 0, why: "The comma goes inside the speech marks, right after the spoken words." },
      { s: "Dad asked, ___", opts: ["“Where are you going?”", "“where are you going?”", "Where are you going?”"], ans: 0, why: "The spoken words start with a capital letter and sit inside speech marks." },
      { s: "Ravi shouted, ___", opts: ["“Catch the ball!”", "“Catch the ball”!", "Catch the ball!”"], ans: 0, why: "The exclamation mark goes inside the speech marks." },
      { s: "___ replied Nani with a smile.", opts: ["“Yes, dear,”", "“Yes dear”,", "Yes, dear,"], ans: 0, why: "A comma goes inside the speech marks before the speaker is named." }
    ],
    spot: [
      { q: "Which sentence is punctuated correctly?", opts: ["Meera said, “Let’s go to the park.”", "Meera said “lets go to the park”.", "Meera said, “let’s go to the park”."], ans: 0, why: "A comma before the speech, a capital letter to start it, and the full stop inside the marks." },
      { q: "Which sentence is punctuated correctly?", opts: ["“Do you like mangoes”? asked Dev.", "“Do you like mangoes?” asked Dev.", "Do you like mangoes? asked Dev."], ans: 1, why: "The question mark goes inside the speech marks." }
    ],
    build: ["“Let’s play,” said Meera happily.", "Dad asked, “Are you ready?”"],
    say: ["“I’m so excited!” said Tia.", "“Where are we going?” asked Dev."]
  }
];

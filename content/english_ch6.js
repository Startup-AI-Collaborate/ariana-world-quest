"use strict";
const { w } = require("./helpers");
const q = (t, opts, ans, why) => ({ q: t, opts, ans, why });
const g = (s, opts, ans, why) => ({ s, opts, ans, why });
const r = (t, ex, emoji) => ({ t, ex, emoji });
/* Chapter 6, Reading Detective, and Chapter 7, Tricky Twins (lessons 31 to 41).
   "passage" is a page-long reading with four questions. "label" is the kind of lesson shown in the lesson list. */
module.exports = [
  {
    id: 31, kind: "words", label: "Reading", title: "The Lost Kite", emoji: "🪁", theme: "Word Quest",
    intro: "Welcome to Level 2! Now you read whole stories. Learn four words first, then find the main idea.",
    badge: { icon: "🪁", name: "Kite Chaser" },
    warm: [["fly", "glide"], ["search", "hunt"], ["high", "tall"], ["rope", "cord"]],
    say: [2, 3],
    words: [
      w("soar", "SOR", "It sounds just like “sore”. The “a” is silent.", "to fly high in the air", "🦅",
        "Zoya let out the string and watched her red kite soar above the rooftops.",
        "Eagles spread their wings and ___ high above the hills.",
        ["Which of these can soar?", ["A tortoise", "An eagle", "A bicycle"], 1, "Yes! Eagles fly high in the sky without even flapping."],
        [["The paper plane began to soar over the playground.", "Kites soar when the wind is strong.", "The heavy rock began to soar and stayed at the bottom of the well."], 2, "Ha! A rock at the bottom of a well isn’t flying high."],
        ["Watch the kite", "I wish I could", "On windy days, birds"], ["over the rooftops.", "above the clouds.", "high in the sky."]),
      w("tangled", "TANG-guld", "Two parts: TANG-guld.", "twisted together in a messy knot", "🧶",
        "Then the wind dropped, and the string got tangled in a tall neem tree.",
        "My earphones were so ___ that it took me ten minutes to undo the knots.",
        ["Which is most likely to get tangled?", ["A long ball of wool", "A steel plate", "A glass of water"], 0, "Yes! Long, thin things twist into knots easily."],
        [["Her tangled hair was hard to comb.", "The tangled wires were perfectly straight and neat.", "The kitten sat in a pile of tangled wool."], 1, "Ha! Tangled things are twisted, not straight and neat."],
        ["The", "Her", "That"], ["string was full of knots.", "hair needed a good comb.", "net lay on the beach."]),
      w("glimpse", "GLIMPS", "One beat. The final “e” is silent.", "a very quick look at something", "👀",
        "Zoya caught a glimpse of red between the leaves, and then it was gone.",
        "We got only a ___ of the tiger before it slipped into the tall grass.",
        ["If you get a glimpse of a train, you…", ["ride it all day", "see it for just a moment", "draw every part of it"], 1, "Yes! A glimpse is over in a moment."],
        [["I caught a glimpse of the moon behind the clouds.", "She took a glimpse that lasted for five long hours.", "We had a glimpse of the sea from the train."], 1, "Ha! A glimpse is very quick. It can’t last five hours."],
        ["We caught a", "I had a quick", "She got a"], ["of the sea from the bus.", "of a deer in the forest.", "of the cake before the party."]),
      w("determined", "di-TUR-mind", "Three parts: di-TUR-mind. It ends like “mind” with a short i.", "sure you will do something and not ready to give up", "💪",
        "She was determined to get her kite back, whatever it took.",
        "Even after falling twice, the ___ skater got up and finished the race.",
        ["What does a determined person do when something is hard?", ["Keeps trying", "Goes home at once", "Falls asleep"], 0, "Yes! Determined people don’t give up easily."],
        [["The determined climber reached the top at last.", "Ravi was determined to win, so he practised every day.", "The determined girl gave up before she even began."], 2, "Ha! Giving up before you begin is the opposite of determined."],
        ["The", "One", "Our"], ["girl tried again and again.", "team never gave up.", "runner finished the race in the rain."])
    ],
    passage: { title: "The Lost Kite", emoji: "🪁",
      text: [
        "On the morning of the kite festival, Zoya ran up to the roof with her red kite. Her grandfather had made it from thin paper and bamboo. “This one will soar,” he had told her, and it did. It climbed higher and higher until it was only a red dot in the sky.",
        "Then, all at once, the wind dropped. The kite dipped and slid sideways, and its string got tangled in the old neem tree behind the post office. By the time Zoya reached the tree, she could not see it at all.",
        "Her cousin Imran shrugged. “It’s only a kite. Buy a new one.” But Zoya was determined. She walked slowly round the tree and looked up from every side. On her third time round, she caught a glimpse of red between the leaves.",
        "The branch was too high to climb. So Zoya asked the postman for his long umbrella, and she asked Imran to stand on the wall. He hooked the string with the handle and pulled gently. Down came the kite, with one small tear in its wing.",
        "That evening, Grandfather mended it with a patch of yellow paper. “Now it is even better,” he said. “Everyone will know it is the kite that came back.”"
      ],
      quiz: [
        q("What is this story mostly about?", ["How to make a kite from bamboo", "A girl who doesn’t give up on her kite", "A postman who loses his umbrella"], 1, "Yes! That is the main idea. The other things are small details."),
        q("Why could Zoya’s kite not stay in the air?", ["The wind dropped", "The string snapped", "A bird pecked it"], 0, "Right! The wind dropped, so the kite dipped into the tree."),
        q("How did they get the kite down?", ["They cut the tree", "They waited for the wind", "They used an umbrella to hook the string"], 2, "Yes! Imran hooked the string with the handle of the umbrella."),
        q("Which would be the best new title for the story?", ["The Kite That Came Back", "My Day at the Post Office", "All About Neem Trees"], 0, "Right! A good title points to the main idea.")
      ] }
  },
  {
    id: 32, kind: "words", label: "Reading", title: "Who Took the Mango?", emoji: "🥭", theme: "Word Quest",
    intro: "A mango is missing! Good readers work like detectives. They put clues together, even when the story doesn’t tell them.",
    badge: { icon: "🔍", name: "Clue Finder" },
    warm: [["clue", "hint"], ["thief", "robber"], ["find", "discover"], ["hide", "cover"]],
    say: [0, 1],
    words: [
      w("suspicious", "suh-SPISH-us", "The “ci” sounds like “sh”: suh-SPISH-us.", "feeling that someone has done something wrong, or looking as if they have", "🤨",
        "Farhan felt suspicious when his brother would not look at him.",
        "The guard became ___ when the man kept hiding his bag.",
        ["Which would make you suspicious?", ["A friend who says good morning", "A stranger trying all the car doors", "A cat asleep in the sun"], 1, "Yes! Someone trying every car door may be up to something."],
        [["The suspicious shopkeeper kept an eye on the boy with bulging pockets.", "I got suspicious when the biscuits kept vanishing.", "She was so suspicious of him that she trusted every word he said."], 2, "Ha! If you are suspicious of someone, you don’t trust them."],
        ["The", "A", "One"], ["noise came from the empty room.", "smile spread over his face.", "van stood outside all day."]),
      w("evidence", "EV-i-duns", "Stress the start: EV-i-duns.", "things you see or find that show what really happened", "🔎",
        "He looked for evidence and found sticky yellow drops on the floor.",
        "Muddy footprints were the only ___ that someone had come in.",
        ["Which is evidence that it rained last night?", ["Puddles on the road", "A sunny drawing", "A new umbrella in a shop"], 0, "Yes! Puddles show you that it really rained."],
        [["The detective collected evidence in a small bag.", "Crumbs on his shirt were evidence that he ate the cake.", "There was no trace of anything at all, so they had plenty of evidence."], 2, "Ha! No trace of anything means no evidence."],
        ["We found", "The detective needs", "There was clear"], ["that a cat had been there.", "to solve the case.", "of a very hungry thief."]),
      w("puzzled", "PUZ-uld", "Say it like “puzzle” with a d: PUZ-uld.", "confused because you can’t understand something", "🤔",
        "Farhan was puzzled, because the window was locked from the inside.",
        "Meera looked ___ because she could not understand the map at all.",
        ["When might you feel puzzled?", ["When you know the answer", "When a riddle makes no sense", "When you eat your lunch"], 1, "Yes! You feel puzzled when something is hard to understand."],
        [["The puzzled tourist turned the map upside down.", "He understood everything perfectly, so he was puzzled.", "Dad looked puzzled when the lights went on by themselves."], 1, "Ha! If you understand everything, you aren’t puzzled."],
        ["The", "My", "One"], ["boy scratched his head.", "teacher read the note twice.", "dog stared at the mirror."]),
      w("reveal", "ri-VEEL", "Push the second part: ri-VEEL.", "to show or tell something that was hidden", "🎭",
        "At last he lifted the basket to reveal the real thief.",
        "The magician pulled away the cloth to ___ a white rabbit.",
        ["If you reveal a secret, you…", ["keep it safe", "forget it", "tell it"], 2, "Yes! Revealing a secret means letting other people know it."],
        [["She opened her hand to reveal a tiny shell.", "He revealed the present by hiding it so well that nobody ever saw it.", "The last page will reveal the answer."], 1, "Ha! Hiding something isn’t revealing it."],
        ["Please don’t", "The last page will", "I can’t wait to"], ["the ending.", "the secret.", "who did it."])
    ],
    passage: { title: "Who Took the Mango?", emoji: "🥭",
      text: [
        "Nani had kept the last mango of summer on the kitchen table, in a blue bowl. At four o’clock it was there. At half past four, the bowl was empty.",
        "Farhan decided to be the detective. First he checked the window. It was locked from the inside, and that left him puzzled. Then he looked at his little brother Kabir, who was sitting very quietly in the corner. That was suspicious. Kabir was never quiet.",
        "“Show me your hands,” said Farhan. Kabir held them out. They were perfectly clean and dry, and so was his white shirt.",
        "Farhan went back to look for more evidence. On the floor he found three sticky yellow drops. They led out of the kitchen, along the wall and behind the big rice basket. On the edge of the basket hung a few short, grey hairs.",
        "Just then, something behind the basket went “chrrr”. Farhan smiled. He moved the basket slowly to reveal a small, round face covered in mango juice. It had a long, bushy tail and three dark stripes down its back. “Nani!” he called. “Come and meet the thief. And I think I owe Kabir a sorry.”"
      ],
      quiz: [
        q("Who took the mango?", ["Kabir", "A squirrel", "Nani"], 1, "Yes! The story never says “squirrel”. You worked it out from the bushy tail and the stripes."),
        q("How could Farhan tell that Kabir had not eaten it?", ["His hands and shirt were clean", "Kabir was fast asleep", "Kabir hates mangoes"], 0, "Right! A mango is juicy, so clean hands were a good clue."),
        q("What did the yellow drops tell Farhan?", ["That it had rained", "That someone had spilt paint", "Which way the thief went"], 2, "Yes! They made a trail to the basket."),
        q("Why does Farhan owe Kabir a sorry?", ["He ate Kabir’s lunch", "He thought Kabir was the thief", "He broke the blue bowl"], 1, "Right! He was suspicious of Kabir, but Kabir had done nothing.")
      ] }
  },
  {
    id: 33, kind: "grammar", label: "Reading", title: "Letters from Nani", emoji: "✉️", theme: "Reading Quest",
    intro: "Stories don’t always tell things in order. Let’s find out what really happened first, next and last!",
    badge: { icon: "✉️", name: "Time Tracker" },
    tip: "Look for time words such as first, before, after, then and finally. They tell you the real order.",
    warm: [["first", "earliest"], ["last", "final"], ["next", "following"], ["letter", "note"]],
    rules: [
      r("Time words show the order", "First we packed, then we left, and finally we slept.", "🕐"),
      r("After = the other thing came first", "After it rained, we went out. (The rain came first.)", "🌦️"),
      r("Before = this thing came first", "Before we ate, we washed our hands. (Washing came first.)", "🧼")
    ],
    gaps: [
      g("___ I finished my homework, I went out to play. (Homework came first.)", ["After", "Before"], 0, "Homework came first and play came second, so we use After."),
      g("Brush your teeth ___ you go to bed.", ["finally", "before", "after"], 1, "Brushing comes first, then bed. So we brush before bed."),
      g("First peel the banana, ___ slice it.", ["first", "before", "then"], 2, "Then tells us the next step."),
      g("We searched every room. ___, we found the cat in the cupboard.", ["Finally", "First", "Before"], 0, "Finally shows the last thing, after a long search.")
    ],
    spot: [
      q("“Before the bus came, Tia bought a samosa.” What happened first?", ["The bus came", "Tia bought a samosa", "Both at the same time"], 1, "Before the bus came, she had already bought it. So the samosa came first."),
      q("Which list is in the right order?", ["Eat the cake, bake the cake, mix the cake", "Bake the cake, mix the cake, eat the cake", "Mix the cake, bake the cake, eat the cake"], 2, "First you mix, then you bake, and finally you eat!")
    ],
    build: ["After lunch, we walked to the river.", "First we packed, then we locked the door."],
    say: ["Finally, the train reached the station.", "Before we left, Nani gave us sweets."],
    passage: { title: "Nani’s Letter", emoji: "✉️",
      text: [
        "Dear Anya, You asked me to tell you about the day I learned to swim. I was ten, just a little younger than you are now.",
        "By sunset that day I could swim right across the village pond. But the morning did not begin well! Before breakfast, my brother had told everyone that I was scared of water. It was true, and that made me even more cross.",
        "So after breakfast I marched to the pond by myself. My aunt was already there, washing clothes. She did not laugh at me. First she showed me how to float on my back. Then she held my hands while I kicked. I swallowed a lot of pond water, and two frogs, I think.",
        "At noon we stopped to eat rotis and pickle under the banyan tree. After that my aunt let go of my hands, and I did not even notice! I was swimming.",
        "My brother came to call us for tea. He stood there with his mouth open. Since that day, he has never once called me scared. Your loving Nani. P.S. I did not really swallow any frogs."
      ],
      quiz: [
        q("What happened first that day?", ["Nani swam across the pond", "Her brother told everyone she was scared", "They ate rotis and pickle"], 1, "Yes! That was before breakfast, even though the letter tells the ending early."),
        q("What did her aunt teach her first?", ["To float on her back", "To dive", "To kick"], 0, "Right! “First she showed me how to float.”"),
        q("When did her aunt let go of her hands?", ["Before breakfast", "At sunset", "After they had eaten"], 2, "Yes! “After that” means after the rotis and pickle."),
        q("Why did her brother stand with his mouth open?", ["He saw a frog", "He was surprised that she could swim", "He was hungry"], 1, "Right! In the morning she couldn’t swim, and by tea time she could.")
      ] }
  },
  {
    id: 34, kind: "grammar", label: "Reading", title: "Fact or Opinion?", emoji: "⚖️", theme: "Reading Quest",
    intro: "Some sentences can be checked. Others are just what somebody thinks. A sharp reader can tell them apart!",
    badge: { icon: "⚖️", name: "Fact Checker" },
    tip: "Ask yourself: could I check this in a book, or by measuring or counting? If yes, it is a fact.",
    warm: [["true", "correct"], ["think", "believe"], ["check", "test"], ["best", "finest"]],
    rules: [
      r("A fact can be checked", "Goa is on the Arabian Sea.", "✅"),
      r("An opinion is what someone thinks or feels", "Goa is the nicest place for a holiday.", "💭"),
      r("Opinion clues: best, worst, should, I think", "I think mangoes are the best fruit.", "🕵️")
    ],
    gaps: [
      g("“A week has seven days.” This is ___.", ["a fact", "an opinion"], 0, "You can check it on any calendar, so it is a fact."),
      g("“Rainy days are boring.” This is ___.", ["a fact", "an opinion"], 1, "Some people love rainy days! It is what someone feels."),
      g("“___ this is the funniest film ever.” Which words show that it is an opinion?", ["In 2020", "I think", "On Monday"], 1, "“I think” tells you that an opinion is coming."),
      g("“The film is two hours long.” You can check this with a ___, so it is a fact.", ["friend’s feeling", "clock", "poem"], 1, "A clock can measure it, so it is a fact.")
    ],
    spot: [
      q("Which sentence is a fact?", ["Cricket is more fun than football.", "Everybody should learn to dance.", "A cricket team has eleven players."], 2, "You can count the players. The other two are opinions."),
      q("Which sentence is an opinion?", ["Mumbai is the prettiest city in India.", "Mumbai is on the Arabian Sea.", "Mumbai is the capital of Maharashtra."], 0, "“Prettiest” is what someone thinks. Other people may choose another city.")
    ],
    build: ["A fact can be checked in a book.", "I think the red kite looks better."],
    say: ["That is a fact, because we can check it.", "In my opinion, the beach is best at sunset."],
    passage: { title: "Two Reviews of One Café", emoji: "☕",
      text: [
        "Two people went to the new Banyan Café last week. Each of them wrote about it on the notice board.",
        "Review 1, by Mr Shetty: “The Banyan Café opened on 3 June. It has twelve tables, and four of them are in the garden. A plate of idli costs ₹40 and a filter coffee costs ₹25. I waited ten minutes for my food. The café closes at nine in the evening.”",
        "Review 2, by Miss D’Souza: “What a wonderful place! The garden is the loveliest spot in the whole town. The idlis are softer than clouds, and the coffee is the best I have ever tasted. The music is a little too loud. Everyone should go there on Sunday. It closes at nine.”",
        "Now imagine that you want to take your family to the café. Mr Shetty tells you what it costs and when to go. Miss D’Souza tells you how it feels to be there. Both are useful, but in different ways.",
        "A careful reader asks one question about every sentence: can I check this?"
      ],
      quiz: [
        q("Which review has mostly facts?", ["Mr Shetty’s", "Miss D’Souza’s", "Neither of them"], 0, "Yes! Dates, prices and numbers can all be checked."),
        q("Which of these is an opinion?", ["Four tables are in the garden.", "The café closes at nine.", "The garden is the loveliest spot in town."], 2, "Right! “Loveliest” is what Miss D’Souza feels."),
        q("Which fact is in both reviews?", ["The price of the idli", "The closing time", "The number of tables"], 1, "Yes! Both say that the café closes at nine."),
        q("You have only ₹100. Whose review helps you plan?", ["Mr Shetty’s, because he gives the prices", "Miss D’Souza’s, because she liked it", "Neither, because it is a café"], 0, "Right! Facts such as prices help you plan.")
      ] }
  },
  {
    id: 35, kind: "grammar", label: "Reading", title: "Read the Notice", emoji: "📌", theme: "Reading Quest",
    intro: "Notices, timetables and labels are all around us. You don’t need to read every word. You need to find the right one!",
    badge: { icon: "📌", name: "Notice Navigator" },
    tip: "Decide what you want to know first. Then hunt for just that: a day, a time, a price or a warning.",
    warm: [["notice", "sign"], ["shut", "closed"], ["free", "no cost"], ["near", "close"]],
    rules: [
      r("Know your question before you read", "What time does the library open on Saturday?", "❓"),
      r("Headings and bold words show you where to look", "OPENING HOURS, PRICES, HOW TO USE", "🔠"),
      r("Read the small print: only, except, must, not", "Open every day except Monday.", "🔍")
    ],
    gaps: [
      g("“Open every day except Monday.” On Monday the museum is ___.", ["open", "closed"], 1, "Except means “but not”. So it is not open on Monday."),
      g("“Children under 5 travel free.” A ticket for a baby costs ___.", ["half price", "₹5", "nothing"], 2, "A baby is under 5, so the ticket is free."),
      g("“Shake well before use.” You should shake the bottle ___.", ["before you use it", "after you use it", "only on Sundays"], 0, "Before use means first shake, then use."),
      g("“Bags must be left at the gate.” You ___ take your bag inside.", ["may", "may not", "should"], 1, "Must be left at the gate means bags are not allowed inside.")
    ],
    spot: [
      q("A label says “Keep in a cool, dry place.” Where is best?", ["Beside the stove", "In a kitchen cupboard", "In the bathroom"], 1, "A cupboard is cool and dry. A stove is hot, and a bathroom is damp."),
      q("“Last entry 5:30 pm. We close at 6:00 pm.” You come at 5:45. What happens?", ["You can’t go in", "You can go in for 15 minutes", "You can stay until 7:00"], 0, "Last entry was at 5:30, so you are too late, even though it is still open.")
    ],
    build: ["The museum is open every day except Monday.", "Please read the label before you use it."],
    say: ["Last entry is at half past five.", "Children under five travel free."],
    passage: { title: "On the Notice Board", emoji: "📌",
      text: [
        "SUNRISE PUBLIC LIBRARY. Opening hours: Tuesday to Friday, 10 am to 6 pm. Saturday, 9 am to 1 pm. Closed on Sunday and Monday.",
        "STORY CLUB. For readers aged 9 to 12. Every Saturday at 10 am in the Blue Room. It is free, but there are only 20 places. Write your name on the list at the front desk by Thursday.",
        "BORROWING. You may take home four books for two weeks. Comics must be read in the library. If a book is late, tell us and we will give you one more week.",
        "BUS 14 stops outside the library. On weekdays it comes at 9:40, 10:40, 2:15 and 4:15. On Saturday it comes at 8:45 and 9:45 only.",
        "PLEASE REMEMBER. Water bottles are welcome, but food is not. Phones must be silent. Our cat, Comma, is friendly, but please do not feed her."
      ],
      quiz: [
        q("When can you go to the library on Saturday?", ["10 am to 6 pm", "9 am to 1 pm", "It is closed"], 1, "Yes! Saturday has its own, shorter hours."),
        q("You want to join the Story Club this week. When must you write your name?", ["By Thursday", "On Saturday", "On Sunday"], 0, "Right! The list closes on Thursday."),
        q("Which bus will get you to the Story Club in time?", ["The 2:15 bus", "The 10:40 bus", "The 9:45 bus"], 2, "Yes! The club is at 10 am on Saturday, and 9:45 is a Saturday bus."),
        q("Which of these is NOT allowed?", ["Bringing a water bottle", "Taking a comic home", "Borrowing four books"], 1, "Right! Comics must be read in the library.")
      ] }
  },

  /* ---------- Chapter 7: Tricky Twins ---------- */
  {
    id: 37, kind: "grammar", title: "To, Too or Two?", emoji: "✌️", theme: "Grammar Quest",
    intro: "Three little words, one sound! Let’s make sure they never trick you again.",
    badge: { icon: "✌️", name: "Two-Too-To Tamer" },
    tip: "Too has too many o’s: use it for “too much” or “also”. Two is the number. For the rest, use to.",
    warm: [["also", "as well"], ["pair", "couple"], ["towards", "in the direction of"], ["extra", "more"]],
    rules: [
      r("two = the number 2", "I have two brothers.", "2️⃣"),
      r("too = also, or more than you want", "I want some too. The tea is too hot.", "🥵"),
      r("to = towards, or before a verb", "We walked to the park to play.", "🚶")
    ],
    gaps: [
      g("This box is ___ heavy for me.", ["to", "too", "two"], 1, "More than you want: it needs too."),
      g("We are going ___ Bhopal by train.", ["to", "too", "two"], 0, "Towards a place: it needs to."),
      g("Only ___ mangoes are left in the bowl.", ["to", "too", "two"], 2, "It is the number 2, so we write two."),
      g("My sister wants to learn chess ___.", ["to", "too", "two"], 1, "Here it means also, so we write too.")
    ],
    spot: [
      q("Which sentence is correct?", ["It is to late too go out.", "It is too late to go out.", "It is two late to go out."], 1, "Too late means later than you want. To go is a verb with to."),
      q("Which sentence is correct?", ["I gave two pens to Riya.", "I gave too pens to Riya.", "I gave two pens too Riya."], 0, "Two is the number, and to shows who got the pens.")
    ],
    build: ["The soup is too hot to eat.", "Two monkeys ran to the temple."],
    say: ["I want to come to the fair too.", "Two samosas are not too many."]
  },
  {
    id: 38, kind: "grammar", title: "Your or You’re?", emoji: "👉", theme: "Grammar Quest",
    intro: "Your and you’re. Whose and who’s. One little apostrophe changes everything!",
    badge: { icon: "👉", name: "You’re a Star" },
    tip: "Say it the long way. If “you are” or “who is” fits, you need the apostrophe.",
    warm: [["owns", "has"], ["person", "human"], ["short", "brief"], ["belongs", "is owned by"]],
    rules: [
      r("your = belongs to you", "Is this your umbrella?", "☂️"),
      r("you’re = you are", "You’re early today!", "⏰"),
      r("whose = belongs to which person", "Whose shoes are these?", "👟"),
      r("who’s = who is, or who has", "Who’s at the door?", "🚪")
    ],
    gaps: [
      g("I think ___ going to love this story.", ["your", "you’re"], 1, "“You are going to love it” makes sense, so we write you’re."),
      g("Don’t forget ___ lunch box!", ["your", "you’re"], 0, "The lunch box belongs to you, so we write your."),
      g("___ coming to the match with us?", ["Whose", "Who’s"], 1, "“Who is coming?” makes sense, so we write who’s."),
      g("___ bicycle is parked by the gate?", ["Whose", "Who’s"], 0, "We are asking who owns it, so we write whose.")
    ],
    spot: [
      q("Which sentence is correct?", ["Your late, and you’re bus has gone.", "You’re late, and your bus has gone.", "You’re late, and you’re bus has gone."], 1, "You are late, and the bus belongs to you: you’re and your."),
      q("Which sentence is correct?", ["Whose the girl who’s kite won?", "Who’s the girl whose kite won?", "Who’s the girl who’s kite won?"], 1, "“Who is the girl” needs who’s. The kite belongs to her, so whose.")
    ],
    build: ["You’re wearing your new shoes today.", "Who’s going to feed the cat?"],
    say: ["You’re the best friend in the world.", "Whose turn is it to wash up?"]
  },
  {
    id: 39, kind: "grammar", title: "Riya’s Bag", emoji: "🎒", theme: "Grammar Quest",
    intro: "How do you show that a bag belongs to Riya? One tiny mark does the job. But where does it go?",
    badge: { icon: "🎒", name: "Apostrophe Ace" },
    tip: "First write who owns it. Then add ’s. If the owner word already ends in the s of “more than one”, add only the apostrophe.",
    warm: [["bag", "sack"], ["owner", "keeper"], ["one", "single"], ["many", "lots"]],
    rules: [
      r("One owner: add ’s", "Riya’s bag, the dog’s tail", "🐕"),
      r("Many owners ending in s: add only ’", "the girls’ team, my cousins’ house", "👭"),
      r("Many owners not ending in s: add ’s", "the children’s books, the men’s shoes", "🧒"),
      r("Just more than one? No apostrophe!", "Mangoes for sale (not mango’s)", "🥭")
    ],
    gaps: [
      g("The ___ tail is wagging. (one dog)", ["dog’s", "dogs’", "dogs"], 0, "One dog owns the tail, so we add ’s."),
      g("My two ___ room is always messy. (more than one brother)", ["brother’s", "brothers’", "brothers"], 1, "Two brothers own the room. The word already ends in s, so we add only the apostrophe."),
      g("The ___ park has new swings.", ["childrens’", "childrens", "children’s"], 2, "Children already means many and has no s, so we add ’s."),
      g("We bought six ___ at the market.", ["banana’s", "bananas", "bananas’"], 1, "Nobody owns anything here. It just means more than one, so there is no apostrophe.")
    ],
    spot: [
      q("Four girls share one coach. Which is correct?", ["the girl’s coach", "the girls coach", "the girls’ coach"], 2, "There is more than one girl, so the apostrophe comes after the s."),
      q("Which shop sign is correct?", ["Fresh Samosa’s Here", "Fresh Samosas Here", "Fresh Samosas’ Here"], 1, "It means more than one samosa. Nothing belongs to them, so there is no apostrophe.")
    ],
    build: ["The teacher’s chair is near the window.", "My cousins’ house has a big garden."],
    say: ["Riya’s bag is under the table.", "The boys’ shoes are by the door."]
  },
  {
    id: 40, kind: "grammar", title: "Commas and Questions", emoji: "❗", theme: "Grammar Quest",
    intro: "Punctuation marks are traffic signals for readers. They tell us when to slow down, stop, ask or shout!",
    badge: { icon: "🚦", name: "Signal Star" },
    tip: "Read it aloud. A tiny pause in a list needs a comma. If your voice goes up to ask, use a question mark.",
    warm: [["pause", "rest"], ["ask", "question"], ["shout", "exclaim"], ["list", "row"]],
    rules: [
      r("Use commas between things in a list", "We packed rice, dal, pickle and papad.", "🧺"),
      r("A question ends with ?", "Where is my other shoe?", "❓"),
      r("Strong feeling or a surprise ends with !", "Watch out for the puddle!", "❗")
    ],
    gaps: [
      g("Where did you put the keys___", [".", "?", "!"], 1, "It asks something, so it needs a question mark."),
      g("Help, the milk is boiling over___", [",", "?", "!"], 2, "It is a sudden shout, so it needs an exclamation mark."),
      g("I bought apples___ grapes and a melon.", [",", ".", "?"], 0, "A comma goes between the things in a list."),
      g("I wonder where my book is___", ["?", ".", ","], 1, "It tells us what I wonder. It doesn’t ask a question, so it ends with a full stop.")
    ],
    spot: [
      q("Which sentence is punctuated correctly?", ["We saw lions, tigers, and, bears.", "We saw lions, tigers and bears.", "We saw, lions tigers and bears."], 1, "Commas go between the things in the list, and “and” joins the last one."),
      q("Which sentence is punctuated correctly?", ["Can you swim!", "Can you swim.", "Can you swim?"], 2, "“Can you…” asks something, so it needs a question mark.")
    ],
    build: ["Please buy milk, bread and eggs.", "Have you ever seen a rainbow at night?"],
    say: ["What a beautiful sunset!", "Do you like tea, coffee or milk?"]
  },
  {
    id: 41, kind: "grammar", title: "The Mixed-up Mix", emoji: "🌀", theme: "Grammar Quest",
    intro: "Old friends are back! Its, it’s, their, there, they’re, than, then, a and an are all in one pot. Can you sort them?",
    badge: { icon: "🌀", name: "Mix Master" },
    tip: "Try the long way first: it is, they are. Than compares. Then tells you what comes next. And listen for a, e, i, o, u sounds.",
    warm: [["mix", "blend"], ["sort", "arrange"], ["compare", "match up"], ["place", "spot"]],
    rules: [
      r("it’s = it is; its = belongs to it", "It’s raining, and the dog hides its nose.", "🐶"),
      r("they’re = they are; their = belongs to them", "They’re proud of their garden.", "🌻"),
      r("there = a place", "Put the chair over there.", "🪑"),
      r("than compares; then = next", "She is taller than me. Then she grew more!", "📏")
    ],
    gaps: [
      g("The tree has lost all ___ leaves.", ["its", "it’s"], 0, "The leaves belong to the tree. “It is leaves” makes no sense."),
      g("___ waiting for us at the station.", ["Their", "There", "They’re"], 2, "“They are waiting” makes sense, so we write they’re."),
      g("The Ganga is longer ___ the Yamuna.", ["then", "than"], 1, "We are comparing two rivers, so we write than."),
      g("It took us ___ hour to reach the river.", ["a", "an"], 1, "The h in hour is silent, so it starts with a vowel sound: an hour.")
    ],
    spot: [
      q("Which sentence is correct?", ["Their boat is over there.", "There boat is over their.", "They’re boat is over there."], 0, "The boat belongs to them (their), and it is in that place (there)."),
      q("Which sentence is correct?", ["Its hotter then yesterday.", "It’s hotter than yesterday.", "It’s hotter then yesterday."], 1, "It is hotter, and we are comparing: it’s and than.")
    ],
    build: ["It’s colder than it was yesterday.", "They’re washing their hands over there."],
    say: ["Then the river met its twin.", "They’re taller than their father."]
  }
];

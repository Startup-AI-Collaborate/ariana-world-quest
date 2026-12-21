"use strict";
/*
  "Maths magic" discoveries: true stories about numbers, measuring and the people behind them, read in English.
  One sits at each chapter's Boss Quest. They are English readings only: nothing here touches Money Maths progress.
  Bundled, no live data, well-established facts only.
*/
module.exports = {
  6: { cat: "maths", title: "Numbers That Travelled", emoji: "🔢", place: "From India to the whole world",
    text: [
      "The digits we write every day, 0 1 2 3 4 5 6 7 8 9, began their journey in India.",
      "Indian mathematicians had a clever idea: the place of a digit tells its value, so the 3 in 300 is worth more than the 3 in 30.",
      "Traders and scholars in the Arab world learned this system and carried it west.",
      "In 1202, an Italian named Fibonacci wrote a book that helped bring these numbers to Europe. That is why they are called Hindu-Arabic numerals."
    ],
    fact: "Before these numbers reached Europe, people there used Roman numerals, so 1888 was written MDCCCLXXXVIII!",
    quiz: [
      { q: "Where did the digits 0 to 9 begin their journey?", opts: ["Ancient Rome", "India", "England"], ans: 1, why: "Yes! They began in India and travelled the world." },
      { q: "Why is the 3 in 300 worth more than the 3 in 30?", opts: ["Because of its place", "Because it is written bigger", "Because it is older"], ans: 0, why: "Right! A digit’s place tells you its value." }
    ] },
  12: { cat: "maths", title: "Ramanujan’s Magic Number", emoji: "🚕", place: "Erode, Tamil Nadu and Cambridge, England",
    text: [
      "Srinivasa Ramanujan was born in 1887 in Erode, Tamil Nadu. He loved numbers more than anything.",
      "He taught himself from old books and filled notebooks with brilliant ideas. In 1914 he sailed to Cambridge in England to work with the mathematician G. H. Hardy.",
      "One day Hardy visited him in hospital and said his taxi number, 1729, seemed rather dull.",
      "Ramanujan replied that it was very interesting: it is the smallest number you can make by adding two cubes in two different ways."
    ],
    fact: "12 × 12 × 12 + 1 × 1 × 1 = 1729, and 10 × 10 × 10 + 9 × 9 × 9 = 1729 too! India celebrates National Mathematics Day on his birthday, 22 December.",
    quiz: [
      { q: "Where was Ramanujan born?", opts: ["Erode, Tamil Nadu", "London", "Kolkata"], ans: 0, why: "Yes! He was born in Erode in 1887." },
      { q: "What was special about the taxi number 1729?", opts: ["It was Hardy’s birthday", "You can make it by adding two cubes in two ways", "It is the biggest number"], ans: 1, why: "Right! 12³ + 1³ and 10³ + 9³ both make 1729." }
    ] },
  18: { cat: "maths", title: "Measuring the Highest Mountain", emoji: "🏔️", place: "Dehradun and the Himalayas",
    text: [
      "Long ago, nobody knew which mountain was the tallest on Earth.",
      "Surveyors in India measured the Himalayan peaks from far away, using angles and very careful sums.",
      "In 1852, Radhanath Sikdar, a brilliant mathematician from Bengal, worked out that a peak called Peak XV was the highest of all.",
      "Today we call it Mount Everest, and it is about 8,849 metres tall."
    ],
    fact: "Mount Everest is taller than 120 Qutub Minars stacked one on top of the other!",
    quiz: [
      { q: "Who worked out that Peak XV was the highest mountain?", opts: ["Vasco da Gama", "Radhanath Sikdar", "Fibonacci"], ans: 1, why: "Yes! Radhanath Sikdar did the sums in 1852." },
      { q: "About how tall is Mount Everest?", opts: ["About 885 metres", "About 8,849 metres", "About 88,490 metres"], ans: 1, why: "Right! About 8,849 metres, almost nine kilometres up." }
    ] },
  24: { cat: "maths", title: "The Giant Sundial of Jaipur", emoji: "☀️", place: "Jantar Mantar, Jaipur, Rajasthan",
    text: [
      "About 300 years ago, Maharaja Sawai Jai Singh II loved studying the sky.",
      "In Jaipur he built the Jantar Mantar, a park of giant stone instruments for measuring time and tracking the stars.",
      "Its biggest instrument, the Samrat Yantra, is one of the largest sundials in the world, about 27 metres tall.",
      "As the Sun moves, a shadow creeps along a curved scale and tells the local time to within a few seconds."
    ],
    fact: "The Jantar Mantar in Jaipur is a UNESCO World Heritage Site, protected for the whole world.",
    quiz: [
      { q: "What does the Samrat Yantra use to tell the time?", opts: ["A shadow from the Sun", "A ticking spring", "Falling sand"], ans: 0, why: "Yes! The Sun’s shadow moves along its scale." },
      { q: "Who built the Jantar Mantar in Jaipur?", opts: ["Fibonacci", "Maharaja Sawai Jai Singh II", "Radhanath Sikdar"], ans: 1, why: "Right! Maharaja Sawai Jai Singh II built it." }
    ] },
  30: { cat: "maths", title: "The Pyramid Builders", emoji: "🔺", place: "Giza, Egypt",
    text: [
      "About 4,500 years ago in Egypt, workers built the Great Pyramid of Giza for a king named Khufu.",
      "It used about 2.3 million stone blocks, and many of them weighed more than a car.",
      "Its four sides are almost exactly the same length, about 230 metres each, so the builders must have measured very carefully.",
      "For about 3,800 years, it was the tallest building made by people anywhere on Earth."
    ],
    fact: "Walk all the way around the Great Pyramid’s base and you would walk about 920 metres, almost a whole kilometre!",
    quiz: [
      { q: "About how old is the Great Pyramid of Giza?", opts: ["About 450 years", "About 4,500 years", "About 45 years"], ans: 1, why: "Yes! It was built about 4,500 years ago." },
      { q: "Why are its four sides almost the same length?", opts: ["The builders measured very carefully", "The wind shaped them", "They were made of glass"], ans: 0, why: "Right! Careful measuring made the sides match." }
    ] }
};

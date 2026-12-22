"use strict";
/* The six-month plan: 10 chapters x 6 lessons per subject. Lessons 1-5 of a chapter teach; lesson 6 is that chapter's Boss Quest,
   which the server builds from the chapter's own words/skills (her weakest ones first). Lesson id = lesson number. */
const PER = 6;
const english = [
  { n: 1, title: "Word Detective",   emoji: "🕵️", blurb: "Vivid everyday words from places you know." },
  { n: 2, title: "Sentence Builder", emoji: "🧱", blurb: "Fix the little grammar mix-ups for good." },
  { n: 3, title: "Story Maker",      emoji: "🎬", blurb: "Make readers see, hear and feel your story." },
  { n: 4, title: "Word Wizard",      emoji: "🧙", blurb: "Word magic: prefixes, suffixes, opposites and idioms." },
  { n: 5, title: "Author",           emoji: "✍️", blurb: "Write paragraphs and a story of your own." },
  { n: 6, title: "Reading Detective",    emoji: "🔎", blurb: "Read closely and find the clues. Explore every state of India." },
  { n: 7, title: "Tricky Twins",         emoji: "👯", blurb: "Words that sound or look alike. More states and their capitals." },
  { n: 8, title: "Word Ladders",         emoji: "🪜", blurb: "Stronger words, step by step. Meet India’s neighbours." },
  { n: 9, title: "Explain and Persuade", emoji: "📣", blurb: "Letters, instructions and opinions. Out into the world." },
  { n: 10, title: "Poet and Performer",  emoji: "🎭", blurb: "Rhyme, rhythm and a stage of your own. Capitals of the world." }
];
const maths = [
  { n: 1, title: "Shop Basics",   emoji: "🛒", blurb: "Bills, change, prices and quick counting." },
  { n: 2, title: "Buy & Sell",    emoji: "💰", blurb: "Cost price, selling price, profit and loss." },
  { n: 3, title: "Deals & Bills", emoji: "🏷️", blurb: "Discounts, GST, online shopping and delivery." },
  { n: 4, title: "Running Costs", emoji: "🏠", blurb: "Rent, wages, stock and break-even." },
  { n: 5, title: "Her Business",  emoji: "🏢", blurb: "Pricing, forecasts, saving and a real pitch." },
  { n: 6, title: "Kitchen Stall",         emoji: "🍛", blurb: "Fractions, recipes, boxes and fair shares." },
  { n: 7, title: "Weigh and Measure",     emoji: "⚖️", blurb: "Kilos, litres, metres, floors and decimals." },
  { n: 8, title: "Shop Records",          emoji: "📊", blurb: "Tables, bar charts, averages and what they tell you." },
  { n: 9, title: "Trip Planner",          emoji: "🧭", blurb: "Timetables, distance, fares and budgets." },
  { n: 10, title: "Save, Grow and Invest", emoji: "🌱", blurb: "Interest, compounding, first steps in investing, and loans." }
];
const LESSONS = PER * english.length;          // 60 in each subject. Quests added in Manage get ids above 1000.
const LEVEL2 = 30;                             // lessons after this one are the "Level 2" half: a little harder, made for two short sessions a day
const isLevel2 = id => id > LEVEL2 && id <= LESSONS;
const chapterOf = id => (id >= 1 && id <= LESSONS ? Math.ceil(id / PER) : null);
const isBoss = id => id >= 1 && id <= LESSONS && id % PER === 0;
module.exports = { PER, LESSONS, LEVEL2, isLevel2, english, maths, chapterOf, isBoss };

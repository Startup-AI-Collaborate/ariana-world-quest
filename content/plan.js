"use strict";
/* The 60-lesson plan: 5 chapters x 6 lessons per subject. Lessons 1-5 of a chapter teach; lesson 6 is that chapter's Boss Quest,
   which the server builds from the chapter's own words/skills (her weakest ones first). Lesson id = lesson number. */
const PER = 6;
const english = [
  { n: 1, title: "Word Detective",   emoji: "🕵️", blurb: "Vivid everyday words from places you know." },
  { n: 2, title: "Sentence Builder", emoji: "🧱", blurb: "Fix the little grammar mix-ups for good." },
  { n: 3, title: "Story Maker",      emoji: "🎬", blurb: "Make readers see, hear and feel your story." },
  { n: 4, title: "Word Wizard",      emoji: "🧙", blurb: "Word magic: prefixes, suffixes, opposites and idioms." },
  { n: 5, title: "Author",           emoji: "✍️", blurb: "Write paragraphs and a story of your own." }
];
const maths = [
  { n: 1, title: "Shop Basics",   emoji: "🛒", blurb: "Bills, change, prices and quick counting." },
  { n: 2, title: "Buy & Sell",    emoji: "💰", blurb: "Cost price, selling price, profit and loss." },
  { n: 3, title: "Deals & Bills", emoji: "🏷️", blurb: "Discounts, GST, online shopping and delivery." },
  { n: 4, title: "Running Costs", emoji: "🏠", blurb: "Rent, wages, stock and break-even." },
  { n: 5, title: "Her Business",  emoji: "🏢", blurb: "Pricing, forecasts, saving and a real pitch." }
];
const chapterOf = id => (id >= 1 && id <= PER * 5 ? Math.ceil(id / PER) : null);
const isBoss = id => id >= 1 && id <= PER * 5 && id % PER === 0;
module.exports = { PER, english, maths, chapterOf, isBoss };

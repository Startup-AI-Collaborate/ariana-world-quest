"use strict";
// shared builders for lesson content files
const w = (word, say, tip, mean, emoji, line, gap, quiz, silly, a, b) => ({
  w: word, say, tip, mean, emoji, line, gap,
  quiz: { q: quiz[0], opts: quiz[1], ans: quiz[2], why: quiz[3] },
  silly: { opts: silly[0], ans: silly[1], why: silly[2] },
  build: { a, b }
});
module.exports = { w };

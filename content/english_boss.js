"use strict";
// Boss Quests are built by the server from each chapter's own words or grammar (see resolveBoss in server.js).
module.exports = [
  { id: 6, boss: true, chapter: 1, kind: "boss", bossKind: "words", title: "Boss Quest: Word Detective", emoji: "🕵️", theme: "Boss Quest",
    intro: "Time to prove you’re a Word Detective! Words from the whole chapter are hiding. Find them all!",
    badge: { icon: "👑", name: "Word Detective Champion" }, skills: [] },
  { id: 12, boss: true, chapter: 2, kind: "boss", bossKind: "grammar", title: "Boss Quest: Sentence Builder", emoji: "🧱", theme: "Boss Quest",
    intro: "The grammar mix-ups are back, all at once! Show them who’s boss.",
    badge: { icon: "👑", name: "Sentence Builder Champion" }, skills: [] },
  { id: 18, boss: true, chapter: 3, kind: "boss", bossKind: "words", title: "Boss Quest: Story Maker", emoji: "🎬", theme: "Boss Quest",
    intro: "Your story words are about to face their toughest test. Ready, director?",
    badge: { icon: "👑", name: "Story Maker Champion" }, skills: [] },
  { id: 24, boss: true, chapter: 4, kind: "boss", bossKind: "words", title: "Boss Quest: Word Wizard", emoji: "🧙", theme: "Boss Quest",
    intro: "The wizard’s final test! Show how much word magic you have learned.",
    badge: { icon: "👑", name: "Word Wizard Champion" }, skills: [] },
  { id: 30, boss: true, chapter: 5, kind: "boss", bossKind: "grammar", title: "Boss Quest: Author", emoji: "✍️", theme: "Boss Quest",
    intro: "The big finish! Show that you can write like a real author.",
    badge: { icon: "👑", name: "Author Champion" }, skills: [] },
];

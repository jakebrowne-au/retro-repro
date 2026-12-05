// Writes the manual of games/shin-megami-tensei-ii: “Devil Analyze”, volume 2 (the series as a matching set, Jake,
// 6 December 2026). The same 24-page book as volume 1 (manual-devil-analyze.mjs), with II's demons, story and three
// alignments: Law, Neutral and Chaos.
// Demon cards: race, level and alignment from the SMT II demon search tool (sources.md); myth lines written for this book.
// Run: node scripts/prep/shin-megami-tensei/manual-vol2.mjs
import { build } from './manual-devil-analyze.mjs';

const D = {
  satan: { name: 'Satan', race: 'Seraph', lv: 99, ali: 'L', myth: 'In the Book of Job, the accuser in the court of heaven, who tests the faithful by God’s leave.' },
  metatron: { name: 'Metatron', race: 'Seraph', lv: 68, ali: 'L', myth: 'The voice of God in Jewish legend, once the prophet Enoch, raised to heaven and made the greatest of the angels.' },
  amaterasu: { name: 'Amaterasu', race: 'Amatsu', lv: 59, ali: 'L', myth: 'The Japanese sun goddess, who hid in a cave and plunged the world into darkness until the gods lured her out.' },
  freyja: { name: 'Freyja', race: 'Megami', lv: 39, ali: 'N', myth: 'Norse goddess of love and war, who rides a chariot drawn by cats and takes half of the slain for her hall.' },
  lakshmi: { name: 'Lakshmi', race: 'Megami', lv: 52, ali: 'N', myth: 'Hindu goddess of fortune and beauty, born from the churning of the ocean of milk, consort of Vishnu.' },
  garuda: { name: 'Garuda', race: 'Avian', lv: 49, ali: 'L', myth: 'King of birds and mount of Vishnu, sworn enemy of serpents.' },
  arda: { name: 'Arda', race: 'Deity', lv: 75, ali: 'N', myth: 'The name of the world itself in Tolkien’s mythology, made by the Ainur out of a great music.' },
  vairocana: { name: 'Vairocana', race: 'Deity', lv: 69, ali: 'N', myth: 'The cosmic Buddha, whose light fills every world; the Great Buddha of Nara is his image.' },
  thor: { name: 'Thor', race: 'Deity', lv: 34, ali: 'N', myth: 'The Norse god of thunder, whose hammer Mjölnir guards gods and people against the giants.' },
  barong: { name: 'Barong', race: 'Avatar', lv: 51, ali: 'N', myth: 'The lion-like king of spirits in Balinese dance, forever fighting the witch Rangda, never winning and never losing.' },
  genbu: { name: 'Genbu', race: 'Avatar', lv: 45, ali: 'N', myth: 'The Black Tortoise, a turtle entwined with a snake, guardian of the north among the Four Symbols.' },
  byakko: { name: 'Byakko', race: 'Holy', lv: 42, ali: 'N', myth: 'The White Tiger, guardian of the west among the Four Symbols, said to appear when an emperor rules with virtue.' },
  unicorn: { name: 'Unicorn', race: 'Holy', lv: 16, ali: 'N', myth: 'The horned horse of European legend, whose horn was believed to cleanse poison, and which only the pure could tame.' },
};
const RACES = ['Seraph', 'Amatsu', 'Avian', 'Megami', 'Deity', 'Avatar', 'Holy', 'Element', 'Destroyer', 'Dragon', 'Mother', 'Kunitsu', 'Divine', 'Flight', 'Messian', 'Snake', 'Yoma', 'Beast', 'Night', 'Jirae', 'Fairy', 'Demonoid', 'Fallen', 'Brute', 'Femme', 'Gaian', 'Vile', 'Raptor', 'Jaki', 'Wilder', 'Tree', 'Undead', 'Tyrant', 'Drake', 'Ghost', 'Spirit', 'Foul'];

export const VOL2 = {
  vol: 2, out: 'games/shin-megami-tensei-ii/settings.json', title: 'Shin Megami Tensei II', serial: 'SLPM 86924', ali: 'LNC', D, races: RACES, demo: 'unicorn',
  shown: ['Seraph', 'Amatsu', 'Megami', 'Avian', 'Deity', 'Avatar', 'Holy'], jpfront: 'launchbox/box-front-japan.jpg', jpCap: 'The 2002 Japanese cover',
  ss: ['ss10', 'ss5', 'ss2', 'ss9', 'ss8', 'ss14', 'ss7', 'ss13'],
  story: { title: 'TOKYO Millennium', cap: 'Inside the Millennium', text: 'Long after the old Tokyo fell, a great city stands in its place: TOKYO Millennium, the city of the Messian faith, which gathers believers by proclaiming that the Saviour will soon come. Neither saviour nor god has appeared.\n\nThe Center rules the Millennium, and its Temple Knights keep order. Ordinary citizens are allowed to live inside its walls, and in Valhalla, its richest quarter, men fight to the death while the crowds roar.\n\nLately a fighter called Hawk has risen like a comet, winning bout after bout. No one knows who he is or where he came from. Not even Hawk himself.' },
  racePages: [
    { title: 'Seraph · Amatsu', intro: 'The highest of heaven’s angels, and the gods who came down from the Japanese heavens.', ids: ['satan', 'metatron', 'amaterasu'] },
    { title: 'Megami · Avian', intro: 'Goddesses of love and fortune, and the king of birds.', ids: ['freyja', 'lakshmi', 'garuda'] },
    { title: 'Deity', intro: 'Gods of the old pantheons, from the world itself to the god of thunder.', ids: ['arda', 'vairocana', 'thor'] },
    { title: 'Avatar · Holy', intro: 'Sacred beasts and the guardians of the four directions.', ids: ['barong', 'genbu', 'byakko'] },
  ],
  pairs: [['Seraph', 'Amatsu'], ['Megami', 'Avian'], ['Deity', 'Avatar'], ['Holy', 'Megami']],
  racesIntro: 'Devil Analyze sorts every demon into one of these races. Seven are shown in this book; the rest are waiting in the Millennium and the ruins beneath it.',
  start: 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card.\n\nBefore the game begins you name the hero, the fighter the arena knows as Hawk, then share out his abilities: strength, intelligence, magic, vitality, agility and luck. Choose with care. They shape how he fights, how he casts spells and how demons treat him.\n\nSaving needs a memory card with 2 to 8 free blocks.',
  programLine: 'A PROGRAM FROM BEFORE THE FALL',
  program: 'The program was written before the old Tokyo fell, and it still works. With it Hawk can do what almost no one in the Millennium can: speak with demons and keep them as allies.\n\nDemons who join you are stored in the program as data. Summon them to fight beside you, return them when you have no need of them, and bring them to the Jakyou Manor to fuse them into new and stronger demons. **Devil Analyze** keeps a record of every demon you meet, and it is what the rest of this book reproduces.',
  align: 'Every demon stands with Law, with Chaos or between them, and so, in the end, will Hawk. The Messians wait for the thousand-year kingdom of their god; the Gaians would free the strong to rule. What you say, whom you help and which demons you keep move you along the line, and where you stand at the end decides what becomes of the Millennium.',
  cardIntro: 'Each entry in Devil Analyze is one demon. The rest of this book shows a few from seven of the races: the full database is yours to fill.',
  fieldEnd: 'The Millennium is not kind to the careless.',
  behind: 'Shin Megami Tensei II first came out on the Super Famicom on 18 March 1994. It is set decades after the first game, in the city built on the ruins of its Tokyo, and it adds a third road between Law and Chaos.\n\nAtlus remade it for PlayStation, with the graphics of its 2001 remake of the first game, and it came out in Japan on 20 March 2002. Kazuma Kaneko’s demons came with it.\n\nNo version was ever released in English. This edition imagines the PAL release it never had, as the second of a matching set.',
  notes: 'This box follows the 2002 Japanese release with only its words put into English: the front, the back and the disc are as Atlus printed them, and the English title is set to match the brushed kanji, which stays beneath it.\n\nThe English on the back is our translation of the Japanese. Races, levels and alignments in this book come from the SMT II demon database; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books.\n\nFan-made reproduction for display and personal use.',
  legal: 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Shin Megami Tensei II © 1994, 2002 Atlus. Shin Megami Tensei II was released only in Japan: this is an imagined PAL edition.',
};
build(VOL2);

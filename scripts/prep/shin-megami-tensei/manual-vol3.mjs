// Writes the manual of games/shin-megami-tensei-if: “Devil Analyze”, volume 3 (the series as a matching set, Jake,
// 6 December 2026). The same 24-page book as volume 1 (manual-devil-analyze.mjs), with if…'s demons and story. if… has
// no alignment, so the cards carry no bar and page 9 is about guardians instead.
// Demon cards: race and level from the SMT if… demon search tool (sources.md); myth lines written for this book.
// Run: node scripts/prep/shin-megami-tensei/manual-vol3.mjs
import { build } from './manual-devil-analyze.mjs';

const D = {
  michael: { name: 'Michael', race: 'Seraph', lv: 73, myth: 'The archangel who leads the armies of heaven and casts the dragon down in the Book of Revelation.' },
  gabriel: { name: 'Gabriel', race: 'Seraph', lv: 68, myth: 'The archangel of revelation, messenger of God in Jewish, Christian and Islamic scripture.' },
  uriel: { name: 'Uriel', race: 'Seraph', lv: 51, myth: 'The archangel named the Fire of God, keeper of the gate of Eden in some traditions.' },
  amaterasu: { name: 'Amaterasu', race: 'Amatsu', lv: 72, myth: 'The Japanese sun goddess, who hid in a cave and plunged the world into darkness until the gods lured her out.' },
  tsukuyomi: { name: 'Tsukuyomi', race: 'Amatsu', lv: 62, myth: 'The Japanese god of the moon, brother of the sun, who killed the goddess of food and was banished from his sister’s sight.' },
  houou: { name: 'Hou-Ou', race: 'Avian', lv: 21, myth: 'The phoenix of East Asian legend, which appears only in times of peace and good rule.' },
  norn: { name: 'Norn', race: 'Megami', lv: 61, myth: 'The three Norns of Norse myth, who spin the fates of gods and people at the foot of the World Tree.' },
  parvati: { name: 'Parvati', race: 'Megami', lv: 50, myth: 'Hindu goddess of devotion and the mountains, wife of Shiva and mother of Ganesha.' },
  kalki: { name: 'Kalki', race: 'Deity', lv: 76, myth: 'The last avatar of Vishnu, who will ride a white horse at the end of the dark age and begin the world anew.' },
  barong: { name: 'Barong', race: 'Avatar', lv: 56, myth: 'The lion-like king of spirits in Balinese dance, forever fighting the witch Rangda, never winning and never losing.' },
  pabilsag: { name: 'Pabilsag', race: 'Holy', lv: 40, myth: 'A Mesopotamian god of war and healing, drawn on boundary stones as a winged archer, and seen in the stars of Sagittarius.' },
  apis: { name: 'Apis', race: 'Holy', lv: 25, myth: 'The sacred bull of Memphis, worshipped in Egypt as the living herald of the god Ptah.' },
  phoenix: { name: 'Phoenix', race: 'Avian', lv: 37, myth: 'The bird that burns at the end of its long life and rises again from its own ashes.' },
};
const RACES = ['Seraph', 'Amatsu', 'Avian', 'Megami', 'Deity', 'Avatar', 'Holy', 'Element', 'Destroyer', 'Dragon', 'Mother', 'Kunitsu', 'Divine', 'Flight', 'Snake', 'Yoma', 'Beast', 'Night', 'Jirae', 'Fairy', 'Fallen', 'Brute', 'Femme', 'Vile', 'Raptor', 'Jaki', 'Wilder', 'Tree', 'Undead', 'Tyrant', 'Drake', 'Ghost', 'Spirit', 'Foul'];

export const VOL3 = {
  vol: 3, out: 'games/shin-megami-tensei-if/settings.json', title: 'Shin Megami Tensei if…', serial: 'SLPM 87153', ali: null, D, races: RACES, demo: 'phoenix',
  shown: ['Seraph', 'Amatsu', 'Avian', 'Megami', 'Deity', 'Avatar', 'Holy'], jpfront: 'launchbox/box-front-japan.jpg', jpCap: 'The 2002 Japanese cover',
  ss: ['ss1', 'ss6', 'ss2', 'ss3', 'ss11', 'ss14', 'ss8', 'ss13'],
  story: { title: 'Karukozaka High', cap: 'The school, before', text: 'An afternoon after school like any other. Then the sky outside the windows turns to the dark of another dimension, and the doors no longer open onto the street.\n\nThe school has been swallowed by the demon world. It is the work of a single student, Ideo Hazama: a genius who came upon the Demon Summoning Program by chance, began calling up demons and learnt that their world was real. Then he realised he could bend it to his will.\n\nAs panic sweeps the corridors, one student stands up to find the way out.' },
  racePages: [
    { title: 'Seraph', intro: 'The archangels, leaders of the armies of heaven.', ids: ['michael', 'gabriel', 'uriel'] },
    { title: 'Amatsu · Avian', intro: 'The sun and the moon of the Japanese heavens, and the bird of peace.', ids: ['amaterasu', 'tsukuyomi', 'houou'] },
    { title: 'Megami · Deity', intro: 'The spinners of fate, the mother of the mountains and the rider at the end of the age.', ids: ['norn', 'parvati', 'kalki'] },
    { title: 'Avatar · Holy', intro: 'Sacred beasts and the gods who took their shapes.', ids: ['barong', 'pabilsag', 'apis'] },
  ],
  pairs: [['Seraph', 'Amatsu'], ['Megami', 'Deity'], ['Avian', 'Holy'], ['Avatar', 'Megami']],
  racesIntro: 'Devil Analyze sorts every demon into one of these races. Seven are shown in this book; the rest are waiting in the corridors and the worlds beyond them.',
  start: 'Insert the disc, close the disc cover and switch the console on. Press Start at the title screen and choose a new game, or continue from your memory card.\n\nThe hero of this story can be a boy or a girl, and has no name until you give one. Then share out the hero’s abilities: strength, intelligence, magic, vitality, agility and luck. Choose with care. They shape how the hero fights, casts spells and is treated by demons.\n\nSaving needs a memory card with 1 free block.',
  programLine: 'FOUND BY CHANCE · KARUKOZAKA HIGH SCHOOL',
  program: 'Ideo Hazama found the program by chance and used it to drag the school into the demon world. To get out, the hero will need it too: with it a student can speak with demons and keep them as allies.\n\nDemons who join you are stored in the program as data. Summon them to fight beside you, return them when you have no need of them, and bring them to the Jakyou Manor to fuse them into new and stronger demons. **Devil Analyze** keeps a record of every demon you meet, and it is what the rest of this book reproduces.',
  talk: 'Not every demon has to be fought. Choose **Talk** in battle and the demon may answer. Some will ask for money, an item or a little of your life before they agree to join you; others want only to be left alone, and some are simply hungry.\n\nThe moon changes their mood (see the next page), and so does how you answer them.\n\nIf a demon is already in your party, another of its kind will not join you.',
  p9: { title: 'Guardians', text: 'In the demon world, falling in battle need not be the end. When the hero dies, a guardian spirit may take the hero in and send them back to the fight, and every guardian changes the hero’s strengths and spells in its own way.\n\nSome guardians are stronger than others, and the hero may meet many before the way out is found. There are no sides to choose in this story: only the school, the demon world and the student who joined them.', steps: [['FALL', 'The hero is struck down in the demon world.'], ['GUARDIAN', 'A guardian spirit takes the hero in.'], ['RETURN', 'Back to the fight, with new strengths.']] },
  cardIntro: 'Each entry in Devil Analyze is one demon. The rest of this book shows a few from seven of the races: the full database is yours to fill.',
  keyAli: '',
  field: '**Talk first.** A demon that joins you is worth more than the money it would drop.\n\n**Stay with your friend.** A classmate walks with you through the demon world. Keep them strong.\n\n**Watch the moon.** Save your most important conversations, and your fusions, for the quieter phases.\n\n**Fuse often.** Old allies make new ones. A demon left behind in the program does nothing for you.\n\n**Save at every chance.** The demon world is not kind to the careless.',
  behind: 'Shin Megami Tensei if… first came out on the Super Famicom on 28 October 1994. It is a side story: a single high school, swallowed by the demon world, and the students trapped inside it.\n\nAtlus remade it for PlayStation, the last of its three remakes, and it came out in Japan on 26 December 2002, with a limited Karukozaka High School 50th Anniversary Pack beside it.\n\nNo version was ever released in English. This edition imagines the PAL release it never had, as the third of a matching set.',
  notes: 'This box follows the 2002 Japanese release with only its words put into English: the front, the back and the disc are as Atlus printed them, and the English title is set to match the brushed kanji, which stays beneath it.\n\nThe English on the back is our translation of the Japanese. Races and levels in this book come from the SMT if… demon database; the myth lines are ours. Kazuma Kaneko’s plates are left empty until they are scanned from his own books.\n\nFan-made reproduction for display and personal use.',
  legal: 'Fan-made English reproduction for display and personal use. Not an official release and not affiliated with the original publisher or platform holder. Shin Megami Tensei if… © 1994, 2002 Atlus. Shin Megami Tensei if… was released only in Japan: this is an imagined PAL edition.',
};
build(VOL3);

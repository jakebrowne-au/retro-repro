// Manual defaults and the Harmful Park example, moved verbatim from legacy/ps1-manual-maker.html.
export const WARN=`A very small number of people may have seizures when they see certain flashing lights or patterns, including those in video games, even with no history of epilepsy. If you or anyone in your family has an epileptic condition, speak to a doctor before playing.

Stop playing at once and see a doctor if you feel dizzy, notice changes in your vision, muscle twitching, confusion or any involuntary movement.

Play in a well-lit room, sit well back from the screen and take a 15-minute break every hour.

Hold the disc by its edges, keep it clean and out of direct sunlight, and put it back in its case after use.`;
export const EXAMPLE={title:'Harmful Park',accent:'#c8202e',accent2:'#4a2c20',serial:'SLPS 00498',pw:'123',ph:'125',trim:true,notes:'',pages:[
 {type:'cover',title:'Harmful Park'},
 {type:'warning',title:'Before you play',body:WARN},
 {type:'contents',title:'Contents'},
 {type:'text',title:'Story',body:`Heartful Park was the happiest amusement park in the land, until a mad scientist moved in and turned every ride into a weapon.

Now the park is a fortress crawling with wacky robots, and its visitors are being held hostage.

Two fearless girls on flying motorbikes are heading in to set things right, armed with nothing but a full-course menu of food. Fight through all six stages, smash the robots and bring the fun back to the park.`},
 {type:'text',title:'Getting started',body:`Set up your console as described in its instruction manual, and make sure the power is off before inserting or removing a disc.

Insert the disc label side up, close the disc cover and switch the power on. Plug a controller into port 1, and a memory card into slot 1 if you want to save.

From the main menu you can play the main game through all six stages, take on Score Attack – a special stage built for high scores – or relax with the bonus mini-games. Choose Easy (the default), Normal, Hard or Very Hard in Options.`},
 {type:'controls',title:'Controls',items:'Square | Fire your weapon\nTriangle | Use a Special\nCross | Next weapon\nCircle | Previous weapon\nR1 | Select Potato\nR2 | Select Ice\nL1 | Select Pie\nL2 | Select Jelly\nD-pad | Fly\nStart | Pause',body:'Weapons cycle in the order Potato, Ice, Pie, Jelly. Each has four power levels, and losing a life drops the weapon you were holding back to level 1.'},
 {type:'entries',title:'Weapons',items:'Potato | A dependable rapid-fire shot. Special: a giant sweet potato hovers around you, then explodes across the whole screen.\nIce | A long ice cream beam that pierces enemies. Special: a giant sundae fires a huge laser.\nPie | Lobbed in an arc and best up close. Special: a spinning ring of cakes, the strongest attack of all. Stay on top of your target.\nJelly | Homing blobs that seek out enemies. Special: a jelly shield that soaks up damage, but you keep the Jelly weapon until it wears off.'},
 {type:'entries',title:'Items',items:'Gem | Each gem you collect in a row is worth 500 more than the last. Let one slip away and the value starts again at 500.\nSnowman | Every stage hides at least one. Shoot its hiding spot, keep firing until it turns white, then grab it for 50,000 points.\nPower Up | Raises your current weapon by one level.\nSpecial | Adds one Special to your stock.'},
 {type:'text',title:'Scoring',body:`Destroy several enemies with a single shot and every kill after the first raises your multiplier by one, up to ×16. The multiplier is applied to the enemy that finishes the chain, so save a big target for last.

Only one projectile builds a chain. The Potato Special counts as a single shot from start to finish, which makes it the best chain builder in the park.

At the end of each stage you earn a bonus for Specials in stock, gems collected and enemies destroyed, with a big reward for wiping out every enemy. An extra life is awarded every 500,000 points.`},
 {type:'text',title:'Hints and tips',body:`Weaken a big enemy first, let a crowd of small ones gather, then finish them all with a Potato Special for a ×16 chain.

Tough enemies flash yellow when first hit and red when they are nearly destroyed.

Out of Specials? Losing a life refills your stock.

Collect gems in an unbroken run – each one is worth 500 more than the last, and missing one resets the value.

Every stage hides at least one snowman worth 50,000 points.

Destroy every enemy in a stage to unlock a bonus illustration.`},
 {type:'credits',title:'Park staff',body:'Original game: Sky Think System, 1997\nEnglish translation: (translation team)\nManual and cover: fan reproduction\nSpecial thanks: the fan translation and preservation communities'},
 {type:'back',title:'Harmful Park',body:'Harmful Park © 1997 Sky Think System. This is a fan-made reproduction manual created for personal display. Not an official release and not for resale.'}
]};
export const TYPES=['cover','warning','contents','text','controls','entries','credits','notes','back'];

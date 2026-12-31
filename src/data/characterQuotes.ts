import type { UaIp } from '../engine/types';

export interface CharacterQuoteLine {
  text: string;
  /** Voice-ready optional clip URL for future dubbed voiceover drops (Rule 47). */
  audioUrl?: string;
}

export interface CharacterProfile {
  key: string; // canonical character name match substring (lowercase)
  displayName: string;
  ip: UaIp;
  accentColor: string;
  deployLines: CharacterQuoteLine[];
  raidLines: CharacterQuoteLine[];
}

export interface RivalClashPair {
  id: string;
  charA: string; // substring match
  charB: string; // substring match
  exchanges: {
    lineA: CharacterQuoteLine;
    lineB: CharacterQuoteLine;
  }[];
}

export const CHARACTER_PROFILES: CharacterProfile[] = [
  // Jujutsu Kaisen
  {
    key: 'satoru gojo',
    displayName: 'Satoru Gojo',
    ip: 'JJK',
    accentColor: '#38bdf8',
    deployLines: [
      { text: 'Relax — you are standing behind the strongest.' },
      { text: 'Infinity separates us already. Care to test how close you can get?' },
      { text: 'Throughout Heaven and Earth, I alone am the honored one.' },
    ],
    raidLines: [
      { text: 'Domain Expansion: Unlimited Void — let us end this lesson.' },
      { text: 'Cursed Technique Reversal: Red, Lapse: Blue... Hollow Purple!' },
      { text: 'Time to show you the gap between ordinary and Limitless.' },
    ],
  },
  {
    key: 'sukuna',
    displayName: 'Ryomen Sukuna',
    ip: 'JJK',
    accentColor: '#f43f5e',
    deployLines: [
      { text: 'Know your place, fool. Kneel before the King of Curses.' },
      { text: 'Entertain me for a few breaths before I carve this arena apart.' },
      { text: 'How quaint — insects gathering on my Front Line.' },
    ],
    raidLines: [
      { text: 'Malevolent Shrine! Not a single scrap of your line will remain.' },
      { text: 'Dismantle and Cleave — witness true Jujutsu!' },
      { text: 'Stand proud. You are strong enough to amuse me.' },
    ],
  },
  {
    key: 'yuji itadori',
    displayName: 'Yuji Itadori',
    ip: 'JJK',
    accentColor: '#3b82f6',
    deployLines: [
      { text: 'I am not backing down — not while people still need saving!' },
      { text: 'Cursed energy locked in. Ready to trade blows!' },
      { text: 'Here I come! Watch out for the second impact!' },
    ],
    raidLines: [
      { text: 'Black Flash! Everything into this one strike!' },
      { text: 'Divergent Fist — full power straight through your guard!' },
      { text: 'I will keep moving forward until every curse falls!' },
    ],
  },
  {
    key: 'megumi fushiguro',
    displayName: 'Megumi Fushiguro',
    ip: 'JJK',
    accentColor: '#facc15',
    deployLines: [
      { text: 'Ten Shadows Technique — Divine Dogs, flank the line.' },
      { text: 'I save people unequally. Right now, I am finishing this match.' },
      { text: 'Shadows are already beneath your feet.' },
    ],
    raidLines: [
      { text: 'Chimera Shadow Garden! The entire field is my shadow now.' },
      { text: 'Nue and Demon Dog Totality — strike in unison!' },
      { text: 'No holding back. I will break past my own limits!' },
    ],
  },
  {
    key: 'nobara kugisaki',
    displayName: 'Nobara Kugisaki',
    ip: 'JJK',
    accentColor: '#fb923c',
    deployLines: [
      { text: 'Hammer and nails ready — try not to flinch!' },
      { text: 'I love myself when I am strong and stylish on the Front Line.' },
      { text: 'Straw Doll Technique is locked on target!' },
    ],
    raidLines: [
      { text: 'Resonance! Feel that hit straight to your core!' },
      { text: 'Hairpin detonation — nowhere to block!' },
      { text: 'Pay attention! This strike is going straight through!' },
    ],
  },
  // Bleach
  {
    key: 'ichigo kurosaki',
    displayName: 'Ichigo Kurosaki',
    ip: 'BLC',
    accentColor: '#a855f7',
    deployLines: [
      { text: 'If you are aiming for my friends, you go through Zangetsu first.' },
      { text: 'Spiritual pressure is rising — let us settle this!' },
      { text: 'Substitute Soul Reaper, stepping onto the Front Line.' },
    ],
    raidLines: [
      { text: 'Bankai! Tensa Zangetsu — Getsugatensho!' },
      { text: 'I am done holding back. Feel the full weight of my blade!' },
      { text: 'Twin blades unleashed — break through their entire guard!' },
    ],
  },
  {
    key: 'byakuya kuchiki',
    displayName: 'Byakuya Kuchiki',
    ip: 'BLC',
    accentColor: '#c084fc',
    deployLines: [
      { text: 'Scatter, Senbonzakura. Your arrogance ends here.' },
      { text: 'A Captain of the Sixth Division does not falter.' },
      { text: 'Prepare yourself for a storm of a thousand blades.' },
    ],
    raidLines: [
      { text: 'Bankai: Senbonzakura Kageyoshi — witness absolute elegance.' },
      { text: 'Senkei: Slaughterous Blade Scene. There is no escape.' },
      { text: 'Every petal is a blade aimed at your Front Line.' },
    ],
  },
  {
    key: 'rukia kuchiki',
    displayName: 'Rukia Kuchiki',
    ip: 'BLC',
    accentColor: '#e2e8f0',
    deployLines: [
      { text: 'Dance, Sode no Shirayuki — freeze the battlefield!' },
      { text: 'Fear has no hold over me anymore.' },
      { text: 'Absolute zero approaches your Front Line.' },
    ],
    raidLines: [
      { text: 'Bankai: Hakka no Togame! Everything turns to pure white frost.' },
      { text: 'Some no Mai, Tsukishiro — step inside the frozen circle!' },
      { text: 'Not even a spark survives this chill.' },
    ],
  },
  {
    key: 'yhwach',
    displayName: 'Yhwach',
    ip: 'BLC',
    accentColor: '#eab308',
    deployLines: [
      { text: 'All futures are already laid bare before The Almighty.' },
      { text: 'The Wandenreich claims this arena as its own.' },
      { text: 'Your resistance was defeated before you even drew your card.' },
    ],
    raidLines: [
      { text: 'The Almighty awakens — every future bends to my decree!' },
      { text: 'Sankt Bogen! Let light pierce your helpless Life Area.' },
      { text: 'Reclaim the power of the Quincy — crush them completely!' },
    ],
  },
  {
    key: 'bambietta',
    displayName: 'Bambietta Basterbine',
    ip: 'BLC',
    accentColor: '#f59e0b',
    deployLines: [
      { text: 'Sternritter E, The Explode — ready to blow this whole board up!' },
      { text: 'Try blocking this and watch your whole line turn into bombs!' },
      { text: 'Time to make some serious fireworks!' },
    ],
    raidLines: [
      { text: 'Quincy: Vollständig! Everything my reishi touches detonates!' },
      { text: 'Boom! Did you really think a blocker could save you?' },
      { text: 'No mercy — blast the entire Front Line away!' },
    ],
  },
  // Hunter x Hunter
  {
    key: 'gon freecss',
    displayName: 'Gon Freecss',
    ip: 'HTR',
    accentColor: '#22c55e',
    deployLines: [
      { text: 'I am fired up! Let us see who is stronger!' },
      { text: 'First comes rock — get ready!' },
      { text: 'Killua and I are taking this whole match!' },
    ],
    raidLines: [
      { text: 'Jajanken: ROCK! Full Nen aura straight ahead!' },
      { text: 'I will put everything I have into this one punch!' },
      { text: 'No backing down — watch my aura explode!' },
    ],
  },
  {
    key: 'killua zoldyck',
    displayName: 'Killua Zoldyck',
    ip: 'HTR',
    accentColor: '#38bdf8',
    deployLines: [
      { text: 'Too slow. I already moved past your guard.' },
      { text: 'Lightning Nen charged — care for a shock?' },
      { text: 'Stay sharp or you will blink and lose two Life.' },
    ],
    raidLines: [
      { text: 'Godspeed: Whirlwind! You cannot react faster than electricity!' },
      { text: 'Thunderbolt strike — locked on and zero delay!' },
      { text: 'Game over before your brain even sends the signal!' },
    ],
  },
  {
    key: 'kurapika',
    displayName: 'Kurapika',
    ip: 'HTR',
    accentColor: '#10b981',
    deployLines: [
      { text: 'My chains are forged for judgment. Do not test my resolve.' },
      { text: 'Scarlet Eyes open — every rule of this duel is clear.' },
      { text: 'I have already calculated your next three moves.' },
    ],
    raidLines: [
      { text: 'Emperor Time! Absolute mastery of every Nen category!' },
      { text: 'Chain Jail — bind their strongest fighter down!' },
      { text: 'Judgment Chain is set. Make your choice carefully.' },
    ],
  },
  {
    key: 'hisoka',
    displayName: 'Hisoka',
    ip: 'HTR',
    accentColor: '#d946ef',
    deployLines: [
      { text: 'Oh, how delightful — you look ripe enough to battle already.' },
      { text: 'Bungee Gum possesses the properties of both rubber and gum.' },
      { text: 'Show me your strongest hand... do not disappoint me.' },
    ],
    raidLines: [
      { text: 'Bungee Gum attached — now try slipping out of my trap!' },
      { text: 'Texture Surprise! Was that the card you expected?' },
      { text: 'Yes! This thrill is why I step onto the Front Line!' },
    ],
  },
  {
    key: 'chrollo',
    displayName: 'Chrollo',
    ip: 'HTR',
    accentColor: '#9333ea',
    deployLines: [
      { text: 'The Spider moves as one. Your deck is already dissected.' },
      { text: 'Skill Hunter opens — let us borrow something useful.' },
      { text: 'Calm, calculated, and completely lethal.' },
    ],
    raidLines: [
      { text: 'Bandit\'s Secret unleashed! Double Face makes every trap certain.' },
      { text: 'Indoor Fish and Sun and Moon — checkmate on the Front Line.' },
      { text: 'The Phantom Troupe takes whatever it desires.' },
    ],
  },
  // Demon Slayer
  {
    key: 'tanjiro kamado',
    displayName: 'Tanjiro Kamado',
    ip: 'KMY',
    accentColor: '#f59e0b',
    deployLines: [
      { text: 'Total Concentration Breathing — I can smell the opening thread!' },
      { text: 'Nezuko and I will never let our bond be broken!' },
      { text: 'Steady your breath and strike true!' },
    ],
    raidLines: [
      { text: 'Hinokami Kagura: Clear Blue Sky! Blaze through their defense!' },
      { text: 'Water Breathing Tenth Form: Constant Flux!' },
      { text: 'I see the opening thread — full power strike!' },
    ],
  },
  {
    key: 'nezuko kamado',
    displayName: 'Nezuko Kamado',
    ip: 'KMY',
    accentColor: '#f472b6',
    deployLines: [
      { text: 'Mmmph! *Crimson Blood Demon Art sparks to life!*' },
      { text: '*Dashes fiercely onto the Front Line to protect Tanjiro!*' },
      { text: '*Pink flames ignite around her heel strike!*' },
    ],
    raidLines: [
      { text: 'Blood Demon Art: Exploding Blood — sear through the shadows!' },
      { text: '*Awakened demon horn gleams as blazing kicks shatter the guard!*' },
      { text: '*Blazing crimson aura erupts across the Front Line!*' },
    ],
  },
  {
    key: 'muzan kibutsuji',
    displayName: 'Muzan Kibutsuji',
    ip: 'KMY',
    accentColor: '#7e22ce',
    deployLines: [
      { text: 'Do I look pale to you? Bow before the progenitor of demons.' },
      { text: 'Humans are fragile ephemera — your Front Line will crumble.' },
      { text: 'My Twelve Kizuki will erase every trace of resistance.' },
    ],
    raidLines: [
      { text: 'Biokinesis whips unleashed — shred everything in reach!' },
      { text: 'You dare raise a blade against perfection? Futile.' },
      { text: 'Witness 5000 BP of absolute nightmare!' },
    ],
  },
  {
    key: 'akaza',
    displayName: 'Akaza',
    ip: 'KMY',
    accentColor: '#ec4899',
    deployLines: [
      { text: 'What a refined fighting spirit! Let us clash forever!' },
      { text: 'Upper Three Akaza — show me your strongest stance!' },
      { text: 'Become a demon and perfect your martial art!' },
    ],
    raidLines: [
      { text: 'Technique Deployment: Destructive Death — Compass Needle!' },
      { text: 'Annihilation Type! Shatter every blocker in front of me!' },
      { text: 'Your battle spirit is blazing — take my strongest blow!' },
    ],
  },
  // Code Geass
  {
    key: 'lelouch',
    displayName: 'Lelouch vi Britannia',
    ip: 'CGH',
    accentColor: '#a855f7',
    deployLines: [
      { text: 'If the king does not move, his subordinates will not follow.' },
      { text: 'All according to Zero\'s grand calculation.' },
      { text: 'Lelouch vi Britannia commands you: yield the Front Line!' },
    ],
    raidLines: [
      { text: 'Checkmate! The Black Knights spring the trap!' },
      { text: 'Hadron Cannons locked — fire across their entire formation!' },
      { text: 'To defeat evil, I shall become an even greater mastermind!' },
    ],
  },
  {
    key: 'gawain',
    displayName: 'Gawain (Zero & C.C.)',
    ip: 'CGH',
    accentColor: '#9333ea',
    deployLines: [
      { text: 'Gawain descending! Druid System scanning every enemy slot.' },
      { text: 'Dual Hadron Cannons charging — Zero takes the sky.' },
      { text: 'C.C., stabilize output. We end their Front Line now.' },
    ],
    raidLines: [
      { text: 'Hadron Cannon full salvo! Obliterate their defense!' },
      { text: 'Slash Harkens deployed — zero blind spots left!' },
      { text: 'Behold the flagship of the Order of the Black Knights!' },
    ],
  },
  {
    key: 'suzaku',
    displayName: 'Suzaku Kururugi',
    ip: 'CGH',
    accentColor: '#22c55e',
    deployLines: [
      { text: 'Lancelot launching! I will stop this chaos from within!' },
      { text: 'Knight of Seven Suzaku Kururugi, engaging on the Front Line!' },
      { text: 'Wrong methods can never create a righteous victory.' },
    ],
    raidLines: [
      { text: 'Lancelot Air Cavalry — Float Unit engaged at max thrust!' },
      { text: 'VARIS Rifle full burst — break straight through!' },
      { text: 'Blaze Luminous shields up! I will live and win this duel!' },
    ],
  },
  {
    key: 'lancelot',
    displayName: 'Lancelot Air Cavalry',
    ip: 'CGH',
    accentColor: '#10b981',
    deployLines: [
      { text: 'White Knightmare ascending — Air Cavalry systems green!' },
      { text: 'MVS Twin Blades drawn — cutting straight through the Front Line!' },
      { text: 'Unmatched agility and 5000 BP — intercept everything!' },
    ],
    raidLines: [
      { text: 'Maser Vibration Swords at full output — spin-kick strike!' },
      { text: 'High-altitude dive! No blocker can withstand this impact!' },
      { text: 'Lancelot Air Cavalry, full speed assault!' },
    ],
  },
  // Sword Art Online
  {
    key: 'kirito',
    displayName: 'Kirito',
    ip: 'SAO',
    accentColor: '#2563eb',
    deployLines: [
      { text: 'Elucidator and Dark Repulser ready — switch!' },
      { text: 'I am clearing this stage myself if I have to.' },
      { text: 'Black Swordsman on the Front Line — watch the speed!' },
    ],
    raidLines: [
      { text: 'Dual Blades: Starburst Stream! Sixteen consecutive hits!' },
      { text: 'System Call: Enhance Armament — unleash Night Sky Blade!' },
      { text: 'I will surpass the system right here, right now!' },
    ],
  },
  {
    key: 'asuna',
    displayName: 'Asuna',
    ip: 'SAO',
    accentColor: '#38bdf8',
    deployLines: [
      { text: 'Lambent Light drawn — Flash speed engaging!' },
      { text: 'Kirito, leave the flank to me! Switch!' },
      { text: 'Knights of the Blood Oath Vice-Commander, stepping forward!' },
    ],
    raidLines: [
      { text: 'Mother\'s Rosario! Eleven-hit thrust straight through your line!' },
      { text: 'Flashing Penetrator — faster than the eye can follow!' },
      { text: 'I will protect everyone standing beside me!' },
    ],
  },
  {
    key: 'alice',
    displayName: 'Alice Synthesis Thirty',
    ip: 'SAO',
    accentColor: '#facc15',
    deployLines: [
      { text: 'Integrity Knight Alice Synthesis Thirty — draw your weapon.' },
      { text: 'The Fragrant Olive Sword answers my call.' },
      { text: 'By the honor of the Axiom Knights, I hold this Front Line.' },
    ],
    raidLines: [
      { text: 'Enhance Armament! Golden petals of the Osmanthus Blade, scatter!' },
      { text: 'Release Recollection — a storm of blinding golden light!' },
      { text: 'Stand resolute! Witness the pride of an Integrity Knight!' },
    ],
  },
  {
    key: 'eugeo',
    displayName: 'Eugeo',
    ip: 'SAO',
    accentColor: '#60a5fa',
    deployLines: [
      { text: 'Blue Rose Sword in hand — Stay Cool, Kirito!' },
      { text: 'I will not freeze up anymore. I am fighting forward!' },
      { text: 'Frost aura rising across the Energy and Front Lines.' },
    ],
    raidLines: [
      { text: 'Enhance Armament: Blue Rose Sword! Freeze their whole front!' },
      { text: 'Release Recollection — crimson and ice bloom together!' },
      { text: 'My sword carries every promise I made!' },
    ],
  },
  // One Punch Man
  {
    key: 'saitama',
    displayName: 'Saitama',
    ip: 'OPM',
    accentColor: '#eab308',
    deployLines: [
      { text: 'I am just a guy who is a hero for fun. Let us make this quick.' },
      { text: 'Bargain sale starts in ten minutes — can we wrap this up?' },
      { text: 'Oh, 10,000 BP? Neat. Whose turn is it?' },
    ],
    raidLines: [
      { text: 'Killer Move, Serious Series: Serious Punch!' },
      { text: 'Consecutive Normal Punches — hope your blockers are ready.' },
      { text: 'One punch is usually enough.' },
    ],
  },
  {
    key: 'genos',
    displayName: 'Genos',
    ip: 'OPM',
    accentColor: '#f59e0b',
    deployLines: [
      { text: 'Demon Cyborg online. Analyzing opponent BP and Energy.' },
      { text: 'Master Saitama is watching — I cannot afford a single error!' },
      { text: 'Core output at 100%. Preparing thermal strike.' },
    ],
    raidLines: [
      { text: 'INCINERATE! Full-power Spiral Incineration Cannon!' },
      { text: 'Machine Gun Blows — overwhelming your Front Line!' },
      { text: 'Target locked. Eliminating threat immediately!' },
    ],
  },
  {
    key: 'garou',
    displayName: 'Garou',
    ip: 'OPM',
    accentColor: '#ef4444',
    deployLines: [
      { text: 'Time for the Hero Hunt! Let us see what you heroes are made of.' },
      { text: 'Your timing is sloppy. I already read your entire combo.' },
      { text: 'The unfair heroes always win? Not on my battlefield.' },
    ],
    raidLines: [
      { text: 'Water Stream Rock Smashing Fist — deflect and counter!' },
      { text: 'Whirlwind Iron Cutting Fist! Tear straight through your guard!' },
      { text: 'I am evolving mid-battle — try keeping up with my Impact!' },
    ],
  },
  {
    key: 'sonic',
    displayName: "Speed-o'-Sound Sonic",
    ip: 'OPM',
    accentColor: '#dc2626',
    deployLines: [
      { text: 'My speed leaves afterimages — can your blockers even see me?' },
      { text: 'Ninja art ready. One flash and your Front Line falls.' },
      { text: 'Where is Saitama? I have a rematch to settle!' },
    ],
    raidLines: [
      { text: 'Tenfold Funeral! Ten afterimages converging at once!' },
      { text: 'Wind Blade Kick — faster than sound itself!' },
      { text: 'Hail of Carnage! Zero escape from my speed!' },
    ],
  },
  // Attack on Titan
  {
    key: 'eren',
    displayName: 'Eren Jaeger',
    ip: 'AOT',
    accentColor: '#ef4444',
    deployLines: [
      { text: 'If you win, you live. If you lose, you die. Fight! Fight!' },
      { text: 'I will keep moving forward until every enemy is destroyed.' },
      { text: 'ODM gear hooked — charging the Front Line!' },
    ],
    raidLines: [
      { text: '*Golden lightning strikes!* Attack Titan awakened — ROAR!' },
      { text: 'Hardened fists locked — smash straight through their Armored wall!' },
      { text: 'For freedom — nothing on this board can cage me!' },
    ],
  },
  {
    key: 'mikasa',
    displayName: 'Mikasa Ackermann',
    ip: 'AOT',
    accentColor: '#f43f5e',
    deployLines: [
      { text: 'This world is cruel, yet still beautiful. I will protect Eren.' },
      { text: 'Twin ultrahard blades ready — I am worth a hundred soldiers.' },
      { text: 'Stand aside, or I will cut straight through your line.' },
    ],
    raidLines: [
      { text: 'Full-throttle ODM strike! Spinning slash through every defense!' },
      { text: 'Thunder Spear locked — detonate on impact!' },
      { text: 'Anyone who threatens my allies falls right here!' },
    ],
  },
  {
    key: 'reiner',
    displayName: 'Reiner Braun (Armored Titan)',
    ip: 'AOT',
    accentColor: '#22c55e',
    deployLines: [
      { text: 'I am the Armored Titan — and we settle this right here, right now!' },
      { text: 'Hardened plating engaged. Try breaking through 5000 BP!' },
      { text: 'A Warrior fulfills his mission to the very end.' },
    ],
    raidLines: [
      { text: 'Armored Titan full-speed tackle! Shatter the gate!' },
      { text: 'No blade can scratch this armor — push forward!' },
      { text: 'Right here, right now — we decide everything!' },
    ],
  },
  {
    key: 'annie',
    displayName: 'Annie Leonhart (Female Titan)',
    ip: 'AOT',
    accentColor: '#10b981',
    deployLines: [
      { text: 'Step into range and my crystallized kick will end it.' },
      { text: 'Female Titan stepping onto the Front Line — stay sharp.' },
      { text: 'I only care about making it back alive.' },
    ],
    raidLines: [
      { text: 'Crystal-hardened roundhouse strike — zero mercy!' },
      { text: 'Female Titan roar! Breaking through every blocker!' },
      { text: 'Too slow — your stance was wide open.' },
    ],
  },
  {
    key: 'zeke',
    displayName: 'Zeke Jaeger (Beast Titan)',
    ip: 'AOT',
    accentColor: '#16a34a',
    deployLines: [
      { text: 'Play ball! Let us aim for a perfect game across your Front Line.' },
      { text: 'Beast Titan winding up — take cover if you can.' },
      { text: 'What a tragic waste of lives on that side of the field.' },
    ],
    raidLines: [
      { text: 'Supersonic boulder pitch! Scatter their entire formation!' },
      { text: 'Perfect game pitch — crushing straight through your guard!' },
      { text: 'My throw leaves nothing standing on the Front Line!' },
    ],
  },
];

export const RIVAL_CLASH_PAIRS: RivalClashPair[] = [
  {
    id: 'gojo-vs-sukuna',
    charA: 'satoru gojo',
    charB: 'sukuna',
    exchanges: [
      {
        lineA: { text: 'You are the challenger here, King of Curses. Ready for Limitless?' },
        lineB: { text: 'Big words for a fish on my cutting board, Satoru Gojo!' },
      },
      {
        lineA: { text: 'Nah — I would win.' },
        lineB: { text: 'Then let Malevolent Shrine put that arrogance to the test!' },
      },
    ],
  },
  {
    id: 'yuji-vs-sukuna',
    charA: 'yuji itadori',
    charB: 'sukuna',
    exchanges: [
      {
        lineA: { text: 'I am not your vessel anymore, Sukuna — I am taking you down!' },
        lineB: { text: 'Pathetic brat! Dare to raise your fists against me?' },
      },
    ],
  },
  {
    id: 'yuji-vs-megumi',
    charA: 'yuji itadori',
    charB: 'megumi fushiguro',
    exchanges: [
      {
        lineA: { text: 'Sparring match, Fushiguro? Do not hold back your shadows!' },
        lineB: { text: 'Try not to get caught off-guard, Itadori.' },
      },
    ],
  },
  {
    id: 'ichigo-vs-yhwach',
    charA: 'ichigo kurosaki',
    charB: 'yhwach',
    exchanges: [
      {
        lineA: { text: 'I will shatter whatever future you claim to see, Yhwach!' },
        lineB: { text: 'Foolish son born in the dark — your Bankai is already broken.' },
      },
      {
        lineA: { text: 'Getsugatensho! Fate is decided by my own blade!' },
        lineB: { text: 'Show me your despair beneath The Almighty!' },
      },
    ],
  },
  {
    id: 'ichigo-vs-byakuya',
    charA: 'ichigo kurosaki',
    charB: 'byakuya kuchiki',
    exchanges: [
      {
        lineA: { text: 'Byakuya! Let us see if Senbonzakura can keep up with my speed!' },
        lineB: { text: 'Very well, Ichigo Kurosaki. Show me the edge of your Bankai.' },
      },
    ],
  },
  {
    id: 'rukia-vs-as-nodt',
    charA: 'rukia kuchiki',
    charB: 'äs nödt',
    exchanges: [
      {
        lineA: { text: 'Your Fear cannot freeze a heart already tempered by ice!' },
        lineB: { text: 'Impossible... even absolute zero should tremble before Tatarforas!' },
      },
    ],
  },
  {
    id: 'gon-vs-hisoka',
    charA: 'gon freecss',
    charB: 'hisoka',
    exchanges: [
      {
        lineA: { text: 'This time I am landing a clean punch right on your face, Hisoka!' },
        lineB: { text: 'Oh yes, Gon! Show me that dazzling Enhancer glow!' },
      },
      {
        lineA: { text: 'Jajanken — ROCK! Take this!' },
        lineB: { text: 'Marvelous! Let Bungee Gum test your resolve!' },
      },
    ],
  },
  {
    id: 'kurapika-vs-chrollo',
    charA: 'kurapika',
    charB: 'chrollo',
    exchanges: [
      {
        lineA: { text: 'Leader of the Phantom Troupe — my chains were forged for you!' },
        lineB: { text: 'The Chain User... let us see if vengeance clouds your judgment.' },
      },
    ],
  },
  {
    id: 'killua-vs-illumi',
    charA: 'killua zoldyck',
    charB: 'illumi',
    exchanges: [
      {
        lineA: { text: 'Your needle is gone, Illumi — I choose my own battles now!' },
        lineB: { text: 'Rebellious as ever, Kil. Time to teach you obedience.' },
      },
    ],
  },
  {
    id: 'tanjiro-vs-muzan',
    charA: 'tanjiro kamado',
    charB: 'muzan kibutsuji',
    exchanges: [
      {
        lineA: { text: 'Muzan Kibutsuji! I will never forgive what you did — Hinokami Kagura!' },
        lineB: { text: 'Those hanafuda earrings again... I will erase you from existence!' },
      },
    ],
  },
  {
    id: 'tanjiro-vs-akaza',
    charA: 'tanjiro kamado',
    charB: 'akaza',
    exchanges: [
      {
        lineA: { text: 'Rengoku did not lose to you, Akaza! Feel Sun Breathing!' },
        lineB: { text: 'Your fighting spirit has sharpened, Tanjiro — show me everything!' },
      },
    ],
  },
  {
    id: 'nezuko-vs-daki',
    charA: 'nezuko kamado',
    charB: 'daki',
    exchanges: [
      {
        lineA: { text: '*Blazing Exploding Blood erupts straight at the obi sashes!*' },
        lineB: { text: 'How dare a filthy little demon burn my sash?!' },
      },
    ],
  },
  {
    id: 'lelouch-vs-suzaku',
    charA: 'lelouch',
    charB: 'suzaku',
    exchanges: [
      {
        lineA: { text: 'Still clinging to Britannia\'s ideals, Suzaku? Outmaneuver this!' },
        lineB: { text: 'I will stop you, Lelouch — Lancelot will break your scheme!' },
      },
    ],
  },
  {
    id: 'gawain-vs-lancelot',
    charA: 'gawain',
    charB: 'lancelot',
    exchanges: [
      {
        lineA: { text: 'Gawain Hadron Cannons locked on Lancelot — checkmate, White Knight!' },
        lineB: { text: 'Lancelot Air Cavalry evading! Zero, your rebellion ends here!' },
      },
    ],
  },
  {
    id: 'kirito-vs-alice',
    charA: 'kirito',
    charB: 'alice',
    exchanges: [
      {
        lineA: { text: 'Alice! Remember who you really are — cross swords with me!' },
        lineB: { text: 'Enough talk, Black Swordsman! Face the Osmanthus Blade!' },
      },
    ],
  },
  {
    id: 'kirito-vs-eugeo',
    charA: 'kirito',
    charB: 'eugeo',
    exchanges: [
      {
        lineA: { text: 'Stay cool, Eugeo — show me how sharp the Blue Rose Sword has become!' },
        lineB: { text: 'I am not falling behind you anymore, Kirito!' },
      },
    ],
  },
  {
    id: 'asuna-vs-alice',
    charA: 'asuna',
    charB: 'alice',
    exchanges: [
      {
        lineA: { text: 'I will not yield an inch — Flash speed versus Integrity Knight!' },
        lineB: { text: 'Impressive swordsmanship! Show me your resolve!' },
      },
    ],
  },
  {
    id: 'saitama-vs-garou',
    charA: 'saitama',
    charB: 'garou',
    exchanges: [
      {
        lineA: { text: 'You are that hero hunter guy, right? Try not to wreck my cape.' },
        lineB: { text: 'Finally, a real fight! Witness absolute evil\'s martial arts!' },
      },
    ],
  },
  {
    id: 'saitama-vs-sonic',
    charA: 'saitama',
    charB: 'sonic',
    exchanges: [
      {
        lineA: { text: 'Oh, it is you again — uh, Panic? Fast Guy?' },
        lineB: { text: 'It is Speed-o\'-Sound Sonic! Taste my Tenfold Funeral!' },
      },
    ],
  },
  {
    id: 'genos-vs-garou',
    charA: 'genos',
    charB: 'garou',
    exchanges: [
      {
        lineA: { text: 'Hero Hunter Garou located — engaging Incineration Cannons!' },
        lineB: { text: 'A shiny S-Class cyborg? Let us see how fast you scrap!' },
      },
    ],
  },
  {
    id: 'eren-vs-reiner',
    charA: 'eren',
    charB: 'reiner',
    exchanges: [
      {
        lineA: { text: 'You damn traitor, Reiner! I will crush that Armored shell!' },
        lineB: { text: 'Come at me, Eren! We settle this as Warriors right here!' },
      },
    ],
  },
  {
    id: 'mikasa-vs-annie',
    charA: 'mikasa',
    charB: 'annie',
    exchanges: [
      {
        lineA: { text: 'Female Titan — fall right now, Annie!' },
        lineB: { text: 'Your blades are fast, Mikasa, but crystal does not break easily.' },
      },
    ],
  },
  {
    id: 'eren-vs-zeke',
    charA: 'eren',
    charB: 'zeke',
    exchanges: [
      {
        lineA: { text: 'I choose my own path, Zeke — forward until freedom!' },
        lineB: { text: 'Stubborn little brother... let the Beast Titan stop your charge.' },
      },
    ],
  },
];

export function findCharacterProfile(cardName: string): CharacterProfile | null {
  const low = cardName.toLowerCase();
  for (const p of CHARACTER_PROFILES) {
    if (low.includes(p.key)) return p;
  }
  return null;
}

export function findRivalClash(
  attackerName: string,
  defenderName: string,
): { pair: RivalClashPair; attackerIsA: boolean } | null {
  const a = attackerName.toLowerCase();
  const b = defenderName.toLowerCase();
  for (const pair of RIVAL_CLASH_PAIRS) {
    if (a.includes(pair.charA) && b.includes(pair.charB)) {
      return { pair, attackerIsA: true };
    }
    if (a.includes(pair.charB) && b.includes(pair.charA)) {
      return { pair, attackerIsA: false };
    }
  }
  return null;
}

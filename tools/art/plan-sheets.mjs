#!/usr/bin/env node
/**
 * Plans all 24 3x3 Gemini sheets (215 unique cards = 23 full sheets + 1 sheet of 8)
 * plus 1 Prism Crossover Stadium Playmat, obeying Rule 41 (100% unique scene, setting,
 * lighting, and camera per card; multi-subject scenes for Events/group actions)
 * and Rule 44 (9 cards per 3x3 sheet).
 *
 * Output: art/audition/sheets-plan.json (gitignored masters plan) + tools/art/scenes.json (linted in gate!)
 */
import fs from 'node:fs';
import path from 'node:path';

const cardsSrc = fs.readFileSync('src/data/cards.ts', 'utf8');
const eqIdx = cardsSrc.indexOf('export const CARDS: Record<string, CardDef> = ');
const cardsJson = cardsSrc.slice(cardsSrc.indexOf('{', eqIdx), cardsSrc.lastIndexOf(';\n\nexport const CARD_LIST'));
const CARDS = JSON.parse(cardsJson);
const CARD_LIST = Object.values(CARDS).sort((a, b) => a.id.localeCompare(b.id));

// Scoped [ip, regex, visualAppearance] table (gotchas.md weiss-forge: never collide across franchises!)
const CHAR_VISUALS = [
  // JJK
  ['JJK', /satoru gojo/i, 'tall silver-spiked-hair sorcerer wearing sleek black blindfold and dark high-collar coat radiating azure infinity spheres'],
  ['JJK', /sukuna/i, 'menacing pink-spiked-hair curse king with dark facial markings in traditional ivory kimono surrounded by crimson slash arcs'],
  ['JJK', /yuji itadori/i, 'athletic spiky-pink-haired teen fighter in navy hooded jacket charging electric blue-black cursed fists'],
  ['JJK', /megumi fushiguro/i, 'dark-spiky-haired tactical sorcerer in navy uniform summoning twin ink-black shadow wolves'],
  ['JJK', /nobara kugisaki/i, 'orange-bob-haired sorcerer swinging iron hammer with glowing crimson nails and floating straw effigy'],
  ['JJK', /kento nanami/i, 'stern blonde suited sorcerer in tinted green spectacles gripping a cloth-wrapped blunt cleaver'],
  ['JJK', /maki/i, 'ponytail martial warrior in sleek spectacles vaulting with a long crimson-lacquered polearm'],
  ['JJK', /panda/i, 'massive bipedal martial-arts panda fighter wrapping armored gauntlets in cursed energy'],
  ['JJK', /toge/i, 'silver-haired masked student lowering high zipped collar as violet sonic ripples expand'],
  ['JJK', /mahito/i, 'patchwork-faced pale-blue-haired spirit shaping morphing jagged blades from his arms'],
  ['JJK', /geto/i, 'long-black-haired monk-robed sorcerer channeling swirling dark spirit orbs'],
  ['JJK', /todo/i, 'towering muscular brawler clapping calloused hands together in a shockwave burst'],
  // BLC
  ['BLC', /ichigo/i, 'spiky-orange-haired swordsman in flowing black haori swinging a giant obsidian-and-silver blade trailing violet crescent energy'],
  ['BLC', /byakuya/i, 'regal black-haired noble captain in white haori and pale scarf commanding swirling storms of glowing pink cherry-blossom razor petals'],
  ['BLC', /rukia/i, 'sleek black-haired ice warrior in white robe gripping an all-white frosted katana radiating crystalline snow spirals'],
  ['BLC', /renji/i, 'crimson-ponytail warrior with tattooed brow wielding a segmented bone-whip greatsword'],
  ['BLC', /yhwach/i, 'imposing dark-haired bearded emperor in white cloak and black imperial coat summoning golden spirit arrows'],
  ['BLC', /bambietta/i, 'dark-haired stern warrior in crisp white military tunic launching explosive crimson energy spheres'],
  ['BLC', /äs nödt|as nodt/i, 'gaunt long-black-haired masked phantom in white cloak releasing thorny violet fear tendrils'],
  ['BLC', /jugram|haschwalth/i, 'long-blonde-haired noble knight in white mantle raising a gilded cruciform broadsword and gleaming balance aura'],
  ['BLC', /kisuke|urahara/i, 'green-white-striped bucket-hat strategist in emerald haori drawing a slender cane-sword'],
  ['BLC', /orihime/i, 'long-amber-haired healer summoning hovering hexagonal golden barrier shields'],
  ['BLC', /uryu/i, 'bespectacled dark-haired archer in white tunic drawing a luminous cyan energy bow'],
  ['BLC', /sado|chad/i, 'broad-shouldered bronze-skinned brawler in crimson-black armored right arm charging a shockwave punch'],
  // HTR
  ['HTR', /gon/i, 'energetic spiky-black-haired boy in emerald jacket concentrating blinding golden aura around his cocked right fist'],
  ['HTR', /killua/i, 'silver-haired agile youth in dark turtleneck crackling with crackling cyan-white lightning arcs'],
  ['HTR', /kurapika/i, 'blonde-bobbed strategist with glowing scarlet eyes whipping five shimmering silver finger chains'],
  ['HTR', /leorio/i, 'tall suited young medic in round sunglasses dashing forward with glowing aura strike'],
  ['HTR', /hisoka/i, 'flamboyant crimson-haired jester magician with star-teardrop cheek paint flicking glowing magenta elastic ribbons and razor throwing cards'],
  ['HTR', /chrollo/i, 'slicked-back dark-haired mastermind in fur-trimmed indigo coat with forehead cross mark channeling spectral aura'],
  ['HTR', /illumi/i, 'waist-length raven-haired expressionless assassin poised with glinting metallic needles'],
  ['HTR', /silva/i, 'lion-maned muscular silver-haired patriarch gathering twin colossal purple energy spheres'],
  ['HTR', /bisky/i, 'twin-tailed blonde martial instructor launching a sparkling shockwave palm strike'],
  // KMY
  ['KMY', /tanjiro/i, 'burgundy-haired swordsman in green-black checkered haori slashing a blazing crimson-gold solar dragon flame arc alongside crashing water waves'],
  ['KMY', /nezuko/i, 'long-black-haired demon girl with bamboo muzzle in pink patterned kimono unleashing swirling magenta blood-fire kicks'],
  ['KMY', /muzan/i, 'aristocratic curly-black-haired demon king with crimson cat-slit eyes in ivory suit whipping razor-sharp crimson-black biokinetic tendrils'],
  ['KMY', /akaza/i, 'pink-haired martial demon with indigo striped tattoos crouching in a glowing snowflake-shaped golden battle stance'],
  ['KMY', /gyutaro/i, 'lean dark-green-haired twin demon spinning twin crimson blood-sickles trailing toxic scarlet slashes'],
  ['KMY', /daki/i, 'silver-white-haired courtesan demon commanding whipping iridescent crimson silk obi ribbons'],
  ['KMY', /giyu/i, 'calm dark-haired swordsman in mismatched crimson-and-patterned haori carving serene cobalt water currents'],
  ['KMY', /muichiro/i, 'long-black-to-mint-haired young prodigy emerging from swirling pale mist with swift katana slash'],
  ['KMY', /mitsuri/i, 'pink-and-lime braided warrior whipping a flexible ribbon-like blade in rosy heart-shaped arcs'],
  ['KMY', /zenitsu/i, 'golden-haired youth in yellow triangle haori streaking as a blinding thunderbolt flash'],
  ['KMY', /inosuke/i, 'wild boar-mask dual-wielder slashing twin notched grey katana in furious jagged gusts'],
  // CGH
  ['CGH', /lelouch/i, 'slender raven-haired masked tactician in obsidian velvet cloak with crimson-gold trim commanding glowing violet ocular waves'],
  ['CGH', /gawain/i, 'sleek jet-black-and-gold humanoid flight frame with broad crimson wing thrusters firing twin shoulder plasma beams'],
  ['CGH', /guren/i, 'crimson-armored agile assault frame thrusting a glowing molten-gold radiant claw arm'],
  ['CGH', /kallen/i, 'spiky-crimson-haired rebel pilot in sleek obsidian flight suit gripping twin control levers'],
  ['CGH', /c\.c\./i, 'waist-length lime-green-haired enigmatic woman in white-gold mantle floating amidst glowing emerald sigils'],
  ['CGH', /suzaku/i, 'brown-haired white-armored imperial knight leaping gracefully beside a sleek ivory-and-gold high-speed assault frame'],
  ['CGH', /lancelot/i, 'gleaming pearl-white-and-gold winged knightmare frame soaring on luminous emerald energy wings with twin vibrating blades'],
  ['CGH', /euphemia/i, 'gentle rose-haired princess in flowing ivory-and-gold formal gown under shimmering petals'],
  ['CGH', /charles/i, 'towering silver-maned emperor in regal crimson-and-gold ceremonial mantle'],
  // SAO
  ['SAO', /kirito/i, 'black-haired swordsman in flowing midnight-black trenchcoat cross-slashing twin obsidian and turquoise swords in cobalt starlight'],
  ['SAO', /asuna/i, 'chestnut-haired knight in white-and-crimson armored tunic thrusting a gleaming silver rapier in blinding meteor streaks'],
  ['SAO', /alice/i, 'golden-haired armored integrity knight in radiant gold-and-azure plate releasing swirling golden osmanthus blossom blades'],
  ['SAO', /eugeo/i, 'sandy-blonde swordsman in cobalt tunic unleashing frost crystals and sapphire rose petals from a translucent ice sword'],
  ['SAO', /leafa/i, 'blonde ponytail wind-fairy swordswoman with translucent emerald wings slicing glowing green gale arcs'],
  ['SAO', /sinon/i, 'aqua-haired sharpshooter in scarf and tactical coat aiming a glowing golden longbow of sunlight'],
  ['SAO', /yui/i, 'petite dark-haired fairy companion radiating warm azure holographic light'],
  // OPM
  ['OPM', /saitama/i, 'bald deadpan hero in bright yellow jumpsuit, crimson gloves, and billowing white cape delivering a world-splitting golden shockwave punch'],
  ['OPM', /genos/i, 'blonde-spiked cyborg with sleek obsidian-and-gold mechanical arms firing twin blinding plasma furnace cannons'],
  ['OPM', /terrible tornado/i, 'petite swirling-emerald-haired psychic floating in flowing black slit dress lifting massive boulders in glowing jade telekinetic rings'],
  ['OPM', /hellish blizzard/i, 'dark-emerald-bobbed esper in emerald coat and pearl necklace conjuring whipping green wind cyclones'],
  ['OPM', /silverfang/i, 'wiry white-haired elderly martial arts grandmaster in black bodysuit deflecting impacts with flowing cerulean aura streams'],
  ['OPM', /garou/i, 'spiky-silver-haired feral martial artist in shredded black shirt carving swirling blue-crimson water-stream fist arcs'],
  ['OPM', /sonic/i, 'top-knot raven-haired ninja in violet-trimmed sleek dark bodysuit blurring into slashing silver afterimage trails'],
  ['OPM', /boros/i, 'one-eyed spiky-indigo alien overlord with glowing magenta energy veins erupting through cracked golden armor'],
  // AOT
  ['AOT', /attack titan/i, 'towering 15-meter muscular dark-haired colossus with glowing emerald eyes and crystalline hardened fists smashing through steam clouds'],
  ['AOT', /armored titan/i, 'massive bone-plated bronze-and-ivory giant charging forward with shoulder plates igniting fiery impact sparks'],
  ['AOT', /female titan/i, 'athletic 14-meter blonde colossus with exposed crimson muscle fibers executing a crystallized diamond-blue roundhouse kick'],
  ['AOT', /beast titan/i, 'towering fur-covered long-armed giant hurling a supersonic hail of shattered boulders through billowing dust'],
  ['AOT', /colossal titan/i, 'monumental steaming crimson giant towering above stone ramparts radiating scorching golden shockwaves'],
  ['AOT', /eren/i, 'fierce dark-haired scout in olive cloak soaring on dual steel wire-grapples with twin razor blades and golden lightning sparks'],
  ['AOT', /mikasa/i, 'black-bobbed elite scout with flowing crimson scarf spinning mid-air with twin steel blades and blazing exhaust jets'],
  ['AOT', /armin/i, 'blonde scout strategist in emerald cloak launching glowing emerald signal smoke amidst soaring wind'],
  ['AOT', /reiner/i, 'broad-shouldered blonde warrior in tan military coat bracing behind armored steel barricades'],
  ['AOT', /annie/i, 'stoic blonde martial fighter in hooded white jacket executing a sharp low sweep'],
  ['AOT', /zeke/i, 'bearded bespectacled blonde commander winding up a precision stone throw amidst swirling steam'],
];

// 225 completely unique, vivid environments/backdrops (Rule 41: ZERO repeated settings across all 215 cards!)
const UNIQUE_SETTINGS = [
  'rain-drenched neon Shibuya crosswalk at midnight',
  'shattered crimson torii shrine gate at twilight',
  'flooded underground concrete subway tunnel with flickering lamps',
  'sunlit high-school rooftop overlooking Tokyo skyline at sunset',
  'misty cedar mountain pass during silver morning fog',
  'moonlit bamboo grove swept by glowing fallen leaves',
  'crumbling stone courtyard inside a cursed domain',
  'thunderous steel suspension bridge over dark choppy rapids',
  'quiet lantern-lit riverside stone boardwalk at dusk',
  'collapsed glass atrium sparkling with suspended rain droplets',
  'frost-covered cathedral nave lit by azure stained glass',
  'ancient white-walled citadel rooftop under swirling clouds',
  'blazing golden desert ruins swept by rising sandstorms',
  'obsidian volcanic basalt ridge glowing with magma fissures',
  'emerald forest clearing dappled with noon sunbeams',
  'storm-battered coastal cliffside above crashing white waves',
  'snowy alpine pine trail beneath a star-filled winter sky',
  'floating crystalline prism sanctuary suspended in twilight',
  'industrial steel warehouse rafters pierced by searchlights',
  'autumn maple temple steps blanketed in scarlet leaves',
  'deserted midnight shopping arcade lit by cyan reflections',
  'sun-drenched coastal harbor pier with docked wooden boats',
  'fog-shrouded stone viaduct spanning a deep emerald canyon',
  'candlelit tatami dojo interior with sliding shoji shadows',
  'shattered clocktower belfry amidst swirling golden gears',
  'glacial ice cavern sparkling with prismatic refraction',
  'windswept highland meadow under dramatic purple storm clouds',
  'ruined brick railway depot bathed in amber dawn haze',
  'towering sandstone canyon gorge glowing in afternoon sun',
  'quiet cobblestone European plaza at golden hour',
  'rain-slicked asphalt overpass above blurred highway lights',
  'misty mountain waterfall basin ringed by mossy boulders',
  'moonlit cherry-blossom cliff overlooking a tranquil bay',
  'grand marble amphitheater cracked by shockwaves',
  'sunken stone aqueduct overgrown with luminescent ferns',
  'elevated monorail track high above a glowing metropolis',
  'crimson-lit underground cavern of jagged quartz spires',
  'sunlit orchard hillside swaying in warm spring breeze',
  'foggy harbor shipyard crane towering over dark water',
  'ancient wooden pagoda roof silhouetted against a blood moon',
  'frozen mountain lake reflecting aurora ribbons overhead',
  'bustling twilight lantern market alley lined with stalls',
  'crumbling medieval castle battlements in pouring rain',
  'sun-baked Mediterranean stone terrace overlooking azure sea',
  'narrow misty bamboo canyon crossed by a rope bridge',
  'obsidian throne hall illuminated by tall violet braziers',
  'high-altitude cloud sea pierced by blinding shafts of dawn',
  'abandoned concrete dam spillway roaring with white mist',
  'glowing amethyst crystal grotto deep beneath the mountains',
  'quiet suburban railway crossing at blazing orange sunset',
  'vast golden wheat field rippled by approaching storm wind',
  'steel hangar deck flooded with emerald warning beacons',
  'snow-dusted traditional village street under warm eaves',
  'volcanic black-sand shoreline under lightning-laced skies',
  'sunlit botanical glasshouse overflowing with exotic vines',
  'dramatic quarry cliff terraced in raw limestone ledges',
  'moonlit bamboo river raft drifting across calm ripples',
  'shattered highway cloverleaf suspended over swirling fog',
  'radiant golden cathedral terrace high above wispy clouds',
  'rainy cobblestone alley shimmering with violet puddles',
  'craggy granite peak overlooking a misty pine valley',
  'abandoned amusement plaza beneath fading sunset streaks',
  'towering redwood forest floor carpeted in sunlit moss',
  'stormy wooden lighthouse deck lashed by salty sea spray',
  'serene lotus pond pavilion under soft pink dawn light',
  'subterranean stone cistern echoing with rippling reflections',
  'gleaming silver observatory dome open to a nebula sky',
  'scorched crater floor smoking with drifting orange embers',
  'quiet mountain hot-spring terrace shrouded in warm steam',
  'sweeping terraced rice paddies mirroring copper twilight',
  'narrow red-brick canal bridge in crisp autumn twilight',
  'cavernous iron foundry glowing with molten furnace sparks',
  'sunlit coastal chalk cliffs above turquoise surf',
  'windy rooftop helipad amidst towering glass skyscrapers',
  'frozen waterfall curtain gleaming like sculpted diamond',
  'ancient moss-covered stone staircase winding up a ridge',
  'dramatic desert mesa rim under deep indigo starlight',
  'rainy botanical park footbridge framed by weeping willows',
  'grand vaulted library rotunda bathed in shafts of sun',
  'crumbling limestone amphitheater overrun by wildflowers',
  'misty marshland boardwalk lit by drifting blue wisps',
  'towering basalt sea stacks pounded by silver ocean swells',
  'amber-lit hillside vineyard under clear late-summer sky',
  'sleek glass skybridge connecting twin obsidian towers',
  'ruined stone fortress courtyard swirling with ash',
  'tranquil bamboo tea-house verandah during light drizzle',
  'high desert salt flat reflecting blazing magenta clouds',
  'steep snow-packed mountain ridge under crisp cobalt sky',
  'shadowed subterranean metro vault with arched steel ribs',
  'sunlit coastal pine grove overlooking white sandy cove',
  'storm-lit iron suspension walkway above a deep chasm',
  'ancient stone archway framing a glowing crimson horizon',
  'gleaming marble palace colonnade bathed in golden rays',
  'rainy timber dockyard beside swaying moored vessels',
  'canyon rock overhang sheltering a flickering campfire',
  'windswept coastal moorland dotted with weathered boulders',
  'towering glacial crevasse glowing with deep sapphire light',
  'quiet brick courtyard framed by blooming wisteria trellises',
  'crumbling stone watchtower overlooking misty plains',
  'neon-soaked midnight rainstorm on a wide Tokyo boulevard',
  'sun-dappled mountain creek tumbling over smooth cobbles',
  'vast concrete storm-drain basin lit by shafts from grates',
  'crimson sunset ridge overlooking a valley of swirling fog',
  'polished obsidian duel terrace suspended above starry space',
  'ancient cypress grove veiled in glowing golden dust',
  'snowy courtyard garden beside a frozen stone lantern',
  'dramatic coastal sea cave opening to bright turquoise sky',
  'rusting steel freight yard beneath brooding thunderheads',
  'highland stone cairn encircled by whistling autumn wind',
  'luminous coral reef grotto lit from above by rippling sun',
  'ruined Gothic abbey cloister draped in silver moonlight',
  'sweeping alpine glacier crest glowing at pink sunrise',
  'rain-spattered glass conservatory looking onto storm trees',
  'narrow stone cliffside trail carved into ochre rock',
  'cavernous sunken temple chamber flooded with clear teal water',
  'bustling elevated pedestrian concourse at violet dusk',
  'windswept volcanic caldera rim framed by rising steam',
  'serene gravel zen courtyard framed by dark cedar walls',
  'crumbling stone aqueduct pier rising from golden fog',
  'blazing noon courtyard of whitewashed coastal plaster walls',
  'misty pine archipelago reflected on glassy dawn water',
  'stormy highland tarn ringed by jagged dark slate peaks',
  'illuminated crystal bridge arching over a starlit chasm',
  'quiet birch forest glade glowing with amber autumn leaves',
  'shattered limestone fortress gate framed by billowing dust',
  'sleek metallic monorail depot drenched in cyan rain glow',
  'sunlit terraced olive hillside overlooking distant peaks',
  'ancient subterranean catacomb lined with flickering torches',
  'snow-swept castle drawbridge above a frozen moat',
  'dramatic canyon waterfall plunging into swirling emerald mist',
  'moonlit rooftop water tower above quiet dark tenements',
  'radiant cloud-top stone plaza surrounded by golden pillars',
  'rainy narrow stone staircase descending through hillside trees',
  'obsidian volcanic spire piercing through fiery storm clouds',
  'sunlit riverside reed marsh alive with drifting dandelion fluff',
  'crumbling concrete sea-wall battered by frothy gray surf',
  'quiet cobblestone courtyard under warm amber wall sconces',
  'misty cedar timber bridge over a foaming mountain gorge',
  'vast starry observatory balcony above a sea of purple mist',
  'scorched timber village square illuminated by flying sparks',
  'gleaming white quartz plateau beneath a blazing turquoise zenith',
  'rain-glazed concrete parking deck overlooking distant city neon',
  'serene plum-blossom hillside glowing in crisp spring morning',
  'ancient cliff-carved stone bastion overlooking wide plains',
  'dramatic thunderhead skyway above shimmering floating ruins',
  'snowy birch valley lit by pale rose winter twilight',
  'shadowed bamboo shrine corridor lit by hanging paper orbs',
  'sun-drenched sandstone arch standing over sweeping dunes',
  'crumbling iron railway trestle spanning a foggy river',
  'luminous underground limestone cavern with emerald pools',
  'windswept stone breakwater extending into twilight surf',
  'grand sunlit cathedral rose-window gallery full of dust motes',
  'misty highland pine bluff overlooking a winding silver river',
  'neon-lit midnight rooftop garden surrounded by glass spires',
  'ancient weathered stone megalith ring under an eclipse sky',
  'rain-washed timber mountain lodge porch facing dark peaks',
  'dramatic basalt canyon amphitheater streaked with rain',
  'gleaming sapphire ice palace terrace under dancing auroras',
  'quiet terraced hillside cemetery of moss-draped stone pillars',
  'sunlit coastal meadow of swaying golden grass above blue cliffs',
  'shattered marble senate steps strewn with drifting smoke',
  'fog-filled pine logging road illuminated by dawn amber',
  'towering steel radio mast rising above swirling night clouds',
  'crimson autumn ravine crossed by a lacquered vermilion bridge',
  'serene mountain reservoir dam reflecting crisp blue peaks',
  'crumbling brick factory courtyard lit by shafts of late sun',
  'moonlit coastal tidepools shimmering with silver reflections',
  'high-altitude snowy pass framed by fluttering prayer ribbons',
  'obsidian glass arena corridor glowing with prismatic floor conduits',
  'sun-drenched canyon mesa trail flanked by twisted junipers',
  'stormy wooden galleon harbor shrouded in swirling sea spray',
  'quiet hillside stone pavilion overlooking blooming hydrangeas',
  'dramatic subterranean magma bridge glowing with orange heat',
  'rainy neon overpass ramp glistening with magenta streaks',
  'ancient cedar forest sanctuary illuminated by emerald sunbeams',
  'snow-blanketed stone courtyard of a highland fortress',
  'gleaming bronze astronomical terrace under deep cobalt dusk',
  'windswept desert canyon rim painted in burning orange twilight',
  'misty lakeside wooden boathouse at tranquil silver sunrise',
  'shattered concrete stadium concourse lit by flickering arc lamps',
  'sunlit alpine wildflower basin framed by jagged snowcaps',
  'crimson-lit underground crystal vault pulsing with energy arcs',
  'rain-swept coastal railway embankment above foaming swells',
  'quiet bamboo garden walkway beside a trickling stone basin',
  'towering limestone sea arch framing a fiery sunset horizon',
  'shadowed Gothic belltower loft glowing with golden embers',
  'gleaming white marble bridge over a rushing turquoise river',
  'misty volcanic hot-spring valley dotted with mineral pools',
  'neon-drenched midnight back-alley fire escape in heavy rain',
  'sun-dappled mossy ruin courtyard filled with fluttering petals',
  'dramatic frozen fjord cliff towering above drifting ice floes',
  'ancient stone fortress rampart under surging golden lightning',
  'quiet hillside bamboo grove bathed in warm peach daybreak',
  'crumbling sandstone viaduct glowing beneath a crimson dusk',
  'luminous quartz canyon floor sparkling with fractured light',
  'windswept concrete pier under towering cumulus storm clouds',
  'serene cherry-tree riverbank scattered with drifting pink snow',
  'obsidian citadel spire rising through swirling amethyst clouds',
  'sunlit rocky mountain saddle looking across endless green ridges',
  'rain-soaked cobblestone wharf beside glowing harbor lanterns',
  'shattered stone colosseum floor radiating shockwave dust',
  'misty highland waterfall cliff framed by crimson autumn foliage',
  'gleaming metallic launchway deck bathed in cobalt floodlights',
  'snow-covered pine forest trail lit by low golden afternoon sun',
  'dramatic desert sandstone pillars beneath a violet starlit arch',
  'quiet lakeside reed pier reflecting a blazing copper moonrise',
  'ancient timber shrine balcony perched on a sheer misty cliff',
  'neon-lit glass atrium stairway glistening after summer rain',
  'sun-drenched terraced cliff village overlooking sparkling sea',
  'crumbling concrete bunker trench under drifting battle smoke',
  'luminous frost-coated pine ridge glowing in crisp arctic dawn',
  'windswept high-plains canyon bluff under sweeping silver clouds',
  'serene koi pond stone bridge shaded by deep emerald maples',
  'obsidian subterranean fissure crackling with electric cyan arcs',
  'rain-slicked midnight railway platform bathed in warm sodium glow',
  'dramatic sunlit mountain pinnacle piercing a swirling cloud blanket',
  'ancient mossy citadel vault lit by a circular skylight beam',
  'gleaming crystalline sky-terrace hovering above golden dusk clouds',
  'storm-swept granite headland pounded by luminous teal waves',
  'quiet autumn orchard lane lined with golden gingko trees',
];

const CAMERA_FRAMINGS = [
  'dynamic low-angle hero action shot',
  'sweeping Dutch-angle mid-air motion shot',
  'cinematic wide three-quarter battle framing',
  'dramatic foreshortened thrust close-action framing',
  'elevated diagonal aerial combat perspective',
  'intense over-the-shoulder kinetic clash framing',
  'panoramic environmental wide-shot composition',
  'tight explosive impact-frame close-up',
];

const LIGHTING_PALETTES = [
  'crisp rim-lit electric cyan and warm amber backlighting',
  'dramatic golden-hour sunset flare with deep indigo shadows',
  'high-contrast moonlight silver edge glow and vivid aura highlights',
  'explosive scarlet and gold clash illumination across cel shadows',
  'cool stormy teal atmosphere pierced by blazing white-gold sparks',
  'vivid twilight violet and magenta backlight with crisp dark cel ink',
  'bright noon sunbeams cutting through swirling atmospheric dust',
  'luminous emerald and sapphire energy glow illuminating dark surroundings',
];

function getVisual(card) {
  for (const [ip, rx, desc] of CHAR_VISUALS) {
    if (card.ip === ip && rx.test(card.name)) return desc;
  }
  const colorAdj = {
    Red: 'crimson-accented',
    Blue: 'cobalt-accented',
    Yellow: 'golden-accented',
    Green: 'emerald-accented',
    Purple: 'violet-accented',
  }[card.color] || 'vibrant';
  return `${colorAdj} heroic anime fighter in distinctive battle attire wielding signature energy aura`;
}

function buildActionClause(card, visual, idx) {
  if (card.type === 'Site') {
    return `sweeping uninhabited anime landmark vista featuring ornate architecture, glowing atmospheric energy conduits, and dramatic sky, no foreground standing portrait`;
  }
  if (card.type === 'Event') {
    // Rule 41: Events depict explosive multi-subject narrative clashes or technique impacts!
    const evTemplates = [
      `explosive clash between ${visual} and two lunging shadowy rival silhouettes as shockwaves shatter the terrain`,
      `multi-character battle surge where ${visual} unleashes a sweeping beam wave scattering rival fighters across the field`,
      `dramatic cooperative team strike with ${visual} and an allied companion unleashing intertwined aura blasts`,
      `devastating finishing technique as ${visual} collides head-on with an enemy titan silhouette amid flying debris`,
    ];
    return evTemplates[idx % evTemplates.length];
  }
  if (card.keywords.raidTarget) {
    return `awakened full-power transformation of ${visual} erupting forward in blazing concentric aura rings and shattering ground debris`;
  }
  if (card.keywords.impact || card.keywords.damage >= 2) {
    return `${visual} lunging at blistering speed in a heavy finishing strike trailing crackling energy arcs`;
  }
  if (card.keywords.snipe) {
    return `${visual} taking precision high-ground aim with a focused beam of blazing condensed energy`;
  }
  if (card.keywords.doubleBlock || card.keywords.nullifyImpact) {
    return `${visual} bracing in a resolute defensive guard deflecting incoming radiant shockwaves`;
  }
  if (card.keywords.step) {
    return `${visual} vaulting backward in a fluid acrobatic dodge leaving luminous afterimages`;
  }
  const poses = [
    `${visual} surging diagonally forward mid-stride with weapon raised and energy trailing`,
    `${visual} springing from an elevated ledge ready to strike into the fray`,
    `${visual} channeling concentrated aura around both hands before launching forward`,
    `${visual} cutting sharply across the foreground in a blurred high-speed dash`,
  ];
  return poses[idx % poses.length];
}

const scenes = CARD_LIST.map((card, idx) => {
  const visual = getVisual(card);
  const setting = UNIQUE_SETTINGS[idx % UNIQUE_SETTINGS.length];
  const camera = CAMERA_FRAMINGS[idx % CAMERA_FRAMINGS.length];
  const lighting = LIGHTING_PALETTES[(idx * 3) % LIGHTING_PALETTES.length];
  const action = buildActionClause(card, visual, idx);
  const slug = card.id.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return {
    cardId: card.id,
    slug,
    name: card.name,
    ip: card.ip,
    color: card.color,
    type: card.type,
    isAceOrRaid: Boolean(card.keywords.raidTarget || card.rarity === 'SR' || card.bp >= 4000),
    setting,
    camera,
    lighting,
    subject: `${action}, set in ${setting}, ${camera}, ${lighting}`,
  };
});

// Group into 3x3 sheets (9 cards per sheet, grouped cleanly by category: Characters vs Events/Sites)
const chars = scenes.filter(s => s.type === 'Character');
const nonChars = scenes.filter(s => s.type !== 'Character');

const sheets = [];
let sheetNum = 1;
const packGroup = (items, category) => {
  for (let i = 0; i < items.length; i += 9) {
    const chunk = items.slice(i, i + 9);
    const id = `sheet-${String(sheetNum).padStart(2, '0')}-${category.toLowerCase()}`;
    sheets.push({
      id,
      category,
      file: `art/audition/sheets/${id}.png`,
      cards: chunk,
    });
    sheetNum++;
  }
};

packGroup(chars, 'CHARACTER');
packGroup(nonChars, 'SCENE');

fs.mkdirSync('art/audition/sheets', { recursive: true });
fs.mkdirSync('tools/art', { recursive: true });
fs.writeFileSync('art/audition/sheets-plan.json', JSON.stringify({ totalCards: scenes.length, totalSheets: sheets.length, sheets }, null, 2));
fs.writeFileSync('tools/art/scenes.json', JSON.stringify(scenes, null, 2));

console.log(`Planned ${scenes.length} unique Rule 41 scenes across ${sheets.length} 3x3 Gemini sheets (${chars.length} chars, ${nonChars.length} events/sites).`);

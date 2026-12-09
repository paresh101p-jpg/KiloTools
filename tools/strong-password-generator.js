/*
 * Strong Password, Passphrase & PIN Generator — 100% client-side.
 * Randomness comes from crypto.getRandomValues() with rejection sampling, so
 * every character and word is uniformly distributed (no modulo bias).
 * Entropy and crack-time numbers are shown so users can see WHY a password is
 * strong instead of trusting a vague label.
 */

import { encode } from './vendor/uqr.mjs';

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/'
};

const AMBIGUOUS_CHARS = '0O1lI';
const AMBIGUOUS = /[0O1lI]/g;

// Consonants and vowels for the pronounceable engine. Only letters that sound
// clearly in most languages, so the result is easy to say out loud.
const PRONOUNCE_CONSONANTS = 'bcdfghjklmnprstvwz';
const PRONOUNCE_VOWELS = 'aeiou';

// Leetspeak swaps for the memorable mode: still readable to a human, useless
// to a dictionary attack.
const LEET_VARIANTS = {
  a: ['@', '4'],
  b: ['8'],
  e: ['3'],
  g: ['9'],
  i: ['1', '!'],
  l: ['1'],
  o: ['0'],
  s: ['5', '$'],
  t: ['7']
};

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];
const WEAK_WORDS = ['password', 'admin', 'welcome', 'letmein', 'iloveyou', 'monkey', 'dragon', 'qwerty', 'abc123', 'login'];

const BASE_WORDS = [
  'amber', 'anchor', 'apricot', 'aurora', 'basil', 'beacon', 'birch', 'bison', 'blossom', 'breeze',
  'bronze', 'cactus', 'canyon', 'caramel', 'cedar', 'cello', 'cherry', 'cinder', 'citrus', 'clover',
  'cobalt', 'comet', 'copper', 'coral', 'cosmos', 'cotton', 'crimson', 'crystal', 'cypress', 'dahlia',
  'daisy', 'dawn', 'delta', 'denim', 'dolphin', 'dragon', 'dune', 'eagle', 'ember', 'emerald',
  'falcon', 'fennel', 'fern', 'fjord', 'flint', 'forest', 'fossil', 'fox', 'frost', 'galaxy',
  'garden', 'ginger', 'glacier', 'glade', 'granite', 'grape', 'grove', 'harbor', 'hazel', 'heron',
  'hickory', 'honey', 'horizon', 'indigo', 'iris', 'island', 'ivory', 'jade', 'jasmine', 'jasper',
  'jungle', 'juniper', 'kestrel', 'kite', 'koala', 'lagoon', 'lantern', 'larch', 'lava', 'lemon',
  'lilac', 'linen', 'lobster', 'lotus', 'lunar', 'lynx', 'magnet', 'mango', 'maple', 'marble',
  'meadow', 'mesa', 'meteor', 'mint', 'mist', 'moss', 'mustard', 'nebula', 'nectar', 'nickel',
  'night', 'north', 'nutmeg', 'oasis', 'ocean', 'olive', 'onyx', 'opal', 'orbit', 'orchid',
  'otter', 'panda', 'papaya', 'pebble', 'pepper', 'petal', 'pine', 'pixel', 'plum', 'polar',
  'poppy', 'prairie', 'prism', 'quartz', 'quill', 'rain', 'raven', 'reef', 'ridge', 'river',
  'robin', 'rosemary', 'ruby', 'rust', 'saffron', 'sage', 'salmon', 'sand', 'sapphire', 'scarlet',
  'shadow', 'silver', 'sky', 'slate', 'snow', 'solar', 'sparrow', 'spruce', 'star', 'steel',
  'stone', 'storm', 'summit', 'sunset', 'swift', 'teak', 'thistle', 'thunder', 'timber', 'topaz',
  'tulip', 'tundra', 'turmeric', 'valley', 'velvet', 'violet', 'walnut', 'willow', 'wind', 'winter',
  'wolf', 'wren', 'yarrow', 'zenith', 'zephyr', 'zinc'
];

// Everyday nouns and nature words, so phrases stay easy to picture and type.
const EXTRA_WORDS = [
  'acorn', 'alpine', 'antler', 'arrow', 'aspen', 'atlas', 'autumn', 'badge', 'bamboo', 'banner',
  'barley', 'basin', 'bay', 'bead', 'beam', 'bean', 'bear', 'beaver', 'beetle', 'bell',
  'berry', 'biscuit', 'blade', 'blanket', 'bloom', 'bluebell', 'boat', 'bolt', 'bonfire', 'bottle',
  'boulder', 'bouquet', 'bowl', 'box', 'bramble', 'branch', 'brass', 'bread', 'brick', 'bridge',
  'brook', 'broom', 'brush', 'bubble', 'bucket', 'bulb', 'bunny', 'burrow', 'butter', 'button',
  'cabin', 'cable', 'camel', 'candle', 'canoe', 'canvas', 'cape', 'carrot', 'castle', 'cave',
  'chalk', 'charm', 'cheese', 'chest', 'chili', 'chimney', 'chip', 'chocolate', 'choir', 'circus',
  'clay', 'cliff', 'cloak', 'clock', 'cloud', 'clown', 'coal', 'coast', 'cobra', 'cocoa',
  'coffee', 'coin', 'compass', 'cookie', 'cork', 'corn', 'cottage', 'couch', 'cougar', 'crab',
  'cradle', 'crane', 'crate', 'crayon', 'cream', 'creek', 'crest', 'cricket', 'crown', 'cube',
  'cup', 'curtain', 'cushion', 'dagger', 'dancer', 'dandelion', 'dart', 'deer', 'desk', 'dew',
  'diamond', 'diary', 'dice', 'dish', 'dock', 'doctor', 'dog', 'doll', 'dollar', 'donkey',
  'door', 'dove', 'drum', 'duck', 'dusk', 'dust', 'earth', 'easel', 'echo', 'egg',
  'elk', 'elm', 'engine', 'envelope', 'eraser', 'feather', 'fence', 'ferry', 'fiddle', 'field',
  'fig', 'finch', 'fire', 'fish', 'flag', 'flame', 'flannel', 'flax', 'fleet', 'flute',
  'foam', 'fog', 'fork', 'fountain', 'frame', 'frog', 'fruit', 'fur', 'gable', 'gander',
  'gate', 'gecko', 'gem', 'giant', 'gift', 'giraffe', 'glass', 'globe', 'glove', 'goat',
  'gold', 'goose', 'gorilla', 'gown', 'grain', 'grass', 'gravel', 'green', 'grill', 'guitar',
  'gull', 'gum', 'gust', 'hammer', 'hamster', 'hand', 'harp', 'hat', 'hawk', 'hay',
  'heart', 'hedge', 'hen', 'hill', 'hinge', 'hive', 'hoof', 'hook', 'hoop', 'horse',
  'hose', 'hotel', 'house', 'hut', 'ice', 'ink', 'iron', 'ivy', 'jam', 'jar',
  'jeans', 'jelly', 'jewel', 'jigsaw', 'jug', 'juice', 'kettle', 'key', 'kid', 'king',
  'kiwi', 'knee', 'knife', 'knight', 'knot', 'lace', 'ladder', 'ladybug', 'lake', 'lamb',
  'lamp', 'land', 'leaf', 'ledge', 'leek', 'leg', 'lens', 'leopard', 'lettuce', 'lid',
  'light', 'lily', 'lime', 'lion', 'lip', 'lizard', 'llama', 'lock', 'log', 'lorry',
  'mail', 'mane', 'mantle', 'mask', 'mast', 'mat', 'melon', 'milk', 'mill', 'mitten',
  'mole', 'monkey', 'moon', 'moose', 'mop', 'moth', 'motor', 'mountain', 'mouse', 'mouth',
  'mud', 'mug', 'mule', 'mushroom', 'nail', 'napkin', 'necklace', 'needle', 'nest', 'net',
  'nettle', 'noodle', 'nose', 'note', 'nurse', 'oak', 'oar', 'oat', 'onion', 'orange',
  'orb', 'ostrich', 'oven', 'owl', 'ox', 'oyster', 'paddle', 'page', 'pail', 'paint',
  'palm', 'pancake', 'pane', 'pansy', 'panther', 'parcel', 'park', 'parrot', 'pasta', 'path',
  'peach', 'peanut', 'pear', 'pelican', 'pen', 'pencil', 'penny', 'perch', 'piano', 'pickle',
  'pie', 'pig', 'pigeon', 'pile', 'pillow', 'pilot', 'pin', 'pipe', 'pistachio', 'pit',
  'pizza', 'plank', 'plant', 'plate', 'pocket', 'pod', 'pole', 'pond', 'pony', 'pool',
  'popcorn', 'post', 'pot', 'potato', 'powder', 'prawn', 'pretzel', 'prince', 'prize', 'pudding',
  'puffin', 'pumpkin', 'puppy', 'purse', 'puzzle', 'quail', 'quiche', 'quilt', 'rabbit', 'raccoon',
  'racket', 'radio', 'radish', 'raft', 'rail', 'rake', 'ram', 'ranch', 'rat', 'rattle',
  'razor', 'ribbon', 'rice', 'ring', 'ripple', 'road', 'roast', 'robe', 'rock', 'rocket',
  'roof', 'root', 'rope', 'rose', 'row', 'rug', 'ruler', 'sail', 'salad', 'sandal',
  'saucer', 'sausage', 'scale', 'scarf', 'school', 'scissors', 'scooter', 'screen', 'scroll', 'seal',
  'seed', 'shark', 'sheep', 'shelf', 'shell', 'shield', 'ship', 'shirt', 'shoe', 'shop',
  'shrimp', 'shrub', 'silk', 'singer', 'sink', 'skate', 'sketch', 'ski', 'skirt', 'skull',
  'sled', 'sleet', 'slipper', 'slope', 'slug', 'snail', 'snake', 'soap', 'sock', 'sofa',
  'soup', 'spade', 'spider', 'spoon', 'spring', 'sprout', 'square', 'squid', 'squirrel', 'stable',
  'stack', 'stair', 'stamp', 'steak', 'steam', 'stem', 'stick', 'sting', 'stool', 'stove',
  'straw', 'stream', 'string', 'submarine', 'sugar', 'suitcase', 'sun', 'swan', 'sweater', 'sword',
  'table', 'tail', 'tap', 'tape', 'tea', 'teacher', 'tent', 'tiger', 'toast', 'toe',
  'tomato', 'tongue', 'tool', 'tooth', 'torch', 'tortoise', 'tower', 'toy', 'train', 'trap',
  'tray', 'tree', 'triangle', 'trout', 'truck', 'trumpet', 'trunk', 'tub', 'turkey', 'turtle',
  'twig', 'umbrella', 'uncle', 'van', 'vase', 'veil', 'vine', 'violin', 'volcano', 'wagon',
  'waist', 'wall', 'wallet', 'wand', 'wasp', 'watch', 'watermelon', 'wave', 'wax', 'whale',
  'wheat', 'wheel', 'whisker', 'whistle', 'wig', 'window', 'wing', 'wire', 'wish', 'wood',
  'wool', 'worm', 'yacht', 'yarn', 'yawn', 'zebra', 'zipper', 'zoo'
];

const WORDS = [...BASE_WORDS, ...EXTRA_WORDS];

// EFF-style short wordlist (300+ common short words) for the memorable
// passphrase mode. Self-contained — no network fetch.
// Entropy = words × log2(listLength) ≈ words × 8.49 bits (356 words).
const EFF_WORDS = [
  'able','about','above','across','act','active','add','after','again','against',
  'age','ago','ahead','air','all','almost','alone','along','already','also',
  'although','always','among','an','and','another','any','anybody','anyone','anything',
  'anywhere','apart','appear','apple','area','arm','around','arrive','as','ask',
  'at','ate','away','baby','back','bad','bag','ball','bank','bar',
  'base','basic','bath','be','bear','beat','beauty','became','because','become',
  'bed','been','beer','before','began','begin','behind','being','below','best',
  'better','between','beyond','big','bill','bird','birth','bit','black','block',
  'blood','blow','blue','board','boat','body','bone','book','border','born',
  'both','bottle','bottom','box','boy','branch','brass','bread','break','breakfast',
  'brick','bridge','brief','bright','bring','broke','brother','brown','brush','build',
  'burn','burst','bus','business','but','butter','button','buy','by','cage',
  'cake','call','calm','camel','camp','can','cannot','cap','car','card',
  'care','carry','case','cat','catch','cause','cell','center','central','century',
  'certain','chair','chalk','chance','change','charge','chart','cheap','check','cheek',
  'chest','chief','child','children','choice','choose','church','circle','city','class',
  'clean','clear','clerk','clever','click','client','climb','clock','close','cloth',
  'cloud','club','coach','coal','coast','coat','code','coffee','coin','cold',
  'collect','college','color','column','comb','come','comfort','common','company','compare',
  'complete','complex','computer','condition','connect','consider','contact','contain','content','continue',
  'control','cook','cool','coop','copy','corner','correct','cost','cotton','could',
  'count','country','county','couple','course','court','cover','cow','crack','craft',
  'crane','crash','crazy','cream','create','credit','crew','crime','critical','cross',
  'crowd','crown','crucial','cry','culture','cup','curious','current','curve','custom',
  'cut','cycle','dad','daily','damage','dance','danger','dark','data','date',
  'daughter','day','dead','deal','dear','death','debate','decide','deep','degree',
  'demand','depend','describe','desert','design','desk','detail','develop','die','diet',
  'differ','difficult','dinner','direct','dirty','discover','discuss','disease','disk','dish',
  'distance','divide','doctor','document','dog','door','double','down','draw','dream',
  'dress','drink','drive','driver','drop','drug','dry','due','during','dust',
  'duty','each','ear','early','earn','earth','easily','east','easy','eat',
  'edge','educate','effect','effort','egg','eight','either','elder','electric','element',
  'else','email','employ','empty','end','enemy','energy','engine','engineer','enjoy',
  'enough','enter','entire','entry','equal','error','escape','especially','essential','establish',
  'even','evening','event','ever','every','everybody','everyone','everything','everywhere','evidence',
  'exact','exam','example','except','exchange','excite','exercise','exist','exit','expect',
  'expensive','experience','experiment','expert','explain','express','extra','eye','face','fact',
  'factor','factory','fail','fall','false','family','famous','far','farm','fast',
  'father','fault','favorite','fear','feature','feed','feel','feet','fellow','felt',
  'few','field','fight','figure','fill','film','final','find','fine','finger',
  'finish','fire','firm','first','fish','five','fix','flag','flat','flight',
  'float','floor','flower','fly','focus','fold','follow','food','foot','force',
  'foreign','forest','forget','fork','form','formal','former','forty','forward','found',
  'four','frame','free','freedom','freeze','french','fresh','friend','from','front',
  'fruit','fuel','full','fun','function','fund','funny','future','game','gang',
  'gap','garage','garden','gas','gate','gather','general','gentle','get','ghost',
  'girl','give','glad','glass','go','goal','gold','good','government','grab',
  'grade','grain','grand','grant','grass','great','green','ground','group','grow',
  'growth','guard','guess','guide','gun','guy','habit','hair','half','hall',
  'hand','handle','hang','happen','happy','hard','harm','hat','hate','have',
  'he','head','hear','heart','heat','heavy','help','her','here','hero',
  'herself','hey','hi','hide','high','hill','him','himself','his','history',
  'hit','hold','hole','holiday','home','honest','honey','hope','horse','hospital',
  'hot','hotel','hour','house','how','however','huge','human','hundred','hungry',
  'hunt','husband','ice','idea','identify','if','ignore','ill','image','imagine',
  'impact','important','improve','in','include','income','increase','indeed','index','indicate',
  'individual','industry','information','inside','instead','insurance','interest','internet','interview','into',
  'invest','invite','involve','island','issue','it','item','its','itself','jacket',
  'jail','jam','january','job','join','joke','journal','joy','judge','juice',
  'jump','june','just','keep','key','kick','kid','kill','kind','king',
  'kitchen','knee','knife','knock','know','knowledge','lab','lack','lady','lake',
  'lamp','land','language','large','last','late','later','laugh','law','lawyer',
  'lay','lazy','lead','leaf','learn','leave','left','leg','legal','lesson',
  'let','letter','level','library','lie','life','lift','light','like','limit',
  'line','link','lion','list','listen','little','live','living','load','loan',
  'local','locate','lock','log','logic','long','look','loose','lord','lose',
  'loss','lost','lot','love','low','luck','lunch','machine','mad','magazine',
  'mail','main','make','man','manage','manager','many','map','march','mark',
  'market','marry','mask','mass','master','match','material','math','matter','may',
  'maybe','mayor','me','meal','mean','measure','meat','medical','meet','member',
  'memory','menu','merely','method','middle','might','mile','milk','mill','mind',
  'mine','mineral','minimum','minute','mirror','miss','mistake','mix','model','modern',
  'mom','moment','money','month','mood','moon','more','morning','most','mother',
  'mouth','move','movie','mr','mrs','much','music','must','my','myself',
  'mystery','nail','name','narrow','nation','national','nature','near','nearly','neat',
  'necessary','neck','need','needle','negative','neighbor','neither','nerve','net','network',
  'never','new','news','newspaper','next','nice','night','no','nobody','none',
  'noon','nor','normal','north','nose','not','note','nothing','notice','novel',
  'now','number','nurse','nut','object','occasion','odd','off','offer','office',
  'often','oil','okay','old','on','once','one','only','onto','open',
  'operate','opinion','opportunity','opposite','or','orange','order','ordinary','other','ought',
  'our','ourselves','out','outside','over','own','owner','pace','pack','page',
  'pain','paint','pair','palace','pan','paper','parent','park','part','party',
  'pass','past','path','patient','pattern','pause','pay','payment','peace','peak',
  'pen','pencil','people','pepper','per','percent','perfect','perform','perhaps','period',
  'person','personal','pet','phone','photo','phrase','physical','piano','pick','picture',
  'piece','pig','pile','pill','pilot','pin','pink','pipe','place','plan',
  'plane','plant','plastic','plate','play','player','please','plus','pocket','poem',
  'poet','poetry','point','pole','police','policy','political','pollution','pool','poor',
  'pop','popular','position','positive','possible','post','pot','potato','pound','power',
  'practice','prayer','prefer','prepare','present','pretty','prevent','price','pride','primary',
  'print','prior','priority','prison','private','prize','problem','process','produce','product',
  'production','profession','professor','profile','profit','program','progress','project','promise','promote',
  'proof','property','proposal','propose','protect','proud','prove','provide','public','pull',
  'pump','punish','pupil','purchase','pure','purple','purpose','push','put','quality',
  'quarter','queen','question','quick','quiet','quit','quite','quote','race','radio',
  'rail','rain','raise','range','rank','rapid','rare','rat','rate','rather',
  'raw','reach','read','ready','real','reality','realize','really','reason','receive',
  'recent','record','red','reduce','refer','reflect','reform','refuse','region','regular',
  'reject','relate','relation','relative','relax','release','relevant','rely','remain','remember',
  'remind','remove','rent','repair','repeat','replace','reply','report','represent','request',
  'require','rescue','research','reserve','resident','resist','resolve','resource','respect','respond',
  'response','responsibility','rest','restaurant','result','return','reveal','review','revolution','reward',
  'rhythm','rice','rich','ride','right','ring','rise','risk','river','road',
  'rock','role','roll','roof','room','root','rope','rose','rough','round',
  'route','row','royal','rub','rule','run','rush','sad','safe','safety',
  'sail','salad','salary','sale','salt','same','sample','sand','satisfy','save',
  'say','scale','scare','scene','schedule','school','science','score','screen','script',
  'sea','search','season','seat','second','secret','section','sector','secure','security',
  'see','seed','seek','seem','select','self','sell','send','sense','sentence',
  'separate','series','serious','servant','serve','service','session','set','setting','settle',
  'seven','several','severe','sex','shade','shadow','shake','shall','shape','share',
  'sharp','she','sheep','sheet','shelf','shell','shield','shift','shine','ship',
  'shirt','shock','shoe','shoot','shop','shore','short','shot','shoulder','shout',
  'show','shut','sick','side','sight','sign','signal','silence','silent','silk',
  'silly','silver','similar','simple','since','sing','single','sink','sir','sister',
  'sit','site','situation','six','size','skill','skin','skirt','sky','sleep',
  'slide','slip','slow','small','smart','smell','smile','smoke','smooth','snake',
  'snow','so','soap','soccer','social','sock','soft','software','soil','soldier',
  'solid','solution','solve','some','somebody','someone','something','sometimes','somewhere','son',
  'song','soon','sort','soul','sound','soup','source','south','space','spare',
  'speak','special','species','specific','speech','speed','spend','spirit','spite','split',
  'spoon','sport','spot','spray','spread','spring','square','staff','stage','stairs',
  'stand','standard','star','start','state','station','stay','steady','steak','steal',
  'steam','steel','step','stick','still','stock','stomach','stone','stop','store',
  'storm','story','straight','strange','street','strength','stress','stretch','strike','string',
  'strip','stroke','strong','structure','student','studio','study','stuff','stupid','style',
  'subject','submit','substance','succeed','success','such','sudden','suffer','sugar','suggest',
  'suit','sum','summer','sun','super','supply','support','suppose','sure','surface',
  'surprise','surround','survey','survive','suspect','swallow','swap','swear','sweat','sweet',
  'swim','swing','switch','symbol','system','table','tail','take','tale','talk',
  'tall','tank','tape','target','task','taste','tax','tea','teach','team',
  'tear','telephone','television','tell','temperature','temporary','ten','tend','term','test',
  'than','thank','that','the','theater','their','them','theme','then','theory',
  'there','therefore','these','they','thick','thin','thing','think','third','this',
  'those','though','thought','thousand','thread','threat','three','throat','through','throw',
  'thumb','thus','ticket','tide','tie','tiger','tight','time','tiny','tip',
  'tire','title','to','today','toe','together','tomato','tomorrow','tone','tongue',
  'tonight','too','tool','tooth','top','topic','total','touch','tough','tour',
  'toward','town','toy','trace','track','trade','traffic','trail','train','training',
  'transfer','transform','translate','transport','trap','travel','treat','tree','trial','tribe',
  'trick','trip','troop','trouble','truck','true','trust','truth','try','tube',
  'tuesday','turn','twelve','twenty','twice','twin','two','type','ugly','ultimate',
  'unable','uncle','under','understand','uniform','union','unit','universe','university','unless',
  'unlike','until','unusual','update','upgrade','upon','upper','upset','urban','urge',
  'us','use','used','useful','user','usual','usually','utility','vacation','valley',
  'valuable','value','van','variable','variation','variety','various','vast','vegetable','vehicle',
  'venture','version','very','vessel','veteran','via','victim','victory','view','village',
  'violate','violence','virtual','virtue','virus','visa','visit','visual','vital','voice',
  'volume','vote','wage','wait','wake','walk','wall','want','war','warm',
  'warn','wash','waste','watch','water','wave','way','we','weak','wealth',
  'weapon','wear','weather','web','wedding','week','weigh','weight','welcome','well',
  'west','wet','what','wheel','when','where','whether','which','while','white',
  'who','whole','whom','whose','why','wide','wife','wild','will','win',
  'wind','window','wine','wing','winner','winter','wire','wise','wish','with',
  'within','without','woman','wonder','wood','word','work','worker','world','worry',
  'worth','wrap','write','writer','wrong','yard','year','yellow','yes','yesterday',
  'yet','yield','you','young','your','yours','yourself','zero','zone'
];

const MODES = [
  { id: 'password', label: 'Password' },
  { id: 'pronounceable', label: 'Pronounceable' },
  { id: 'passphrase', label: 'Passphrase' },
  { id: 'pin', label: 'PIN' }
];

const sepOptions = [
  { v: '-', label: 'Dash ( - )' },
  { v: '.', label: 'Dot ( . )' },
  { v: '_', label: 'Underscore ( _ )' },
  { v: ' ', label: 'Space' },
  { v: '', label: 'None' }
];

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const randomInt = (max) => {
  if (max <= 0) return 0;
  if (max === 1) return 0;
  const limit = Math.floor(4294967296 / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
};

const pick = (chars) => chars[randomInt(chars.length)];

const YEAR = 31557600;
const AGE_OF_UNIVERSE = 13.8e9;

// Formats a number of seconds into the largest readable unit.
const fmtNumber = (seconds) => {
  if (!Number.isFinite(seconds)) return 'practically forever';
  if (seconds < 1) return 'less than a second';
  if (seconds / YEAR >= AGE_OF_UNIVERSE) return 'longer than the age of the universe';

  const units = [
    { s: 1, one: 'second', many: 'seconds' },
    { s: 60, one: 'minute', many: 'minutes' },
    { s: 3600, one: 'hour', many: 'hours' },
    { s: 86400, one: 'day', many: 'days' },
    { s: 604800, one: 'week', many: 'weeks' },
    { s: 2629800, one: 'month', many: 'months' },
    { s: YEAR, one: 'year', many: 'years' },
    { s: YEAR * 1e3, one: 'thousand years', many: 'thousand years' },
    { s: YEAR * 1e6, one: 'million years', many: 'million years' },
    { s: YEAR * 1e9, one: 'billion years', many: 'billion years' }
  ];

  let unit = units[0];
  for (const u of units) if (seconds >= u.s) unit = u;

  const value = seconds / unit.s;
  const rounded = value >= 10 ? Math.round(value) : Number(value.toFixed(1));
  const label = rounded === 1 ? unit.one : unit.many;
  return `${rounded.toLocaleString('en-US')} ${label}`;
};

// 10^10 guesses/second ≈ a modern GPU cracking fast hashes offline.
const crackTime = (bits) => {
  const guesses = Math.pow(2, Math.min(bits, 1024)) / 2;
  return fmtNumber(guesses / 1e10);
};

// ---- Pure-JS cryptographic hashes (no external libraries) ----

// UTF-8 string -> bytes.
const toBytes = (s) => {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
  const bytes = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) {
      bytes.push(c);
    } else if (c < 0x800) {
      bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else if (c < 0xd800 || c >= 0xe000) {
      bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    } else {
      i += 1;
      const c2 = s.charCodeAt(i);
      const cp = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
      bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    }
  }
  return new Uint8Array(bytes);
};

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

const md5PadLen = (l) => l + 1 + ((56 - (l + 1) % 64) % 64) + 8;

// MD5 (RFC 1321), self-contained. Uses Uint32Array and >>> 0 unsigned arithmetic
// throughout to match Node crypto output.
const md5 = (message) => {
  const m = toBytes(message);
  const l = m.length;
  const pad = (56 - (l + 1) % 64) % 64;
  const total = l + 1 + pad + 8;
  const M = new Uint32Array(total / 4);
  for (let i = 0; i < l; i++) M[i >> 2] |= m[i] << ((i % 4) * 8);
  M[l >> 2] |= 0x80 << ((l % 4) * 8);
  M[total / 4 - 2] = l * 8;
  M[total / 4 - 1] = 0;
  const k = [
    0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,
    0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,
    0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,
    0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,
    0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,
    0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,
    0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,
    0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391
  ];
  const r = [
    7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
    5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
    4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
    6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21
  ];
  const rotl = (n, s) => ((n << s) | (n >>> (32 - s))) >>> 0;
  let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
  for (let block = 0; block < M.length; block += 16) {
    let A = a, B = b, C = c, D = d;
    const W = new Uint32Array(16);
    for (let j = 0; j < 16; j++) W[j] = M[block + j];
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = ((B & C) | ((~B) & D)) >>> 0; g = i; }
      else if (i < 32) { f = ((B & D) | (C & (~D))) >>> 0; g = (5 * i + 1) % 16; }
      else if (i < 48) { f = (B ^ C ^ D) >>> 0; g = (3 * i + 5) % 16; }
      else { f = (C ^ (B | (~D))) >>> 0; g = (7 * i) % 16; }
      const temp = D;
      D = C;
      C = B;
      B = (B + rotl((A + f + k[i] + W[g]) >>> 0, r[i])) >>> 0;
      A = temp;
    }
    a = (a + A) >>> 0; b = (b + B) >>> 0; c = (c + C) >>> 0; d = (d + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const v = [a, b, c, d];
  for (let i = 0; i < 4; i++) {
    out[i * 4] = v[i] & 0xff;
    out[i * 4 + 1] = (v[i] >>> 8) & 0xff;
    out[i * 4 + 2] = (v[i] >>> 16) & 0xff;
    out[i * 4 + 3] = v[i] >>> 24;
  }
  return hex(out);
};

// SHA-1 (FIPS 180-4), self-contained. Uses Uint32Array and >>> 0 unsigned arithmetic
// throughout; length field written big-endian to avoid shift >= 32 wrap-around.
const sha1 = (message) => {
  const m = toBytes(message);
  const l = m.length;
  const pad = (56 - (l + 1) % 64) % 64;
  const total = l + 1 + pad + 8;
  const padded = new Uint8Array(total);
  padded.set(m);
  padded[l] = 0x80;
  const bits = l * 8;
  padded[total - 4] = (bits >>> 24) & 0xff;
  padded[total - 3] = (bits >>> 16) & 0xff;
  padded[total - 2] = (bits >>> 8) & 0xff;
  padded[total - 1] = bits & 0xff;
  const rotl = (n, s) => ((n << s) | (n >>> (32 - s))) >>> 0;
  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  for (let block = 0; block < padded.length; block += 64) {
    const W = new Uint32Array(80);
    for (let i = 0; i < 16; i++) {
      W[i] = (padded[block + i * 4] << 24 | padded[block + i * 4 + 1] << 16 |
              padded[block + i * 4 + 2] << 8 | padded[block + i * 4 + 3]) >>> 0;
    }
    for (let i = 16; i < 80; i++) {
      W[i] = rotl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1);
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let i = 0; i < 80; i++) {
      let f, k;
      if (i < 20) { f = ((b & c) | ((~b) & d)) >>> 0; k = 0x5a827999; }
      else if (i < 40) { f = (b ^ c ^ d) >>> 0; k = 0x6ed9eba1; }
      else if (i < 60) { f = ((b & c) | (b & d) | (c & d)) >>> 0; k = 0x8f1bbcdc; }
      else { f = (b ^ c ^ d) >>> 0; k = 0xca62c1d6; }
      const temp = (rotl(a, 5) + f + e + k + W[i]) >>> 0;
      e = d; d = c; c = rotl(b, 30); b = a; a = temp;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
  }
  const out = new Uint8Array(20);
  const v = [h0, h1, h2, h3, h4];
  for (let i = 0; i < 5; i++) {
    out[i * 4] = v[i] >>> 24;
    out[i * 4 + 1] = (v[i] >>> 16) & 0xff;
    out[i * 4 + 2] = (v[i] >>> 8) & 0xff;
    out[i * 4 + 3] = v[i] & 0xff;
  }
  return hex(out);
};

// crypto.subtle digest for SHA-256 / SHA-512, graceful fallback.
const subtleHash = async (alg, message) => {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  try {
    const buf = await crypto.subtle.digest(alg, new TextEncoder().encode(message));
    return hex(new Uint8Array(buf));
  } catch {
    return null;
  }
};

const computeHashes = async (text) => {
  const md5Hash = md5(text);
  const sha1Hash = sha1(text);
  let sha256Hash = 'SHA-256 unavailable';
  let sha512Hash = 'SHA-512 unavailable';
  await Promise.all([
    subtleHash('SHA-256', text).then((r) => { if (r) sha256Hash = r; }),
    subtleHash('SHA-512', text).then((r) => { if (r) sha512Hash = r; })
  ]);
  return { md5: md5Hash, sha1: sha1Hash, sha256: sha256Hash, sha512: sha512Hash };
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
        ${MODES.map(
          (m) =>
            `<button type="button" class="cat-tab ${m.id === 'password' ? 'active' : ''}" data-mode="${m.id}">${m.label}</button>`
        ).join('')}
      </div>

      <div style="display:grid;gap:10px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;min-width:0;">
          <output id="pw-out" style="flex:1 1 220px;min-width:0;display:flex;align-items:center;padding:14px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:1.15rem;line-height:1.45;overflow-wrap:anywhere;word-break:break-all;min-height:52px;box-sizing:border-box;"></output>
          <button id="pw-copy" class="btn-primary" type="button" style="flex:0 0 auto;">Copy</button>
          <button id="pw-share" class="btn-ghost" type="button" style="flex:0 0 auto;">Share</button>
          <button id="pw-qr" class="btn-ghost" type="button" style="flex:0 0 auto;">QR</button>
          <button id="pw-print" class="btn-ghost" type="button" style="flex:0 0 auto;">Print</button>
          <button id="pw-gen" class="btn-ghost" type="button" style="flex:0 0 auto;">Regenerate</button>
        </div>

        <div id="pw-qr-panel" class="hidden" style="display:grid;gap:8px;justify-items:center;padding:12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;">
          <canvas id="pw-qr-canvas" width="220" height="220" style="width:min(220px,100%);height:auto;image-rendering:pixelated;border-radius:6px;"></canvas>
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
            <button id="pw-qr-download" class="btn-ghost btn-sm" type="button">Download PNG</button>
            <button id="pw-qr-close" class="btn-ghost btn-sm" type="button">Close</button>
          </div>
          <small style="font-size:0.72rem;color:var(--muted);text-align:center;">Scan to move this password to your phone. Anyone who sees the screen can read it — close this panel after scanning.</small>
        </div>

        <div style="display:grid;gap:6px;min-width:0;">
          <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.8rem;color:var(--muted);flex-wrap:wrap;">
            <span id="pw-strength-label">Strength</span>
            <span id="pw-entropy"></span>
          </div>
          <div style="height:8px;border-radius:999px;background:rgba(127,127,127,0.18);overflow:hidden;min-width:0;">
            <div id="pw-bar" style="height:100%;width:0%;border-radius:999px;background:#ef4444;transition:width 0.25s ease;"></div>
          </div>
          <small id="pw-crack" style="font-size:0.78rem;color:var(--muted);"></small>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;">
            <button id="pw-hash-toggle" class="btn-ghost btn-sm" type="button" style="flex:0 0 auto;padding:6px 10px;font-size:0.78rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Show hashes</button>
          </div>
          <div id="pw-hash-panel" class="hidden" style="display:grid;gap:6px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;font-size:0.78rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="color:var(--muted);">MD5</span>
              <code id="pw-hash-md5" style="flex:1;min-width:0;overflow-wrap:anywhere;word-break:break-all;"></code>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="color:var(--muted);">SHA-1</span>
              <code id="pw-hash-sha1" style="flex:1;min-width:0;overflow-wrap:anywhere;word-break:break-all;"></code>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="color:var(--muted);">SHA-256</span>
              <code id="pw-hash-sha256" style="flex:1;min-width:0;overflow-wrap:anywhere;word-break:break-all;"></code>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="color:var(--muted);">SHA-512</span>
              <code id="pw-hash-sha512" style="flex:1;min-width:0;overflow-wrap:anywhere;word-break:break-all;"></code>
            </div>
            <small id="pw-hash-note" style="color:var(--muted);text-align:right;"></small>
          </div>
        </div>

        <div id="pw-aid" style="display:grid;gap:8px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;">
          <div id="pw-patterns" style="font-size:0.78rem;color:var(--muted);line-height:1.5;"></div>
          <div id="pw-heatmap" style="display:grid;gap:4px;justify-items:center;min-width:0;"></div>
          <small style="font-size:0.7rem;color:var(--muted);">Memory aid: highlighted keys are used in the first result. Keyboard walks, repeats and common words are flagged above.</small>
        </div>
      </div>

      <div id="pw-settings" style="display:grid;gap:14px;min-width:0;">

        <div id="pw-pass-settings" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Length: <strong id="pw-len-val">16</strong> characters
            <input id="pw-len" type="range" min="8" max="128" step="1" value="16" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:0.85rem;min-width:0;">
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-upper" type="checkbox" checked /> Uppercase (A-Z)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-lower" type="checkbox" checked /> Lowercase (a-z)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-num" type="checkbox" checked /> Numbers (0-9)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-sym" type="checkbox" checked /> Symbols (!@#$)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-ambig" type="checkbox" /> Exclude look-alikes (0O1lI)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-once" type="checkbox" /> Every box at least once</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-leet" type="checkbox" /> Memorable leetspeak (E→3, A→@)</label>
          </div>
          <label style="font-size:0.85rem;">Never use these characters
            <input id="pw-exclude" type="text" maxlength="60" placeholder="e.g. { } [ ] quotes, backtick and space" style="${inputStyle}" />
          </label>
          <small style="font-size:0.73rem;color:var(--muted);">Excluded characters are removed from the pool for every mode before generation.</small>
        </div>

        <div id="pw-pronounce-settings" class="hidden" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Syllables: <strong id="pw-syl-val">4</strong> (~<span id="pw-syl-hint">8</span> letters)
            <input id="pw-syl" type="range" min="2" max="10" step="1" value="4" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;font-size:0.85rem;min-width:0;">
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pron-cap" type="checkbox" checked /> Capitalize first letter</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pron-num" type="checkbox" checked /> Add a number</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pron-sym" type="checkbox" /> Add a symbol</label>
          </div>
          <small style="font-size:0.75rem;color:var(--muted);">Syllable pairs like "ka-ri-mon-te" — easy to say and type, still crypto-random.</small>
        </div>

        <div id="pw-phrase-settings" class="hidden" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Words: <strong id="pw-words-val">6</strong>
            <input id="pw-words" type="range" min="3" max="12" step="1" value="6" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;">
            <label style="font-size:0.85rem;">Separator
              <select id="pw-sep" style="${inputStyle}">
                ${sepOptions.map((o) => `<option value="${o.v}">${o.label}</option>`).join('')}
              </select>
            </label>
            <label style="display:flex;gap:8px;align-items:center;font-size:0.85rem;margin-top:22px;"><input id="pw-cap" type="checkbox" checked /> Capitalize words</label>
            <label style="display:flex;gap:8px;align-items:center;font-size:0.85rem;margin-top:22px;"><input id="pw-phrase-num" type="checkbox" checked /> Add a number</label>
          </div>
          <small style="font-size:0.75rem;color:var(--muted);">${EFF_WORDS.length} short, memorable words (EFF-style list) — entropy = words × log2(${EFF_WORDS.length}). Easy to remember, hard to crack.</small>
        </div>

        <div id="pw-pin-settings" class="hidden" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Digits: <strong id="pw-pin-val">6</strong>
            <input id="pw-pin-len" type="range" min="3" max="12" step="1" value="6" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:0.85rem;min-width:0;">
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pin-no-seq" type="checkbox" checked /> No sequential runs (1234)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pin-no-rep" type="checkbox" checked /> No repeated digits (1111)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-pin-no-pair" type="checkbox" checked /> No repeated pairs (1212)</label>
          </div>
          <small style="font-size:0.75rem;color:var(--muted);">PINs are only for device locks. A 6-digit PIN has ~20 bits of entropy — never use one for an online account.</small>
        </div>

        <div id="pw-custom-settings" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Extra characters
            <input id="pw-extra" type="text" maxlength="60" placeholder="e.g. £€§«»" style="${inputStyle}" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:0.85rem;min-width:0;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:0.8rem;">
              Min symbols
              <input id="pw-min-sym" type="number" min="0" max="20" value="1" style="width:100%;margin-top:4px;" />
            </label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:0.8rem;">
              Min digits
              <input id="pw-min-digit" type="number" min="0" max="20" value="1" style="width:100%;margin-top:4px;" />
            </label>
            <label style="display:flex;gap:8px;align-items:center;font-size:0.85rem;margin-top:26px;"><input id="pw-no-start-digit" type="checkbox" /> Never start with a digit</label>
          </div>
          <small style="font-size:0.73rem;color:var(--muted);">Custom characters are added to the pool; inclusion rules are enforced by regeneration.</small>
        </div>

        <div style="display:grid;gap:8px;min-width:0;">
          <label style="font-size:0.85rem;">Clear clipboard after copy
            <select id="pw-clip-clear" style="${inputStyle}">
              <option value="0">Don't auto-clear</option>
              <option value="15">15 seconds</option>
              <option value="30">30 seconds</option>
              <option value="60">60 seconds</option>
            </select>
          </label>
          <small style="font-size:0.73rem;color:var(--muted);">If the clipboard still holds the password, it is overwritten when the timer ends.</small>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;">
          <label style="font-size:0.85rem;">How many?
            <select id="pw-count" style="${inputStyle}">
              <option value="1">1 password</option>
              <option value="5">5 at once</option>
              <option value="10">10 at once</option>
              <option value="25">25 at once</option>
              <option value="50">50 at once</option>
              <option value="100">100 at once</option>
              <option value="250">250 at once</option>
              <option value="500">500 at once</option>
            </select>
          </label>
        </div>
      </div>

      <div id="pw-bulk-wrap" class="hidden" style="display:grid;gap:8px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <strong style="font-size:0.9rem;">Batch list</strong>
          <button id="pw-copy-all" class="btn-ghost btn-sm" type="button">Copy all</button>
          <button id="pw-download" class="btn-ghost btn-sm" type="button">Download .txt</button>
          <button id="pw-download-csv" class="btn-ghost btn-sm" type="button">Download .csv</button>
        </div>
        <small id="pw-bulk-note" style="font-size:0.72rem;color:var(--muted);"></small>
        <ol id="pw-bulk-list" style="display:grid;gap:6px;margin:0;padding:0;list-style:none;min-width:0;"></ol>
      </div>

      <div id="pw-history-wrap" class="hidden" style="display:grid;gap:6px;min-width:0;">
        <strong style="font-size:0.85rem;">Recently generated (this tab only)</strong>
        <div id="pw-history" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;"></div>
        <small style="font-size:0.74rem;color:var(--muted);">Nothing is saved to a server, a cookie or localStorage.</small>
      </div>

      <p id="pw-status" role="status" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);"></p>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">Crypto-grade RNG</span>
        <span class="badge-local">Offline</span>
        <span class="badge-local">No ads or limits</span>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const out = q('#pw-out');
  const status = q('#pw-status');
  const bar = q('#pw-bar');
  const strengthLabel = q('#pw-strength-label');
  const entropyEl = q('#pw-entropy');
  const crackEl = q('#pw-crack');
  const bulkWrap = q('#pw-bulk-wrap');
  const bulkList = q('#pw-bulk-list');
  const bulkNote = q('#pw-bulk-note');
  const historyWrap = q('#pw-history-wrap');
  const history = q('#pw-history');
  const qrPanel = q('#pw-qr-panel');
  const qrCanvas = q('#pw-qr-canvas');
  const patternsEl = q('#pw-patterns');
  const heatmapEl = q('#pw-heatmap');
  const aidEl = q('#pw-aid');
  const hashToggle = q('#pw-hash-toggle');
  const hashPanel = q('#pw-hash-panel');
  const hashMd5 = q('#pw-hash-md5');
  const hashSha1 = q('#pw-hash-sha1');
  const hashSha256 = q('#pw-hash-sha256');
  const hashSha512 = q('#pw-hash-sha512');
  const hashNote = q('#pw-hash-note');

  let mode = 'password';
  let current = [];
  let recent = [];
  let timer = null;
  let clipClearTimer = null;
  let clipClearText = '';

  const settings = () => {
    const checked = (id) => Boolean(q(`#${id}`).checked);
    return {
      mode,
      length: Number(q('#pw-len').value),
      upper: checked('pw-upper'),
      lower: checked('pw-lower'),
      numbers: checked('pw-num'),
      symbols: checked('pw-sym'),
      ambiguous: checked('pw-ambig'),
      once: checked('pw-once'),
      leet: checked('pw-leet'),
      exclude: q('#pw-exclude').value || '',
      words: Number(q('#pw-words').value),
      separator: q('#pw-sep').value,
      capitalize: checked('pw-cap'),
      phraseNumber: checked('pw-phrase-num'),
      pinLength: Number(q('#pw-pin-len').value),
      pinNoSeq: checked('pw-pin-no-seq'),
      pinNoRep: checked('pw-pin-no-rep'),
      pinNoPair: checked('pw-pin-no-pair'),
      syllables: Number(q('#pw-syl').value),
      pronCap: checked('pw-pron-cap'),
      pronNum: checked('pw-pron-num'),
      pronSym: checked('pw-pron-sym'),
      extra: q('#pw-extra').value || '',
      minSym: Number(q('#pw-min-sym').value || 0),
      minDigit: Number(q('#pw-min-digit').value || 0),
      noStartDigit: checked('pw-no-start-digit'),
      clipClear: Number(q('#pw-clip-clear').value || 0),
      count: Number(q('#pw-count').value)
    };
  };

  const poolFor = (s) => {
    let pool = '';
    if (s.upper) pool += SETS.upper;
    if (s.lower) pool += SETS.lower;
    if (s.numbers) pool += SETS.numbers;
    if (s.symbols) pool += SETS.symbols;
    if (s.extra) pool += s.extra;
    if (s.ambiguous) pool = pool.replace(AMBIGUOUS, '');
    if (s.exclude) {
      const banned = new Set([...s.exclude]);
      pool = [...pool].filter((c) => !banned.has(c)).join('');
    }
    return pool;
  };

  // Swaps readable letters for their leetspeak twin. Random per character so
  // every generated password is different but stays human-memorable.
  const leetify = (text) => {
    let swapped = 0;
    const out = [...text].map((ch) => {
      const low = ch.toLowerCase();
      const variants = LEET_VARIANTS[low];
      if (!variants || randomInt(100) >= 70) return ch;
      swapped += 1;
      return variants[randomInt(variants.length)];
    }).join('');
    return { text: out, swapped };
  };

  const makePassword = (s) => {
    const pool = poolFor(s);
    if (!pool) return '';
    const len = s.length;
    const symSet = SETS.symbols;
    const numSet = SETS.numbers;
    const maxAttempts = 10000;
    let plain = '';
    // Regeneration loop enforces inclusion rules (at least N symbols/digits,
    // never start with a digit) using rejection sampling — no modulo bias.
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const chars = [];

      // Guarantee one character from each enabled set.
      if (s.once) {
        const group = (set) => (s.ambiguous ? set.replace(AMBIGUOUS, '') : set);
        const groups = [];
        if (s.upper) groups.push(group(SETS.upper));
        if (s.lower) groups.push(group(SETS.lower));
        if (s.numbers) groups.push(group(SETS.numbers));
        if (s.symbols) groups.push(group(SETS.symbols));
        groups.forEach((g) => {
          const usable = g || pool;
          if (chars.length < len) chars.push(pick(usable));
        });
      }

      // Guarantee minimum symbol / digit counts.
      const needSym = Math.min(s.minSym, len);
      const needDigit = Math.min(s.minDigit, len);
      for (let i = 0; i < needSym && chars.length < len; i += 1) chars.push(pick(symSet));
      for (let i = 0; i < needDigit && chars.length < len; i += 1) chars.push(pick(numSet));

      while (chars.length < len) chars.push(pick(pool));

      // Fisher-Yates with crypto randomness
      for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = randomInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }

      // Never start with a digit: move any leading digit to a later position.
      if (s.noStartDigit && numSet.includes(chars[0])) {
        const first = chars.shift();
        chars.splice(1 + randomInt(Math.max(1, chars.length)), 0, first);
      }

      plain = chars.join('');
      let symCount = 0;
      let digitCount = 0;
      for (const ch of plain) {
        if (symSet.includes(ch)) symCount += 1;
        else if (numSet.includes(ch)) digitCount += 1;
      }
      if (symCount >= s.minSym && digitCount >= s.minDigit &&
          !(s.noStartDigit && numSet.includes(plain[0]))) {
        break;
      }
    }
    return s.leet ? leetify(plain).text : plain;
  };

  const makePronounceable = (s) => {
    let core = '';
    for (let i = 0; i < s.syllables; i += 1) {
      core += PRONOUNCE_CONSONANTS[randomInt(PRONOUNCE_CONSONANTS.length)];
      core += PRONOUNCE_VOWELS[randomInt(PRONOUNCE_VOWELS.length)];
    }
    if (s.pronCap) core = core.charAt(0).toUpperCase() + core.slice(1);
    if (s.pronNum) core += SETS.numbers[randomInt(10)];
    if (s.pronSym) core += SETS.symbols[randomInt(SETS.symbols.length)];
    return core;
  };

  const makePassphrase = (s) => {
    const list = EFF_WORDS;
    const words = [];
    for (let i = 0; i < s.words; i += 1) {
      let w = list[randomInt(list.length)];
      if (s.capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
      words.push(w);
    }
    let out = words.join(s.separator);
    if (s.phraseNumber) out += `${s.separator}${randomInt(10)}`;
    return out;
  };

  const hasSequentialRun = (pin) => {
    for (let i = 0; i + 3 <= pin.length; i += 1) {
      const seg = pin.slice(i, i + 4);
      if ('0123456789'.includes(seg) || '9876543210'.includes(seg)) return true;
    }
    return false;
  };
  const hasRepeatedDigits = (pin) => /(\d)\1{3,}/.test(pin);
  const hasRepeatedPairs = (pin) => /(\d\d)\1/.test(pin);

  const makePin = (s) => {
    const maxAttempts = 10000;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      let out = '';
      for (let i = 0; i < s.pinLength; i += 1) out += SETS.numbers[randomInt(10)];
      if (s.pinNoSeq && hasSequentialRun(out)) continue;
      if (s.pinNoRep && hasRepeatedDigits(out)) continue;
      if (s.pinNoPair && hasRepeatedPairs(out)) continue;
      return out;
    }
    // Guard: if we cannot satisfy the constraints, return a plain random pin
    // rather than blocking forever (short PINs + strict rules may be unsatisfiable).
    let out = '';
    for (let i = 0; i < s.pinLength; i += 1) out += SETS.numbers[randomInt(10)];
    return out;
  };

  const entropyFor = (s) => {
    if (s.mode === 'passphrase') {
      let bits = s.words * Math.log2(EFF_WORDS.length);
      if (s.capitalize) bits += s.words;
      if (s.phraseNumber) bits += Math.log2(10);
      return bits;
    }
    if (s.mode === 'pin') return s.pinLength * Math.log2(10);
    if (s.mode === 'pronounceable') {
      let bits = s.syllables * Math.log2(PRONOUNCE_CONSONANTS.length * PRONOUNCE_VOWELS.length);
      if (s.pronCap) bits += 1;
      if (s.pronNum) bits += Math.log2(10);
      if (s.pronSym) bits += Math.log2(SETS.symbols.length);
      return bits;
    }
    const pool = poolFor(s);
    if (!pool.length) return 0;
    // Leetspeak substitutions make the pattern guessable, so credit less.
    const leetPenalty = s.leet ? s.length * 0.2 : 0;
    return Math.max(0, s.length * Math.log2(pool.length) - leetPenalty);
  };

  const strength = (bits) => {
    if (bits < 35) return { label: 'Very weak', pct: 18, color: '#ef4444' };
    if (bits < 55) return { label: 'Weak', pct: 36, color: '#f97316' };
    if (bits < 75) return { label: 'Good', pct: 58, color: '#eab308' };
    if (bits < 100) return { label: 'Strong', pct: 78, color: '#22c55e' };
    return { label: 'Very strong', pct: 100, color: '#10b981' };
  };

  // Flags predictable shapes: keyboard walks (qwe/asd/123), repeats, runs and
  // dictionary-ish words. Returns a list of short human-readable warnings.
  const findPatterns = (text) => {
    const low = text.toLowerCase();
    const found = new Set();
    if (!low) return [];

    KEYBOARD_ROWS.forEach((row) => {
      for (let i = 0; i + 2 < low.length; i += 1) {
        const seg = low.slice(i, i + 3);
        const rev = [...seg].reverse().join('');
        if (row.includes(seg) || row.includes(rev)) found.add(`keyboard walk "${seg}"`);
      }
    });

    for (let i = 0; i + 3 <= low.length; i += 1) {
      const seg = low.slice(i, i + 3);
      if (/^(\d)\1\1$/.test(seg) || /^([a-z])\1\1$/.test(seg)) found.add(`repeat "${seg}"`);
      if ('abcdefghijklmnopqrstuvwxyz'.includes(seg) || 'abcdefghijklmnopqrstuvwxyz'.includes([...seg].reverse().join(''))) {
        found.add(`alphabet run "${seg}"`);
      }
      if ('1234567890'.includes(seg) || '1234567890'.includes([...seg].reverse().join(''))) {
        found.add(`number run "${seg}"`);
      }
    }

    WEAK_WORDS.forEach((word) => {
      if (low.includes(word)) found.add(`common word "${word}"`);
    });

    return [...found].slice(0, 4);
  };

  const renderAid = (text) => {
    const issues = findPatterns(text);
    patternsEl.innerHTML = '';
    if (!issues.length) {
      patternsEl.style.color = 'var(--badge-text, #065f46)';
      patternsEl.textContent = '✓ No keyboard walks, repeats or common words found.';
    } else {
      patternsEl.style.color = '#b45309';
      patternsEl.textContent = `⚠ Predictable pattern: ${issues.join(' · ')} — regenerate for a safer result.`;
    }

    heatmapEl.innerHTML = '';
    const used = new Set([...text.toLowerCase()]);
    KEYBOARD_ROWS.forEach((row) => {
      const line = document.createElement('div');
      line.style.cssText = 'display:flex;gap:3px;justify-content:center;flex-wrap:nowrap;min-width:0;';
      [...row].forEach((key) => {
        const cell = document.createElement('span');
        const on = used.has(key);
        cell.textContent = key;
        cell.style.cssText =
          `display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:4px;font-size:0.62rem;font-family:ui-monospace,monospace;` +
          (on
            ? 'background:var(--primary,#2563eb);color:#fff;font-weight:700;'
            : 'background:rgba(127,127,127,0.12);color:var(--muted);');
        line.appendChild(cell);
      });
      heatmapEl.appendChild(line);
    });
  };

  const setOutput = (values) => {
    current = values;
    if (!values.length) {
      out.textContent = 'Pick at least one character type';
      bar.style.width = '0%';
      strengthLabel.textContent = 'No characters selected';
      entropyEl.textContent = '';
      crackEl.textContent = '';
      hashMd5.textContent = '';
      hashSha1.textContent = '';
      hashSha256.textContent = '';
      hashSha512.textContent = '';
      hashNote.textContent = '';
      bulkWrap.classList.add('hidden');
      aidEl.classList.add('hidden');
      return;
    }

    out.textContent = values[0];
    aidEl.classList.remove('hidden');

    const s = settings();
    const bits = entropyFor(s);
    const st = strength(bits);
    bar.style.width = `${st.pct}%`;
    bar.style.background = st.color;
    strengthLabel.textContent = `${st.label} · ${bits.toFixed(0)} bits of entropy`;
    entropyEl.textContent = `${values[0].length} chars`;
    crackEl.textContent = `Offline attack estimate: ${crackTime(bits)} at 10 billion guesses/second.`;

    renderAid(values[0]);

    // Live cryptographic hashes of the generated value. SHA-* via crypto.subtle
    // (async, graceful fallback); MD5/SHA-1 are pure-JS implementations.
    hashMd5.textContent = '…';
    hashSha1.textContent = '…';
    hashSha256.textContent = '…';
    hashSha512.textContent = '…';
    hashNote.textContent = '';
    (async () => {
      const h = await computeHashes(values[0]);
      hashMd5.textContent = h.md5;
      hashSha1.textContent = h.sha1;
      hashSha256.textContent = h.sha256;
      hashSha512.textContent = h.sha512;
      hashNote.textContent = 'Computed locally in your browser — nothing is sent anywhere.';
    })();

    if (values.length > 1) {
      bulkWrap.classList.remove('hidden');
      bulkList.innerHTML = '';
      const shown = values.slice(0, 100);
      shown.forEach((value) => {
        const li = document.createElement('li');
        li.style.cssText =
          'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;';
        const code = document.createElement('code');
        code.style.cssText = 'font-size:0.82rem;overflow-wrap:anywhere;word-break:break-all;min-width:0;flex:1 1 160px;';
        code.textContent = value;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-ghost btn-sm';
        btn.textContent = 'Copy';
        btn.addEventListener('click', () => copyText(value, btn));
        li.append(code, btn);
        bulkList.appendChild(li);
      });
      bulkNote.textContent = values.length > shown.length
        ? `Showing first ${shown.length} of ${values.length}. Every download includes all ${values.length}.`
        : `${values.length} results — downloads include all of them.`;
    } else {
      bulkWrap.classList.add('hidden');
      bulkList.innerHTML = '';
      bulkNote.textContent = '';
    }

    if (values.length === 1) {
      recent = [values[0], ...recent.filter((r) => r !== values[0])].slice(0, 5);
      renderHistory();
    }
  };

  const renderHistory = () => {
    history.innerHTML = '';
    if (!recent.length) {
      historyWrap.classList.add('hidden');
      return;
    }
    historyWrap.classList.remove('hidden');
    recent.forEach((value) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'cat-tab';
      chip.style.cssText = 'font-family:ui-monospace,monospace;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      chip.textContent = value;
      chip.title = 'Copy this password';
      chip.addEventListener('click', () => copyText(value, chip));
      history.appendChild(chip);
    });
  };

  const copyText = async (text, button) => {
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Copied to clipboard.';
      if (button) {
        const old = button.textContent;
        button.textContent = 'Copied';
        setTimeout(() => {
          button.textContent = old;
        }, 1200);
      }
      // Clipboard auto-clear timer: overwrite the clipboard when it ends if it
      // still holds the password we just copied.
      const clearAfter = Number(q('#pw-clip-clear').value || 0);
      if (clearAfter > 0) startClipClearTimer(text, clearAfter);
    } catch (err) {
      status.style.color = '#ef4444';
      status.textContent = 'Copy blocked by the browser — select the text and press Ctrl+C.';
    }
  };

  const startClipClearTimer = (text, seconds) => {
    if (clipClearTimer) {
      clearInterval(clipClearTimer);
      clipClearTimer = null;
    }
    clipClearText = text;
    status.style.color = 'var(--muted)';
    status.textContent = `Copied. Clearing clipboard in ${seconds}s…`;
    let remaining = seconds;
    clipClearTimer = setInterval(async () => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(clipClearTimer);
        clipClearTimer = null;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
            const current = await navigator.clipboard.readText();
            if (current === clipClearText) {
              await navigator.clipboard.writeText('');
              status.style.color = 'var(--badge-text, #065f46)';
              status.textContent = 'Clipboard cleared for security.';
            }
          }
        } catch {
          // readText not permitted by the browser — clipboard cannot be cleared remotely.
        }
        return;
      }
      status.style.color = 'var(--muted)';
      status.textContent = `Copied. Clearing clipboard in ${remaining}s…`;
    }, 1000);
  };

  const printPassword = () => {
    if (!current.length) return;
    const s = settings();
    const html = `
<!DOCTYPE html><html><head><meta charset="utf-8"><title>Print - Tools Maya Password</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;}h2{margin:0 0 8px;font-size:1.1rem;}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;display:block;padding:14px;border:1px solid #e5e7eb;border-radius:8px;background:#f8fafc;word-break:break-all;white-space:pre-wrap;font-size:1rem;}p{font-size:0.85rem;color:#475569;margin:6px 0;}@media print{body{padding:0;}code{border:none;background:transparent;font-size:11pt;}}</style></head>
<body><h2>Tools Maya — ${s.mode === 'password' ? 'Password' : s.mode === 'passphrase' ? 'Passphrase' : 'PIN'}</h2><code>${current.join('\n')}</code><p>Generated locally in your browser — nothing is saved or shared.</p><script>window.print();setTimeout(()=>window.close(),500);</script></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '', 'width=600,height=400');
    if (!win) return;
    win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
  };

  const sharePassword = async () => {
    if (!current.length) return;
    const text = current.join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Tools Maya Generated Password', text });
        status.style.color = 'var(--badge-text, #065f46)';
        status.textContent = 'Shared.';
        return;
      } catch (err) {
        // user cancelled or share failed — fall through to copy fallback
      }
    }
    // Fallback: copy to clipboard if Web Share is unavailable
    copyText(text);
  };

  const downloadBlob = (content, name, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const drawQR = (text) => {
    const qr = encode(text);
    const quiet = 4;
    const scale = Math.max(2, Math.floor(260 / (qr.size + quiet * 2)));
    const side = (qr.size + quiet * 2) * scale;
    qrCanvas.width = side;
    qrCanvas.height = side;
    const ctx = qrCanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, side, side);
    ctx.fillStyle = '#000000';
    for (let y = 0; y < qr.size; y += 1) {
      for (let x = 0; x < qr.size; x += 1) {
        if (qr.data[y][x]) ctx.fillRect((quiet + x) * scale, (quiet + y) * scale, scale, scale);
      }
    }
  };

  const showQR = () => {
    if (!current.length) return;
    drawQR(current[0]);
    qrPanel.classList.remove('hidden');
    status.style.color = 'var(--muted)';
    status.textContent = 'QR ready — scan it, then close the panel.';
  };

  const exportCSV = () => {
    if (!current.length) return;
    const s = settings();
    const bits = entropyFor(s).toFixed(0);
    const rows = ['password,length,entropy_bits'];
    current.forEach((value) => {
      rows.push(`"${value.replace(/"/g, '""')}",${value.length},${bits}`);
    });
    downloadBlob(rows.join('\r\n') + '\r\n', `toolsmaya-${mode}-${current.length}-passwords.csv`, 'text/csv');
  };

  const generate = () => {
    const s = settings();
    if (clipClearTimer) {
      clearInterval(clipClearTimer);
      clipClearTimer = null;
    }
    qrPanel.classList.add('hidden');
    if (s.mode === 'passphrase') {
      setOutput(Array.from({ length: s.count }, () => makePassphrase(s)));
    } else if (s.mode === 'pin') {
      setOutput(Array.from({ length: s.count }, () => makePin(s)));
    } else if (s.mode === 'pronounceable') {
      setOutput(Array.from({ length: s.count }, () => makePronounceable(s)));
    } else {
      const pool = poolFor(s);
      if (!pool) {
        setOutput([]);
        return;
      }
      setOutput(Array.from({ length: s.count }, () => makePassword(s)));
    }
    status.textContent = '';
    status.style.color = 'var(--muted)';
  };

  const scheduleGenerate = () => {
    clearTimeout(timer);
    timer = setTimeout(generate, 40);
  };

  const syncMode = () => {
    q('#pw-pass-settings').classList.toggle('hidden', mode !== 'password');
    q('#pw-pronounce-settings').classList.toggle('hidden', mode !== 'pronounceable');
    q('#pw-phrase-settings').classList.toggle('hidden', mode !== 'passphrase');
    q('#pw-pin-settings').classList.toggle('hidden', mode !== 'pin');
    container.querySelectorAll('button[data-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
  };

  q('#pw-len').addEventListener('input', (e) => {
    q('#pw-len-val').textContent = e.target.value;
  });
  q('#pw-words').addEventListener('input', (e) => {
    q('#pw-words-val').textContent = e.target.value;
  });
  q('#pw-pin-len').addEventListener('input', (e) => {
    q('#pw-pin-val').textContent = e.target.value;
  });
  q('#pw-syl').addEventListener('input', (e) => {
    q('#pw-syl-val').textContent = e.target.value;
    q('#pw-syl-hint').textContent = e.target.value * 2;
  });

  container.addEventListener('input', (e) => {
    if (e.target.matches('input[type="range"], #pw-exclude')) scheduleGenerate();
  });
  container.addEventListener('change', (e) => {
    if (e.target.matches('select, input[type="checkbox"]')) scheduleGenerate();
  });

  container.querySelectorAll('button[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      syncMode();
      generate();
    });
  });

  q('#pw-gen').addEventListener('click', generate);
  q('#pw-copy').addEventListener('click', () => {
    if (current.length) copyText(current[0]);
  });
  hashToggle.addEventListener('click', () => {
    hashPanel.classList.toggle('hidden');
    hashToggle.textContent = hashPanel.classList.contains('hidden') ? 'Show hashes' : 'Hide hashes';
  });
  q('#pw-print').addEventListener('click', printPassword);
  q('#pw-share').addEventListener('click', sharePassword);
  q('#pw-qr').addEventListener('click', showQR);
  q('#pw-qr-close').addEventListener('click', () => {
    qrPanel.classList.add('hidden');
  });
  q('#pw-qr-download').addEventListener('click', () => {
    if (!current.length) return;
    const a = document.createElement('a');
    a.href = qrCanvas.toDataURL('image/png');
    a.download = `toolsmaya-${mode}-qr.png`;
    a.click();
  });
  q('#pw-copy-all').addEventListener('click', () => {
    if (current.length) copyText(current.join('\n'));
  });
  q('#pw-download').addEventListener('click', () => {
    if (!current.length) return;
    downloadBlob(current.join('\n') + '\n', `toolsmaya-${mode}-${current.length}-passwords.txt`, 'text/plain');
  });
  q('#pw-download-csv').addEventListener('click', exportCSV);

  syncMode();
  generate();
}

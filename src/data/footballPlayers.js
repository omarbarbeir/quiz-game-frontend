// src/data/footballPlayers.js
export const PLAYERS = [
  // ═══════════ أساطير ═══════════
  { name: 'محمد صلاح',           aliases: ['صلاح', 'salah', 'mo salah'],           clubs: ['basel', 'chelsea', 'fiorentina', 'roma', 'liverpool'] },
  { name: 'ليونيل ميسي',         aliases: ['ميسي', 'messi', 'leo'],               clubs: ['barcelona', 'psg', 'inter-miami'] },
  { name: 'كريستيانو رونالدو',   aliases: ['رونالدو', 'ronaldo', 'cr7'],            clubs: ['sporting', 'man-united', 'real-madrid', 'juventus', 'al-nassr'] },
  { name: 'نيمار',               aliases: ['نيمار', 'neymar', 'neymar jr'],        clubs: ['santos', 'barcelona', 'psg', 'al-hilal'] },
  { name: 'كيليان مبابي',        aliases: ['مبابي', 'mbappe'],                     clubs: ['monaco', 'psg', 'real-madrid'] },
  { name: 'إيرلينج هالاند',      aliases: ['هالاند', 'haaland'],                   clubs: ['molde', 'salzburg', 'dortmund', 'man-city'] },
  { name: 'كريم بنزيما',         aliases: ['بنزيما', 'benzema'],                   clubs: ['lyon', 'real-madrid', 'al-ittihad'] },
  { name: 'روبرت ليفاندوفسكي',   aliases: ['ليفاندوفسكي', 'lewa', 'lewandowski'], clubs: ['lech', 'dortmund', 'bayern', 'barcelona'] },
  { name: 'كيفن دي بروين',       aliases: ['دي بروين', 'de bruyne', 'kdb'],       clubs: ['genk', 'chelsea', 'wolfsburg', 'man-city'] },
  { name: 'لوكا مودريتش',        aliases: ['مودريتش', 'modric'],                  clubs: ['dinamo-zagreb', 'tottenham', 'real-madrid'] },
  { name: 'سيرجيو راموس',        aliases: ['راموس', 'ramos'],                     clubs: ['sevilla', 'real-madrid', 'psg'] },
  { name: 'أندريس إنييستا',      aliases: ['إنييستا', 'iniesta'],                 clubs: ['barcelona'] },
  { name: 'تشافي هيرنانديز',     aliases: ['تشافي', 'xavi'],                      clubs: ['barcelona', 'al-sadd'] },
  { name: 'صامويل إيتو',         aliases: ['إيتو', 'eto\'o', 'etoo'],             clubs: ['real-madrid', 'mallorca', 'barcelona', 'inter', 'chelsea'] },
  { name: 'ديدييه دروجبا',       aliases: ['دروجبا', 'drogba'],                   clubs: ['marseille', 'chelsea', 'galatasaray'] },
  { name: 'فرانك لامبارد',       aliases: ['لامبارد', 'lampard'],                 clubs: ['west-ham', 'chelsea', 'man-city'] },
  { name: 'ستيفن جيرارد',        aliases: ['جيرارد', 'gerrard'],                  clubs: ['liverpool', 'la-galaxy'] },
  { name: 'زين الدين زيدان',     aliases: ['زيدان', 'zidane'],                    clubs: ['cannes', 'bordeaux', 'juventus', 'real-madrid'] },
  { name: 'رونالدينيو',          aliases: ['رونالدينيو', 'ronaldinho'],           clubs: ['gremio', 'psg', 'barcelona', 'ac-milan'] },
  { name: 'ريفالدو',             aliases: ['ريفالدو', 'rivaldo'],                 clubs: ['deportivo', 'barcelona', 'ac-milan', 'olympiacos'] },
  { name: 'دافيد بيكهام',        aliases: ['بيكهام', 'beckham'],                   clubs: ['man-united', 'real-madrid', 'la-galaxy', 'ac-milan', 'psg'] },
  { name: 'كاكا',                aliases: ['كاكا', 'kaka'],                        clubs: ['sao-paulo', 'ac-milan', 'real-madrid', 'orlando-city'] },
  { name: 'أندريا بيرلو',        aliases: ['بيرلو', 'pirlo'],                      clubs: ['brescia', 'inter', 'ac-milan', 'juventus', 'nycfc'] },
  { name: 'أليساندرو ديل بييرو', aliases: ['ديل بييرو', 'del piero'],              clubs: ['padova', 'juventus', 'sydney-fc'] },
  { name: 'روبرتو باجيو',        aliases: ['باجيو', 'baggio'],                     clubs: ['vicenza', 'fiorentina', 'juventus', 'ac-milan', 'bologna', 'inter', 'brescia'] },

  // ═══════════ نجوم حاليين ═══════════
  { name: 'فينيسيوس جونيور',     aliases: ['فينيسيوس', 'vinicius', 'vini jr'],    clubs: ['flamengo', 'real-madrid'] },
  { name: 'جود بيلينجهام',       aliases: ['بيلينجهام', 'bellingham', 'jude'],    clubs: ['birmingham', 'dortmund', 'real-madrid'] },
  { name: 'هاري كين',            aliases: ['كين', 'kane'],                        clubs: ['tottenham', 'bayern'] },
  { name: 'سون هيونج مين',       aliases: ['سون', 'son'],                         clubs: ['hamburg', 'leverkusen', 'tottenham'] },
  { name: 'فيل فودين',           aliases: ['فودين', 'foden'],                     clubs: ['man-city'] },
  { name: 'بوكايو ساكا',         aliases: ['ساكا', 'saka'],                       clubs: ['arsenal'] },
  { name: 'مارتن أوديجارد',      aliases: ['أوديجارد', 'odegaard'],               clubs: ['stromsgodset', 'real-madrid', 'real-sociedad', 'arsenal'] },
  { name: 'أنطوان جريزمان',      aliases: ['جريزمان', 'griezmann'],               clubs: ['real-sociedad', 'atletico', 'barcelona'] },
  { name: 'رودري',               aliases: ['رودري', 'rodri'],                     clubs: ['villarreal', 'atletico', 'man-city'] },
  { name: 'برناردو سيلفا',       aliases: ['برناردو', 'bernardo'],                clubs: ['benfica', 'monaco', 'man-city'] },
  { name: 'جواو فيليكس',         aliases: ['فيليكس', 'joao felix'],               clubs: ['benfica', 'atletico', 'chelsea', 'barcelona'] },
  { name: 'فيديريكو كييزا',      aliases: ['كييزا', 'chiesa'],                    clubs: ['fiorentina', 'juventus', 'liverpool'] },
  { name: 'لاوتارو مارتينيز',    aliases: ['لاوتارو', 'lautaro'],                  clubs: ['racing', 'inter'] },
  { name: 'بيدري',               aliases: ['بيدري', 'pedri'],                     clubs: ['las-palmas', 'barcelona'] },
  { name: 'جافي',                aliases: ['جافي', 'gavi'],                       clubs: ['barcelona'] },
  { name: 'لامين يامال',         aliases: ['لامين', 'lamine', 'yamal'],           clubs: ['barcelona'] },
  { name: 'لويس سواريز',         aliases: ['سواريز', 'suarez', 'luis suarez'],     clubs: ['ajax', 'liverpool', 'barcelona', 'atletico', 'inter-miami'] },
  { name: 'روبن فان بيرسي',      aliases: ['فان بيرسي', 'van persie'],             clubs: ['feyenoord', 'arsenal', 'man-united', 'fenerbahce'] },
  { name: 'إيدين هازارد',        aliases: ['هازارد', 'hazard'],                    clubs: ['lille', 'chelsea', 'real-madrid'] },
  { name: 'جاريث بيل',           aliases: ['بيل', 'bale', 'gareth bale'],          clubs: ['tottenham', 'real-madrid', 'la-galaxy'] },
  { name: 'رود فان نيستلروي',    aliases: ['فان نيستلروي', 'van nistelrooy'],      clubs: ['psv', 'man-united', 'real-madrid', 'hamburg'] },
  { name: 'باتريك كلويفرت',      aliases: ['كلويفرت', 'kluivert'],                 clubs: ['ajax', 'ac-milan', 'barcelona'] },
  { name: 'خوان سيباستيان فيرون', aliases: ['فيرون', 'veron'],                     clubs: ['sampdoria', 'parma', 'lazio', 'man-united', 'chelsea', 'inter'] },
  { name: 'هيرنان كريسبو',       aliases: ['كريسبو', 'crespo'],                    clubs: ['river-plate', 'parma', 'lazio', 'inter', 'chelsea', 'ac-milan'] },
  { name: 'إيمانويل أديبايور',   aliases: ['أديبايور', 'adebayor'],                clubs: ['arsenal', 'man-city', 'tottenham', 'real-madrid', 'crystal-palace'] },
  { name: 'مايكل بالاك',         aliases: ['بالاك', 'ballack'],                    clubs: ['kaiserslautern', 'leverkusen', 'bayern', 'chelsea'] },
  { name: 'كلارنس سيدورف',       aliases: ['سيدورف', 'seedorf'],                   clubs: ['ajax', 'sampdoria', 'real-madrid', 'inter', 'ac-milan', 'botafogo'] },
  { name: 'باتريك فييرا',        aliases: ['فييرا', 'vieira'],                     clubs: ['cannes', 'ac-milan', 'arsenal', 'juventus', 'inter', 'man-city'] },
  { name: 'تييري هنري',          aliases: ['هنري', 'henry'],                       clubs: ['monaco', 'juventus', 'arsenal', 'barcelona', 'ny-red-bulls'] },
  { name: 'أشلي كول',            aliases: ['كول', 'ashley cole'],                  clubs: ['arsenal', 'chelsea', 'roma', 'derby-county'] },
  { name: 'زلاتان إبراهيموفيتش', aliases: ['إبراهيموفيتش', 'ibrahimovic', 'zlatan'], clubs: ['malmo', 'ajax', 'juventus', 'inter', 'barcelona', 'ac-milan', 'psg', 'man-united', 'la-galaxy'] },

  // ═══════════ مصريين ═══════════
  { name: 'عمر مرموش',           aliases: ['مرموش', 'marmoush'],                   clubs: ['wolfsburg', 'st-pauli', 'eintracht', 'man-city'] },
  { name: 'محمود تريزيجيه',      aliases: ['تريزيجيه', 'trezeguet'],              clubs: ['al-ahly', 'anderlecht', 'mouscron', 'kasimpasa', 'aston-villa', 'istanbul-basaksehir', 'trabzonspor'] },
  { name: 'أحمد سيد زيزو',       aliases: ['زيزو', 'zizo'],                       clubs: ['zamalek'] },
  { name: 'رمضان صبحي',          aliases: ['رمضان', 'sobhi'],                     clubs: ['al-ahly', 'stoke', 'huddersfield', 'pyramids'] },
  { name: 'إمام عاشور',          aliases: ['إمام', 'emam'],                       clubs: ['al-ahly', 'zamalek', 'midtjylland'] },
  { name: 'محمد النني',          aliases: ['النني', 'elneny'],                    clubs: ['basel', 'arsenal', 'besiktas'] },

  // ═══════════ محليين ═══════════
  { name: 'محمد أبو تريكة',      aliases: ['أبو تريكة', 'trika', 'aboutrika'],    clubs: ['al-ahly'] },
  { name: 'حسام حسن',            aliases: ['حسام حسن', 'hossam hassan'],          clubs: ['al-ahly', 'zamalek'] },
  { name: 'عماد متعب',           aliases: ['متعب', 'meteb'],                      clubs: ['al-ahly'] },
  { name: 'وائل جمعة',           aliases: ['وائل جمعة', 'goto'],                  clubs: ['al-ahly'] },
  { name: 'محمد بركات',          aliases: ['بركات', 'barakat'],                    clubs: ['al-ahly', 'al-ahli-saudi'] },
];

const IMAGE_FILES = {
  'محمد صلاح': 'salah', 'ليونيل ميسي': 'messi', 'كريستيانو رونالدو': 'ronaldo',
  'نيمار': 'neymar', 'كيليان مبابي': 'mbappe', 'إيرلينج هالاند': 'haaland',
  'كريم بنزيما': 'benzema', 'روبرت ليفاندوفسكي': 'lewandowski', 'كيفن دي بروين': 'de-bruyne',
  'لوكا مودريتش': 'modric', 'سيرجيو راموس': 'ramos', 'أندريس إنييستا': 'iniesta',
  'تشافي هيرنانديز': 'xavi', 'صامويل إيتو': 'etoo', 'ديدييه دروجبا': 'drogba',
  'فرانك لامبارد': 'lampard', 'ستيفن جيرارد': 'gerrard', 'زين الدين زيدان': 'zidane',
  'رونالدينيو': 'ronaldinho', 'ريفالدو': 'rivaldo', 'دافيد بيكهام': 'beckham',
  'كاكا': 'kaka', 'أندريا بيرلو': 'pirlo', 'أليساندرو ديل بييرو': 'del-piero',
  'روبرتو باجيو': 'baggio', 'فينيسيوس جونيور': 'vinicius', 'جود بيلينجهام': 'bellingham',
  'هاري كين': 'kane', 'سون هيونج مين': 'son', 'فيل فودين': 'foden',
  'بوكايو ساكا': 'saka', 'مارتن أوديجارد': 'odegaard', 'أنطوان جريزمان': 'griezmann',
  'رودري': 'rodri', 'برناردو سيلفا': 'bernardo', 'جواو فيليكس': 'joao-felix',
  'فيديريكو كييزا': 'chiesa', 'لاوتارو مارتينيز': 'lautaro', 'بيدري': 'pedri',
  'جافي': 'gavi', 'لامين يامال': 'yamal', 'لويس سواريز': 'suarez',
  'روبن فان بيرسي': 'van-persie', 'إيدين هازارد': 'hazard', 'جاريث بيل': 'bale',
  'رود فان نيستلروي': 'van-nistelrooy', 'باتريك كلويفرت': 'kluivert', 'خوان سيباستيان فيرون': 'veron',
  'هيرنان كريسبو': 'crespo', 'إيمانويل أديبايور': 'adebayor', 'مايكل بالاك': 'ballack',
  'كلارنس سيدورف': 'seedorf', 'باتريك فييرا': 'vieira', 'تييري هنري': 'henry',
  'أشلي كول': 'ashley-cole', 'زلاتان إبراهيموفيتش': 'ibrahimovic', 'عمر مرموش': 'marmoush',
  'محمود تريزيجيه': 'trezeguet', 'أحمد سيد زيزو': 'zizo', 'رمضان صبحي': 'sobhi',
  'إمام عاشور': 'ashour', 'محمد النني': 'elneny', 'محمد أبو تريكة': 'aboutrika',
  'حسام حسن': 'hossam-hassan', 'عماد متعب': 'meteb', 'وائل جمعة': 'gomaa',
  'محمد بركات': 'barakat',
};

PLAYERS.forEach((p) => {
  if (IMAGE_FILES[p.name]) p.image = `/players/${IMAGE_FILES[p.name]}.png`;
});

function _norm(str) {
  return String(str || '').trim().toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

export function searchPlayers(query, limit = 8) {
  const q = _norm(query);
  if (!q) return PLAYERS.slice(0, limit);
  return PLAYERS.filter((p) => {
    if (_norm(p.name).includes(q)) return true;
    if (p.aliases?.some((a) => _norm(a).includes(q))) return true;
    return false;
  }).slice(0, limit);
}

export function findPlayerClient(raw) {
  const q = _norm(raw);
  if (!q) return null;
  for (const p of PLAYERS) {
    if (_norm(p.name) === q) return p;
    if (p.aliases?.some((a) => _norm(a) === q)) return p;
  }
  for (const p of PLAYERS) {
    if (_norm(p.name).includes(q)) return p;
    if (p.aliases?.some((a) => _norm(a).includes(q))) return p;
  }
  return null;
}

export function getPlayerById(name) {
  return findPlayerClient(name);
}
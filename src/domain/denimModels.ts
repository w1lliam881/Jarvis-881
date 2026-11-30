// Modellkatalog för Doorzo-sökningar: modellnamn, hur japanska säljare skriver dem (katakana och engelska
// versaler) och passform på svenska. Används för att förstå "grim tim w32" (= Nudie Jeans) och för att
// visa alla modeller för ett märke. Ingen nätverkstrafik.

export interface DenimModel {
  /** Märke (samma namn som i BRANDS i doorzo.ts). */
  brand: string;
  /** Modellnamn som det skrivs i Sverige/Europa. */
  name: string;
  /** Sökord som känner igen modellen i svensk text (små bokstäver). */
  keys: string[];
  /** Hur japanska säljare skriver modellen: katakana först, sedan engelska versaler. */
  ja: string[];
  /** Passform eller typ, kort på svenska. */
  fit: string;
  /** Äldre modell som inte längre tillverkas (finns ofta begagnad). */
  old?: boolean;
}

const nudie = (name: string, kata: string, fit: string, old = false, extraKeys: string[] = []): DenimModel => ({
  brand: 'Nudie Jeans',
  name,
  keys: [name.toLowerCase(), name.toLowerCase().replace(/\s+/g, ''), ...extraKeys],
  ja: [kata, name.toUpperCase()],
  fit,
  old,
});

export const MODELS: DenimModel[] = [
  // ---------- Nudie Jeans: nuvarande modeller ----------
  nudie('Thin Finn', 'シンフィン', 'Smal, tight genom hela benet'),
  nudie('Lean Dean', 'リーンディーン', 'Smal, avsmalnande ben, låg midja'),
  nudie('Grim Tim', 'グリムティム', 'Smal rak, normal midja'),
  nudie('Steady Eddie II', 'スティーディーエディ', 'Normal passform, avsmalnande (tapered)', false, ['steady eddie', 'steady eddie 2']),
  nudie('Gritty Jackson', 'グリッティジャクソン', 'Rak, normal till lös passform'),
  nudie('Rad Rufus', 'ラッドルーファス', 'Rak, avslappnad, hög midja'),
  nudie('Tuff Tony', 'タフトニー', 'Lös, avsmalnande ben'),
  nudie('Tight Terry', 'タイトテリー', 'Tight, smal'),
  nudie('Brute Knut', 'ブルートクヌート', 'Vid, rak, hög midja'),
  nudie('Easy Emil', 'イージーエミル', 'Lös, vid, avslappnad'),
  nudie('Sleepy Sixten', 'スリーピーシクステン', 'Vid, lös, låg gren'),
  nudie('Tilted Tor', 'ティルテッドトール', 'Lös, avsmalnande'),
  nudie('Breezy Britt', 'ブリージーブリット', 'Dam: rak, hög midja'),
  nudie('Lofty Lo', 'ロフティロー', 'Dam: hög midja, vid'),
  nudie('Clean Eileen', 'クリーンアイリーン', 'Dam: hög midja, rak'),
  // ---------- Nudie Jeans: äldre modeller ----------
  nudie('Average Joe', 'アベレージジョー', 'Normal passform, rak (äldre)', true),
  nudie('Slim Jim', 'スリムジム', 'Smal rak (äldre)', true),
  nudie('Steady Eddie', 'スティーディーエディ', 'Normal passform, avsmalnande (första versionen)', true),
  nudie('Long John', 'ロングジョン', 'Smal, långa ben (äldre)', true),
  nudie('Tight Long John', 'タイトロングジョン', 'Tight, långa ben (äldre)', true),
  nudie('Tube Tom', 'チューブトム', 'Mycket smal, tub-ben (äldre)', true),
  nudie('Tube Kelly', 'チューブケリー', 'Dam: mycket smal (äldre)', true),
  nudie('Skinny Lin', 'スキニーリン', 'Dam: skinny (äldre)', true),
  nudie('Hightop Tilde', 'ハイトップティルデ', 'Dam: hög midja, smal (äldre)', true),
  nudie('Dude Dan', 'デュードダン', 'Lös, rak (äldre)', true),
  nudie('Sharp Bengt', 'シャープベングト', 'Smal, avsmalnande (äldre)', true),
  nudie('Regular Alf', 'レギュラーアルフ', 'Normal rak (äldre)', true),
  nudie('Tape Ted', 'テープテッド', 'Smal, avsmalnande (äldre)', true),
];

// Fler märken: de vanligaste modellerna som säljs begagnat i Japan
const add = (brand: string, name: string, keys: string[], ja: string[], fit: string, old = false) => MODELS.push({ brand, name, keys, ja, fit, old });

add("Levi's", '501', ['501'], ['501'], 'Rak, knappgylf, klassikern');
add("Levi's", '501XX', ['501xx'], ['501XX'], 'Äldsta 501, ofta selvedge (vintage)', true);
add("Levi's", '505', ['505'], ['505'], 'Rak, dragkedja');
add("Levi's", '511', ['511'], ['511'], 'Smal');
add("Levi's", '512', ['512'], ['512'], 'Smal, avsmalnande');
add("Levi's", '502', ['502'], ['502'], 'Avsmalnande, normal midja');
add("Levi's", '510', ['510'], ['510'], 'Skinny');
add("Levi's", '517', ['517'], ['517', 'ブーツカット'], 'Bootcut');
add("Levi's", '550', ['550'], ['550'], 'Lös, avslappnad');
add("Levi's", '560', ['560'], ['560'], 'Lös, avsmalnande');
add("Levi's", '569', ['569'], ['569'], 'Lös, rak');
add("Levi's", '606', ['606'], ['606'], 'Smal (vintage)', true);
add("Levi's", '646', ['646'], ['646'], 'Utsvängd (vintage)', true);
add("Levi's", '701', ['701'], ['701'], 'Dam: hög midja (vintage)', true);
add("Levi's", '702', ['702'], ['702'], 'Rak (japansk nyutgåva)', true);
add("Levi's", '503', ['503'], ['503'], 'Lös (japansk modell)', true);
add("Levi's", 'Type I (506)', ['type 1', 'type i', '506'], ['506', '1st', 'ファースト'], 'Jeansjacka, första typen', true);
add("Levi's", 'Type II (507)', ['type 2', 'type ii', '507'], ['507', '2nd', 'セカンド'], 'Jeansjacka, andra typen', true);
add("Levi's", 'Type III (557/70505)', ['type 3', 'type iii', '557', '70505', 'trucker'], ['557', '70505', '3rd', 'サード', 'トラッカージャケット'], 'Jeansjacka, tredje typen (trucker)');
add("Levi's", 'Silver Tab', ['silver tab', 'silvertab'], ['シルバータブ', 'SILVERTAB'], '90-tal, lös passform', true);
add("Levi's", 'Big E', ['big e', 'bige'], ['ビッグE', 'BIGE'], 'Röd lapp med stort E, före 1971', true);
add('A.P.C.', 'Petit New Standard', ['petit new standard', 'pns'], ['プチニュースタンダード', 'PETIT NEW STANDARD'], 'Smal');
add('A.P.C.', 'Petit Standard', ['petit standard'], ['プチスタンダード', 'PETIT STANDARD'], 'Smal, avsmalnande');
add('A.P.C.', 'New Standard', ['new standard'], ['ニュースタンダード', 'NEW STANDARD'], 'Rak');
add('A.P.C.', 'Rescue', ['rescue'], ['レスキュー', 'RESCUE'], 'Rak, avslappnad');
add('A.P.C.', 'New Cure', ['new cure', 'cure'], ['ニューキュア', 'NEW CURE'], 'Smal, hög midja');
add('A.P.C.', 'Moustache', ['moustache'], ['ムスタッシュ', 'MOUSTACHE'], 'Lös');
add('Lee', '101', ['101', '101z'], ['101Z', '101'], 'Rak, klassikern');
add('Lee', '101J Rider', ['101j', 'rider jacket', 'rider'], ['101J', 'ライダースジャケット'], 'Jeansjacka');
add('Lee', 'Storm Rider', ['storm rider'], ['ストームライダー', 'STORM RIDER'], 'Fodrad jeansjacka');
add('Wrangler', '11MWZ', ['11mwz'], ['11MWZ'], 'Rak, cowboy (vintage)', true);
add('Wrangler', '13MWZ', ['13mwz'], ['13MWZ'], 'Rak, cowboy');
add('Wrangler', '124MJ', ['124mj'], ['124MJ'], 'Jeansjacka (vintage)', true);
add('Edwin', '503', ['edwin 503'], ['503'], 'Normal, rak');
add('Edwin', '505', ['edwin 505'], ['505'], 'Rak');
add('Edwin', 'ED-55', ['ed-55', 'ed55'], ['ED-55', 'ED55'], 'Normal');
add('Momotaro', 'Going to Battle', ['going to battle', 'gtb'], ['出陣', 'GTB'], 'Linjen med två vita ränder på fickan');
add('Momotaro', '0105SP', ['0105'], ['0105SP'], 'Rak, smal');
add('Evisu', 'No.2', ['no.2', 'no 2', 'lot 2000'], ['No.2', '2000'], 'Rak, måsar på fickan');

/** Modeller som nämns i en text, och märket de hör till. Längsta modellnamnet först. */
export function findModels(q: string, brand?: string): DenimModel[] {
  const t = ` ${q.toLowerCase().replace(/[’`]/g, "'")} `;
  const hits = MODELS.filter((m) => (!brand || m.brand === brand) && m.keys.some((k) => new RegExp(`[^a-z0-9]${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^a-z0-9]`).test(t)));
  // "steady eddie ii" ska inte också ge "steady eddie": behåll bara de längsta träffarna som inte är delar av andra
  return hits
    .sort((a, b) => b.name.length - a.name.length)
    .filter((m, i, all) => !all.slice(0, i).some((o) => o.brand === m.brand && o.name.toLowerCase().includes(m.name.toLowerCase().replace(/ ii$/, ''))));
}

/** Alla modeller för ett märke (nuvarande först, sedan äldre). */
export function modelsOf(brand: string): DenimModel[] {
  return MODELS.filter((m) => m.brand === brand).sort((a, b) => Number(!!a.old) - Number(!!b.old));
}

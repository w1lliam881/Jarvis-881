// Denimskolan: en kort fakta om denim eller japanska köpord per dag. Visas på Idag i jarvis-mod-2 (bara där).
export interface DenimFact {
  title: string;
  text: string;
  /** Japanskt ord som hör till, om det finns. */
  ja?: string;
}

export const DENIM_FACTS: DenimFact[] = [
  { title: 'Selvedge', ja: '耳', text: 'Selvedge betyder "self-edge": kanten vävs i en skyttelvävstol så att tyget inte rispar upp. Japanska säljare skriver ofta 赤耳 (röd kant).' },
  { title: 'Varför jeans bleks', ja: '色落ち', text: 'Indigo färgar bara ytan av garnet. Där tyget nöts kommer den vita kärnan fram, och det blir fades. 色落ち betyder just urblekning.' },
  { title: 'Whiskers och honeycombs', ja: 'ヒゲ / ハチノス', text: 'Fades framtill vid grenen och låren kallas whiskers (ヒゲ, skägg). Bakom knäna kallas de honeycombs (ハチノス, bikupa). Tydliga fades höjer värdet.' },
  { title: 'Fraktfritt på Mercari', ja: '送料込み', text: '送料込み betyder att frakten inom Japan ingår i priset. Står det 着払い betalar köparen frakten, och då blir plagget dyrare än det ser ut.' },
  { title: 'Nytt och oanvänt', ja: '新品未使用', text: '新品未使用 betyder nytt och oanvänt. 未使用に近い betyder nästan oanvänt, och 美品 betyder i fint skick.' },
  { title: 'Akta dig för junk', ja: 'ジャンク', text: 'ジャンク (junk) betyder att plagget säljs i befintligt skick, ofta med fel. Läs beskrivningen och titta efter ダメージ (skada) och シミ (fläck).' },
  { title: 'Storlek i tum', ja: 'インチ', text: 'Japanska säljare skriver midjan i tum som 32インチ eller W32. Måtten 実寸 (uppmätt) är säkrare än lappen, särskilt på krympta jeans.' },
  { title: 'Ounce-vikten', ja: 'オンス', text: 'Tygets vikt anges i ounce per kvadratyard. 12–14 oz är vanligt. Från cirka 16 oz räknas tyget som heavyweight, och över 18 oz som extra heavy, som samlare gärna letar efter.' },
  { title: 'Sanforiserat eller inte', ja: '防縮', text: 'Sanforiserat tyg är förkrympt. Okrympt tyg (unsanforized) krymper mer i första tvätten, så storleken kan vara mindre än lappen säger.' },
  { title: 'Kojima', ja: '児島', text: 'Kojima i Okayama kallas Japans jeanshuvudstad. De första jeansen sydda i Japan kom därifrån på 1960-talet, och många kända märken syr fortfarande där.' },
  { title: 'Osaka 5', ja: '大阪5', text: 'Studio D\'Artisan, Evisu, Denime, Full Count och Warehouse kallas Osaka 5. De drev fram den japanska repro-denimen från slutet av 1970-talet och genom 80- och 90-talet.' },
  { title: 'Kopparnitarna', ja: 'リベット', text: 'Nitarna på fickorna patenterades 1873 av Jacob Davis och Levi Strauss. Det räknas som jeansens födelse.' },
  { title: 'Röda fliken', ja: '赤タブ', text: 'Levi\'s röda flik kom 1936. På flikar från före 1971 står LEVI\'S med stort E, "Big E", och de är värda mer.' },
  { title: '501XX', ja: 'ダブルエックス', text: '501 hette XX i början, efter tygets kvalitet. 501XX används ofta om äldre modeller och om Levi\'s Vintage Clothing-nyutgåvor.' },
  { title: 'Kedjesöm i fållen', ja: 'チェーンステッチ', text: 'Kedjesöm i fållen drar tyget snett när den tvättas, och det ger en ojämn fade som kallas roping. Många köpare letar efter just det.' },
  { title: 'Vänster- och högerdiagonal', ja: '綾織り', text: 'Levi\'s väver oftast högerdiagonal (right hand twill), Lee vänsterdiagonal som blir mjukare. Diagonalen syns om du tittar nära på tyget.' },
  { title: 'Going to Battle', ja: '出陣', text: 'Momotaros linje Going to Battle (出陣) känns igen på två vita ränder målade på bakfickan.' },
  { title: 'Reparationer för livet', ja: 'リペア', text: 'Nudie Jeans lagar sina jeans gratis i sina Repair Shops. Det kan vara ett bra säljargument för begagnade Nudie-plagg.' },
  { title: 'Begagnat i Japan', ja: '古着', text: '古着 (furugi) betyder begagnade kläder. ヴィンテージ används oftast om äldre och dyrare plagg.' },
  { title: 'Made in Japan', ja: '日本製', text: '日本製 betyder tillverkad i Japan och USA製 tillverkad i USA. Ursprunget brukar stå i titeln och ger ofta ett högre pris i Sverige.' },
];

/** Dagens fakta: samma hela dagen, ny nästa dag. */
export function factOfDay(today: string): DenimFact {
  const d = new Date(`${today}T12:00:00`);
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return DENIM_FACTS[day % DENIM_FACTS.length];
}

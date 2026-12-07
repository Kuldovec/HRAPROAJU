const SEMANTIC_CLUSTERS = [
  ['chleb', 'chleba', 'rohlik', 'houska', 'pecivo', 'bageta', 'kolac', 'buchta', 'toast', 'mouka', 'pekarna', 'kurka'],
  ['mapa', 'globus', 'atlas', 'plan', 'planek', 'krajina', 'svetadil', 'kontinent', 'zeme', 'zemepis', 'kompas', 'navigace', 'trasa', 'cesta', 'mesto', 'hora', 'reka', 'more', 'ocean'],
  ['cas', 'hodiny', 'hodina', 'minuta', 'sekunda', 'vterina', 'den', 'noc', 'tyden', 'mesic', 'rok', 'kalendar', 'budik', 'cifernik', 'rucicka', 'budoucnost', 'minulost', 'pritomnost'],
  ['dira', 'jama', 'otvor', 'tunel', 'propast', 'prasklina', 'skvira', 'mezera', 'nic', 'prazdno', 'vzduch', 'vakuum'],
  ['stin', 'tma', 'svetlo', 'slunce', 'mesic', 'lampa', 'zarovka', 'svicka', 'odraz', 'zrcadlo', 'paprsek'],
  ['ohen', 'plamen', 'jiskra', 'kour', 'popel', 'uhlik', 'drevo', 'zapalka', 'sirka', 'krb', 'taborak', 'teplo', 'zar'],
  ['voda', 'dest', 'kapka', 'snih', 'led', 'mrak', 'oblak', 'mlha', 'para', 'studanka', 'potok', 'jezero', 'rybnik'],
  ['kniha', 'knizka', 'stranka', 'list', 'pismeno', 'slovo', 'veta', 'pribeh', 'pohadka', 'noviny', 'casopis', 'sesit', 'papir', 'tuzka', 'pero', 'abeceda'],
  ['jmeno', 'prezdivka', 'nazev', 'titul', 'podpis', 'slovo', 'ja', 'clovek', 'osoba'],
  ['srdce', 'hlava', 'ruka', 'noha', 'oko', 'oci', 'ucho', 'usi', 'nos', 'pusa', 'usta', 'zub', 'zuby', 'jazyk', 'prst', 'prsty', 'mozek', 'krev', 'dech', 'hlas'],
  ['klavesnice', 'klavesa', 'pocitac', 'mys', 'monitor', 'obrazovka', 'mobil', 'telefon', 'displej', 'tlacitko'],
  ['klic', 'zamek', 'dvere', 'okno', 'klika', 'brana', 'vrata', 'dum', 'byt', 'strecha', 'zed', 'stena', 'podlaha', 'strop', 'schod', 'schody'],
  ['auto', 'kolo', 'bicykl', 'vlak', 'autobus', 'letadlo', 'lod', 'volant', 'motor', 'silnice', 'koleje'],
  ['pes', 'kocka', 'kun', 'krava', 'prase', 'ovce', 'ptak', 'ryba', 'had', 'mys', 'medved', 'vlk', 'liska', 'zajic', 'zvire'],
  ['strom', 'les', 'kvetina', 'ruze', 'trava', 'list', 'koren', 'vetev', 'jablko', 'hruska', 'ovoce', 'zelenina'],
  ['penize', 'mince', 'bankovka', 'koruna', 'zlato', 'stribro', 'poklad', 'penezenka', 'banka', 'bohatstvi'],
  ['tajemstvi', 'slib', 'ticho', 'zvuk', 'ozvena', 'hlas', 'myslenka', 'sen', 'pamet', 'vzpominka']
];

function getSemanticClusterScore(guess, targets) {
  const guessWords = guess.split(' ').filter(Boolean);
  let bestScore = 0;

  for (const cluster of SEMANTIC_CLUSTERS) {
    const targetInCluster = targets.some(t =>
      t.split(' ').some(tw => cluster.includes(tw))
    );
    if (!targetInCluster) continue;

    for (const gw of guessWords) {
      if (cluster.includes(gw)) {
        bestScore = Math.max(bestScore, 76);
      } else if (gw.length >= 4 && cluster.some(cw => cw.startsWith(gw.slice(0, 4)) || gw.startsWith(cw.slice(0, 4)))) {
        bestScore = Math.max(bestScore, 68);
      }
    }
  }
  return bestScore;
}
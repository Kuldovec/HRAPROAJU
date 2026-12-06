const RIDDLES = [
  {
    id: 1,
    difficulty: 7,
    text: 'Jsem liché číslo. Když mi ale vezmeš jedno písmeno, stanu se sudým. Které číslo jsem?',
    answers: ['sedm', '7', 'sedmicka', 'seven'],
    closeHints: ['cislo', 'liche', 'sude', 'anglicky', 'pismeno'],
    explanation: 'Anglicky „SEVEN“ (7 – liché) bez prvního písmene S dá „EVEN“ (sudé).'
  },
  {
    id: 2,
    difficulty: 3,
    text: 'Čím víc ze mě odebereš, tím jsem větší. Co jsem?',
    answers: ['dira', 'jama', 'prohluben', 'tunel'],
    closeHints: ['hlina', 'vykopat', 'prazdno', 'prostor'],
    explanation: 'Díra nebo jáma se zvětšuje přesně o ten objem, který z ní odebereš.'
  },
  {
    id: 3,
    difficulty: 4,
    text: 'Mám města, ale žádné domy. Mám hory, ale žádné stromy. Mám vodu, ale žádné ryby. Co jsem?',
    answers: ['mapa', 'atlas', 'globus'],
    closeHints: ['papir', 'cesta', 'svet', 'krajina', 'navigace'],
    explanation: 'Na mapě jsou zakreslená města, pohoří i řeky, ale nic z toho tam fyzicky nestojí.'
  },
  {
    id: 4,
    difficulty: 6,
    text: 'V rybníce rostou lekníny a každý den zdvojnásobí svou plochu. Celý rybník zarostou za 48 dní. Za kolik dní zarostly přesně polovinu rybníka?',
    answers: ['47', 'ctyricet sedm', 'ctyricetsedm'],
    closeHints: ['46', '48', 'den pred', 'jeden den', 'polovina'],
    explanation: 'Protože se plocha každý den zdvojnásobí, polovinu rybníka pokrývaly přesně jeden den před koncem, tedy 47. den.'
  },
  {
    id: 5,
    difficulty: 5,
    text: 'Jaké číslo následuje v této řadě?\n3 – 1 – 4 – 1 – 5 – 9 – ?',
    answers: ['2', 'dva', 'dvojka'],
    closeHints: ['pi', 'ludolfovo', '314', 'desetinna'],
    explanation: 'Číslo π začíná 3,14159265... Další číslicí v pořadí je tedy 2.'
  },
  {
    id: 6,
    difficulty: 4,
    text: 'Když mě otočíš na bok, stanu se nekonečnem. Když mě rozřízneš v pase, stanu se nulou. Co jsem?',
    answers: ['osm', '8', 'osmicka'],
    closeHints: ['cislo', 'cislice', 'nekonecno', 'nula'],
    explanation: 'Číslice 8 naležato vypadá jako symbol nekonečna (∞) a její horní či dolní polovina tvoří 0.'
  },
  {
    id: 7,
    difficulty: 4,
    text: 'Když mě pojmenuješ, okamžitě mě zničíš a přestanu existovat. Co jsem?',
    answers: ['ticho', 'mlceni', 'klid'],
    closeHints: ['zvuk', 'slovo', 'hlas', 'mluvit'],
    explanation: 'Jakmile vyslovíš slovo „ticho“, porušíš ho.'
  },
  {
    id: 8,
    difficulty: 3,
    text: 'Patří to jen tobě, ale ostatní lidé to používají mnohem častěji než ty sám. Co je to?',
    answers: ['jmeno', 'krestni', 'prezdivka', 'prijmeni'],
    closeHints: ['osloveni', 'clovek', 'ty', 'lidi'],
    explanation: 'Tvé vlastní jméno používají k oslovení hlavně ostatní lidé.'
  },
  {
    id: 9,
    difficulty: 5,
    text: 'Které české slovo je vždy napsané špatně?',
    answers: ['spatne'],
    closeHints: ['slovo', 'pravopis', 'chyba', 'doslova'],
    explanation: 'Slovo „špatně“ se skutečně vždy píše jako š-p-a-t-n-ě.'
  },
  {
    id: 10,
    difficulty: 2,
    text: 'Mám krk, ale žádnou hlavu. Mám dvě paže, ale žádné ruce. Co jsem?',
    answers: ['kosile', 'tricko', 'svetr', 'bunda', 'mikina', 'kabat', 'obleceni'],
    closeHints: ['rukav', 'limec', 'skrin', 'telo'],
    explanation: 'Košile nebo tričko má výstřih kolem krku a rukávy místo paží.'
  },
  {
    id: 11,
    difficulty: 3,
    text: 'Co má oči, ale nevidí; má uši, ale neslyší; má nos, ale necítí; a má pusu, ale nemluví?',
    answers: ['socha', 'panenka', 'obraz', 'portret', 'busta', 'hlava', 'fotka', 'fotografie', 'figurina'],
    closeHints: ['oblicej', 'tvar', 'muzeum', 'hracka'],
    explanation: 'Socha, busta nebo panenka má vymodelované všechny rysy obličeje, ale žádné smysly.'
  },
  {
    id: 12,
    difficulty: 4,
    text: 'Co dokáže obletět celý svět, a přesto zůstane pořád v jednom rohu?',
    answers: ['znamka'],
    closeHints: ['dopis', 'obalka', 'posta', 'pohled'],
    explanation: 'Poštovní známka procestuje celý svět, ale drží se v rohu dopisní obálky.'
  },
  {
    id: 13,
    difficulty: 5,
    text: 'Který měsíc v roce má 28 dní?',
    answers: ['vsechny', 'kazdy', 'kazdy mesic', 'vsechny mesice', '12', 'dvanact'],
    closeHints: ['unor', 'prestupny', 'rok', 'kalendar'],
    explanation: 'Všechny měsíce v roce mají alespoň 28 dní.'
  },
  {
    id: 14,
    difficulty: 4,
    text: 'Jede elektrický vlak rychlostí 100 km/h na sever a vítr fouká na jih rychlostí 50 km/h. Na kterou stranu půjde kouř z lokomotivy?',
    answers: ['nikam', 'zadnou', 'neni kour', 'zadny kour', 'nekouri', 'nema kour', 'bez koure', 'nejde kour'],
    closeHints: ['elektricky', 'elektrina', 'vlak', 'lokomotiva', 'kour', 'sever', 'jih'],
    explanation: 'Je to elektrický vlak, takže z něj žádný kouř nejde.'
  },
  {
    id: 15,
    difficulty: 6,
    text: 'Kolik zvířat od každého druhu vzal Mojžíš na archu před potopou světa?',
    answers: ['0', 'zadne', 'nula', 'zadna', 'ani jedno', 'nevzal'],
    closeHints: ['noe', 'archa', 'dve', 'dva', 'par'],
    explanation: 'Žádné – archu stavěl Noe, nikoli Mojžíš.'
  }
];v
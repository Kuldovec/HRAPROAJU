const RIDDLES = [
  // Matematika & Logika
  {
    id: 1,
    category: 'Matematika & Logika',
    text: 'Jsem liché číslo. Když mi ale vezmeš jedno písmeno, stanu se sudým. Které číslo jsem?',
    answers: ['sedm', '7', 'sedmicka'],
    hints: [
      'Jsem jednociferné prvočíslo větší než 5.',
      'Zkus si číslo přeložit do angličtiny (SEVEN) a odebrat první písmeno.'
    ],
    explanation: 'Anglicky „SEVEN“ (7 – liché) bez prvního písmene S dá „EVEN“ (sudé).'
  },
  {
    id: 2,
    category: 'Matematika & Logika',
    text: 'Čím víc ze mě odebereš, tím jsem větší. Co jsem?',
    answers: ['dira', 'jama', 'prohluben'],
    hints: [
      'Vznikám často pomocí lopaty nebo rýče.',
      'Čím víc hlíny vybereš, tím větší rozměry mám.'
    ],
    explanation: 'Díra nebo jáma se zvětšuje přesně o ten objem, který z ní odebereš.'
  },
  {
    id: 3,
    category: 'Matematika & Logika',
    text: 'Mám města, ale žádné domy. Mám hory, ale žádné stromy. Mám vodu, ale žádné ryby. Co jsem?',
    answers: ['mapa', 'atlas', 'globus'],
    hints: [
      'Najdeš mě v mobilu, v autě nebo složenou v batohu.',
      'Ukazuje ti cestu z bodu A do bodu B.'
    ],
    explanation: 'Na mapě jsou zakreslená města, pohoří i řeky, ale nic z toho tam fyzicky nestojí.'
  },
  {
    id: 4,
    category: 'Matematika & Logika',
    text: 'V rybníce rostou lekníny a každý den zdvojnásobí svou plochu. Celý rybník zarostou za 48 dní. Za kolik dní zarostly přesně polovinu rybníka?',
    answers: ['47', '47 dni', 'ctyricet sedm', 'ctyricetsedm'],
    hints: [
      'Pozor, není to polovina ze 48!',
      'Zamysli se, kolik plochy zabíraly jeden den před úplným zarostením.'
    ],
    explanation: 'Protože se plocha každý den zdvojnásobí, polovinu rybníka pokrývaly přesně jeden den před koncem, tedy 47. den.'
  },
  {
    id: 5,
    category: 'Matematika & Logika',
    text: 'Jaké číslo následuje v této řadě?\n3 – 1 – 4 – 1 – 5 – 9 – ?',
    answers: ['2', 'dva', 'dvojka'],
    hints: [
      'Podívej se na logo této hry nahoře.',
      'Jsou to první desetinná místa Ludolfova čísla π.'
    ],
    explanation: 'Číslo π začíná 3,14159265... Další číslicí v pořadí je tedy 2.'
  },
  {
    id: 6,
    category: 'Matematika & Logika',
    text: 'Když mě otočíš na bok, stanu se nekonečnem. Když mě rozřízneš v pase, stanu se nulou. Co jsem?',
    answers: ['osm', '8', 'osmicka'],
    hints: [
      'Jsem číslice mezi 5 a 9.',
      'Vypadám jako dvě kroužky nad sebou.'
    ],
    explanation: 'Číslice 8 naležato vypadá jako symbol nekonečna (∞) a její horní či dolní polovina tvoří 0.'
  },

  // Slovní hříčky
  {
    id: 7,
    category: 'Slovní hříčky',
    text: 'Když mě pojmenuješ, okamžitě mě zničíš a přestanu existovat. Co jsem?',
    answers: ['ticho', 'mlceni'],
    hints: [
      'Nedá se na mě sáhnout, ale dokážeš mě vnímat sluchem.',
      'Nastane ve chvíli, kdy všichni v místnosti přestanou mluvit.'
    ],
    explanation: 'Jakmile vyslovíš slovo „ticho“, porušíš ho.'
  },
  {
    id: 8,
    category: 'Slovní hříčky',
    text: 'Patří to jen tobě, ale ostatní lidé to používají mnohem častěji než ty sám. Co je to?',
    answers: ['jmeno', 'tve jmeno', 'moje jmeno', 'krestni jmeno'],
    hints: [
      'Dostal jsi to hned po narození.',
      'Lidé to vysloví pokaždé, když tě chtějí oslovit.'
    ],
    explanation: 'Tvé vlastní jméno používají k oslovení hlavně ostatní lidé.'
  },
  {
    id: 9,
    category: 'Slovní hříčky',
    text: 'Které české slovo je vždy napsané špatně?',
    answers: ['spatne', 'slovo spatne'],
    hints: [
      'Nejde o žádný pravopisný chyták se s/z nebo i/y.',
      'Přečti si otázku úplně doslova.'
    ],
    explanation: 'Slovo „špatně“ se skutečně vždy píše jako š-p-a-t-n-ě.'
  },
  {
    id: 10,
    category: 'Slovní hříčky',
    text: 'Mám krk, ale žádnou hlavu. Mám dvě paže, ale žádné ruce. Co jsem?',
    answers: ['kosile', 'tricko', 'svetr', 'bunda', 'mikina'],
    hints: [
      'Visím ve skříni na ramínku.',
      'Oblékáš si mě na horní polovinu těla.'
    ],
    explanation: 'Košile nebo tričko má výstřih kolem krku a rukávy místo paží.'
  },
  {
    id: 11,
    category: 'Slovní hříčky',
    text: 'Co má oči, ale nevidí; má uši, ale neslyší; má nos, ale necítí; a má pusu, ale nemluví?',
    answers: ['hlava', 'socha', 'panenka', 'obraz', 'portret', 'busta'],
    hints: [
      'Může to stát v muzeu nebo na poličce v dětském pokoji.',
      'Například kamenná socha nebo panenka.'
    ],
    explanation: 'Socha, busta nebo panenka má vymodelované všechny rysy obličeje, ale žádné smysly.'
  },
  {
    id: 12,
    category: 'Slovní hříčky',
    text: 'Co dokáže obletět celý svět, a přesto zůstane pořád v jednom rohu?',
    answers: ['znamka', 'postovni znamka'],
    hints: [
      'Lepí se to na papír.',
      'Najdeš to v pravém horním rohu obálky.'
    ],
    explanation: 'Poštovní známka procestuje celý svět, ale drží se v rohu dopisní obálky.'
  },

  // Jazykolamy & Chytáky
  {
    id: 13,
    category: 'Jazykolamy & Chytáky',
    text: 'Doplň chybějící slovo do slavného českého jazykolamu:\n„Strč prst skrz ____!“',
    answers: ['krk'],
    hints: [
      'Je to třípísmenné slovo úplně bez samohlásek.',
      'Část těla mezi hlavou a trupem.'
    ],
    explanation: 'Klasický český jazykolam bez jediné samohlásky: „Strč prst skrz krk!“'
  },
  {
    id: 14,
    category: 'Jazykolamy & Chytáky',
    text: 'Doplň konec jazykolamu:\n„Třista třicet tři stříbrných stříkaček přestříkalo třista třicet tři stříbrných ____.“',
    answers: ['strech', 'stresich'],
    hints: [
      'Jsou nahoře na domech.',
      '2. pád množného čísla od slova střecha.'
    ],
    explanation: 'Správně zní celý jazykolam: „...přestříkalo třista třicet tři stříbrných střech.“'
  },
  {
    id: 15,
    category: 'Jazykolamy & Chytáky',
    text: 'Který měsíc v roce má 28 dní?',
    answers: ['vsechny', 'kazdy', 'vsechny mesice', 'kazdy mesic'],
    hints: [
      'Není to chyták jen o přestupném roce.',
      'Zamysli se, jestli 28. den existuje i v lednu, květnu nebo prosinci.'
    ],
    explanation: 'Všechny měsíce v roce mají alespoň 28 dní.'
  },
  {
    id: 16,
    category: 'Jazykolamy & Chytáky',
    text: 'Jede elektrický vlak rychlostí 100 km/h na sever a vítr fouká na jih rychlostí 50 km/h. Na kterou stranu půjde kouř z lokomotivy?',
    answers: ['nikam', 'zadnou', 'zadny kour', 'nekouri', 'nema kour'],
    hints: [
      'Přečti si znovu první dvě slova hádanky.',
      'Jaký typ lokomotivy vlak táhne?'
    ],
    explanation: 'Je to elektrický vlak, takže z něj žádný kouř nejde.'
  },
  {
    id: 17,
    category: 'Jazykolamy & Chytáky',
    text: 'Kolik zvířat od každého druhu vzal Mojžíš na archu před potopou světa?',
    answers: ['0', 'zadne', 'nula', 'zadna', 'ani jedno'],
    hints: [
      'Pozor na jméno biblické postavy v otázce!',
      'Kdo ve skutečnosti stavěl archu?'
    ],
    explanation: 'Žádné – archu stavěl Noe, nikoli Mojžíš.'
  },
  {
    id: 18,
    category: 'Jazykolamy & Chytáky',
    text: 'Doplň slovo do jazykolamu:\n„Šel pštros s pštrosicí a malými ____.“',
    answers: ['pstrosatky', 'pstrosaty'],
    hints: [
      'Mláďata pštrosa v 7. pádu množného čísla.',
      'Končí to na „-átky“.'
    ],
    explanation: 'Celý jazykolam zní: „Šel pštros s pštrosicí a malými pštrosátky.“'
  }
];
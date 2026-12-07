const SARCASM_COMMENTS = {
  ice: [
    '🧊 Copak že stále nevíš, to tě jako malého upustili na hlavičku?',
    '🧊 Jsi opravdu tak hloupý, nebo to na mě jen hraješ?',
    '🧊 Tady mrzne až praští. Tohle jsi vymyslel hlavou, nebo jsi jen praštil čelem do klávesnice?',
    '🧊 Byl jsi u ohně a dobrovolně jsi skočil zpátky do ledové díry. Bravo.',
    '🧊 Kdyby hloupost nadnášela, tak už teď kroužíš někde kolem vesmírné stanice.',
    '🧊 Tenhle tip bolel i mě, a to jsem jen kus kódu na serveru.',
    '🧊 Kdyby myšlení bolelo, ty jsi dneska v naprostém bezpečí.',
    '🧊 Tohle není kolo štěstí, kde se točí náhodná slova. Zkus zapnout mozek!',
    '🧊 Mám podezření, že tu hádanku čteš se zavřenýma očima a ještě vzhůru nohama.',
    '🧊 Tady mrzne tak, že mi zamrzají i řádky kódu. Zkus to vzít z úplně jiného konce vesmíru.',
    '🧊 Gratuluju, právě jsi vytvořil nový rekord v kategorii totální úlet.',
    '🧊 Jako vážně? Tohle slovo tě napadlo samo, nebo ti radil domácí mazlíček?',
    '🧊 Fascinuje mě, s jakou jistotou dokážeš napsat naprostou blbost.',
    '🧊 Tímhle tipem jsi netrefil ani správné století, natož správnou odpověď.'
  ],
  snowflake: [
    '❄️ Sněží ti na maják? Tohle slovo tam nepasuje, ani kdybys ho tam natloukl kladivem.',
    '❄️ Zima jak v morně. Zkus tu hádanku přečíst ještě jednou – a tentokrát u toho i přemýšlej.',
    '❄️ Jako vážně? Tohle je tvůj nejlepší nápad za celý dnešní den?',
    '❄️ Mám pocit, že tvůj mozek dneska vyhlásil stávku a odešel na oběd.',
    '❄️ Tady už nepomůže ani svěcená voda, natož nápověda. Zkus to vzít z úplně jiného konce.',
    '❄️ Vločka pro tebe. Takhle vedle nebyl ani Kolumbus, když si myslel, že je v Indii.',
    '❄️ Sněží, chumelí a v tvojí hlavě je očividně bílá tma.',
    '❄️ Tenhle tip má k řešení asi tak blízko jako tučňák k rovníku.',
    '❄️ Vločka za účast, ale za obsah bys dostal pětku i z tělocviku.',
    '❄️ Zkoušíš moji trpělivost, nebo tenhle nesmysl myslíš opravdu vážně?',
    '❄️ Tady by nepomohl ani fén na plný výkon. Zahoď tuhle myšlenku a začni znovu!'
  ],
  water: [
    '💧 Šplouch. Jsi uprostřed oceánu a pevnina nikde – plav jinam, tady chcípneš.',
    '💧 Mokro v botách, v hlavě zatím prázdno. Zkus změnit směr.',
    '💧 Couváš od cíle rychleji než rak na zpátečku. Vrať se v myšlenkách k tomu, co už fungovalo!',
    '💧 Měnit jedno písmenko na konci ti nepomůže, když jsi v úplně špatném slově!',
    '💧 Tohle už není úplná tragédie, ale na potlesk to má pořád ještě sakra daleko.',
    '💧 Šplouch! Plaveš sice hezky, ale úplně opačným směrem než je břeh.',
    '💧 Z ledu už jsi sice vylezl, ale teď se pro změnu topíš v kaluži.',
    '💧 V hlavě to šplouchá, jiskra pořád nikde. Zkus trochu přitopit pod kotlem!',
    '💧 Tohle je takový vlažný čajíček bez chuti. Chce to mnohem odvážnější nápad!'
  ],
  sunlet: [
    '🌤️ No sláva, vysvitlo sluníčko! Už jsem se bál, že tam nahoře nikdo není.',
    '🌤️ Přešlapuješ na místě jak holub na římse. Už nejsi v ledu, ale pořád se bojíš udělat krok dál.',
    '🌤️ Pinkáš si mezi dvěma pojmy jako na tenise. Zkus vykročit z tohohle kruhu trochu stranou!',
    '🌤️ Hezký pokus, ale zatím je to spíš takové nesmělé ťukání na špatné dveře.',
    '🌤️ Konečně náznak myšlenky. Jen škoda, že ti to trvalo tak dlouho.',
    '🌤️ Půlka mozku už očividně naběhla. Zapni i tu druhou a máš to doma!',
    '🌤️ Kroužíš kolem toho jako moucha kolem zavřeného okna. Najdi tu škvíru!'
  ],
  sun: [
    '☀️ Stojíš přímo před cílem a jen přešlapuješ. Už to z tebe konečně vypadne, nebo tu budeme do zítra?',
    '☀️ Kroužíš kolem toho jak sup nad pouští. Zkus to slovo říct jinak, než usnu!',
    '☀️ No vidíš, že to jde, když na pět vteřin zapneš mozek. Tak teď to nepokaz!',
    '☀️ Jsi ve správné ulici, tak proč proboha zvoníš u sousedů?',
    '☀️ Takhle blízko a pořád mimo – to už chce skoro talent.',
    '☀️ Stojíš u otevřených dveří a pořád hledáš zvonek. Už to tam prostě napiš!',
    '☀️ Máš to přímo pod nosem! Kdyby to byl had, už tě dávno uštkl.'
  ],
  fire: [
    '🔥 Jestli to z téhle pozice ještě pokazíš, tak už ti fakt není pomoci.',
    '🔥 Pozor, ať si nespálíš prsty – téma sedí, tak už přestaň vymýšlet nesmysly a doraz to!',
    '🔥 Máš to naservírované na zlatém podnose a pořád váháš?',
    '🔥 Už cítím spáleninu – doufám, že to není tvůj mozek při finálním kroku.',
    '🔥 Takhle blízko ohni a ty pořád váháš? Přilož poslední polínko!'
  ],
  volcano: [
    '🌋 Stojíš přímo na vrcholu sopky a pořád nevíš, jak se to jmenuje? To snad nemyslíš vážně!',
    '🌋 Au! Měl jsi to doslova na jazyku… a takhle jsi to zahodil!',
    '🌋 Milimetr od středu terče a ty to stejně netrefíš. Zkus se na to slovo podívat ještě jednou!',
    '🌋 Doslova o vlásek! Není tam chyták nebo jiný tvar slova, ty génie?',
    '🌋 Měl jsi to na jazyku a stejně jsi to spolkl. Zkus to napsat ještě jednou a pořádně!'
  ],
  win: [
    'No konečně… už jsem myslel, že se nedočkám správné odpovědi.',
    'Sláva nazdar výletu! Sice to trvalo jak cesta kolem světa, ale je to tam.',
    'Po tolika pokusech už to muselo padnout čistě statisticky. Ale počítá se to!',
    'No trvalo to, ale nakonec i slepé kuře zrnko našlo. Gratuluji!',
    'No sláva! Už jsem myslel, že tuhle hádanku předáme dalším generacím.',
    'Konečně! Server už si pomalu balil kufry, ale stihl jsi to.',
    'No trvalo to jak stavba dálnice, ale cílová páska je konečně protržená!'
  ]
};
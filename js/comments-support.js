const SUPPORT_COMMENTS = {
  ice: [
    '🧊 Nevěš hlavu, i mistr tesař se někdy utne. Zahoď tuhle slepou uličku a zkus to vzít z úplně jiného konce!',
    '🧊 Tahle hádanka umí pěkně zamotat hlavu, nenech se tím rozhodit – odpověď se často skrývá v úplně obyčejné věci.',
    '🧊 Zatím jsme na severním pólu, ale stačí jeden správný nápad a rázem jsi u sopky. Držím palce!',
    '🧊 I tenhle ledový pokus se počítá – aspoň víš, kudy cesta určitě nevede. Pojď na další!',
    '🧊 Dnešní kousek není vůbec zadarmo, tak si z ledu nic nedělej – tady se zapotí úplně každý.',
    '🧊 Zkus se na zadání podívat úplně obyčejnýma očima, bez hledání složité vědy. Ty na to přijdeš!',
    '🧊 Každý velký objev začal sérií slepých uliček. Zahoď tuhle a zkus to vzít z druhé strany!',
    '🧊 Každý slepý pokus ti vyčistí stůl od špatných cest. Jedna z těch dalších už bude ta pravá!',
    '🧊 Zkus se na zadání podívat očima malého dítěte – často je řešení mnohem jednodušší, než čekáš.',
    '🧊 Nenech se rozhodit mrazem, i ty nejlepší řešitele občas začátek potrápí.'
  ],
  snowflake: [
    '❄️ Tady sice mrzne, ale každá slepá ulička tě aspoň posune blíž k té správné. Pokračuj!',
    '❄️ Oceňuju, že to nevzdáváš a pořád hledáš cestu. Zkus si zadání přečíst ještě jednou pěkně slovo od slova.',
    '❄️ Někdy člověk hledá složitou vědu tam, kde je jednoduchý slovní chyták. Zkus přemýšlet víc doslovně!',
    '❄️ Vidím, že nad tím poctivě přemýšlíš. Dej si chvilku, ono to za chvíli sepne!',
    '❄️ Významově jsme sice na severním pólu, ale stavbou slova už se docela trefuješ. Zkus jiný směr!',
    '❄️ Žádný strach, i z tuhého mrazu se dá jedním dobrým nápadem přeskočit rovnou k ohni.',
    '❄️ Už se to aspoň trochu hýbe – zkus se odpoutat od prvního slova, které tě napadlo.',
    '❄️ Chyták bývá často schovaný v dvojím významu jednoho slova. Zkus ho najít!',
    '❄️ Ještě jsme v chladu, ale tvůj postup má hlavu i patu. Pokračuj v hledání!',
    '❄️ Někdy stačí jen malinko pootočit úhel pohledu a najednou to všechno zaklapne.'
  ],
  water: [
    '💧 Už nejsi v ledu! Podařilo se ti prolomit první mráz, teď jen pootočit kormidlem správným směrem.',
    '💧 Líbí se mi, jak systematicky zkoušíš různé možnosti. Jedna z nich už brzy zabere!',
    '💧 Už se odpichuješ ode dna. Zkus se zamyslet, co jiného by mohlo mít podobnou vlastnost.',
    '💧 Dobrý pokus! Sice je to ještě voda, ale už to začíná mít logiku.',
    '💧 Nevzdávej to, z ledu už jsi venku – teď už jen chytit ten správný vítr do plachet.',
    '💧 První ledy jsou prolomené! Už nejsi úplně mimo, teď jen chytit ten správný proud.',
    '💧 Pěkný posun! Už se odpichuješ ode dna, zkus tu myšlenku ještě trochu rozvést.',
    '💧 Už ti chybí jen kousek k prvnímu sluníčku. Zkus podobný pojem z jiného úhlu!'
  ],
  sunlet: [
    '🌤️ Nenech se rozhodit předchozím mrazem, tenhle směr už dává hlavu i patu!',
    '🌤️ Teplota leze nahoru a je vidět, že nad tím opravdu přemýšlíš. Jen tak dál!',
    '🌤️ Skvěle, už chytáš správný směr! Zkus tu myšlenku ještě trochu ohnout, ať z ní vypadne ten chyták.',
    '🌤️ Tohle už není výstřel do tmy. Jsi na dobré cestě, pokračuj přesně v tomhle duchu!',
    '🌤️ Líbí se mi, jak vylučuješ slepé uličky. Už se to začíná pěkně rýsovat!',
    '🌤️ Výborně, ledy jsou definitivně pryč! Už chytáš ten správný myšlenkový směr.',
    '🌤️ Skvělý odrazový můstek! Už víš, kudy cesta vede – teď ji jen dojít až do konce.'
  ],
  sun: [
    '☀️ Skvělý postřeh! Přesně takhle se pozná, když člověk hledá chyták mezi řádky.',
    '☀️ Krásná postupka! Krok za krokem se přibližuješ přesně k jádru věci.',
    '☀️ Konečně! Prolomil jsi ledy a našel správnou stopu. Teď už se jí nepouštěj!',
    '☀️ Teď už to má grády! Z téhle stopy už neuhýbej, jsi na dostřel.',
    '☀️ Je vidět, že to máš promyšlené a nestřílíš od boku. Tenhle postup tě dovede do cíle!',
    '☀️ Parádní trefa do správného okruhu! Jsi na dostřel, stačí jen lehce zpřesnit pojem.',
    '☀️ Výborně! Tvá logika funguje na jedničku, teď už jen trefit to pravé slovo.'
  ],
  fire: [
    '🔥 Tomu říkám obrat! Skvělá práce, jsi na naprosto správné stopě.',
    '🔥 Už jen malý kousek! Máš správné téma i směr, teď už jen trefit ten přesný výraz.',
    '🔥 Tady už to hoří jasným plamenem – nenech se ničím zmást, máš to na dosah!',
    '🔥 Parádní myšlenkový směr! Stačí ten nápad ještě malinko dotáhnout a je to doma.',
    '🔥 Jsi na naprosto žhavé stopě! Už chybí jen malinký krůček k vítězství.'
  ],
  volcano: [
    '🌋 Kdyby to byl terč, trefil jsi kovový kroužek těsně kolem středu! Už jen drobná úprava a vyhráváš.',
    '🌋 Všechny alarmy houkají! Jsi krůček od cíle, tohle už musí padnout – soustřeď se na přesný tvar slova.',
    '🌋 Žhavé jako láva! Jsi naprosto přesně u cíle, stačí to jen lehce doladit a máš to v kapse.',
    '🌋 Zase jsi na dohled vrcholu! Tentokrát už z téhle stopy neuhýbej, máš to na dosah.',
    '🌋 Doslova o vlásek! Jsi u samého jádra odpovědi – zkontroluj jen přesný tvar slova.'
  ],
  win: [
    'Klobouk dolů! Tohle nebylo vůbec zadarmo a ty jsi to rozlouskl s naprostým přehledem.',
    'Rychlé, čisté, přesné. Žádné zbytečné tápání – skvělý postřeh!',
    'Respekt za tu výdrž! Málokdo by to po tolika pokusech nezabalil, ale ty jsi to dotáhl až do konce.',
    'Brilantní práce! Takhle vypadá, když to člověku opravdu pálí.',
    'Brilantní výkon! Takhle vypadá, když má člověk postřeh i trpělivost.',
    'Parádní jízda! Od prvního nápadu až po finální trefu to mělo hlavu i patu.'
  ]
};
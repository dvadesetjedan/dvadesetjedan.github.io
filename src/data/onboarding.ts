export type OnboardingStep = {
  title: string
  shortText: string
  explanation: string
  doNotDo?: string[]
  recommendedArticleSlugs?: string[]
  recommendedEpisodeSlugs?: string[]
  questionForCommunity?: string
  safetyLevel?: "normal" | "important" | "critical"
}

export const onboardingSteps: OnboardingStep[] = [
  {
    title: "Što je novac?",
    shortText: "Kreni od uloge novca prije tehnologije.",
    explanation:
      "Prije novčanika, rudarenja i nodova vrijedi razumjeti što novac uopće radi. Novac prenosi tvoj rad kroz prostor i vrijeme: ako se njegova količina lako povećava, štednja gubi kupovnu moć, pa ljudi bježe u nekretnine, dionice ili rizična ulaganja samo da sačuvaju ono što su zaradili.",
    questionForCommunity:
      "Koji problem s novcem ti je najbliži iz svakodnevnog života?",
  },
  {
    title: "Zašto Bitcoin postoji?",
    shortText: "Nastao je kao odgovor na kontrolu i gubitak vrijednosti novca.",
    explanation:
      "U današnjem sustavu središnje banke mogu stvoriti nove eure ili dolare po odluci odbora, a banke mogu blokirati ili usporiti prijenos novca. Bitcoin je nastao 2009. kao otvorena mreža u kojoj nitko ne može mijenjati pravila ponude ni zabraniti transakciju ako poštuje protokol. Valjana transakcija može čekati potvrdu; vrijeme potvrde ovisi o naknadi i opterećenju mreže. Svatko može provjeriti pravila na vlastitom računalu.",
    recommendedArticleSlugs: ["zasto-je-vazna-decentralizacija-bitcoina"],
    questionForCommunity: "Što ti je kod Bitcoina još uvijek najnejasnije?",
  },
  {
    title: "Bitcoin nije crypto.",
    shortText: "Odvoji Bitcoin od tokena, hypea i brze zarade.",
    explanation:
      "Većina drugih kriptovaluta ima tvrtku, osnivače ili marketing tim koji može mijenjati pravila i izdavati nove tokene. Bitcoin nema vlasnika ni središnji tim.",
    questionForCommunity:
      "Koju razliku između Bitcoina i 'crypto' priče želiš bolje razumjeti?",
    safetyLevel: "important",
  },
  {
    title: "Što znači 21 milijun?",
    shortText: "Predvidljiva i ograničena ponuda ugrađena u pravila mreže.",
    explanation:
      "U Bitcoin će ukupno ući najviše 21 milijun jedinica (svaka se dijeli na 100 milijuna satoshija). Tu granicu ne čuva obećanje političara, nego deseci tisuća nezavisnih nodova diljem svijeta koji odbacuju svaki blok koji prekrši pravila.",
    questionForCommunity: "Zašto je predvidljiva ponuda važna za novac?",
  },
  {
    title: "Što je privatni ključ?",
    shortText: "Privatni ključ daje kontrolu nad sredstvima.",
    explanation:
      "Bitcoin zapravo ne stoji 'u aplikaciji', nego u zajedničkoj knjizi transakcija. U novčaniku s jednim potpisom dovoljan je odgovarajući privatni ključ za trošenje bitcoina. Kod multisiga potrebno je više potpisa.",
    doNotDo: [
      "Nikad ne upisuj privatni ključ na web stranicu niti ga šalji drugoj osobi.",
    ],
    questionForCommunity:
      "Kako najlakše razlikovati javnu adresu od privatnog ključa?",
    safetyLevel: "critical",
  },
  {
    title: "Što je sigurnosna kopija (seed phrase)?",
    shortText:
      "Riječi za oporavak mogu obnoviti pristup novčaniku. Ovisno o postavkama, možda ćeš trebati i dodatne podatke.",
    explanation:
      "U mnogim novčanicima uređaj iz 12 ili 24 riječi izvodi privatne ključeve. Za oporavak moraš znati i koje si postavke koristio. Ako koristiš dodatnu lozinku (passphrase), za oporavak ti trebaju i riječi i točna lozinka. Pogrešna lozinka može otvoriti drugi, prazan novčanik. Zbog toga te riječi vrijede isto koliko i sav bitcoin na tom novčaniku.",
    doNotDo: [
      "Riječi zapiši redom na papir ili metal. Ne fotografiraj ih, ne spremaj ih u oblak i ne šalji ih porukom.",
      "Riječi za oporavak nikad ne upisuj na web stranicu. Za oporavak hardverskog novčanika unesi ih izravno na provjerenom uređaju koji to podržava.",
      "Nikad ih ne šalji e-poštom ni 'podršci'.",
    ],
    questionForCommunity:
      "Koje su pouzdane offline metode za čuvanje sigurnosne kopije?",
    safetyLevel: "critical",
  },
  {
    title: "Zašto ne držati sve na mjenjačnici?",
    shortText: "Račun na mjenjačnici je obećanje posrednika, ne tvoj ključ.",
    explanation:
      "Dok je bitcoin na mjenjačnici, posrednik drži stvarne ključeve i može zamrznuti isplatu, biti hakiran ili propasti. Prelazak na vlastito skrbništvo daje punu kontrolu, ali i odgovornost — zato počni mirno i s malim iznosom. Prije prvog povlačenja upoznaj i česte prevare u sljedećem koraku.",
    doNotDo: [
      "Prije povlačenja s mjenjačnice usporedi cijelu adresu za primitak s adresom koju prikazuje tvoj novčanik. Ako koristiš hardverski novčanik, provjeri je na njegovu zaslonu.",
      "Prije potpisa provjeri cijelu adresu primatelja, iznos i naknadu. Prvo pošalji mali iznos i provjeri je li stigao.",
    ],
    questionForCommunity:
      "Kako sigurno vježbati prvo povlačenje s mjenjačnice?",
    safetyLevel: "important",
  },
  {
    title: "Kako prepoznati prevaru?",
    shortText: "Obećanja zarade, hitnost i privatne poruke su glavni alarmi.",
    explanation:
      "Prevare gotovo nikad ne izgledaju sumnjivo na prvi pogled. Najčešće dolaze kao ljubazna privatna poruka na Telegramu, lažna tehnička podrška, 'povrat izgubljenog novca' ili poziv na hitnu akciju. Podrška nikad ne treba tvoje riječi za oporavak, privatne ključeve ni dodatnu lozinku. Ne dopuštaj nepoznatim osobama udaljeni pristup uređaju.",
    doNotDo: [
      "Ne vjeruj garantiranim povratima i dupliranju bitcoina.",
      "Ne otvaraj linkove iz privatnih poruka bez provjere.",
      "Ne dijeli zaslon s nepoznatim osobama koje nude pomoć.",
    ],
    questionForCommunity:
      "Kako provjeriti sumnjiv link ili poruku bez otkrivanja osobnih podataka?",
    safetyLevel: "critical",
  },
  {
    title: "Što je hardverski novčanik?",
    shortText: "Namjenski uređaj koji čuva ključeve izvan računala i mobitela.",
    explanation:
      "Hardverski novčanik drži privatne ključeve odvojeno od interneta i potpisuje transakciju tek kad fizički potvrdiš iznos i adresu na malom zaslonu. Nije čarobni štapić: sigurnost i dalje ovisi o kupnji iz provjerenog izvora i sigurnosnoj kopiji. Za naprednije korisnike postoji i Bitcoin Core put na čistom Linuxu bez hardverskog novčanika.",
    doNotDo: [
      "Ne kupuj rabljene uređaje ni one od neprovjerenih preprodavača.",
      "Novi novčanik postavi sam na provjerenom uređaju. Ne koristi unaprijed zadani PIN ni riječi koje si dobio u pakiranju.",
      "Prije većeg prijenosa provjeri sigurnosnu kopiju ugrađenom provjerom uređaja ili na zasebnom pouzdanom uređaju. Ne briši jedini ispravan novčanik radi provjere.",
    ],
    questionForCommunity:
      "Što provjeriti prije kupnje hardverskog novčanika?",
    safetyLevel: "important",
  },
  {
    title: "Što je Lightning?",
    shortText: "Drugi sloj za brza i jeftina mala plaćanja.",
    explanation:
      "Osnovna Bitcoin mreža je spora i namjerno robusna, kao konačno poravnanje. Lightning plaćanje može biti brzo i jeftino, ali naknade ovise o putanji plaćanja i dostupnoj likvidnosti; plaćanje može i ne uspjeti. Kod skrbničkog Lightning novčanika pružatelj usluge upravlja sredstvima, a kod vlastitog novčanika provjeri kako se oporavljaju sredstva iz kanala — same riječi za oporavak možda nisu dovoljne.",
    questionForCommunity:
      "Koja je razlika između Lightning novčanika kod posrednika i vlastitog?",
  },
  {
    title: "Što je nod?",
    shortText: "Program koji samostalno provjerava pravila Bitcoin mreže.",
    explanation:
      "Nod je obično računalo s Bitcoin Core softverom koje preuzima blokove i samo provjerava jesu li sve transakcije ispravne i postoji li dvostruka potrošnja. Ne moraš ga pokrenuti prvi dan, ali dobro je znati da upravo nodovi daju korisniku neovisnost od tuđih servera.",
    questionForCommunity: "Kada ima smisla pokrenuti vlastiti nod?",
  },
  {
    title: "Što je samostalno skrbništvo?",
    shortText: "Ti držiš ključeve — veća sloboda i osobna odgovornost.",
    explanation:
      "Samostalno skrbništvo znači da nijedna banka ni mjenjačnica ne može zamrznuti tvoj bitcoin. Druga strana medalje je da nema gumba 'zaboravljena lozinka' — ako izgubiš ključeve i sigurnosnu kopiju, nitko ti ne može vratiti sredstva.",
    doNotDo: [
      "Ne prebacuj ušteđevinu dok nisi siguran kako radi oporavak.",
      "Ne čuvaj jedinu kopiju na istom mjestu kao i uređaj.",
    ],
    questionForCommunity:
      "Kako izgleda jednostavan plan čuvanja za nekoga tko tek počinje?",
    safetyLevel: "important",
  },
  {
    title: "Kako razmišljati o privatnosti?",
    shortText: "Javna knjiga pamti sve — navike čuvaju tvoj mir.",
    explanation:
      "Transakcije na osnovnom sloju Bitcoina javno su vidljive. Pojedinačna Lightning plaćanja ne zapisuju se izravno na lanac, ali nisu nužno anonimna. Privatnost se zato gradi svakodnevnim navikama: korištenjem nove adrese za svaku uplatu, izbjegavanjem dijeljenja stanja računa i razumijevanjem koje podatke mjenjačnice povezuju s tvojim identitetom.",
    doNotDo: [
      "Ne objavljuj javno koliko bitcoina imaš.",
      "Ne ponavljaj istu adresu za različite uplate kad ne moraš.",
    ],
    recommendedArticleSlugs: ["bitcoin-privatnost-najbolje-prakse"],
    questionForCommunity:
      "Koje podatke početnik najčešće slučajno otkrije?",
    safetyLevel: "important",
  },
  {
    title: "Što ne dijeliti u javnoj grupi?",
    shortText: "Pitaj slobodno, ali bez iznosa, kopija i osobnih podataka.",
    explanation:
      "Javni kanali izvrsni su za učenje, ali ostaju vidljivi svima — i prevarantima. Gotovo svako tehničko ili sigurnosno pitanje može se postaviti bez iznosa, slika novčanika, imena mjenjačnice i privatnih kontakata.",
    doNotDo: [
      "Ne dijeli sigurnosnu kopiju ni privatni ključ.",
      "Ne dijeli koliko bitcoina posjeduješ.",
      "Ne šalji slike dokumenata ni zaslona s adresama.",
    ],
    questionForCommunity:
      "Kako postaviti pitanje o novčaniku bez otkrivanja osjetljivih detalja?",
    safetyLevel: "critical",
  },
  {
    title: "Kako sigurno doći na meetup?",
    shortText: "Dođi opušteno, bez nošenja uređaja i bez priče o iznosima.",
    explanation:
      "Lokalna druženja služe za razgovor, upoznavanje i učenje. Termin i lokaciju provjeri na stranici ili u Telegram temi za susrete.",
    doNotDo: [
      "Ne nosi hardverski novčanik ni sigurnosne kopije sa sobom.",
      "Ne govori kolike iznose držiš.",
      "Ne dogovaraj privatne novčane razmjene s nepoznatima.",
    ],
    questionForCommunity: "Gdje je sljedeći susret i kako prepoznati stol?",
    safetyLevel: "important",
  },
  {
    title: "Što čitati dalje?",
    shortText: "Kreni od kratkih eseja i gradi razumijevanje redom.",
    explanation:
      "Ne moraš sve pročitati u jednom danu. Dobar početak je kratki esej o decentralizaciji (5 min), zatim tekst o tome zašto države teško mogu zabraniti Bitcoin (13 min), pa praktične navike privatnosti (7 min).",
    recommendedArticleSlugs: [
      "zasto-je-vazna-decentralizacija-bitcoina",
      "niko-ne-moze-zabraniti-bitcoin",
      "bitcoin-privatnost-najbolje-prakse",
    ],
    questionForCommunity: "Koji ti je tekst najviše pomogao na početku?",
  },
  {
    title: "Kako objasniti Bitcoin obitelji?",
    shortText: "Razgovaraj mirno, od problema novca prema rješenju.",
    explanation:
      "Većina ljudi odmah se zatvori kad čuje cijenu, grafove ili priču o zaradi. Bolje je razgovarati o tome zašto štednja u banci gubi vrijednost i odgovoriti samo na ono što ih stvarno zanima — bez nagovaranja da išta kupe.",
    questionForCommunity: "Kako najbolje objasniti Bitcoin u dvije rečenice?",
    safetyLevel: "important",
  },
  {
    title: "Bitcoin za poduzetnike.",
    shortText: "Primanje plaćanja, čuvanje rezervi i knjigovodstvena realnost.",
    explanation:
      "Za mali biznis Bitcoin može značiti niže naknade kod međunarodnih uplata, plaćanje bez povrata kartičnih transakcija (chargeback) i dio pričuve izvan jedne valute. Prije uvođenja provjeri lokalna porezna pravila i odluči hoćeš li primljene iznose odmah pretvarati ili čuvati.",
    questionForCommunity:
      "Koje alate ljudi iz regije koriste za primanje bitcoina u poslu?",
  },
  {
    title: "Bitcoin i dugoročna štednja.",
    shortText: "Cijena bitcoina može naglo porasti ili pasti.",
    explanation:
      "Cijena bitcoina može naglo porasti ili pasti. Buduće kretanje cijene nije poznato, pa se u praksi ne promatra kao novac za stanarinu ili hitne troškove sljedećeg mjeseca.",
    questionForCommunity:
      "Zašto se volatilnost smanjuje tek s duljim vremenskim horizontom?",
    safetyLevel: "important",
  },
  {
    title: "Najčešći mitovi.",
    shortText: "Četiri česte tvrdnje — i kratki odgovori bez hypea.",
    explanation:
      "1) 'Previše je skup, moram kupiti cijeli': svaki bitcoin dijeli se na 100 milijuna satoshija i može se kupiti i mali dio. 2) 'Troši previše struje': rudari traže najjeftiniju energiju — često viškove hidroenergije, sunca ili plina koji bi inače propali — a trošak energije upravo štiti mrežu od napada. 3) 'Služi samo kriminalu': transakcije su javne i trajno zapisane, pa je kriminalcima gotovina i dalje mnogo lakša. 4) 'Država će ga zabraniti': pojedine države mogu ograničiti mjenjačnice, ali ne mogu ugasiti otvoreni protokol koji radi na desecima tisuća računala.",
    recommendedArticleSlugs: [
      "niko-ne-moze-zabraniti-bitcoin",
      "bitcoin-je-vrijeme",
    ],
    questionForCommunity:
      "Koji mit o Bitcoinu najčešće čuješ u svom okruženju?",
  },
  {
    title: "Kako doprinijeti zajednici.",
    shortText: "Prijevod, bilješke za podcast, ispravak ili susret u gradu.",
    explanation:
      "Zajednica ostaje živa kad svatko doda mali dio: možeš pomoći s prijevodom članka, sažetkom epizode, prijavom greške na stranici ili jednostavnim pozivom na kavu u svom gradu.",
    questionForCommunity: "Gdje trenutno najviše treba pomoći oko stranice ili podcasta?",
  },
]

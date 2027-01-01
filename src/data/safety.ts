export type SafetySection = {
  title: string
  summary: string
  points: string[]
}

export const safetySections: SafetySection[] = [
  {
    title: "1. Mjenjačnica nije tvoj novčanik",
    summary:
      "Kad bitcoin stoji na mjenjačnici, držiš račun i obećanje te tvrtke, a ne ključeve. Ne moraš povući sve prvi dan — ali nemoj tretirati mjenjačnicu kao dugoročni sef.",
    points: [
      "U samostalnom skrbništvu ti držiš privatne ključeve i odgovaraš za sigurnosnu kopiju.",
      "Prvo razumij postupak i isprobaj ga s malim iznosom.",
      "Povlačenje bez razumijevanja sigurnosne kopije nosi veći rizik nego kratko čekanje dok učiš.",
    ],
  },
  {
    title: "2. Prvi novčanik i sigurnosna kopija",
    summary:
      "Sigurnosna kopija novčanika (najčešće 12 ili 24 riječi, tzv. seed phrase) omogućuje oporavak bitcoina ako se uređaj izgubi ili pokvari. Tko pročita te riječi, može potrošiti tvoj bitcoin.",
    points: [
      "Zapiši riječi čitko i redom na papir ili u metal, daleko od kamera.",
      "Nikad ih ne fotografiraj, ne spremaj u cloud bilješke i ne šalji porukom ili e-poštom.",
      "Ne koristi unaprijed ispisane riječi iz kutije i ne upisuj ih ni na jednu web stranicu.",
    ],
  },
  {
    title: "3. Testna transakcija prije većih iznosa",
    summary:
      "Prije nego prebaciš ušteđevinu, prođi cijeli krug s malim iznosom. Tako provjeravaš i sebe i postupak bez stresa.",
    points: [
      "Pošalji mali iznos na svoj novčanik i provjeri da je stigao.",
      "Svaki put usporedi početak i kraj adrese — zlonamjerni programi znaju zamijeniti sadržaj međuspremnika.",
      "Kod dugoročnog novčanika jednom provjeri i oporavak iz sigurnosne kopije dok je iznos još malen.",
    ],
  },
  {
    title: "4. Prevare, lažna podrška i privatnost",
    summary:
      "Većina gubitaka ne nastaje probijanjem kriptografije, nego žurbom, lažnim porukama i dijeljenjem previše informacija.",
    points: [
      "Ignoriraj privatne poruke koje nude pomoć, povrat novca ili sigurnu zaradu — prava podrška nikad ne traži ključeve.",
      "Uvijek provjeri adresu stranice prije preuzimanja aplikacije ili prijave.",
      "Ne objavljuj iznose, adrese ni sigurnosne kopije javno.",
    ],
  },
  {
    title: "5. Dugoročno čuvanje: dva pristupa",
    summary:
      "Početnici najčešće kreću od provjerenog hardverskog novčanika i papirnate ili metalne kopije od 12/24 riječi. Za tehnički naprednije postoji i drugi put.",
    points: [
      "Put A — hardverski novčanik: jednostavniji za svakodnevnu uporabu ako ga kupiš izravno od proizvođača i čuvaš sigurnosnu kopiju offline.",
      "Put B — Bitcoin Core Self-Custody Tečaj: odvojeni pristup na običnom računalu s čistim Linuxom, GPG-šifriranim Bitcoin Core novčanikom i bez hardverskih novčanika ni BIP39 riječi.",
      "Odaberi model koji zaista razumiješ, znaš održavati i možeš mirno obnoviti za pet godina.",
    ],
  },
]

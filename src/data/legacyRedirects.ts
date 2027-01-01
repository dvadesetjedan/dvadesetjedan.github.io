export type LegacyRedirect = {
  from: string
  to: string
  reason: string
}

export const legacyRedirects: LegacyRedirect[] = [
  {
    from: "/pocetnici/",
    to: "/pocni-ovdje/",
    reason: "Stara početnička ruta preusmjerava na aktualni početni vodič.",
  },
  {
    from: "/teme/",
    to: "/clanci/",
    reason: "Pregled tema objedinjen je u arhivi članaka.",
  },
  {
    from: "/eventi/",
    to: "/dogadaji/",
    reason:
      "Stara regionalna ruta događaja preusmjerava na aktualni indeks događaja.",
  },
  {
    from: "/events/",
    to: "/dogadaji/",
    reason:
      "Stari engleski indeks događaja preusmjerava na novu regionalnu rutu.",
  },
  {
    from: "/meetups/",
    to: "/dogadaji/",
    reason:
      "Stara meetup ruta preusmjerava na novu stranicu događaja i susreta.",
  },
  {
    from: "/event/meetup-rab/",
    to: "/dogadaji/meetup-rab/",
    reason:
      "Stara WordPress ruta događaja preusmjerava na statičku stranicu događaja.",
  },
  {
    from: "/dogadaji/bitcoin-only-meetup-belgrade-2026-05-23/",
    to: "/dogadaji/bitcoin-only-meetup-belgrade-2026-05-30/",
    reason:
      "Datum beogradskog Meetup događaja promijenjen je s 23. na 30. 5. 2026.",
  },
  {
    from: "/never-stop-learning/",
    to: "/clanci/never-stop-learning/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/selo-i-mocnik/",
    to: "/clanci/selo-i-mocnik/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/latin-american-bitcoin-perspective/",
    to: "/clanci/latin-american-bitcoin-perspective/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/btc-scenarij-uspjeha/",
    to: "/clanci/btc-scenarij-uspjeha/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda/",
    to: "/clanci/borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/niko-ne-moze-zabraniti-bitcoin/",
    to: "/clanci/niko-ne-moze-zabraniti-bitcoin/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/zasto-je-vazna-decentralizacija-bitcoina/",
    to: "/clanci/zasto-je-vazna-decentralizacija-bitcoina/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/bitcoin-privatnost-najbolje-prakse/",
    to: "/clanci/bitcoin-privatnost-najbolje-prakse/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/bitcoin-je-vrijeme/",
    to: "/clanci/bitcoin-je-vrijeme/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
  {
    from: "/bitcoin-daje-ti-krila/",
    to: "/clanci/bitcoin-daje-ti-krila/",
    reason: "Stara WordPress ruta članka preusmjerava na novu arhivu članaka.",
  },
]

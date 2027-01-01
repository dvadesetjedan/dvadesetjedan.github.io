import type { SeoMetadata } from "@/lib/seo"
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo"

export const coreRouteManifest: SeoMetadata[] = [
  {
    path: "/",
    title: "DvadesetJedan | Bitcoin Zajednica",
    description:
      "DvadesetJedan Podcast nedjeljom uživo, susreti u regiji i otvorena Bitcoin zajednica na našim jezicima.",
    routeType: "home",
    jsonLd: [organizationJsonLd(), websiteJsonLd()],
  },
  {
    path: "/o-projektu/",
    title: "O projektu | DvadesetJedan",
    description:
      "DvadesetJedan je regionalna Bitcoin-only zajednica na našim jezicima i dio otvorene TwentyOne.World mreže.",
    routeType: "page",
  },
  {
    path: "/pocni-ovdje/",
    title: "Bitcoin za početnike | DvadesetJedan",
    description:
      "21 kratki korak od nule: kako novac radi, zašto postoji Bitcoin i kako ga čuvati.",
    routeType: "page",
  },
  {
    path: "/teme/",
    title: "Teme | DvadesetJedan",
    description:
      "Teme kroz koje DvadesetJedan obrađuje Bitcoin: novac, sigurnost, štednja, zajednica i dugoročno razmišljanje.",
    routeType: "page",
  },
  {
    path: "/faq/",
    title: "Česta pitanja | DvadesetJedan",
    description:
      "Kratki odgovori za ljude koji upoznaju DvadesetJedan, Bitcoin-only pristup i načine uključivanja u zajednicu.",
    routeType: "page",
  },
  {
    path: "/resursi/",
    title: "Resursi | DvadesetJedan",
    description:
      "Polazna mjesta za učenje o Bitcoinu i provjeru mreže.",
    routeType: "page",
  },
  {
    path: "/sigurnost/",
    title: "Čuvanje bitcoina | DvadesetJedan",
    description:
      "Pet praktičnih koraka za sigurno čuvanje vlastitog bitcoina.",
    routeType: "page",
  },
  {
    path: "/clanci/",
    title: "Članci | DvadesetJedan",
    description:
      "Odabrani eseji i prijevodi o Bitcoinu na našim jezicima, posloženi prema vremenu čitanja.",
    routeType: "page",
  },
  {
    path: "/livestream/",
    title: "DvadesetJedan Podcast | DvadesetJedan",
    description:
      "Bitcoin podcast: novosti, rasprave i poneka digresija. Nedjeljom uživo.",
    routeType: "page",
  },
  {
    path: "/dogadaji/",
    title: "Susreti | DvadesetJedan",
    description:
      "Nadolazeći Bitcoin susreti, arhiva lokalnih druženja i regionalne konferencije.",
    routeType: "page",
  },
  {
    path: "/gradovi/",
    title: "Gradovi | DvadesetJedan",
    description:
      "Regionalne DvadesetJedan ulazne točke za gradove, lokalne događaje i pokretanje Bitcoin-only susreta.",
    routeType: "page",
  },
  {
    path: "/zajednica/",
    title: "Zajednica | DvadesetJedan",
    description:
      "Ulaz u DvadesetJedan zajednicu: Telegram grupa i kanal za najave, YouTube, X, RSS i kalendar događaja.",
    routeType: "page",
  },
  {
    path: "/iz-zajednice/",
    title: "Iz zajednice | DvadesetJedan",
    description:
      "Projekti, prijevodi, događaji i edukacijske inicijative ljudi iz DvadesetJedan kruga.",
    routeType: "communityProjects",
  },
  {
    path: "/doprinesi/",
    title: "Doprinesi | DvadesetJedan",
    description:
      "Načini kako doprinijeti DvadesetJedan zajednici kroz članke, prijevode, događaje, kod i kvalitetne Bitcoin resurse.",
    routeType: "page",
  },
]

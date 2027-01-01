import { ArrowUpRight, FolderKanban, Send } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { Layout } from "@/components/Layout"
import { PageHero } from "@/components/PageHero"
import {
  COMMUNITY_PROJECTS_URL,
  CONTRIBUTE_URL,
  media,
} from "@/data/site"
import { communityHref } from "@/lib/content"
import { withBasePath } from "@/lib/routes"
import { usePageMeta } from "@/lib/usePageMeta"

const corePrinciples = [
  {
    title: "Samo Bitcoin",
    text: "Fokus isključivo na Bitcoinu.",
  },
  {
    title: "Na našim jezicima",
    text: "O novcu i sigurnosti najlakše se uči i raspravlja na vlastitom jeziku.",
  },
  {
    title: "Otvoreno",
    text: "Podcast, članci, vodiči i druženja otvoreni su svima.",
  },
  {
    title: "Otvoreni kod i arhiva",
    text: "Stranica, prijevodi i vodiči nastaju javno na GitHubu.",
  },
] as const

export function AboutPage() {
  usePageMeta(
    "O projektu | DvadesetJedan",
    "DvadesetJedan je regionalna Bitcoin-only zajednica na našim jezicima i dio otvorene TwentyOne.World mreže.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <PageHero
          actions={
            <>
              <ActionButton
                external
                href={communityHref()}
                icon={<Send className="size-4" />}
                primary
              >
                Telegram grupa
              </ActionButton>
              <ActionButton
                href={COMMUNITY_PROJECTS_URL}
                icon={<FolderKanban className="size-4" />}
              >
                Iz zajednice
              </ActionButton>
              <ActionButton
                href={CONTRIBUTE_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Doprinesi
              </ActionButton>
            </>
          }
          compact
          intro="Regionalna Bitcoin-only zajednica na našim jezicima i dio otvorene TwentyOne.World mreže."
          title="O projektu"
        />

        <figure className="mt-8 overflow-hidden rounded-[1.5rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
          <img
            alt="Karta svijeta s označenim regijama TwentyOne.World mreže"
            className="aspect-[1.9] min-h-[14rem] w-full object-cover"
            decoding="async"
            height={520}
            loading="lazy"
            src={withBasePath("/images/twentyone-world-map.svg")}
            width={1000}
          />
          <figcaption className="border-t border-white/10 px-5 py-3 text-xs leading-5 text-white/70">
            DvadesetJedan je dio otvorene{" "}
            <a
              className="font-medium text-white underline underline-offset-4 hover:text-[#ff9f2e]"
              href={media.twentyOneUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              TwentyOne.World
            </a>{" "}
            mreže koja okuplja lokalne Bitcoin zajednice po jezicima i regijama.
          </figcaption>
        </figure>

        <section className="mt-8 space-y-4 text-base leading-8 text-muted-foreground">
          <p>
            DvadesetJedan okuplja ljude iz regije koje zanima Bitcoin. Svake
            nedjelje radimo podcast uživo na YouTubeu, održavamo otvorene
            susrete i kave, prevodimo ključne eseje i održavamo besplatne vodiče
            za početnike.
          </p>
          <p>
            Projekt vode volonteri iz zajednice kroz javni Telegram i otvoreni
            GitHub repozitorij — svatko može predložiti članak, prijaviti
            grešku, dopuniti bilješke ili pokrenuti kavu u svom gradu.
          </p>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {corePrinciples.map((item) => (
            <div
              className="rounded-[1.35rem] bg-card px-5 py-5 shadow-[var(--shadow-border)]"
              key={item.title}
            >
              <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.text}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-10 flex flex-wrap gap-3">
          <ActionButton
            external
            href={media.twentyOneUrl}
            icon={<ArrowUpRight className="size-4" />}
            primary
          >
            TwentyOne.World
          </ActionButton>
          <ActionButton
            href={COMMUNITY_PROJECTS_URL}
            icon={<FolderKanban className="size-4" />}
          >
            Projekti iz zajednice
          </ActionButton>
          <ActionButton
            href={CONTRIBUTE_URL}
            icon={<ArrowUpRight className="size-4" />}
          >
            Doprinesi
          </ActionButton>
        </section>
      </main>
    </Layout>
  )
}

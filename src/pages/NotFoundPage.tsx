import { ArrowUpRight, House } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import { ARTICLES_URL, BEGINNERS_URL } from "@/data/site"
import { withBasePath } from "@/lib/routes"
import { usePageMeta } from "@/lib/usePageMeta"

export function NotFoundPage() {
  usePageMeta(
    "Stranica nije pronađena | DvadesetJedan",
    "Poveznica je možda promijenjena ili stranica više ne postoji.",
  )

  return (
    <Layout>
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <BackLink href="/">Početna</BackLink>
        <section className="grid gap-6 rounded-[1.75rem] bg-card/85 px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-11 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center">
          <div className="min-w-0">
            <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
              404
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl">
              Stranica nije pronađena.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
              Poveznica je možda promijenjena ili stranica više ne postoji.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ActionButton href="/" icon={<House className="size-4" />} primary>
                Početna
              </ActionButton>
              <ActionButton
                href={ARTICLES_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Članci
              </ActionButton>
              <ActionButton
                href={BEGINNERS_URL}
                icon={<ArrowUpRight className="size-4" />}
              >
                Počni ovdje
              </ActionButton>
            </div>
          </div>

          <figure className="overflow-hidden rounded-[1.15rem] bg-[#0d0f12] shadow-[var(--shadow-border)]">
            <img
              alt="Kompas na obalnoj stazi okrenutoj prema izlasku sunca"
              className="aspect-[16/10] w-full object-cover"
              decoding="async"
              height={320}
              loading="eager"
              src={withBasePath("/images/pages/pocni-ovdje.webp")}
              width={512}
            />
          </figure>
        </section>
      </main>
    </Layout>
  )
}

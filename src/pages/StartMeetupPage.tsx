import { useSyncExternalStore } from "react"
import { ArrowRight, Send } from "lucide-react"

import { ActionButton } from "@/components/ActionButton"
import { BackLink } from "@/components/BackLink"
import { Layout } from "@/components/Layout"
import {
  CITY_MEETUP_ISSUE_URL,
  EVENTS_URL,
  MEETUPS_TELEGRAM_URL,
} from "@/data/site"
import { usePageMeta } from "@/lib/usePageMeta"

const subscribeEmpty = () => () => {}

export function StartMeetupPage() {
  usePageMeta(
    "Pokreni druženje | DvadesetJedan",
    "Dvoje ljudi na kavi već je meetup. Javi se u Telegram i dogovorite termin u svom gradu.",
  )

  const cityParam = useSyncExternalStore(
    subscribeEmpty,
    () => new URLSearchParams(window.location.search).get("grad")?.trim() ?? "",
    () => "",
  )

  const githubPrefillUrl = cityParam
    ? `${CITY_MEETUP_ISSUE_URL}&title=${encodeURIComponent(`[${cityParam}]: Bitcoin kava`)}&city=${encodeURIComponent(cityParam)}`
    : CITY_MEETUP_ISSUE_URL

  return (
    <Layout>
      <main className="mx-auto max-w-3xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <BackLink href={EVENTS_URL}>Zajednica i susreti</BackLink>

        <section className="rounded-[1.5rem] bg-card px-6 py-8 shadow-[var(--shadow-border)] sm:px-10 sm:py-10">
          <h1 className="safe-heading text-3xl font-semibold leading-[1.08] tracking-[-0.038em] text-foreground sm:text-4xl">
            {cityParam
              ? `Pokreni Bitcoin kavu u gradu ${cityParam}`
              : "Pokreni druženje u svom gradu"}
          </h1>

          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            Dvoje ljudi na kavi već je meetup. Ne trebaš ni dvoranu ni
            predavanje.
          </p>

          <ul className="mt-6 space-y-3 border-t border-border/70 pt-6 text-sm leading-7 text-foreground sm:text-base">
            <li className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Javi se u Telegram temi za susrete i pitaj ima li nekoga u tvom
                gradu za kavu.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Dogovorite kafić i vrijeme — svatko plaća svoje piće, početnici
                su dobrodošli.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>
                Bitcoin-only, bez prodaje projekata i bez fotografiranja bez
                pristanka.
              </span>
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <ActionButton
              external
              href={MEETUPS_TELEGRAM_URL}
              icon={<Send className="size-4" />}
              primary
            >
              Otvori Telegram za susrete
            </ActionButton>
            <ActionButton
              href={EVENTS_URL}
              icon={<ArrowRight className="size-4" />}
            >
              Svi susreti
            </ActionButton>
          </div>

          <p className="mt-6 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            Kad dogovorite stalni termin i želite ga na stranici, otvorite
            kratki prijedlog na{" "}
            <a
              className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-strong"
              href={githubPrefillUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHubu
            </a>
            .
          </p>
        </section>
      </main>
    </Layout>
  )
}

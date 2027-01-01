import { ArrowUpRight, Globe2 } from "lucide-react"

export function TwentyOneWorldNetwork({ href }: { href: string }) {
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] bg-[#111318] px-6 py-7 text-[#f3f4f6] shadow-[var(--shadow-border)] sm:px-8 sm:py-8">
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        decoding="async"
        height={320}
        loading="lazy"
        src="/images/twentyone-world-map.svg"
        width={1000}
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7a53c]">
            <Globe2 className="size-3.5" />
            TwentyOne.World
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
            Putuješ? Pronađi lokalnu 21 zajednicu u svijetu.
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-white/70">
            DvadesetJedan je dio otvorene TwentyOne.World mreže lokalnih Bitcoin
            zajednica.
          </p>
        </div>

        <a
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] shadow-[var(--cta-shadow)] transition-[translate,scale,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-bg-hover)] hover:shadow-[var(--cta-shadow-hover)] active:scale-[0.96] motion-reduce:transition-none sm:w-fit"
          href={href}
          rel="noopener noreferrer"
          target="_blank"
        >
          Otvori kartu svijeta
          <ArrowUpRight className="size-4" />
        </a>
      </div>
    </div>
  )
}

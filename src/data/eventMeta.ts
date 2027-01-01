import { siteConfig } from "@/data/siteConfig"

export type EventMeta = {
  lastManualCheck?: string
  primarySourceName: string
  primarySourceUrl: string
}

export const eventMeta: EventMeta = {
  lastManualCheck: "2026-12-11",
  primarySourceName: "Telegram najave",
  primarySourceUrl: siteConfig.socials.meetupsTelegram,
} as const

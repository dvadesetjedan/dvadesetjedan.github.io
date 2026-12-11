export async function loadArticleContent(
  slug: string,
): Promise<string | undefined> {
  switch (slug) {
    case "zasto-je-vazna-decentralizacija-bitcoina":
      return (await import("./zasto-je-vazna-decentralizacija-bitcoina")).contentHtml
    case "selo-i-mocnik":
      return (await import("./selo-i-mocnik")).contentHtml
    case "niko-ne-moze-zabraniti-bitcoin":
      return (await import("./niko-ne-moze-zabraniti-bitcoin")).contentHtml
    case "never-stop-learning":
      return (await import("./never-stop-learning")).contentHtml
    case "latin-american-bitcoin-perspective":
      return (await import("./latin-american-bitcoin-perspective")).contentHtml
    case "btc-scenarij-uspjeha":
      return (await import("./btc-scenarij-uspjeha")).contentHtml
    case "borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda":
      return (await import("./borba-protiv-monetarnog-kolonijalizma-pomocu-otvorenog-koda")).contentHtml
    case "bitcoin-privatnost-najbolje-prakse":
      return (await import("./bitcoin-privatnost-najbolje-prakse")).contentHtml
    case "bitcoin-je-vrijeme":
      return (await import("./bitcoin-je-vrijeme")).contentHtml
    case "bitcoin-daje-ti-krila":
      return (await import("./bitcoin-daje-ti-krila")).contentHtml
    default:
      return undefined
  }
}

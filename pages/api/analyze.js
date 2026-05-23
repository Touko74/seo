export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { url } = req.body

  if (!url) {
    return res.status(400).json({ error: 'URL is required' })
  }

  let targetUrl = url.trim()
  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = 'https://' + targetUrl
  }

  const start = Date.now()

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SEOAnalyzer/1.0)',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    })

    const responseTime = Date.now() - start
    const html = await response.text()

    // Title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : null

    // Meta description
    const metaDescMatch = html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
    ) || html.match(
      /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i
    )
    const metaDescription = metaDescMatch ? metaDescMatch[1].trim() : null

    // H1
    const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)]
    const h1s = h1Matches.map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean)

    // H2
    const h2Matches = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)]
    const h2s = h2Matches.map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean)

    // Canonical
    const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i)
    const canonical = canonicalMatch ? canonicalMatch[1] : null

    // Open Graph
    const ogTitleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i)
    const ogTitle = ogTitleMatch ? ogTitleMatch[1] : null

    const ogDescMatch = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i)
    const ogDescription = ogDescMatch ? ogDescMatch[1] : null

    const ogImageMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']*)["']/i)
    const ogImage = ogImageMatch ? ogImageMatch[1] : null

    // Images without alt
    const allImages = [...html.matchAll(/<img[^>]*>/gi)]
    const imagesWithoutAlt = allImages.filter(m => !/alt=["'][^"']+["']/i.test(m[0])).length
    const totalImages = allImages.length

    // robots.txt & sitemap
    const base = new URL(targetUrl)
    const origin = base.origin

    const [robotsRes, sitemapRes] = await Promise.allSettled([
      fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(4000) }),
      fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(4000) }),
    ])

    const hasRobots = robotsRes.status === 'fulfilled' && robotsRes.value.ok
    const hasSitemap = sitemapRes.status === 'fulfilled' && sitemapRes.value.ok

    // Score
    let score = 0
    if (title) score += 20
    if (title && title.length >= 30 && title.length <= 60) score += 5
    if (metaDescription) score += 20
    if (metaDescription && metaDescription.length >= 120 && metaDescription.length <= 160) score += 5
    if (h1s.length === 1) score += 15
    if (h2s.length > 0) score += 10
    if (canonical) score += 10
    if (hasRobots) score += 5
    if (hasSitemap) score += 5
    if (ogTitle) score += 3
    if (ogDescription) score += 2
    if (imagesWithoutAlt === 0 && totalImages > 0) score += 5
    else if (totalImages === 0) score += 5 // no images to worry about
    if (responseTime < 1000) score += 5
    else if (responseTime < 3000) score += 2

    return res.status(200).json({
      url: targetUrl,
      score: Math.min(score, 100),
      responseTime,
      title,
      titleLength: title ? title.length : 0,
      metaDescription,
      metaDescriptionLength: metaDescription ? metaDescription.length : 0,
      h1s,
      h2Count: h2s.length,
      canonical,
      hasRobots,
      hasSitemap,
      ogTitle,
      ogDescription,
      ogImage,
      totalImages,
      imagesWithoutAlt,
    })
  } catch (err) {
    return res.status(500).json({ error: `Impossible d'analyser cette URL : ${err.message}` })
  }
}

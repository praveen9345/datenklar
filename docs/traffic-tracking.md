# TabKlar traffic tracking

Weekly extract → observe → adjust. Log every week in
`~/workspace/tabklar-traffic-log.md` (outside the repo; never publish
internal numbers on tabklar.com).

## Sources

| Source | What | Access |
|---|---|---|
| Google Search Console (tabklar.com domain property) | clicks, impressions, CTR, avg position, queries, pages, indexed/not-indexed, sitemap status | gratis.webseite26@gmail.com |
| Bing Webmaster Tools | Bing/DuckDuckGo/Brave/Copilot impressions, IndexNow status, AI Performance (Copilot citations) | import from Search Console |
| IndexNow | URL submission to Bing/Yandex/etc. Key file `public/e28b9ead635aaee5d684d63c6685fbcd.txt` (public by design), submit only changed URLs with `npm run submit:indexnow -- <url>...` after a deploy | script |
| Cloudflare dashboard (Pages + zone analytics) | requests, bandwidth, countries, status codes, Worker tabklar-api requests | free account gratis.webseite26@gmail.com |
| Google Apps Script sheet "TabKlar Usage & Feedback" | Usage_Events (anonymous tool/action/locale/scale), Feedback, Assessments enquiries, Dashboard KPIs | operator sheet |
| Search Console AI/generative report | AI Overviews visibility when available | GSC |

## Weekly metrics template

Copy into the log each week:

```
## YYYY-MM-DD (week of …)
- GSC 7d: clicks / impressions / CTR / avg position (data to YYYY-MM-DD, note lag)
- GSC 28d: clicks / impressions / avg position
- Indexed pages: X / sitemap URLs; not-indexed reasons
- Top queries (impressions): …
- Top pages (impressions): …
- Bing: impressions / clicks / IndexNow last submit result
- Cloudflare 7d: requests, top countries, 4xx/5xx
- Usage counter 7d: cleanup / pdf / report / einvoice events (real, excl. sample)
- Feedback: count, avg rating; Assessments: new enquiries
- Changes shipped this week: …
- Adjustment for next week (one): …
```

## Rules

- Same weekday each week; note GSC data lag (latest date shown) so
  week-over-week compares like with like.
- Judge clusters separately: error-code guides, validator head term,
  DATEV/CSV, monthly reports, PDF.
- Kill/adjust criteria from 2026-12-17 research: month 6 <800
  visits/mo + no top-10 + no paid setups → stop SEO spend;
  month 12 require €300–500/mo run-rate or partner channel.
- No bought links, no spam, free tiers only.

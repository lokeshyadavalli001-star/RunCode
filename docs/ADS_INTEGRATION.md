# Adsterra Monetization Plan

## Research Findings (Verified 2026)
- **Minimum traffic:** None — new sites are accepted quickly.
- **Approval checks:** Active, functional content; no illegal/malware/pirated content; real human traffic only.
- **Strict ban triggers:** Bot traffic, click farms, incentivized ad clicks.
- **Available formats:** Display Banners (728x90, 300x250), Native Banners, Social Bar, Popunder, In-Page Push, Smartlink/Direct Link.
- **Payout:** Starts at $5 (Paxum; higher for other methods), Net-14/Net-15 schedule.

## UX-First Ad Strategy
Coding tools live or die by repeat visits and SEO dwell time. Therefore:
- **Start with non-intrusive Display Banners & Native Banners only.**
- **Avoid aggressive Popunders / auto-redirects** during initial launch — they hurt bounce rate, repeat usage, and search rankings.
- Reserve fixed min-height containers to avoid **Cumulative Layout Shift (CLS)**.
- **Never** cover editor controls, Run button, output panel, or mobile navigation.
- Load ad scripts asynchronously so they never block page render or code execution.

## Centralized Feature-Flagged Configuration
```env
NEXT_PUBLIC_ADS_ENABLED=false
NEXT_PUBLIC_ADSTERRA_BANNER_TOP_KEY=
NEXT_PUBLIC_ADSTERRA_BANNER_SIDEBAR_KEY=
NEXT_PUBLIC_ADSTERRA_NATIVE_KEY=
```
No fake publisher IDs or unit IDs will be invented. When `NEXT_PUBLIC_ADS_ENABLED=false`, `<AdsterraSlot />` renders nothing in production (and can optionally render a subtle layout preview box only in local development).

## Privacy & Compliance
- Provide `/privacy` page disclosing cookies, analytics, and third-party advertising partners.
- Provide a clean consent banner if targeting EU/UK visitors when ads are enabled.
- Remember hosting compliance: enable ads only on **Cloudflare Pages** (free, commercial allowed) or **Vercel Pro** ($20/mo).

## Recommended Networks to Wire Into RunCode's `<AdSlot />`
Build a single **provider-agnostic `<AdSlot />`** supporting these 3 providers via config (all disabled until approved with real IDs):
1. **Adsterra (Banner & Native only)** — *Immediate day-one backup / low payout threshold ($5).* No min traffic, fast approval. Skip Popunders to protect UX & SEO.
2. **Google AdSense (Display / Native)** — *Primary launch goal.* No min traffic, strongest SEO safety & clean banners. Our 11 unique language guides + FAQs directly help pass AdSense content review.
3. **Carbon Ads (BuySellAds)** — *Primary growth target at 10k+ pageviews/mo.* Developer-focused, clean single card, resists ad blockers. Note: **exclusive** (when active, disable Adsterra & AdSense).
*(Later scale optional: **EthicalAds** at 50k+/mo or **Journey by Mediavine** at 5k Tier-1 sessions/mo.)*

## Alternative Ad Networks (Researched 2026)
Because RunCode is a developer tool site, we keep `<AdSlot />` **provider-agnostic** so we can graduate from starter networks to higher-RPM developer networks as traffic grows.

### Tier 1 — Low / No Minimum Traffic (Launch Stage)
- **Google AdSense** — No min traffic, $100 payout (Net-30). Strict content review; best long-term clean banner UX.
- **Adsterra** — No min traffic, $5 min payout, fast approval. Use Banner/Native only to protect UX.
- **Monetag** — No min traffic, $5 payout, weekly/monthly. Aggressive formats (popunders/vignettes) hurt UX & SEO.
- **HilltopAds** — No min traffic, $20 min payout ($50 PayPal), weekly Net-7. Good fill rate for mixed global traffic, mostly pop/push.
- **PropellerAds** — No min traffic, $5 payout, weekly. Known for In-Page Push / Social Bar / Interstitials.

### Tier 2 — Developer-Focused & Growth Stage (10k–50k+ Monthly Views)
- **Carbon Ads (BuySellAds)** — **10,000+ pageviews/mo**, human-reviewed, dev/design niche, **exclusive** (only ad network on site), clean non-intrusive card that resists ad blockers.
- **BuySellAds (Direct / Native)** — No strict min traffic; approval depends on dev-audience relevance & quality.
- **EthicalAds** — **50,000+ pageviews/mo**, privacy-first, developer-focused, clean single placement.
- **Journey by Mediavine** — **5,000+ sessions/mo from Tier-1 countries** (US/UK/CA/AU/DE/FR/NL), 4+ mo old domain, GA4 connected.
- **Media.net** — Yahoo/Bing contextual ads; strong Tier-1 English text requirement (needs rich language guide content alongside the compiler).

### Tier 3 — High-Traffic Scale (250k+ Monthly Users)
- **Ezoic** — Shifted to **250,000+ monthly active users** (older "Access Now" program discontinued; selective Incubator exists for smaller sites).
- **Direct Developer Tool Sponsorships** — Once RunCode has steady organic traffic, selling direct sponsor slots (cloud hosts, IDEs, API platforms, coding bootcamps) often outperforms programmatic ads.

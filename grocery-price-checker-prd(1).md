# PRD: GroceryScan — Grocery Price Checker for Canadians

**Author:** JJ
**Status:** Draft
**Created:** 2026-04-03
**Last Updated:** 2026-04-03

---

## 1. Problem Statement

Canadian grocery prices have risen significantly over the past several years, yet consumers have no single, reliable tool to compare prices across major retailers in real time. Shoppers either visit multiple store websites/flyers manually, rely on anecdotal knowledge, or simply absorb price increases without visibility into alternatives.

**Who feels this pain:** Budget-conscious Canadian grocery shoppers — families, students, seniors on fixed incomes, and anyone who shops across multiple banners (Loblaws, Metro, Sobeys, Walmart, No Frills, FreshCo, etc.).

**Current workarounds:**
- Manually browsing weekly flyers (Flipp, Reebee)
- Checking individual retailer apps/websites
- Facebook/Reddit communities sharing deals
- Spreadsheets and mental math

**Gap:** No tool unifies real-time shelf prices, flyer deals, and historical price trends into a single search-and-compare experience scoped to the Canadian market.

---

## 2. Vision

GroceryScan is a mobile-responsive web app that lets Canadians search for any grocery item, compare current prices across nearby stores, build shopping lists optimized for cost, and track price trends over time — powered by a hybrid data pipeline combining retailer data, flyer APIs, and community contributions.

---

## 3. Target Users

| Persona | Description | Primary Need |
|---|---|---|
| **Budget Optimizer** | Family of 4, shops weekly, willing to split trips across stores | Cheapest basket across 2-3 stores within driving distance |
| **Deal Hunter** | Watches flyers, stocks up on sales | Price history + alerts when items hit target price |
| **Quick Comparer** | Wants to know if their regular store is ripping them off | Fast single-item search with store comparison |
| **Community Contributor** | Engaged user who enjoys sharing finds | Easy way to submit/verify prices and earn reputation |

---

## 4. Core Features (V1)

### 4.1 Search & Compare Prices

- **Item search** with autocomplete, fuzzy matching, and UPC/barcode support
- **Results view:** Price cards grouped by retailer, showing unit price, pack size, price-per-unit normalization, and sale indicators
- **Location-aware:** Filter results to stores within a configurable radius (default 10 km) of the user's postal code
- **Sort/filter:** By price, distance, store, on-sale-only, organic/conventional

### 4.2 Grocery List Builder

- Users create and save grocery lists
- **Single-store price check (Free):** For any saved list, show the estimated total at each nearby store so users can pick the cheapest single destination
- **Multi-store basket optimizer (Premium):** Given a list, calculate an optimized multi-store split that minimizes total spend (factoring in a configurable "trip cost" to penalize extra stops). This is the core paywalled feature — see §4.5 Monetization.
- **Share lists** via link or export to CSV
- **Suggested substitutions:** Surface cheaper alternatives (e.g., store brand vs. name brand) inline

### 4.3 Price History & Trends

- Historical price chart per item per retailer (line chart, 30/90/365-day views)
- **Price alerts:** Set a target price on any item; receive email/push notification when it drops
- **Trend indicators:** "Prices rising," "At historical low," "Stable" badges on search results
- **Shrinkflation tracker:** Flag known size/weight reductions alongside price changes

### 4.4 Community-Submitted Prices

- Logged-in users can submit a price (item, store, price, date, optional photo)
- **Verification layer:** Prices are tagged as "community-submitted" vs. "retailer-sourced"; community prices require 2+ independent confirmations to be promoted to "verified"
- **Reputation system:** Contributors earn trust scores based on accuracy and volume
- **Moderation:** Auto-flag outlier submissions (e.g., $0.50 for a steak); admin review queue

### 4.5 Monetization Model (Freemium)

**Free tier — proves the data, builds trust:**
- Unlimited item search and cross-store price comparison
- Grocery list creation and single-store total comparison ("Store X = $87, Store Y = $94")
- Price history (30-day view)
- Community submissions and browsing
- Trend badges on search results

**Premium tier ("GroceryScan Pro") — unlocks optimization:**
- **Multi-store basket optimizer:** Algorithmic list splitting across 2-4 nearby stores to minimize total spend, including trip-cost weighting
- **Extended price history:** 90-day and 365-day views
- **Unlimited price alerts** (free tier limited to 3 active alerts)
- **Suggested substitutions** with estimated savings
- **Shrinkflation tracker** with per-item size/weight change history
- **CSV/PDF export** of list comparisons and history

**Pricing hypothesis (to validate):**
- $3.99/month or $29.99/year
- Positioned as "pays for itself in one grocery trip" — if the optimizer saves $20+/week, $4/month is trivial
- Annual plan emphasized to reduce churn

**Future monetization layers (Phase 3+):**
- Affiliate/referral revenue from delivery partners
- Anonymized, aggregated price trend data licensing (media, researchers, consumer advocacy)
- Sponsored placement (clearly labelled) for store promotions — only if it doesn't compromise trust

---

## 5. Data Architecture

### 5.1 Data Sources (Hybrid Model)

| Source | Type | Coverage | Freshness |
|---|---|---|---|
| **Retailer APIs / structured feeds** | Automated | Loblaws (PC Optimum ecosystem), Walmart Canada | Near real-time where available |
| **Flyer aggregator APIs** (Flipp, Backflipp) | Automated | Broad banner coverage for sale prices | Weekly (flyer cycle) |
| **Web scraping** | Automated | Metro, Sobeys, regional chains | Daily target; subject to anti-scraping measures |
| **Community submissions** | Manual | Long tail — ethnic grocers, independent stores, rural markets | As submitted; freshness-decayed after 14 days |
| **Open data** | Automated | StatsCan Consumer Price Index as macro-trend overlay | Monthly |

### 5.2 Product Matching & Normalization

- Central product catalog with canonical item records (name, brand, category, UPC, standard size)
- Fuzzy matching pipeline to map retailer-specific product names/SKUs to canonical items
- Unit normalization engine: convert all prices to a comparable per-unit basis ($/100g, $/L, $/each)

### 5.3 Data Freshness & Confidence

Each price record carries metadata:
- `source_type`: retailer | flyer | scrape | community
- `observed_at`: timestamp
- `confidence_score`: composite of source reliability, recency, and verification count
- `staleness_flag`: auto-applied when `observed_at` exceeds source-specific TTL

---

## 6. Technical Architecture (V1)

### 6.1 Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | Next.js (React) + Tailwind CSS | SSR for SEO on item pages; responsive-first; fast iteration |
| **Backend API** | Node.js (Express or Fastify) | JS ecosystem consistency; strong async I/O for scraping orchestration |
| **Database** | PostgreSQL + PostGIS | Relational integrity for product catalog; PostGIS for geospatial store queries |
| **Cache** | Redis | Hot price lookups, session data, rate limiting |
| **Search** | Typesense or Meilisearch | Fast, typo-tolerant product search with faceting |
| **Data pipeline** | Python (Scrapy + Celery) | Mature scraping ecosystem; scheduled jobs for retailer data pulls |
| **Hosting** | Vercel (frontend) + Railway or Render (API + workers) | Low-ops; Canadian-region deploy options |
| **Auth** | NextAuth.js | Lightweight; supports email + OAuth for community features |

### 6.2 Key API Endpoints

```
GET  /api/search?q={query}&lat={lat}&lng={lng}&radius={km}
GET  /api/items/{item_id}/prices?store_id={store_id}&period={30|90|365}
POST /api/lists                      — Create grocery list
POST /api/lists/{list_id}/optimize   — Run basket optimizer
POST /api/prices/submit              — Community price submission
GET  /api/stores/nearby?postal_code={code}&radius={km}
```

### 6.3 Architecture Diagram (Simplified)

```
[User Browser]
      |
  [Next.js Frontend — Vercel]
      |
  [API Server — Node.js]
      |
  ┌───┴───────────────┐
  |                    |
[PostgreSQL       [Redis Cache]
 + PostGIS]            |
  |              [Typesense Search]
  |
[Data Pipeline — Python Workers]
  |          |            |
[Scrapers] [Flyer APIs] [Community Queue]
```

---

## 7. UX Principles

- **Data-forward:** Lead with prices and numbers, not editorial copy. Every screen should answer "how much?" within 1 second of scanning.
- **Mobile-first:** 70%+ of grocery shoppers will use this in-store on their phone. Touch targets, minimal typing, fast loads.
- **Trust through transparency:** Always show data source, freshness, and confidence. Never present a stale scraped price as gospel.
- **Progressive disclosure:** Simple search → detailed comparison → full history. Don't overwhelm on first interaction.

---

## 8. Success Metrics

| Metric | Target (6 months post-launch) | Rationale |
|---|---|---|
| **MAU** | 25,000 | Validates product-market fit in initial metro areas |
| **Search-to-list conversion** | 15% of searches result in an item added to a list | Users find value beyond one-off lookups |
| **Community submissions/week** | 500+ | Data flywheel is spinning |
| **Price data coverage** | 80% of top-200 grocery items across Big 5 retailers in GTA | Core utility threshold |
| **Avg. page load (mobile)** | < 1.5s | Table-stakes for in-store use |
| **Basket savings (self-reported)** | $20+/week for active list users | North-star value prop |
| **Free → Pro conversion rate** | 5-8% of MAU | Validates paywall placement and pricing |
| **Pro churn (monthly)** | < 6% | Users retain because optimizer delivers real savings |
| **Optimizer usage/week (Pro)** | 2+ runs per active subscriber | Confirms habitual value |

---

## 9. Phased Rollout

### Phase 1: GTA Launch (V1) — Months 1-3
- Core search, compare, and list features
- Automated data for Loblaws, Walmart, Metro, No Frills, FreshCo
- Flyer integration for sale prices
- Community submission (beta, invite-only)
- Postal code scoped to GTA
- **Freemium model live from day one:** free single-store list comparison; premium multi-store optimizer behind paywall
- Stripe integration for subscription billing

### Phase 2: Ontario Expansion — Months 4-6
- Expand postal code coverage province-wide
- Add Sobeys, Food Basics, Farm Boy
- Price history charts and alerts
- Public community submissions with verification system
- Shrinkflation tracker (beta)
- PWA install support

### Phase 3: National Scale — Months 7-12
- Expand to BC, Alberta, Quebec (bilingual support required)
- Regional chains (Save-On-Foods, IGA, Maxi, Provigo)
- Mobile app (React Native) if web metrics justify
- API for third-party integrations
- Additional monetization: affiliate links, anonymized trend data licensing

---

## 10. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Retailer anti-scraping enforcement** | High | High — loss of price data | Diversify sources; prioritize APIs/flyer data; community fallback. Consult legal on scraping ToS. |
| **Stale/inaccurate data erodes trust** | Medium | High | Aggressive staleness flagging; clear source labels; community verification loop |
| **Low community contribution** | Medium | Medium | Gamification (leaderboards, badges); seed data with power users; reduce friction (photo → OCR price entry) |
| **Product matching errors** | Medium | Medium | Human-in-the-loop review for low-confidence matches; user "report wrong match" flow |
| **Quebec language law (Bill 96)** | Low (Phase 3) | Medium | Plan bilingual UI from the start; localize all user-facing strings |

---

## 11. Open Questions

1. **Legal:** What is the legal standing of scraping publicly listed grocery prices in Canada? Do we need retailer permission?
2. **Paywall UX:** How aggressively do we surface the optimizer upgrade? Options: (a) show the optimized result blurred/teased so free users see the savings they're missing, (b) soft prompt after 3+ list builds, (c) both. Need to A/B test.
3. **Flyer API costs:** Flipp's API is not publicly documented — is there a partnership path, or do we scrape flyers?
4. **Barcode scanning:** Include UPC camera scan in V1, or defer to Phase 2? (Adds complexity but is a strong differentiator for in-store use.)
5. **Data licensing:** Is there appetite from media outlets, consumer advocacy groups, or researchers to license anonymized trend data?

---

## 12. Competitive Landscape

| Competitor | Strengths | Weaknesses |
|---|---|---|
| **Flipp** | Strong flyer coverage; established user base | Flyer-only — no real-time shelf prices; no list optimization |
| **Checkout 51 / Caddle** | Cashback model drives engagement | Not a price comparison tool; post-purchase only |
| **Instacart / Cornershop** | Real-time pricing for delivery items | Delivery-focused; prices inflated vs. in-store |
| **Grocery price trackers (US)** | Mature feature sets (Basket, GroceryStar) | No Canadian coverage |
| **Reddit / Facebook groups** | Authentic community intel | Unstructured; not searchable; no normalization |

**GroceryScan's differentiation:** Canadian-first, hybrid data model (automated + community), price history with shrinkflation tracking, and basket optimization — none of which exist in a single tool today.

---

*This is a living document. Update as discovery continues and technical spikes resolve open questions.*

# APEX-22: Localisation, Internationalisation & Market Expansion

**Classification:** Canonical Source of Truth — Global Markets  
**Target Audience:** Engineering Leadership, Product Managers, Market Expansion Teams  
**Scope:** Complete internationalisation architecture — locale support, currency, compliance by market, regulatory adaptation, and market entry strategy  
**Prerequisites:** APEX-01 through APEX-21

---

## Executive Summary

AdoreU is built for the global hospitality industry. A salon in Singapore and a spa in São Paulo and a barbershop in Sydney all face the same fundamental challenges — but they operate in different regulatory environments, use different currencies, speak different languages, follow different cultural conventions, and have different market-specific needs.

Internationalisation is not a feature you add to a product — it is an architectural property you design in from the beginning. A product built without i18n in mind cannot be internationalised by adding a translation layer. It requires fundamental restructuring.

AdoreU is designed internationally from day one. This document defines the complete internationalisation and localisation architecture.

---

## Chapter 1: Internationalisation Architecture

### The i18n/l10n Distinction

**Internationalisation (i18n):** The architecture that makes localisation possible. Language-agnostic code, externalised strings, locale-aware formatting, flexible data models. Invisible to users but essential.

**Localisation (l10n):** The process of adapting the product for a specific locale. Translation, cultural adaptation, regulatory compliance, market-specific features. Visible to users.

AdoreU implements i18n at the architecture level so that l10n can happen rapidly and correctly for each new market.

### Core i18n Requirements

**All user-facing strings externalised:**  
No string literal in the codebase is displayed directly to a user. Every string is a key that maps to locale-specific values:
```
// Wrong
<p>Good morning, {name}!</p>

// Correct
<p>{t('greeting.morning', { name })}</p>

// en-AU locale file
"greeting.morning": "Good morning, {{name}}!"

// ja-JP locale file
"greeting.morning": "おはようございます、{{name}}さん！"
```

**Locale-aware formatting — never hardcode format strings:**
- Dates: `2026-07-14` formatted as `14 July 2026` (AU), `July 14, 2026` (US), `14. Juli 2026` (DE), `2026年7月14日` (JP)
- Times: 12-hour (AU, US) vs. 24-hour (EU, JP, most of Asia)
- Numbers: `1,234.56` (AU) vs. `1.234,56` (DE) vs. `1,234.56` (SG)
- Currencies: Symbol position, decimal separator, grouping separator all locale-specific

**Right-to-left (RTL) support:**  
Arabic, Hebrew, Urdu markets require RTL layout. The design system must support RTL at the CSS level:
- Logical properties instead of `left/right`: `margin-inline-start` not `margin-left`
- Flex direction reversal
- Icon mirroring where directional

**Plural forms:**  
Different languages have different plural rules. Russian has 4 plural forms. Arabic has 6. English has 2. The i18n system must support CLDR plural rules:
```
en: {one: "1 appointment", other: "{{count}} appointments"}
ru: {one: "1 запись", few: "{{count}} записи", many: "{{count}} записей", other: "{{count}} записи"}
```

---

## Chapter 2: Currency & Payment Architecture

### Multi-Currency Support

AdoreU supports 40+ currencies. The currency architecture:

**Workspace currency:** Set at workspace setup. All prices, invoices, and reports are in the workspace's configured currency. Cannot be changed after the first invoice (would invalidate historical reporting).

**Currency formatting rules:**  
Every currency has defined:
- ISO 4217 code (AUD, SGD, INR, GBP, USD, EUR, JPY, etc.)
- Symbol (`$`, `S$`, `₹`, `£`, `€`, `¥`)
- Decimal places (JPY: 0, most: 2, some: 3)
- Symbol position (prefix vs. suffix — varies by locale)
- Grouping separator and decimal separator

**Multi-currency payment acceptance:**  
For businesses with international guests, AdoreU supports accepting payments in the guest's currency where the payment provider supports dynamic currency conversion (DCC). The invoice is always recorded in the workspace's base currency.

### Payment Method Architecture by Market

| Market | Primary Methods | Secondary |
|--------|----------------|-----------|
| Australia | Stripe card, Tyro, EFTPOS | Cash, PayID |
| Singapore | Stripe card, PayNow, PayLah! | GrabPay |
| India | Stripe card, UPI, Paytm | Cash |
| United Kingdom | Stripe card, Open Banking | Cash |
| United States | Stripe card, ACH | Cash |
| UAE | Stripe card, Cash | Bank transfer |
| Japan | Stripe card, Cash | Convenience store payment |

Each market's payment integration is activated automatically when a workspace sets their country and currency.

---

## Chapter 3: Date, Time & Calendar Architecture

### Time Zone Management

Every timestamp in AdoreU is stored as UTC. Display is converted to the workspace's configured time zone.

**Time zone rules:**
- Workspace time zone: Set at setup. Applies to all schedule display, reporting periods, and automated communication timing.
- Multi-location: Each location can have its own time zone (for businesses spanning time zones).
- DST handling: Automatic — uses IANA time zone database (no manual DST adjustment required).

**Scheduling edge cases:**
- "What happens to an appointment at 2 AM when DST skips that hour?" → The appointment is stored in UTC; if the UTC time does not correspond to a valid local time, the system flags and requires manual resolution.
- "What about locations in time zones with non-standard offsets?" (e.g., India UTC+5:30, Nepal UTC+5:45) → All IANA time zones supported including non-integer offsets.

### Calendar System Support

While the Gregorian calendar is universal for scheduling, AdoreU must be aware of:
- **Week start day:** Monday (AU, EU, SG) vs. Sunday (US, JP) — affects calendar display
- **Working week conventions:** Saturday as working day (many markets), Friday as weekend (Middle East)
- **Public holiday calendars:** Market-specific holiday data for schedule management

---

## Chapter 4: Language & Translation Architecture

### Language Support Tiers

**Tier 1 (Full support — UI, AI outputs, documentation):**
- English (en-AU, en-GB, en-US, en-SG)
- Simplified Chinese (zh-CN)
- Traditional Chinese (zh-TW)
- Japanese (ja-JP)
- Hindi (hi-IN)
- Arabic (ar-AE, ar-SA)

**Tier 2 (UI support — AI outputs in English, key documentation translated):**
- Korean (ko-KR)
- Thai (th-TH)
- Vietnamese (vi-VN)
- German (de-DE)
- French (fr-FR)
- Spanish (es-ES, es-MX)
- Portuguese (pt-BR)

**Tier 3 (Community-translated, no official support):**
- Dutch, Italian, Turkish, Polish, Indonesian, Malay, Tagalog, and others as community contributes

### Translation Infrastructure

**Translation management system (TMS):** All strings managed in a central TMS (Phrase, Lokalise, or equivalent). Translators work in the TMS, not in code.

**AI-assisted translation:** Machine translation (DeepL, GPT-4) used for first-pass translations. Human reviewers (native speakers with industry knowledge) review and correct.

**Translation review process:**
1. Developer adds new string to base locale (en-AU)
2. CI/CD pipeline detects new/changed strings
3. Machine translation initiated automatically for all supported locales
4. Strings flagged for human review (by locale owner or translation vendor)
5. Reviewed strings pushed to production with next deployment
6. Unreviewed strings fall back to English until reviewed

**Pseudo-localisation for testing:**  
Before any translation is done, all UI strings are pseudo-localised (replaced with accented versions of English: "Héllo Wörld") to test that the layout handles extended characters, variable string lengths, and RTL without breaking.

### AI Output Localisation

The AI generates natural language outputs (Daily Brief, messages, insights). These must be in the user's language.

**AI language strategy:**
- All AI outputs generated in the workspace's configured language
- LLM prompted with locale and cultural context
- Professional and respectful tone calibrated for cultural norms
- Idioms and expressions appropriate for the market (no idioms that don't translate)

---

## Chapter 5: Regulatory Compliance by Market

### The Regulatory Adaptation Framework

Every market has different regulatory requirements. AdoreU's regulatory adaptation framework ensures the product is compliant in each market without requiring a fundamentally different product.

**Australia:**
- Privacy Act 1988 (Australian Privacy Principles) — data handling
- Tax: GST (10%) — included in all invoices
- Employment: Fair Work Act — relevant to staff management features
- Consumer Law: ACL — affects refund and cancellation policies

**Singapore:**
- PDPA (Personal Data Protection Act) — data handling, consent
- Tax: GST (9%) — included in all invoices
- Employment: Employment Act — staff management features
- MAS regulations: Payment processing requirements

**India:**
- DPDP Act (Digital Personal Data Protection) — data handling
- Tax: GST (18% for services, various rates for products)
- Payment: RBI guidelines for payment aggregators
- Data residency: Data must be stored in India for specific categories

**United Kingdom:**
- UK GDPR + Data Protection Act 2018 — data handling
- Tax: VAT (20% standard rate)
- Employment: Employment Rights Act
- Payment: FCA authorisation requirements

**UAE:**
- PDPL (Personal Data Protection Law) — data handling
- Tax: VAT (5%)
- Employment: UAE Labour Law
- Data residency: Specific data localisation requirements

### Tax Architecture

Tax is market-specific and complex. The AdoreU tax architecture:

**Tax rate configuration:**
- System tax rates: Pre-configured rates for each market based on business type
- Custom tax rates: Business can configure their specific tax situation
- Multi-rate support: Different tax rates for services vs. products
- Tax-exempt services: Some services may be exempt in specific markets
- Tax-inclusive vs. tax-exclusive pricing: Both display modes supported

**Tax calculation engine:**
```
For each line item:
  applicable_rate = determine_tax_rate(service_type, location, jurisdiction)
  tax_amount = line_item_subtotal × applicable_rate
  
  if tax_inclusive_pricing:
    displayed_price = line_item_total (tax included)
    tax_line = displayed_price − (displayed_price / (1 + applicable_rate))
  else:
    displayed_price = line_item_subtotal
    tax_line = line_item_subtotal × applicable_rate
    total = displayed_price + tax_line
```

**Tax reporting:**
- GST/VAT summary report for filing periods
- Export in format required by each jurisdiction
- BAS (Australia), GST F5 (Singapore), GSTR (India) report formats

---

## Chapter 6: Market Entry Architecture

### Market Entry Assessment Framework

Before entering a new market, AdoreU evaluates:

**Market readiness requirements:**
- [ ] Payment processing available in market
- [ ] Regulatory analysis complete (privacy, tax, employment)
- [ ] Currency and payment method support in place
- [ ] UI language support in place (Tier 1 or Tier 2)
- [ ] Date/time/calendar conventions implemented
- [ ] AI model tested for cultural appropriateness
- [ ] Customer support coverage available (language + time zone)
- [ ] Local pricing analysis complete
- [ ] Legal entities / tax registration requirements assessed

**Market entry sequence:**
1. Technical readiness (all above requirements met)
2. Beta programme with 5–10 businesses in the market
3. Feedback collection and adaptation
4. General availability launch
5. Local marketing and partnership development

### Localisation Intelligence

The AI layer must be culturally intelligent, not just linguistically translated:

**Communication tone by market:**
- Australia: Warm, direct, informal
- Japan: Respectful, formal, precise
- India: Professional, warm, relationship-focused
- UAE: Respectful, formal, relationship-first

**Recommendation calibration by market:**
- Service mix recommendations aware of market-specific service preferences
- Pricing recommendations calibrated to market-specific price points
- Marketing timing aware of local holidays, events, cultural moments

---

## Localisation & i18n Deliverables

✅ i18n vs. l10n architecture distinction  
✅ Core i18n requirements (externalised strings, locale-aware formatting, RTL, plural forms)  
✅ 40+ currency support with formatting rules  
✅ Payment method architecture by market (7 markets, 3–4 methods each)  
✅ UTC storage with IANA time zone display (including non-integer offsets)  
✅ DST edge case handling  
✅ Calendar system support (week start, working week conventions, public holidays)  
✅ Three-tier language support (Tier 1: 10 locales, Tier 2: 13 locales, Tier 3: community)  
✅ Translation infrastructure (TMS, AI-assisted + human review, pseudo-localisation)  
✅ AI output localisation strategy  
✅ Regulatory compliance by market (AU, SG, IN, UK, UAE)  
✅ Tax architecture (multi-rate, inclusive/exclusive, market-specific report formats)  
✅ Market entry assessment framework (9 requirements, 5-step sequence)  
✅ Localisation intelligence (communication tone + recommendation calibration by market)  

---

*This document is the internationalisation and localisation foundation of AdoreU. Every engineering decision that touches user-facing strings, dates, currencies, or market-specific behaviour must be designed according to the architecture defined here.*

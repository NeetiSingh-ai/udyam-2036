# Udyam 2036

**An agentic future-proofing copilot for the MSMEs of Indore and Madhya Pradesh.**
BUILD 2036 · TiE Global Summit 2026 · **Frontier 06: The Rise of New India** (also fits Frontier 01: Applied AI & Agentic Intelligence) · Team Origamind

**Live prototype:** https://neetisingh-ai.github.io/udyam-2036/

![tests](https://github.com/NeetiSingh-ai/udyam-2036/actions/workflows/test.yml/badge.svg)

## Problem
The forces that will decide whether a small manufacturer still exists in 2036 are already visible: the EV shift (no pistons, exhausts or fuel systems), the EU carbon border tax (CBAM), extreme heat, AI-driven automation, digital trade through ONDC and quick commerce, water stress, energy costs and skills gaps. Large companies plan for these with ERP scenario models and consultants. A 40-person unit in Pithampur, Dewas or Maheshwar has nothing, so it reacts only after orders are lost.

## Solution
The owner describes the business in Hindi or English (typed, spoken, or as an invoice photo). Five agents run in sequence:

| Agent | What it does | Implementation |
|---|---|---|
| Business Profiler | Builds a structured profile: sector, turnover, staff, exports, EV-linked sales, digital orders, solar | Gemini 2.5 Flash JSON extraction, with vision for invoices; offline Hindi + English keyword classifier |
| 2036 Forces Scanner | Scores exposure (0-1) to 8 forces | Sector exposure matrix adjusted by the profile (`scanForces`) |
| Risk Simulator | Projects revenue 2026-2036: no disruption, business as usual, with pivot | Deterministic 10-year model (`simulate`) |
| Pivot Strategist | Sequences dated pivot moves, then writes the owner's briefing in their language | Cluster playbooks + Gemini briefing grounded only in computed numbers |
| Scheme Matcher | Matches central and MP schemes to each move | Rules over a scheme catalogue (`matchSchemes`) |

**Outputs for three users**
- **Owner:** 2036 readiness score, revenue ledger chart, cost of every year of delay, roadmap, schemes, briefing, a sealed 2036 promise.
- **Lender:** a Udyam Transition Passport (grade, loan ask, payback, revenue protected).
- **State (MPIDC, District Industries Centres):** the MP Cluster Radar, showing jobs and revenue at risk and the investment needed, by cluster.

## How Gemini is used
- `js/ai.js` calls `gemini-2.5-flash` through the Gemini API (`generateContent`), with JSON response mode for the Profiler and inline image data for invoice photos.
- The Strategist prompt passes only numbers the engine has computed and tells the model not to invent others, so the briefing stays grounded.
- **No API key is in the code.** The user pastes a key from Google AI Studio into a password field. It is held in memory for that tab only and sent only to Google's API.
- If no key is given, the quota runs out or the call fails, the app falls back to the built-in engine. The demo never breaks.

## Architecture
```
index.html          markup, Content-Security-Policy
css/style.css       responsive, light and dark themes, reduced-motion support
js/data.js          knowledge base: 8 forces, 8 MP sector playbooks, 12 schemes, sample businesses
js/engine.js        pure agent logic (no DOM): validation, profiler, scanner, simulator, schemes, radar, prompts
js/ai.js            LLM providers: Gemini (user key) and Claude (when run inside Claude), timeouts, image checks
js/app.js           UI wiring, rendering, voice input
tests/engine.test.js  unit tests (node:test)
.github/workflows/test.yml  CI on every push
```

## Security
- No secrets in the repository. Gemini key only in memory, `type=password`, `autocomplete=off`.
- Strict Content-Security-Policy: scripts from the site only, network calls only to the Gemini API.
- All dynamic text is escaped before rendering; LLM replies are parsed as JSON and every field is validated and clamped.
- Owner text is fenced in `<owner>` tags and the prompts tell the model to treat it as data (prompt-injection guard).
- Uploads limited to PNG, JPG and WEBP under 4 MB. Inputs are range-checked with clear messages.
- No personal data is stored; the passport ID is a hash of sector and size only.

## Accessibility
Skip link, labelled controls, keyboard-operable buttons with visible focus, `aria-live` status for agent progress and results, chart with a text alternative, tables with header scope that stack on phones, 44px touch targets, Hindi (Devanagari) font support, voice input, light and dark themes, and `prefers-reduced-motion` support.

## Efficiency
No framework, no build step, no dependencies: about 60 KB in total. A full five-agent run takes under 3 seconds offline. LLM calls happen only when a key is provided: two per run, with a 25-second timeout.

## Testing
```
npm test
```
16 unit tests cover knowledge-base consistency, input validation and clamping, Hindi and English sector detection, exposure bounds, the simulation horizon and determinism, the cost of delay, money formatting, the Cluster Radar, LLM reply parsing (including junk and unknown sectors) and prompt-injection fencing. CI runs them on every push.

## Run locally
```
npm start        # serves the folder at http://localhost:8080
```
Or use any static server. ES modules need http, not file://.

## Assumptions
- The sample businesses and cluster unit counts are **illustrative**, not real firms or official statistics.
- Projections are scenario estimates from sector exposure weights and calibrated erosion rates, not forecasts for a specific firm.
- Scheme names are real central and MP schemes. Eligibility and amounts change, so owners are told to verify on official portals.
- Baseline growth is 7% a year, and a pivot move recovers up to 70% of the damage from the forces it counters.

## Roadmap
Pilot with Indore DIC and a Pithampur industry association; WhatsApp channel; Bhashini for more Indian languages; consented Udyam and GST data via Account Aggregator; a Passport API for banks and NBFCs; cluster dashboards for MPIDC.

## Licence
MIT

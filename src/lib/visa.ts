import raw from '../data/countries.json'

export interface Country {
  name: string
  slug: string
  validity: Record<string, number>
  rates: Record<string, number>
  ban: 'full' | 'partial' | 'immigrant' | null
  vwp: boolean
  compact: boolean
  bond: string | null
  rank?: number
}

export const meta = raw.meta
export const countries = (raw.countries as unknown as Country[]).toSorted((a, b) => a.name.localeCompare(b.name))
if (countries.length < 190) throw new Error('Country data looks truncated; refusing to build')

export const reviewedLabel = new Date(meta.reviewed + 'T00:00:00Z').toLocaleDateString('en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
})
export const longDate = (d: string) =>
  new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
export const pct = (n: number) => `${n.toFixed(1)}%`
export const months = (n: number) => (n % 12 === 0 && n > 12 ? `${n / 12} years` : n === 12 ? '1 year' : `${n} months`)

const THE = new Set(['bahamas', 'central-african-republic', 'comoros', 'czech-republic', 'dominican-republic', 'gambia',
  'maldives', 'marshall-islands', 'netherlands', 'philippines', 'seychelles', 'solomon-islands', 'united-arab-emirates', 'united-kingdom'])
/** Name as used mid-sentence: "the Philippines", "India". */
export const inText = (c: Country) => (THE.has(c.slug) ? `the ${c.name}` : c.name)

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const PASSPORT = 'Passport, normally valid for at least 6 months beyond your planned stay'
const DS160 = 'DS-160 confirmation page (the online nonimmigrant visa application)'
const PHOTO = 'Photo meeting State Department requirements, if the upload step did not accept yours'
const APPT = 'Interview appointment confirmation'
const fee = (n: number) => `Receipt for the $${n} visa application (MRV) fee`

export interface Visa {
  slug: string
  name: string
  short: string
  fee: number
  petition: boolean
  /** Blocked for nationals under a partial suspension. */
  inPartialBan: boolean
  purpose: string
  docs: string[]
  steps: string[]
  extraCosts: string[]
  maxStay: string
  source: string
}

const CONSULAR = [
  'Complete the DS-160 online and save the confirmation page.',
  'Pay the application fee and book an interview, normally in your country of nationality or residence.',
  'Attend the interview with your passport and original documents.',
]
const PETITION_STEP = 'Your US employer or agent files Form I-129 with USCIS. You cannot start this step yourself.'

export const visas: Visa[] = [
  {
    slug: 'b1-b2-tourist-visa', name: 'B1/B2 Tourist Visa', short: 'B1/B2', fee: 185, petition: false, inPartialBan: true,
    purpose: 'tourism, family visits, medical treatment and short business trips',
    docs: [PASSPORT, DS160, fee(185), PHOTO, APPT,
      'Evidence of why you will return home: employment, studies, family or property',
      'Evidence you can pay for the trip, such as recent bank statements'],
    steps: CONSULAR, extraCosts: [],
    maxStay: 'The border officer sets your stay on arrival, commonly up to 6 months. The visa expiry date is not your departure deadline.',
    source: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html',
  },
  {
    slug: 'f1-student-visa', name: 'F1 Student Visa', short: 'F1', fee: 185, petition: false, inPartialBan: true,
    purpose: 'full-time academic study at an SEVP-certified school',
    docs: [PASSPORT, DS160, fee(185), 'Form I-20 issued by your school and signed by you', 'Receipt for the $350 SEVIS I-901 fee', PHOTO, APPT,
      'Transcripts, diplomas and test scores your school required', 'Evidence of funds for tuition and living costs'],
    steps: ['Get accepted by an SEVP-certified school and receive your Form I-20.', 'Pay the SEVIS I-901 fee.', ...CONSULAR],
    extraCosts: ['$350 SEVIS I-901 fee'],
    maxStay: 'Your Form I-20 and I-94 record govern how long you may stay, not the visa expiry date.',
    source: 'https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html',
  },
  {
    slug: 'h1b-work-visa', name: 'H1B Work Visa', short: 'H1B', fee: 205, petition: true, inPartialBan: false,
    purpose: 'specialty-occupation jobs that normally require at least a bachelor’s degree',
    docs: [PASSPORT, DS160, fee(205), 'Receipt number of the approved Form I-129 petition (on Form I-797)', PHOTO, APPT,
      'Degree certificates and transcripts', 'Employer letter confirming role and salary'],
    steps: ['Your employer registers you in the annual H-1B selection, unless it is cap-exempt.', PETITION_STEP, ...CONSULAR],
    extraCosts: ['USCIS petition fees, which are generally the employer’s responsibility'],
    maxStay: 'Status is granted for up to 3 years at a time and normally capped at 6 years.',
    source: 'https://travel.state.gov/content/travel/en/us-visas/employment/temporary-worker-visas.html',
  },
  {
    slug: 'j1-exchange-visitor-visa', name: 'J1 Exchange Visitor Visa', short: 'J1', fee: 185, petition: false, inPartialBan: true,
    purpose: 'approved exchange programs: research, teaching, internships, au pair and similar',
    docs: [PASSPORT, DS160, fee(185), 'Form DS-2019 from your designated program sponsor', 'Receipt for the SEVIS I-901 fee, if your program requires it',
      PHOTO, APPT, 'Evidence of funding for the program'],
    steps: ['Get accepted by a designated sponsor and receive your Form DS-2019.', 'Pay the SEVIS I-901 fee if it applies.', ...CONSULAR],
    extraCosts: ['SEVIS I-901 fee: $220 for most programs, lower or waived for some'],
    maxStay: 'Your DS-2019 dates govern your stay. Some programs carry a two-year home-residence requirement afterwards.',
    source: 'https://travel.state.gov/content/travel/en/us-visas/study/exchange.html',
  },
  {
    slug: 'l1-intracompany-transfer-visa', name: 'L1 Intracompany Transfer Visa', short: 'L1', fee: 205, petition: true, inPartialBan: false,
    purpose: 'managers, executives and specialized-knowledge staff moving to a US office of the same company',
    docs: [PASSPORT, DS160, fee(205), 'Receipt number of the approved Form I-129 petition (on Form I-797)', PHOTO, APPT,
      'Proof of at least one continuous year with the company abroad in the last three years', 'Employer letter describing the transfer and role'],
    steps: [PETITION_STEP, ...CONSULAR],
    extraCosts: ['USCIS petition fees', '$500 fraud prevention fee where it applies'],
    maxStay: 'Up to 7 years in total for managers and executives (L-1A), 5 years for specialized knowledge (L-1B).',
    source: 'https://travel.state.gov/content/travel/en/us-visas/employment/temporary-worker-visas.html',
  },
  {
    slug: 'o1-extraordinary-ability-visa', name: 'O1 Extraordinary Ability Visa', short: 'O1', fee: 205, petition: true, inPartialBan: false,
    purpose: 'people with a sustained record of top-level achievement in science, arts, education, business, sport or film',
    docs: [PASSPORT, DS160, fee(205), 'Receipt number of the approved Form I-129 petition (on Form I-797)', PHOTO, APPT,
      'Copy of the petition evidence: awards, press, publications, high salary', 'Contract or itinerary for the US work'],
    steps: [PETITION_STEP, ...CONSULAR],
    extraCosts: ['USCIS petition fees'],
    maxStay: 'Up to 3 years initially, extendable in one-year steps while the work continues.',
    source: 'https://travel.state.gov/content/travel/en/us-visas/employment/temporary-worker-visas.html',
  },
]

export const PROCLAMATION = 'https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states'
export const BOND_RULE = 'https://www.federalregister.gov/d/2026-15726'
export const RATES_SOURCE = 'https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/RefusalRates/FY25.pdf'

export type Tone = 'stop' | 'warn' | 'ok' | 'info'
export interface Status { tone: Tone; label: string; headline: string; detail: string }

/** The one thing a national of this country needs to know first about this visa. */
export function status(c: Country, v: Visa): Status {
  const n = inText(c)
  const visitor = v.slug === 'b1-b2-tourist-visa'
  if (c.ban === 'full' || (c.ban === 'partial' && v.inPartialBan))
    return {
      tone: 'stop', label: 'Suspended',
      headline: `Most nationals of ${n} cannot currently get this visa`,
      detail: `Presidential Proclamation 10998 suspends entry for nationals of ${n} on ${c.ban === 'full' ? 'all immigrant and nonimmigrant visas' : 'B-1/B-2, F, M and J visas'}, effective January 1, 2026. It covers people who were outside the US without a valid visa on the date it took effect. Exceptions include US permanent residents and dual nationals travelling on a passport from a country that is not listed.`,
    }
  if (c.slug === 'canada')
    return v.slug === 'b1-b2-tourist-visa' || !v.petition
      ? { tone: 'ok', label: 'Visa-exempt', headline: 'Canadian citizens generally do not need this visa',
          detail: `Canadian citizens normally enter without a visa stamp for this purpose.${v.slug === 'f1-student-visa' ? ' Students still need a Form I-20 and a paid SEVIS fee.' : v.slug === 'j1-exchange-visitor-visa' ? ' Exchange visitors still need a Form DS-2019 and any SEVIS fee.' : ''} Permanent residents of Canada who hold another nationality usually do need one.` }
      : { tone: 'ok', label: 'No visa stamp', headline: 'Canadian citizens need the petition or approval, not the visa stamp',
          detail: 'Canadian citizens are generally exempt from the visa itself but must still qualify for the status and show the supporting petition or documents at the border.' }
  if (c.compact)
    return { tone: 'ok', label: 'Visa-exempt', headline: `Citizens of ${n} generally do not need a US visa`,
      detail: `Under the Compact of Free Association, eligible citizens of ${n} can live, work and study in the US without a visa. Some naturalized citizens are not covered.` }
  if (c.vwp && visitor)
    return { tone: 'ok', label: 'ESTA instead', headline: `Most travelers from ${n} need an ESTA, not a B1/B2 visa`,
      detail: `${cap(n)} is in the Visa Waiver Program: citizens can visit for up to 90 days with an approved ESTA. You need a B1/B2 visa for longer stays, if your ESTA was refused, or if certain past travel or a second nationality rules you out.` }
  if (c.bond && visitor)
    return { tone: 'warn', label: 'Bond required', headline: `Expect to post a $10,000 to $20,000 refundable bond`,
      detail: `Since ${longDate(c.bond)}, nationals of ${n} who qualify for a B1/B2 visa must post a bond before it is issued. The consular officer sets the amount at $10,000, $15,000 or $20,000. Do not pay anything until the officer tells you to.` }
  if (c.ban === 'partial')
    return { tone: 'warn', label: 'Open, shorter validity', headline: `The travel ban on ${n} does not block this visa`,
      detail: `The partial suspension covers B-1/B-2, F, M and J visas, not ${v.short}. However, the proclamation tells consular officers to reduce the validity of other visas issued to nationals of ${n}.` }
  if (c.vwp)
    return { tone: 'info', label: 'Visa required', headline: `An ESTA does not cover this. You need the ${v.short} visa`,
      detail: `${cap(n)} is in the Visa Waiver Program, but an ESTA only covers short visits, not ${v.slug === 'f1-student-visa' ? 'degree study' : v.slug === 'j1-exchange-visitor-visa' ? 'exchange programs' : 'employment in the US'}.` }
  return { tone: 'info', label: 'Visa required', headline: `Citizens of ${n} need this visa`,
    detail: `${cap(n)} is not in the Visa Waiver Program, and its nationals are not subject to the current entry suspension for this visa.` }
}

/**
 * Only B1/B2 country pages belong in search: they carry country-specific refusal history, bond and ESTA facts.
 * Student and work pages differ between countries by a line or two (about 94% shared text), so they stay
 * reachable but noindexed, and /us-visas/[visa]/ covers those searches instead.
 */
export const indexable = (v: Visa) => v.slug === 'b1-b2-tourist-visa'

export const latestRate = (c: Country): number | undefined => (c.rates as Record<string, number>)[meta.latest]
export const prevRate = (c: Country): number | undefined => (c.rates as Record<string, number>)[meta.prev]

/** Countries with the closest refusal rate: stable between builds and actually comparable. */
export function similar(c: Country, n = 6): Country[] {
  const r = latestRate(c) ?? meta.median
  return countries.filter(o => o.slug !== c.slug && latestRate(o) !== undefined)
    .toSorted((a, b) => Math.abs(latestRate(a)! - r) - Math.abs(latestRate(b)! - r)).slice(0, n)
}

export function rateSentence(c: Country): string {
  const r = latestRate(c), p = prevRate(c)
  if (r === undefined) return ''
  const d = p === undefined ? 0 : r - p
  const move = p === undefined ? '' : Math.abs(d) < 0.5 ? `, almost unchanged from ${pct(p)} a year earlier` : `, ${d > 0 ? 'up' : 'down'} from ${pct(p)} a year earlier`
  return `In fiscal year ${meta.latest}, the US refused ${pct(r)} of B-visa applicants from ${inText(c)}${move}. The median across ${meta.ranked} nationalities was ${pct(meta.median)}.`
}

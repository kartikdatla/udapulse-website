// Copy for the home page. Figures come from app-facts through fact(), never typed in.
import { pathFor } from '@/lib/content';
import { fact, facts } from '@/lib/facts';
import { faqLd, personLd } from '@/lib/jsonld';
import { SITE, SITE_DESCRIPTION } from '@/lib/site';

const band = (b: string) => fact(`contract.bandUdas.${b}`);
const tolerance = fact('pace.tolerancePct');
const pathwayStart = fact(`contract.pathways.0.start`, 'date');

export const HERO = {
  h1: 'Know where you stand on your UDAs, every day',
  subhead:
    'For NHS, mixed and private dentists, therapists and hygienists. Tap a band as you work, and Home shows whether you are on pace for your target.',
  notes: ['Free to start', 'No account'],
  clip: {
    name: '01-log-band',
    label:
      'Home in UDA Pulse: tapping Band 2a, Band 1 and Band 2b in Quick log, with the UDA ring filling as each one is saved.',
  },
};

export const WHAT_IT_IS = {
  heading: 'What UDA Pulse is',
  text: SITE_DESCRIPTION,
};

export const FEATURES_SECTION = {
  heading: 'What it does',
  intro: 'The everyday parts of the job that are easy to lose track of: what you have done, what it should pay, and what to keep back.',
  all: { href: '/features/', label: 'All seven features' },
  logging: {
    slug: 'logging' as const,
    title: 'Log as you go, or all at once',
    text: 'Tap a band on Home, count a whole day in end-of-day batch entry, or say it out loud: "two band 1s and a crown at 650". You see what was understood, and nothing is saved until you tap Save.',
    link: 'About logging',
  },
  payCheck: {
    slug: 'pay-check' as const,
    title: 'Check your pay against your statement',
    text: 'The monthly pay check works out what a month should pay from your UDAs, your share of private income and your lab bills, then compares it with the figure on your statement.',
    link: 'About the pay check',
    clip: {
      name: '03-paycheck',
      label:
        'The monthly pay check in Reports: what September and October should pay from UDAs, private income and lab bills, then the boxes for the figures on your statement.',
    },
  },
  cards: [
    {
      slug: 'pace-and-targets' as const,
      title: 'Your pace, day by day',
      text: 'Home shows whether you are ahead of or behind the pace for your target, allowing for your working days and holidays.',
      link: 'About pace and targets',
    },
    {
      slug: 'private-work' as const,
      title: 'Private fees and who still owes',
      text: 'Log a fee with just the amount, or in detail. A treatment not paid in full goes to Payments due, with a reminder on the day you choose.',
      link: 'About private work',
    },
    {
      slug: 'tax-estimate' as const,
      title: 'What to set aside for tax',
      text: 'Income tax, Class 4 National Insurance and student loan, estimated from what you have logged, for Scotland or the rest of the UK.',
      link: 'About the tax estimate',
      premium: true,
    },
    {
      slug: 'reports-and-records' as const,
      title: 'Reports and records',
      text: 'Monthly reports by band are free. Premium adds invoices, CPD records, the FP17 claims calendar, Compass import and exports.',
      link: 'About reports and records',
    },
  ],
};

export const ROLES_SECTION = {
  heading: 'Who it is for',
  intro:
    'However you are paid: per UDA, a share of private fees, by the hour, by the day or a salary. Set-up asks how you work, and the app follows your answers.',
  roles: [
    { slug: 'associate-dentists' as const, text: 'UDAs against your target, your pay per UDA and your share of private fees.' },
    { slug: 'dental-therapists' as const, text: 'Shared courses count only your part, and hours can be logged for your pay.' },
    { slug: 'dental-hygienists' as const, text: 'Hygiene and perio visit types, shared courses and an hourly rate.' },
    { slug: 'locum-dentists' as const, text: 'Full days, half days or hours at your day rate.' },
    { slug: 'private-dentists' as const, text: 'Private income against your own target, and payments still to collect.' },
    { slug: 'salaried-dentists' as const, text: 'Sessions logged against a fixed salary, with PAYE in the tax estimate.' },
  ],
};

export const CALCULATOR_SECTION = {
  heading: 'Check your UDA pace',
  intro: `Put in your target, the UDAs you have done and your working days. It uses the app's own rules: on track, within the ${tolerance}% tolerance, clawback risk, or too early to tell in the first ${fact('pace.lowConfidenceDays')} working days.`,
  nations: "For England's 2026/27 NHS dental contract. Wales used UDAs until 31 March 2026; Scotland and Northern Ireland never did.",
  full: {
    text: 'The full calculator also takes carried-forward UDAs and your UDA rate, to show the money at risk.',
    href: pathFor('answer', 'uda-calculator'),
    label: 'Open the full UDA calculator',
  },
};

// Wording from the privacy policy (facts.privacy), shortened for the home page.
export const PRIVACY_SECTION = {
  heading: 'Private by design',
  intro:
    "Everything you enter is kept in the app's own storage on your phone. We do not run a server that holds these records, and we cannot see them.",
  items: [
    {
      title: 'No account',
      text: 'There is nothing to sign up for. An account is made only if you choose to join a practice team with an invitation code.',
    },
    {
      title: 'No analytics or adverts',
      text: 'No usage tracking, no crash reports, no advertising identifiers and no adverts.',
    },
    {
      title: 'Voice',
      text: "Voice entry uses Apple's speech recognition, which may send the audio to Apple to turn it into text. UDA Pulse does not record, keep or upload the audio.",
    },
    {
      title: 'Practice teams',
      text: 'If you join a practice team, the app sends that practice some details of the entries you log there. Fees, your income, patient initials and notes are not sent.',
    },
  ],
  policy: { href: '/privacy-policy/', label: 'Read the privacy policy' },
  lastUpdated: facts.privacy.lastUpdated,
};

export const PLANS_SECTION = {
  heading: 'Free to start',
  intro: 'Logging, pace, reports and the monthly pay check are free for everyone. Premium is a monthly subscription, and its price is shown in the App Store and in the app.',
  free: { title: 'Free', items: facts.tiers.free },
  premium: { title: 'Premium adds', note: 'Monthly subscription', items: facts.tiers.premium },
  footnote: 'Your records are always yours. Saving and restoring a backup file is free, and nothing you logged is removed if Premium ends.',
};

export type HomeFaq = { q: string; a: string; link: { href: string; label: string } };

const answer = (slug: string, label: string) => ({ href: pathFor('answer', slug), label });

export const FAQ_SECTION = {
  heading: 'Questions about UDAs',
  intro: "Short answers for England's 2026/27 contract. Wales used UDAs until 31 March 2026; Scotland and Northern Ireland never did.",
  items: [
    {
      q: 'What is a UDA?',
      a: `A UDA, or unit of dental activity, is how NHS dental contracts in England count treatment. Each course of treatment earns a set number of UDAs by its band, from ${band('1')} for Band 1 to ${band('3')} for Band 3.`,
      link: answer('what-is-a-uda', 'More on what a UDA is'),
    },
    {
      q: 'How many UDAs is each band?',
      a: `In England, Band 1 is ${band('1')} UDA, Band 2a is ${band('2a')}, Band 2b is ${band('2b')}, Band 2c is ${band('2c')} and Band 3 is ${band('3')}. A course of treatment is claimed once, at the highest band it reached.`,
      link: answer('uda-bands', 'The UDA bands in full'),
    },
    {
      q: 'How many UDAs is a crown?',
      a: `A course of treatment with a crown is Band 3, which earns ${band('3')} UDAs in England. Band 3 covers lab work such as crowns, bridges and dentures.`,
      link: answer('how-many-udas-is-a-crown', 'UDAs for crowns and other treatments'),
    },
    {
      q: 'What is the urgent care fee in 2026/27?',
      a: `From ${fact('contract.urgentRuleStart')}, an urgent course of treatment in England pays a flat ${fact('contract.urgentTotal')} instead of ${fact('contract.urgentUdasBefore2026')} UDAs. A practice with a required number of urgent courses gets ${fact('contract.urgentFixed')} for each one required and ${fact('contract.urgentActivity')} for each required one it delivers.`,
      link: answer('urgent-care-fee', 'How the urgent care fee works'),
    },
    {
      q: 'What are the complex care pathways?',
      a: `From ${pathwayStart}, three pathways in England pay a fixed fee for adults with complex needs: ${fact('contract.pathways.pathway_caries.fee')} for caries, ${fact('contract.pathways.pathway_caries_perio.fee')} for caries with unstable periodontal disease, and ${fact('contract.pathways.pathway_perio.fee')} for periodontitis. Clinicians can choose a pathway or ordinary banding for the same patient.`,
      link: answer('complex-care-pathways', 'The complex care pathways'),
    },
    {
      q: 'What happens if I miss my UDA target?',
      a: `In England, a practice that delivers ${tolerance}% or more of its contracted UDAs carries the shortfall into the first 60 days of the next year. Below ${tolerance}%, the commissioner recovers the money for the whole shortfall from the practice. Your agreement with the practice decides whether any of it is passed on to you.`,
      link: answer('missing-your-uda-target', 'Missing your UDA target'),
    },
    {
      q: 'How much is a UDA worth?',
      a: "There is no single national figure, because each contract sets its own. Divide the practice's contract value by its UDA target for the nominal value, and check your agreement with the practice for what you are paid per UDA.",
      link: answer('how-much-is-a-uda-worth', 'Working out what a UDA is worth'),
    },
    {
      q: 'What is the FP17 deadline?',
      a: 'An FP17 claim must be submitted within 62 days of completing the course of treatment. A late claim may be rejected, and its UDAs lost.',
      link: answer('fp17-deadline', 'The FP17 deadline'),
    },
    {
      q: 'What is a Regulation 11 replacement?',
      a: 'Regulation 11 covers repairs and replacements, such as of dentures and bridges, that are not a full course of treatment. UDA Pulse logs them apart from your bands, and they do not count towards your UDA target.',
      link: answer('regulation-11', 'Regulation 11 replacements'),
    },
    {
      q: 'How do I know if I am on track for my UDA target?',
      a: `Compare the UDAs you have done with where your target says you should be after the working days so far. The UDA calculator does this with the app's own rules: on track, within the ${tolerance}% tolerance, clawback risk, or too early to tell.`,
      link: answer('uda-calculator', 'The UDA calculator'),
    },
  ] satisfies HomeFaq[],
};

export function homeJsonLd(): object[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE.name,
      applicationCategory: 'BusinessApplication',
      operatingSystem: SITE.playStoreUrl ? 'iOS, Android' : 'iOS',
      softwareVersion: facts.app.version,
      description: SITE_DESCRIPTION,
      url: SITE.url,
      downloadUrl: SITE.appStoreUrl,
      author: personLd(),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP', description: 'Free to download. Premium is a monthly subscription.' },
    },
    faqLd(FAQ_SECTION.items),
  ];
}

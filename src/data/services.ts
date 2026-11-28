export interface CurriculumModule {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface ServiceMetric {
  value: string;
  label: string;
  context: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceProgram {
  slug: string;
  index: string;
  name: string;
  shortName: string;
  category: string;
  duration: string;
  format: string;
  headline: string;
  subheadline: string;
  heroOutcome: string;
  image?: string;
  imageAlt: string;
  visualType: 'photo' | 'diagram';
  deliverableSummary: string;
  metrics: ServiceMetric[];
  modules: CurriculumModule[];
  caseStudy: {
    client: string;
    sector: string;
    before: string;
    intervention: string;
    outcome: string;
  };
  faqs: ServiceFaq[];
}

export const SERVICES: ServiceProgram[] = [
  {
    slug: 'seo',
    index: '01',
    name: 'SEO Mastery & Organic Search',
    shortName: 'SEO Mastery',
    category: 'Organic Acquisition',
    duration: '6-Week Cohort & Live Audits',
    format: 'Live Labs + Site Teardowns',
    headline: 'Build Search Architecture That Compounds Qualified Traffic',
    subheadline:
      'Learn technical crawling, search intent clustering, Core Web Vitals optimization, and authority content systems without guesswork or outdated link schemes.',
    heroOutcome: 'Average +142% non-branded organic clicks within 6 months across student sites.',
    image: '/src/assets/images/service_seo_workspace_1795840641734.jpg',
    imageAlt: 'Minimalist search strategy desk with printed site architecture diagrams and analytics spreadsheet',
    visualType: 'photo',
    deliverableSummary: 'Technical Crawl Audit, Keyword Topic Map, On-Page Templates & Schema Blueprint',
    metrics: [
      { value: '+142%', label: 'Organic Clicks', context: 'Median 6-month lift post-restructure' },
      { value: '3.4x', label: 'Commercial Intent Pages', context: 'Ranking in top 3 positions' },
      { value: '< 1.2s', label: 'Largest Contentful Paint', context: 'Post-technical CWV sprint' },
    ],
    modules: [
      {
        number: '01.',
        title: 'Technical Crawling & Indexation Control',
        summary: 'Diagnose crawl budget waste, canonical conflicts, XML sitemaps, and JavaScript rendering bottlenecks.',
        deliverables: ['Full Screaming Frog & Search Console audit', 'Canonical & redirect matrix'],
      },
      {
        number: '02.',
        title: 'Search Intent & Topic Cluster Architecture',
        summary: 'Map buyer-stage keywords into hub-and-spoke page hierarchies that avoid internal cannibalization.',
        deliverables: ['90-day keyword prioritization sheet', 'Hub-and-spoke URL blueprint'],
      },
      {
        number: '03.',
        title: 'High-Converting Content & Structured Schema',
        summary: 'Write comparison, category, and educational pages engineered for featured snippets and rich results.',
        deliverables: ['JSON-LD Product/FAQ/Article schema templates', 'Editorial brief framework'],
      },
      {
        number: '04.',
        title: 'Digital PR & Authority Link Acquisition',
        summary: 'Earn editorial placements through original research assets, data studies, and partner citations.',
        deliverables: ['Outreach asset playbook', 'Competitor link gap tracker'],
      },
    ],
    caseStudy: {
      client: 'Verve Dental Equipment',
      sector: 'B2B Healthcare Supply',
      before: 'Stagnant at 4,200 monthly organic visits with 68% of budget spent on paid search.',
      intervention: 'Consolidated 190 overlapping blog posts into 14 technical buying guides and fixed faceted navigation indexation.',
      outcome: 'Reached 18,900 monthly organic visits and generated 94 qualified demo requests per month within 5 months.',
    },
    faqs: [
      {
        question: 'Do I need coding experience for Technical SEO?',
        answer: 'No. We teach you how to inspect HTML, status codes, robots rules, and JSON-LD schema with clear checklists you can apply yourself or hand directly to developers.',
      },
      {
        question: 'Is this tailored for local businesses or SaaS and e-commerce?',
        answer: 'Both tracks are covered with dedicated architectural templates for Google Business Profile local packs, multi-location pages, and SaaS/e-commerce collections.',
      },
    ],
  },
  {
    slug: 'google-ads',
    index: '02',
    name: 'Google Ads Engineering',
    shortName: 'Google Ads',
    category: 'High-Intent Search',
    duration: '5-Week Hands-On Lab',
    format: 'Account Builds + Bid Audits',
    headline: 'Capture Active Buyers With Disciplined Search & Shopping Campaigns',
    subheadline:
      'Stop burning ad spend on broad irrelevant queries. Master keyword intent segmentation, ad copy testing, negative sculpting, and server-side conversion tracking.',
    heroOutcome: 'Cut wasted search spend by 34% in the first 30 days of account restructuring.',
    image: '/src/assets/images/service_paid_ads_studio_1795840642087.jpg',
    imageAlt: 'Two performance marketing specialists reviewing Google Ads campaign metrics and pacing in a bright studio',
    visualType: 'photo',
    deliverableSummary: 'Campaign Structure Matrix, Negative Keyword Lists & Offline Conversion Tracking',
    metrics: [
      { value: '-34%', label: 'Wasted Spend', context: 'Eliminated via query sculpting in 30 days' },
      { value: '4.6x', label: 'Blended Search ROAS', context: 'Across audited student accounts' },
      { value: '98%', label: 'Attribution Match', context: 'Using Enhanced Conversions & GCLID' },
    ],
    modules: [
      {
        number: '01.',
        title: 'Intent-First Account & Campaign Architecture',
        summary: 'Separate exact high-intent buyer terms from exploratory queries with clean budget isolation.',
        deliverables: ['Single-theme ad group blueprint', 'Brand vs. Non-brand split rules'],
      },
      {
        number: '02.',
        title: 'Responsive Search Ads & Landing Page Alignment',
        summary: 'Increase Quality Score and reduce CPC by matching ad headlines directly to landing page proof.',
        deliverables: ['RSA pin-testing matrix', 'Message-match audit checklist'],
      },
      {
        number: '03.',
        title: 'Performance Max, Shopping Feeds & Guardrails',
        summary: 'Structure Merchant Center titles, exclude brand cannibalization, and guide Smart Bidding with margin data.',
        deliverables: ['Feed optimization rules', 'PMax asset group segmentation'],
      },
      {
        number: '04.',
        title: 'Enhanced Conversions & CRM Revenue Sync',
        summary: 'Feed qualified lead and closed-won deal values back into Google Ads so algorithms optimize for profit.',
        deliverables: ['GTM Enhanced Conversion setup', 'Offline GCLID import workflow'],
      },
    ],
    caseStudy: {
      client: 'Atlas Commercial HVAC',
      sector: 'Regional B2B Services',
      before: 'Paying $195 per lead with 40% of calls coming from residential repair queries.',
      intervention: 'Rebuilt search campaigns around commercial service contracts, added 650 negative terms, and imported qualified CRM outcomes.',
      outcome: 'Lowered cost per qualified contract inquiry to $78 and expanded monthly pipeline by $145,000 in 90 days.',
    },
    faqs: [
      {
        question: 'What monthly ad budget do I need to apply this framework?',
        answer: 'The campaign structure works cleanly from $1,000/month local budgets up to $100k+/month multi-region accounts because budget control is built into module one.',
      },
      {
        question: 'Do you cover Performance Max without losing control?',
        answer: 'Yes. We show exact brand-exclusion workflows, search theme signals, and feed-only asset configurations so PMax complements rather than hijacks Search.',
      },
    ],
  },
  {
    slug: 'facebook-ads',
    index: '03',
    name: 'Facebook & Meta Ads Systems',
    shortName: 'Facebook Ads',
    category: 'Paid Social Growth',
    duration: '5-Week Creative & Media Lab',
    format: 'Creative Reviews + CAPI Setup',
    headline: 'Scale Meta Campaigns With Creative Testing & Accurate CAPI Tracking',
    subheadline:
      'Replace fragile micro-targeting with disciplined creative iteration, Meta Conversions API deduplication, and structured full-funnel retargeting.',
    heroOutcome: 'Consistent 28% lower CPA when pairing structured creative sprints with CAPI.',
    image: '/src/assets/images/service_paid_ads_studio_1795840642087.jpg',
    imageAlt: 'Performance marketers collaborating on paid social creative performance metrics',
    visualType: 'photo',
    deliverableSummary: 'Creative Hook Matrix, CAPI Deduplication Setup & Scaling Cadence',
    metrics: [
      { value: '-28%', label: 'Acquisition CPA', context: 'After 3 creative testing cycles' },
      { value: '2.9x', label: 'Hook Retention Rate', context: '3-second thumbstop improvement' },
      { value: '+22%', label: 'Tracked Conversions', context: 'Recovered via server-side CAPI' },
    ],
    modules: [
      {
        number: '01.',
        title: 'Pixel + Conversions API Deduplication',
        summary: 'Restore lost iOS attribution by sending clean browser and server events with matching event IDs.',
        deliverables: ['Event Match Quality checklist', 'CAPI deduplication verification guide'],
      },
      {
        number: '02.',
        title: 'Creative Research & Hook Scripting',
        summary: 'Turn customer objections and reviews into scroll-stopping static, carousel, and founder-led video ads.',
        deliverables: ['12-angle ad script library', 'Visual hierarchy scorecard'],
      },
      {
        number: '03.',
        title: 'Testing Sandbox vs. Advantage+ Scaling',
        summary: 'Isolate creative tests with controlled spend before graduating winners into broad scaling campaigns.',
        deliverables: ['3-2-2 creative testing structure', 'Daily pacing & kill-switch rules'],
      },
      {
        number: '04.',
        title: 'Warm Retargeting & Offer Sequencing',
        summary: 'Build trust sequences for video viewers, cart abandoners, and lead-form openers without ad fatigue.',
        deliverables: ['Frequency cap thresholds', 'Objection-handling retargeting deck'],
      },
    ],
    caseStudy: {
      client: 'Kora Botanical Skincare',
      sector: 'Direct-to-Consumer',
      before: 'ROAS dropped to 1.4x after rising CPMs and broken browser tracking.',
      intervention: 'Configured server-side CAPI, consolidated 14 fragmented ad sets into 1 testing sandbox + 1 Advantage+ campaign, and launched comparison statics.',
      outcome: 'Lifted blended Meta ROAS to 3.2x while scaling daily spend from $400 to $1,800 over 8 weeks.',
    },
    faqs: [
      {
        question: 'Do we need a large video production budget for Facebook Ads?',
        answer: 'No. We teach repeatable static comparison layouts, annotated product cards, and smartphone founder videos that routinely outperform studio commercials.',
      },
      {
        question: 'Are Meta Lead Forms or landing pages covered?',
        answer: 'Both. You will learn how to add high-intent qualifying questions to instant forms and when to send traffic straight to a dedicated landing page.',
      },
    ],
  },
  {
    slug: 'marketing-funnels',
    index: '04',
    name: 'Marketing Funnels & Conversion Architecture',
    shortName: 'Marketing Funnels',
    category: 'Conversion Design',
    duration: '6-Week Build Program',
    format: 'Wireframing + Live Teardowns',
    headline: 'Turn Paid and Organic Clicks Into Booked Consultations & Sales',
    subheadline:
      'Traffic fails when the landing journey leaks attention. Learn offer clarity, wireframe copywriting, lead-capture mechanics, and automated calendar routing.',
    heroOutcome: 'Average landing page conversion rate lifted from 1.9% to 5.4% across cohorts.',
    image: '/src/assets/images/service_marketing_funnel_1795840642652.jpg',
    imageAlt: 'Printed conversion funnel wireframe cards next to an aluminum tablet and stylus on limestone',
    visualType: 'photo',
    deliverableSummary: 'High-Converting Page Wireframes, Lead Magnet Flow & Calendar Booking Sequence',
    metrics: [
      { value: '5.4%', label: 'Median Opt-In Rate', context: 'Up from 1.9% pre-rebuild baseline' },
      { value: '+64%', label: 'Show-Up Rate', context: 'With automated calendar reminders' },
      { value: '14 Days', label: 'Launch Cadence', context: 'From offer map to live funnel' },
    ],
    modules: [
      {
        number: '01.',
        title: 'Offer Architecture & Value Positioning',
        summary: 'Frame your core service or product so visitors immediately grasp the outcome, timeline, and risk reversal.',
        deliverables: ['Above-the-fold clarity formula', 'Objection-to-proof mapping sheet'],
      },
      {
        number: '02.',
        title: 'Landing Page Wireframing & Copy Flow',
        summary: 'Structure hero blocks, social proof placement, and single-goal forms with zero distracting leaks.',
        deliverables: ['Service landing page wireframe kit', 'Mobile thumb-zone checklist'],
      },
      {
        number: '03.',
        title: 'Lead Magnets & Frictionless Capture Forms',
        summary: 'Design diagnostic checklists, calculators, and micro-commitments that capture qualified email addresses.',
        deliverables: ['Progressive profiling form pattern', 'Lead magnet delivery automation'],
      },
      {
        number: '04.',
        title: 'Automated Calendar & Follow-Up Routing',
        summary: 'Route qualified leads straight from form submission into self-serve consultation booking with pre-call prep.',
        deliverables: ['Calendar confirmation & reminder workflow', 'No-show recovery sequence'],
      },
    ],
    caseStudy: {
      client: 'ClearLedger Advisory',
      sector: 'B2B Financial Consulting',
      before: 'Sending $6,000/month in ad traffic to a generic homepage with a 1.1% contact form rate.',
      intervention: 'Built service-specific landing pages, replaced a 9-field contact form with a 3-step lead capture + instant booking calendar.',
      outcome: 'Increased booked strategy calls from 11 to 39 per month on the exact same ad budget.',
    },
    faqs: [
      {
        question: 'Which tools or page builders can I use?',
        answer: 'The architecture is tool-agnostic. Students implement our wireframes in custom React/Next.js sites, Webflow, WordPress, or HubSpot.',
      },
      {
        question: 'How does the automated calendar improve lead quality?',
        answer: 'By capturing context alongside the email and immediately offering structured 30-minute consultation slots, prospects commit while intent is highest.',
      },
    ],
  },
  {
    slug: 'analytics-attribution',
    index: '05',
    name: 'Analytics, GA4 & Server-Side Attribution',
    shortName: 'Analytics & GA4',
    category: 'Measurement & Data',
    duration: '4-Week Technical Track',
    format: 'Tagging Labs + Dashboards',
    headline: 'Measure Every Dollar From First Click to Closed Revenue',
    subheadline:
      'Eliminate broken UTM tags and conflicting platform numbers. Build clean GA4 event schemas, server-side Tag Manager containers, and decision-ready executive dashboards.',
    heroOutcome: 'Unify SEO, Google Ads, and Meta attribution into one reliable source of truth.',
    imageAlt: 'Architectural multi-touch attribution and event telemetry schematic',
    visualType: 'diagram',
    deliverableSummary: 'GA4 Event Taxonomy, Server-Side GTM Blueprint & Looker Studio Revenue Board',
    metrics: [
      { value: '100%', label: 'UTM Hygiene', context: 'Standardized cross-channel taxonomy' },
      { value: '0', label: 'Duplicate Events', context: 'Verified via GTM Preview & DebugView' },
      { value: '15 Min', label: 'Weekly Reporting', context: 'Automated Looker Studio executive view' },
    ],
    modules: [
      {
        number: '01.',
        title: 'GA4 Event Taxonomy & Key Event Design',
        summary: 'Define clean naming conventions for form submits, calendar bookings, scroll depth, and checkout steps.',
        deliverables: ['Tracking specification spreadsheet', 'DataLayer push templates'],
      },
      {
        number: '02.',
        title: 'Google Tag Manager & Server-Side Tagging',
        summary: 'Move critical pixels off the browser to improve page speed and resilience against ad-blockers.',
        deliverables: ['sGTM container setup guide', 'Consent Mode v2 implementation'],
      },
      {
        number: '03.',
        title: 'UTM Governance & Cross-Domain Tracking',
        summary: 'Ensure booking widgets, payment portals, and subdomains never break original traffic source attribution.',
        deliverables: ['Automated UTM builder sheet', 'Cross-domain linker verification'],
      },
      {
        number: '04.',
        title: 'Channel Blending & Cohort Dashboards',
        summary: 'Combine ad spend, organic sessions, and CRM pipeline into clear CAC, LTV, and payback views.',
        deliverables: ['Looker Studio dashboard template', 'Weekly pacing review cadence'],
      },
    ],
    caseStudy: {
      client: 'Northbound Logistics SaaS',
      sector: 'B2B Software',
      before: 'Marketing and sales reported 40% different lead counts due to unlinked booking subdomains.',
      intervention: 'Deployed unified DataLayer booking events, cross-domain GA4 tracking, and server-side conversion forwarding.',
      outcome: 'Achieved 99% parity between analytics and CRM, uncovering a high-converting SEO cluster that doubled expansion.',
    },
    faqs: [
      {
        question: 'Is this suitable if I already have GA4 installed?',
        answer: 'Yes. Default GA4 installations miss custom funnel steps and often double-count goals. We audit and clean up live properties step by step.',
      },
      {
        question: 'Will server-side tagging slow down my website?',
        answer: 'It actually speeds up your site by shifting heavy third-party JavaScript execution off the visitor’s browser.',
      },
    ],
  },
  {
    slug: 'email-automation',
    index: '06',
    name: 'Email & Lifecycle Automation',
    shortName: 'Email Automation',
    category: 'Retention & Nurture',
    duration: '4-Week Lifecycle Sprint',
    format: 'Flow Design + Copy Audits',
    headline: 'Convert Captured Leads Into Repeat Buyers on Autopilot',
    subheadline:
      'Capturing an email is only half the system. Design high-deliverability welcome sequences, behavioral triggers, and consultation follow-ups that land in the primary inbox.',
    heroOutcome: 'Turn 18–25% of non-ready leads into booked calls within 45 days.',
    imageAlt: 'Automated email nurture sequence and deliverability health diagram',
    visualType: 'diagram',
    deliverableSummary: 'SPF/DKIM/DMARC Setup, 5-Part Welcome Sequence & Re-Engagement Flows',
    metrics: [
      { value: '48%', label: 'Average Open Rate', context: 'On segmented behavioral sequences' },
      { value: '21%', label: 'Nurture-to-Call', context: 'Leads booking within 45 days' },
      { value: '99.2%', label: 'Inbox Placement', context: 'With full DMARC authentication' },
    ],
    modules: [
      {
        number: '01.',
        title: 'Domain Authentication & Deliverability',
        summary: 'Configure SPF, DKIM, DMARC, and warm-up schedules so your campaigns never hit spam folders.',
        deliverables: ['DNS authentication checklist', 'Bounce & engagement sunsetting rules'],
      },
      {
        number: '02.',
        title: 'Lead Magnet Delivery & Welcome Sequence',
        summary: 'Deliver promised resources instantly while guiding new subscribers toward a consultation booking.',
        deliverables: ['5-email authority welcome framework', 'Plain-text vs. designed templates'],
      },
      {
        number: '03.',
        title: 'Behavioral Triggers & Intent Tagging',
        summary: 'Send tailored case studies based on which service page or link a prospect engaged with.',
        deliverables: ['Click-based interest tagging logic', 'Consultation abandonment follow-up'],
      },
      {
        number: '04.',
        title: 'Retention Campaigns & List Hygiene',
        summary: 'Keep subscribers engaged with practical teardowns, seasonal offers, and automated pruning.',
        deliverables: ['Monthly editorial calendar', '90-day win-back automation'],
      },
    ],
    caseStudy: {
      client: 'Meridian Executive Coaching',
      sector: 'Professional Education',
      before: 'Collected 3,500 emails over two years with zero automated follow-up after initial download.',
      intervention: 'Authenticated sending domain, launched a 5-part diagnostic sequence, and added direct calendar links to every behavioral trigger.',
      outcome: 'Generated 26 booked consultations in the first 30 days strictly from existing email subscribers.',
    },
    faqs: [
      {
        question: 'Which email platforms work with these blueprints?',
        answer: 'Every automation map translates cleanly to Klaviyo, HubSpot, ActiveCampaign, ConvertKit, or Customer.io.',
      },
      {
        question: 'How do you keep emails out of the Promotions or Spam tab?',
        answer: 'Module one walks through DNS authentication, engagement-based sending segments, and clean formatting practices.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceProgram | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

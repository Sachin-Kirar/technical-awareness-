import { ArrowRight } from 'lucide-react';
import { SERVICES } from '../data/services';
import { MediaVisual } from './MediaVisual';
import { LeadCaptureSection } from './LeadCaptureSection';
import { BookingCalendar } from './BookingCalendar';

interface HomePageProps {
  onNavigate: (path: string, hash?: string) => void;
  prefilledLead: { name: string; email: string; serviceInterest: string } | null;
  onLeadCaptured: (lead: { name: string; email: string; serviceInterest: string }) => void;
}

export function HomePage({ onNavigate, prefilledLead, onLeadCaptured }: HomePageProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. Colored Royal Navy Flat Hero Header Band */}
      <section className="bg-[#103263] text-white border-b border-[#1D4785]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-semibold text-[#99C2F8]">
                  Technical Awareness · Practical Digital Marketing Academy &amp; Advisory
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold tracking-tight text-white leading-[1.08] text-balance">
                  Master Search, Paid Ads, and Funnels Built for Measurable Growth
                </h1>
                <p className="text-base sm:text-lg text-[#D6E6FA] leading-relaxed max-w-xl">
                  We train founders, marketers, and growth teams in technical SEO, Google Ads, Facebook Ads, marketing funnels, and server-side analytics—backed by live Google Meet consultations.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('booking-calendar')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#EAF2FC] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer min-h-[44px]"
                >
                  <span>Schedule Google Meet</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('services')}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#17427E] hover:bg-[#1E4F94] border border-[#2E62AD] rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer min-h-[44px]"
                >
                  Explore Service Programs
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-lg overflow-hidden border border-[#2E62AD] bg-[#0B2545]">
                <img
                  src="/src/assets/images/hero_technical_awareness_1795840641698.jpg"
                  alt="Technical Awareness instructors and strategists reviewing campaign ROI and organic search growth inside a daylight studio"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover aspect-[16/9] lg:aspect-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flat Ice-Blue 4-Column Proof Strip */}
      <section className="bg-[#EAF2FC] border-b border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#0B2545]">
              +142%
            </p>
            <p className="text-sm font-semibold text-[#103263] mt-1">Median Organic Traffic Lift</p>
            <p className="text-xs text-[#486581] mt-0.5">Measured 6 months post-SEO sprint</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#0B2545]">
              4.6x
            </p>
            <p className="text-sm font-semibold text-[#103263] mt-1">Blended Search &amp; Shopping ROAS</p>
            <p className="text-xs text-[#486581] mt-0.5">Across restructured Google Ads accounts</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#0B2545]">
              5.4%
            </p>
            <p className="text-sm font-semibold text-[#103263] mt-1">Funnel Opt-In Conversion Rate</p>
            <p className="text-xs text-[#486581] mt-0.5">Up from 1.9% pre-rebuild baseline</p>
          </div>
          <div>
            <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#0B2545]">
              30 Min
            </p>
            <p className="text-sm font-semibold text-[#103263] mt-1">Google Meet Strategy Audits</p>
            <p className="text-xs text-[#486581] mt-0.5">Instant booking &amp; rescheduling below</p>
          </div>
        </div>
      </section>

      {/* 2. Flat Asymmetric Bento Grid of All Dedicated Service Landing Pages */}
      <section id="services" className="py-16 md:py-24 bg-[#F4F8FE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                Dedicated Service Tracks · Full Curriculum &amp; Advisory
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B2545] text-balance">
                Every Channel Taught as an End-to-End Revenue System
              </h2>
            </div>
            <p className="text-sm text-[#355070] max-w-md">
              Select any program below to open its dedicated service landing page, curriculum breakdown, and case metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {SERVICES.map((service, idx) => {
              const spanClass =
                idx === 0 || idx === 3
                  ? 'md:col-span-4'
                  : idx === 1 || idx === 2
                  ? 'md:col-span-2'
                  : 'md:col-span-3';
              const isWide = idx === 0 || idx === 3;

              return (
                <article
                  key={service.slug}
                  className={`${spanClass} bg-white rounded-lg border border-[#C7DAF2] p-6 sm:p-7 flex flex-col justify-between gap-6 hover:border-[#1D4ED8] transition-colors duration-150`}
                >
                  <div className={isWide ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1' : 'space-y-5'}>
                    <div className={isWide ? 'lg:col-span-7 flex flex-col justify-between space-y-4' : 'space-y-3'}>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#486581]">
                          <span className="font-mono font-semibold text-[#0B2545]">{service.index}.</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.duration}</span>
                        </div>

                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B2545]">
                          {service.name}
                        </h3>

                        <p className="text-sm text-[#355070] leading-relaxed">
                          {service.subheadline}
                        </p>

                        <p className="text-xs font-semibold text-[#103263] pt-1">
                          Includes: {service.deliverableSummary}
                        </p>
                      </div>

                      {isWide && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#E1ECF9]">
                          {service.modules.slice(0, 2).map((mod) => (
                            <div key={mod.number} className="text-xs space-y-1">
                              <p className="font-semibold text-[#0B2545]">
                                <span className="font-mono text-[#1D4ED8] mr-1">{mod.number}</span>
                                {mod.title}
                              </p>
                              <p className="text-[#486581] leading-relaxed">{mod.deliverables[0]}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className={isWide ? 'lg:col-span-5 flex' : ''}>
                      <MediaVisual
                        src={service.image}
                        alt={service.imageAlt}
                        visualType={service.visualType}
                        slug={service.slug}
                        aspectClass={isWide ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]'}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E1ECF9] flex flex-wrap items-center justify-between gap-4">
                    <span className="font-mono text-xs font-semibold text-[#0B2545] tabular-nums">
                      {service.metrics[0].value} {service.metrics[0].label}
                    </span>

                    <a
                      href={`/services/${service.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/services/${service.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B2545] transition-colors py-1.5 whitespace-nowrap"
                    >
                      <span>Open {service.shortName} Page</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Proof of Impact & Mentorship Section */}
      <section id="case-results" className="py-16 md:py-24 bg-white border-t border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-14">
            <div className="lg:col-span-6">
              <MediaVisual
                src="/src/assets/images/mentorship_consultation_1795840643071.jpg"
                alt="Senior growth marketing mentor leading a one-on-one strategy session at Technical Awareness"
                visualType="photo"
                slug="mentorship"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold text-[#1D4ED8]">
                Proof &amp; Practitioner Mentorship
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0B2545] text-balance">
                Direct Feedback on Your Live Campaigns and Funnels
              </h2>
              <p className="text-base text-[#355070] leading-relaxed">
                Theory never fixed a broken ad account. Every consultation and cohort pairs structured architectural templates with real account reviews across Search Console, Google Ads, Meta Business Manager, and GA4.
              </p>

              <blockquote className="pt-4 border-t border-[#D6E4F5] space-y-3">
                <p className="text-base text-[#0B2545] leading-relaxed">
                  “Before working with Technical Awareness, we spent $8,400 a month on unsegmented Google Search terms and sent traffic to our homepage. Rebuilding our negative keyword lists and dedicated service funnel cut cost per qualified demo from $195 to $78 in 90 days.”
                </p>
                <footer className="text-xs text-[#486581]">
                  <span className="font-semibold text-[#0B2545]">Marcus Vance</span> · Director of Growth, Atlas Commercial HVAC
                </footer>
              </blockquote>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[SERVICES[0], SERVICES[2], SERVICES[3]].map((svc) => (
              <div
                key={svc.slug}
                className="rounded-lg border border-[#C7DAF2] bg-[#F4F8FE] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#486581]">
                    <span className="font-semibold text-[#0B2545]">{svc.caseStudy.client}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{svc.caseStudy.sector}</span>
                  </div>
                  <p className="text-sm text-[#355070] leading-relaxed">
                    <span className="font-semibold text-[#0B2545]">Before: </span>
                    {svc.caseStudy.before}
                  </p>
                  <p className="text-sm text-[#355070] leading-relaxed">
                    <span className="font-semibold text-[#0B2545]">Outcome: </span>
                    {svc.caseStudy.outcome}
                  </p>
                </div>

                <a
                  href={`/services/${svc.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/services/${svc.slug}`);
                  }}
                  className="text-sm font-semibold text-[#1D4ED8] hover:text-[#0B2545] inline-flex items-center gap-1.5 pt-2"
                >
                  <span>Read {svc.shortName} Breakdown</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Lead Capture Form */}
      <LeadCaptureSection onLeadCaptured={onLeadCaptured} />

      {/* 5. Automated Google Meet Consultation Calendar */}
      <BookingCalendar prefilledLead={prefilledLead} />
    </div>
  );
}

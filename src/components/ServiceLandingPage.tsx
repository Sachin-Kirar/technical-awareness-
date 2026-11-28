import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { SERVICES, type ServiceProgram } from '../data/services';
import { MediaVisual } from './MediaVisual';
import { LeadCaptureSection } from './LeadCaptureSection';
import { BookingCalendar } from './BookingCalendar';

interface ServiceLandingPageProps {
  service: ServiceProgram;
  onNavigate: (path: string, hash?: string) => void;
  prefilledLead: { name: string; email: string; serviceInterest: string } | null;
  onLeadCaptured: (lead: { name: string; email: string; serviceInterest: string }) => void;
}

export function ServiceLandingPage({
  service,
  onNavigate,
  prefilledLead,
  onLeadCaptured,
}: ServiceLandingPageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const scrollToCalendar = () => {
    const el = document.getElementById('booking-calendar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Flat Ice-Blue Service Switcher & Breadcrumb Bar */}
      <div className="bg-[#EAF2FC] border-b border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#355070]">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1 hover:text-[#0B2545] font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Programs</span>
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0B2545]">{service.shortName}</span>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            role="navigation"
            aria-label="Service landing pages"
          >
            {SERVICES.map((item) => {
              const active = item.slug === service.slug;
              return (
                <a
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/services/${item.slug}`);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-white text-[#103263] border border-[#C7DAF2] hover:border-[#1D4ED8]'
                  }`}
                >
                  {item.shortName}
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Colored Royal Navy Flat Service Hero Header */}
      <section className="bg-[#103263] text-white border-b border-[#1D4785]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#99C2F8]">
                  {service.index}. {service.category} · {service.duration} · {service.format}
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.25rem)] font-bold tracking-tight text-white leading-[1.1] text-balance">
                  {service.headline}
                </h1>
                <p className="text-base sm:text-lg text-[#D6E6FA] leading-relaxed">
                  {service.subheadline}
                </p>
                <p className="text-sm font-semibold text-white pt-1">
                  {service.heroOutcome}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={scrollToCalendar}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#EAF2FC] rounded-md transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>Schedule {service.shortName} Google Meet</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href="#lead-capture"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById('lead-capture');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#17427E] hover:bg-[#1E4F94] border border-[#2E62AD] rounded-md transition-colors min-h-[44px]"
                >
                  Download Syllabus &amp; Checklist
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <MediaVisual
                src={service.image}
                alt={service.imageAlt}
                visualType={service.visualType}
                slug={service.slug}
                aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Flat Ice-Blue Metrics Strip */}
      <section className="bg-[#EAF2FC] border-b border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {service.metrics.map((metric) => (
            <div key={metric.label}>
              <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#0B2545]">
                {metric.value}
              </p>
              <p className="text-sm font-semibold text-[#103263] mt-1">{metric.label}</p>
              <p className="text-xs text-[#486581] mt-0.5">{metric.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum & Implementation Blueprint */}
      <section className="py-16 md:py-20 bg-[#F4F8FE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 space-y-2">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Program Architecture · Hands-On Implementation
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2545]">
              What You Build Inside {service.shortName}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {service.modules.map((mod) => (
              <div
                key={mod.number}
                className="bg-white rounded-lg border border-[#C7DAF2] p-6 sm:p-7 space-y-4"
              >
                <div className="space-y-2">
                  <span className="font-mono text-sm font-semibold text-[#1D4ED8]">
                    {mod.number}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#0B2545]">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-[#355070] leading-relaxed">
                    {mod.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E1ECF9] space-y-1.5">
                  <p className="text-xs font-semibold text-[#103263]">Core Deliverables</p>
                  <ul className="space-y-1 text-sm text-[#355070]">
                    {mod.deliverables.map((deliv) => (
                      <li key={deliv}>• {deliv}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Study Proof + FAQ */}
      <section className="py-16 md:py-20 bg-white border-t border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Verified Case Study · {service.caseStudy.sector}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B2545]">
              {service.caseStudy.client}
            </h2>
            <div className="rounded-lg border border-[#C7DAF2] bg-[#F4F8FE] p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#486581]">Initial Bottleneck</p>
                <p className="text-sm text-[#0B2545] mt-1 leading-relaxed">{service.caseStudy.before}</p>
              </div>
              <div className="pt-3 border-t border-[#D6E4F5]">
                <p className="text-xs font-semibold text-[#486581]">Technical Intervention</p>
                <p className="text-sm text-[#0B2545] mt-1 leading-relaxed">{service.caseStudy.intervention}</p>
              </div>
              <div className="pt-3 border-t border-[#D6E4F5]">
                <p className="text-xs font-semibold text-[#1D4ED8]">Measured Outcome</p>
                <p className="text-sm font-semibold text-[#0B2545] mt-1 leading-relaxed">{service.caseStudy.outcome}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Program Questions
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B2545]">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-[#D6E4F5] border border-[#C7DAF2] rounded-lg bg-white">
              {service.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="p-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-display text-base font-semibold text-[#0B2545] cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#1D4ED8] shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-[#355070] leading-relaxed">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Service-Specific Lead Form & Automated Google Meet Calendar */}
      <LeadCaptureSection
        defaultServiceSlug={service.slug}
        sectionTitle={`Get the ${service.shortName} Implementation Checklist`}
        sectionSubtitle={`Enter your email to receive our ${service.shortName} audit sheets and templates, or schedule a 30-minute Google Meet consultation directly below.`}
        onLeadCaptured={onLeadCaptured}
      />

      <BookingCalendar
        defaultServiceSlug={service.slug}
        prefilledLead={prefilledLead}
      />
    </div>
  );
}

import { FormEvent, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SERVICES } from '../data/services';
import { validateLeadInput } from '../utils/scheduling';

interface LeadCaptureSectionProps {
  defaultServiceSlug?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
  onLeadCaptured?: (lead: { name: string; email: string; serviceInterest: string }) => void;
}

export function LeadCaptureSection({
  defaultServiceSlug = 'seo',
  sectionTitle = 'Get the 2026 Acquisition & Funnel Playbook',
  sectionSubtitle = 'Enter your email to receive our step-by-step audit templates for SEO, Google Ads, Meta Ads, and conversion funnels—plus immediate priority access to book a 1-on-1 Google Meet session.',
  onLeadCaptured,
}: LeadCaptureSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceInterest, setServiceInterest] = useState(defaultServiceSlug);
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<{
    name: string;
    email: string;
    serviceInterest: string;
  } | null>(null);

  useEffect(() => {
    setServiceInterest(defaultServiceSlug);
  }, [defaultServiceSlug]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateLeadInput({
      name,
      email,
      serviceInterest,
      website,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          serviceInterest,
          website: website.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setServerError(data.message || 'Unable to save your request right now.');
        }
        return;
      }

      const captured = {
        name: data.lead.name,
        email: data.lead.email,
        serviceInterest: data.lead.serviceInterest,
      };
      setSubmittedLead(captured);
      onLeadCaptured?.(captured);
    } catch {
      setServerError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToCalendar = () => {
    const el = document.getElementById('booking-calendar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="lead-capture"
      className="py-16 md:py-20 bg-[#EAF2FC] border-y border-[#C7DAF2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#1D4ED8]">
              Free Curriculum Blueprint · Immediate Delivery
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B2545] text-balance">
              {sectionTitle}
            </h2>
            <p className="text-base text-[#355070] leading-relaxed">
              {sectionSubtitle}
            </p>
            <div className="pt-3 border-t border-[#C7DAF2] space-y-2 text-sm text-[#1E3A5F]">
              <p>01. Technical SEO crawl checklist and topic cluster template</p>
              <p>02. Google Ads &amp; Meta Ads campaign structure benchmarks</p>
              <p>03. High-converting funnel wireframe &amp; Google Meet routing map</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-lg border border-[#C7DAF2] p-6 sm:p-8">
              {submittedLead ? (
                <div className="space-y-5" data-testid="lead-success-card">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-[#0B2545]">
                        Playbook Ready for {submittedLead.name}
                      </h3>
                      <p className="text-sm text-[#355070]">
                        We registered <span className="font-semibold text-[#0B2545]">{submittedLead.email}</span> and pre-filled your details in our Google Meet calendar below.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={scrollToCalendar}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors cursor-pointer min-h-[44px]"
                    >
                      <span>Schedule Your Google Meet Slot</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedLead(null);
                        setName('');
                        setEmail('');
                        setWebsite('');
                      }}
                      className="px-4 py-2.5 text-sm font-medium text-[#0B2545] hover:bg-[#F2F7FD] border border-[#C7DAF2] rounded-md transition-colors cursor-pointer min-h-[44px]"
                    >
                      Submit Another Email
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-name" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="lead-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px] ${
                          errors.name ? 'border-red-600' : 'border-[#C7DAF2]'
                        }`}
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lead-email" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="lead-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px] ${
                          errors.email ? 'border-red-600' : 'border-[#C7DAF2]'
                        }`}
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="lead-interest" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                        Primary Program Focus
                      </label>
                      <select
                        id="lead-interest"
                        name="serviceInterest"
                        value={serviceInterest}
                        onChange={(e) => setServiceInterest(e.target.value)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px] ${
                          errors.serviceInterest ? 'border-red-600' : 'border-[#C7DAF2]'
                        }`}
                      >
                        {SERVICES.map((service) => (
                          <option key={service.slug} value={service.slug}>
                            {service.name}
                          </option>
                        ))}
                      </select>
                      {errors.serviceInterest && (
                        <p role="alert" className="mt-1.5 text-xs text-red-700 font-medium">
                          {errors.serviceInterest}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="lead-website" className="block text-sm font-medium text-[#0B2545] mb-1.5">
                        Website URL (Optional)
                      </label>
                      <input
                        id="lead-website"
                        name="website"
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://yourdomain.com"
                        className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#C7DAF2] bg-white text-[#0B2545] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] min-h-[44px]"
                      />
                    </div>
                  </div>

                  {serverError && (
                    <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                      {serverError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
                    >
                      <span>{submitting ? 'Sending Blueprint...' : 'Send Playbook & Continue'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="text-xs text-[#486581]">
                      Zero spam · Unsubscribe in one click
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

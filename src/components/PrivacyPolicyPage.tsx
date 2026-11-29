import { ArrowLeft, CalendarCheck2, Lock, Mail, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const POLICY_SECTIONS = [
  {
    id: 'information-collected',
    number: '01',
    title: 'Information We Collect',
    paragraphs: [
      'When you interact with Technical Awareness—such as requesting a digital growth playbook or scheduling a 30-minute strategy consultation—we collect only the details you voluntarily enter into our forms.',
    ],
    bullets: [
      'Lead & Playbook Forms: Your full name, email address, primary marketing topic of interest (SEO, Google Ads, Meta Ads, Marketing Funnels, Analytics, or Email Automation), and optional website URL.',
      'Consultation Booking Forms: Your name, email address, optional phone number, preferred consultation topic, selected date and time slot, timezone, and optional audit notes.',
      'Server Availability Checks: Non-personal slot occupancy metadata so double-bookings are prevented across visitors.',
    ],
  },
  {
    id: 'google-workspace-data',
    number: '02',
    title: 'Google Calendar, Google Meet & Gmail Integration',
    paragraphs: [
      'Technical Awareness offers an optional "Sign in with Google" integration powered by Google Identity / Firebase Authentication so you can create or reschedule a Google Calendar event with an automated Google Meet room and send confirmation details via Gmail.',
      'Technical Awareness adheres strictly to the Google API Services User Data Policy, including the Limited Use requirements. Google user data is used exclusively to perform the calendar scheduling and confirmation email actions you explicitly initiate.',
    ],
    bullets: [
      'Scoped Permissions: We only request access to create or update Google Calendar events (calendar.events) and send confirmation emails on your behalf (gmail.send). We do not read your inbox or browse unrelated Drive files.',
      'Explicit Confirmation Before Action: Every Google Calendar event creation, reschedule update, or Gmail confirmation requires your explicit confirmation inside an on-screen confirmation dialog before any request is sent.',
      'In-Memory Token Handling: OAuth access tokens are stored strictly in browser memory for your active session and are never written to localStorage, sessionStorage, or server logs. Signing out clears the token immediately.',
      'Zero Advertising or AI Training Use: Google Workspace data and tokens are never sold, transferred to ad networks, or used to train generalized machine learning models.',
    ],
  },
  {
    id: 'how-we-use-data',
    number: '03',
    title: 'How We Use Your Information',
    paragraphs: [
      'Your contact and booking information is used solely to deliver the educational programs, strategy audits, and consultation sessions you request.',
    ],
    bullets: [
      'Deliver requested marketing playbooks and curriculum outlines for SEO, paid search, paid social, and conversion funnels.',
      'Reserve, confirm, and reschedule consultation time slots accurately across your selected timezone.',
      'Prepare tailored audit notes when you optionally share your website URL or campaign goals ahead of a call.',
    ],
  },
  {
    id: 'storage-and-retention',
    number: '04',
    title: 'Data Storage, Security & Retention',
    paragraphs: [
      'Lead profiles and confirmed consultation schedules are stored securely on our application server solely to manage program inquiries and prevent calendar slot conflicts.',
      'We do not sell, rent, or trade visitor email addresses or phone numbers to third-party brokers, telemarketers, or external ad networks. Records are retained only as long as needed to coordinate your consultation or provide requested educational materials.',
    ],
    bullets: [],
  },
  {
    id: 'cookies-and-local-state',
    number: '05',
    title: 'Cookies & Browser Storage',
    paragraphs: [
      'Technical Awareness does not deploy invasive third-party advertising trackers or retargeting pixels on this site. Essential browser session mechanisms are used only as needed by Google Sign-In popups to complete secure authentication.',
    ],
    bullets: [],
  },
  {
    id: 'your-rights',
    number: '06',
    title: 'Your Rights & Data Deletion Requests',
    paragraphs: [
      'You may request access to, correction of, or permanent deletion of any lead profile or consultation booking record held by Technical Awareness at any time. You can also revoke Google Calendar or Gmail access directly from your Google Account Security settings (myaccount.google.com/permissions).',
    ],
    bullets: [],
  },
  {
    id: 'contact',
    number: '07',
    title: 'Privacy Contact Information',
    paragraphs: [
      'If you have questions about this Privacy Policy, want to update or remove your booking details, or need assistance with Google Workspace permissions, please contact us directly:',
    ],
    bullets: [
      'Organization: Technical Awareness',
      'Privacy Contact Email: sachinubitechsolutions03@gmail.com',
    ],
  },
] as const;

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* Flat Ice-Blue Breadcrumb Bar */}
      <div className="bg-[#EAF2FC] border-b border-[#C7DAF2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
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
              <span>Back to Home</span>
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0B2545]">Privacy Policy</span>
          </div>

          <span className="font-mono text-xs text-[#1D4ED8] font-medium">
            Last Updated: November 28, 2026
          </span>
        </div>
      </div>

      {/* Colored Royal Navy Flat Page Header */}
      <section className="bg-[#103263] text-white border-b border-[#1D4785]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#99C2F8]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Legal &amp; Data Protection · Technical Awareness</span>
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-white leading-[1.1]">
              Privacy Policy
            </h1>
            <p className="text-base sm:text-lg text-[#D6E6FA] leading-relaxed">
              Clear commitments on how Technical Awareness collects, uses, and protects your contact details, consultation bookings, and optional Google Calendar, Meet, and Gmail permissions.
            </p>
          </div>
        </div>
      </section>

      {/* Flat Two-Column Policy Body */}
      <section className="bg-[#F4F8FE] py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Index & Privacy Actions Rail */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white border border-[#C7DAF2] rounded-xl p-6 space-y-4">
                <h2 className="font-display text-sm font-bold text-[#0B2545]">
                  Policy Contents
                </h2>
                <nav aria-label="Privacy policy sections" className="space-y-1.5">
                  {POLICY_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className="w-full text-left px-3 py-2 rounded-md text-xs sm:text-sm font-medium text-[#355070] hover:bg-[#EAF2FC] hover:text-[#0B2545] transition-colors flex items-center gap-2.5 cursor-pointer"
                    >
                      <span className="font-mono text-xs text-[#1D4ED8] font-semibold">
                        {sec.number}
                      </span>
                      <span>{sec.title}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="bg-[#EAF2FC] border border-[#C7DAF2] rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-md bg-white border border-[#C7DAF2] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="font-display text-sm font-bold text-[#0B2545]">
                      Questions or Deletion Requests
                    </h2>
                    <p className="text-xs text-[#355070] leading-relaxed">
                      Reach out directly to review, update, or delete any stored lead or consultation record.
                    </p>
                  </div>
                </div>

                <a
                  href="mailto:sachinubitechsolutions03@gmail.com?subject=Technical%20Awareness%20Privacy%20Inquiry"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] hover:underline break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>sachinubitechsolutions03@gmail.com</span>
                </a>

                <div className="pt-2 border-t border-[#C7DAF2]">
                  <button
                    type="button"
                    onClick={() => onNavigate('/', 'booking-calendar')}
                    className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                    <span>Go to Consultation Calendar</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Policy Document Cards */}
            <div className="lg:col-span-8 space-y-6">
              {POLICY_SECTIONS.map((sec) => (
                <article
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-24 bg-white border border-[#C7DAF2] rounded-xl p-6 sm:p-8 space-y-4"
                >
                  <div className="flex items-baseline gap-3 border-b border-[#EAF2FC] pb-3">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] bg-[#EAF2FC] px-2.5 py-1 rounded">
                      {sec.number}
                    </span>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B2545]">
                      {sec.title}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm sm:text-base text-[#355070] leading-relaxed">
                    {sec.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>

                  {sec.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-1">
                      {sec.bullets.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#1E3A5F] leading-relaxed bg-[#F4F8FE] border border-[#DCE8F8] rounded-lg px-4 py-3"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1D4ED8] shrink-0" aria-hidden="true" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

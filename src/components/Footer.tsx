import { SERVICES } from '../data/services';

interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0B2545] text-[#CFE0F5] border-t border-[#1A3E72]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-display text-lg font-bold tracking-tight text-white inline-block"
            >
              Technical Awareness
            </a>
            <p className="text-sm text-[#AFC8EA] max-w-sm leading-relaxed">
              Practical training and advisory in search engine optimization, Google Ads, Meta Ads, conversion funnels, and revenue analytics.
            </p>
            <p className="text-xs text-[#93B4E0]">
              Google Meet consultations Monday–Friday · 30-Minute Strategy Sessions
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Service Programs</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <a
                    href={`/services/${service.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/services/${service.slug}`);
                    }}
                    className="text-[#AFC8EA] hover:text-white transition-colors duration-150"
                  >
                    {service.shortName}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Consultations &amp; Guides</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/#lead-capture"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'lead-capture');
                  }}
                  className="text-[#AFC8EA] hover:text-white transition-colors duration-150"
                >
                  Download 2026 Growth Playbook
                </a>
              </li>
              <li>
                <a
                  href="/#booking-calendar"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'booking-calendar');
                  }}
                  className="text-[#AFC8EA] hover:text-white transition-colors duration-150"
                >
                  Google Meet Consultation Calendar
                </a>
              </li>
              <li>
                <a
                  href="/#case-results"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', 'case-results');
                  }}
                  className="text-[#AFC8EA] hover:text-white transition-colors duration-150"
                >
                  Student &amp; Client Outcomes
                </a>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/privacy-policy');
                  }}
                  className="text-[#AFC8EA] hover:text-white transition-colors duration-150"
                >
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1A3E72] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#93B4E0]">
          <span>© {new Date().getFullYear()} Technical Awareness. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="text-[#CFE0F5] hover:text-white underline underline-offset-4 transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <span>SEO · Google Ads · Facebook Ads · Marketing Funnels · Analytics</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

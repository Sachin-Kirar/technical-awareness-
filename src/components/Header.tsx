import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SERVICES } from '../data/services';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string, hash?: string) => {
    setMobileOpen(false);
    onNavigate(path, hash);
  };

  const navItems = [
    { label: 'Programs', path: '/', hash: 'services' },
    { label: 'SEO', path: '/services/seo' },
    { label: 'Google Ads', path: '/services/google-ads' },
    { label: 'Meta Ads', path: '/services/facebook-ads' },
    { label: 'Funnels', path: '/services/marketing-funnels' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B2545] text-white border-b border-[#1A3E72]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Technical Awareness
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CFE0F5]"
        >
          {navItems.map((item) => {
            const isActive = item.path !== '/' && currentPath === item.path;
            return (
              <a
                key={item.label}
                href={item.hash ? `${item.path}#${item.hash}` : item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path, item.hash);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  isActive
                    ? 'border-white text-white font-semibold'
                    : 'border-transparent hover:text-white hover:border-[#6BA3EB]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleLinkClick(
                currentPath.startsWith('/services/') ? currentPath : '/',
                'booking-calendar',
              )
            }
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#EAF2FC] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Book Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#29518A] text-white hover:bg-[#133666] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1A3E72] bg-[#0F2E59] px-4 py-4 space-y-2">
          <div className="text-xs font-medium text-[#9FC2F0] px-2 pb-1">Service Landing Pages</div>
          {SERVICES.map((service) => (
            <a
              key={service.slug}
              href={`/services/${service.slug}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(`/services/${service.slug}`);
              }}
              className={`block px-3 py-2.5 rounded-md text-sm font-medium min-h-[44px] flex items-center justify-between ${
                currentPath === `/services/${service.slug}`
                  ? 'bg-[#1B4785] text-white font-semibold'
                  : 'text-[#DCE9FA] hover:bg-[#163D73]'
              }`}
            >
              <span>{service.index}. {service.shortName}</span>
              <span className="text-xs text-[#9FC2F0]">{service.category}</span>
            </a>
          ))}
          <div className="pt-2 border-t border-[#1A3E72] flex flex-col gap-2">
            <a
              href="/#lead-capture"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/', 'lead-capture');
              }}
              className="block px-3 py-2.5 rounded-md text-sm font-medium text-[#DCE9FA] hover:bg-[#163D73] min-h-[44px] flex items-center"
            >
              Request Growth Playbook
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/privacy-policy');
              }}
              className={`block px-3 py-2.5 rounded-md text-sm font-medium min-h-[44px] flex items-center ${
                currentPath === '/privacy-policy'
                  ? 'bg-[#1B4785] text-white font-semibold'
                  : 'text-[#DCE9FA] hover:bg-[#163D73]'
              }`}
            >
              Privacy Policy
            </a>
            <button
              type="button"
              onClick={() =>
                handleLinkClick(
                  currentPath.startsWith('/services/') ? currentPath : '/',
                  'booking-calendar',
                )
              }
              className="w-full py-3 px-4 text-sm font-semibold text-[#0B2545] bg-white hover:bg-[#EAF2FC] rounded-md min-h-[44px] cursor-pointer"
            >
              Book Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ServiceLandingPage } from './components/ServiceLandingPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { getServiceBySlug } from './data/services';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [prefilledLead, setPrefilledLead] = useState<{
    name: string;
    email: string;
    serviceInterest: string;
  } | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string, hash?: string) => {
    const targetUrl = hash ? `${path}#${hash}` : path;
    if (window.location.pathname + window.location.hash !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    setCurrentPath(path);

    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  // Resolve dedicated service landing page route: /services/:slug or /privacy-policy
  const serviceMatch = /^\/services\/([a-z0-9-]+)\/?$/.exec(currentPath);
  const activeService = serviceMatch ? getServiceBySlug(serviceMatch[1]) : undefined;
  const isPrivacyPolicy = /^\/privacy-policy\/?$/i.test(currentPath);

  useEffect(() => {
    if (isPrivacyPolicy) {
      document.title = 'Privacy Policy — Technical Awareness';
    } else if (activeService) {
      document.title = `${activeService.shortName} — Technical Awareness`;
    } else {
      document.title = 'Technical Awareness — SEO, Paid Ads & Marketing Funnel Academy';
    }
  }, [activeService, isPrivacyPolicy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FE] text-[#0B2545]">
      <Header currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {isPrivacyPolicy ? (
          <PrivacyPolicyPage onNavigate={navigate} />
        ) : activeService ? (
          <ServiceLandingPage
            service={activeService}
            onNavigate={navigate}
            prefilledLead={prefilledLead}
            onLeadCaptured={setPrefilledLead}
          />
        ) : (
          <HomePage
            onNavigate={navigate}
            prefilledLead={prefilledLead}
            onLeadCaptured={setPrefilledLead}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}

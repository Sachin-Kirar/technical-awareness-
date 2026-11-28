import { useState } from 'react';
import { BarChart3, MailCheck } from 'lucide-react';

interface MediaVisualProps {
  src?: string;
  alt: string;
  visualType: 'photo' | 'diagram';
  slug: string;
  aspectClass?: string;
  priority?: boolean;
}

export function MediaVisual({
  src,
  alt,
  visualType,
  slug,
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: MediaVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (visualType === 'diagram' || !src || imgError) {
    const isAnalytics = slug === 'analytics-attribution';
    return (
      <div
        className={`${aspectClass} w-full rounded-lg border border-[#C7DAF2] bg-[#EAF2FC] overflow-hidden flex flex-col justify-between p-6 text-[#0B2545]`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center justify-between text-xs text-[#355070]">
          <span className="font-semibold text-[#0B2545]">
            {isAnalytics ? 'Attribution Architecture' : 'Lifecycle Automation Map'}
          </span>
          <span className="font-mono tabular-nums">
            {isAnalytics ? 'GA4 + sGTM' : 'SPF / DKIM / DMARC'}
          </span>
        </div>

        <svg
          viewBox="0 0 400 200"
          className="w-full h-auto my-2"
          aria-hidden="true"
        >
          {isAnalytics ? (
            <>
              <rect x="16" y="28" width="96" height="44" rx="6" fill="#FFFFFF" stroke="#9EC0EC" strokeWidth="1.5" />
              <text x="64" y="54" textAnchor="middle" fill="#0B2545" fontSize="11" fontWeight="600">Search &amp; Ads</text>

              <rect x="16" y="118" width="96" height="44" rx="6" fill="#FFFFFF" stroke="#9EC0EC" strokeWidth="1.5" />
              <text x="64" y="144" textAnchor="middle" fill="#0B2545" fontSize="11" fontWeight="600">Landing Funnel</text>

              <path d="M112 50 L158 94" stroke="#1D4ED8" strokeWidth="1.75" fill="none" />
              <path d="M112 140 L158 98" stroke="#1D4ED8" strokeWidth="1.75" fill="none" />

              <rect x="158" y="68" width="104" height="56" rx="6" fill="#1D4ED8" />
              <text x="210" y="94" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">Server GTM</text>
              <text x="210" y="110" textAnchor="middle" fill="#DBEAFE" fontSize="9.5">Event Deduplication</text>

              <path d="M262 96 L296 96" stroke="#1D4ED8" strokeWidth="1.75" fill="none" />

              <rect x="296" y="56" width="88" height="80" rx="6" fill="#FFFFFF" stroke="#9EC0EC" strokeWidth="1.5" />
              <text x="340" y="84" textAnchor="middle" fill="#0B2545" fontSize="11" fontWeight="600">Revenue</text>
              <text x="340" y="102" textAnchor="middle" fill="#1D4ED8" fontSize="13" fontWeight="700">99% Match</text>
              <text x="340" y="120" textAnchor="middle" fill="#486581" fontSize="9.5">CRM + GA4 Sync</text>
            </>
          ) : (
            <>
              <rect x="16" y="72" width="84" height="52" rx="6" fill="#FFFFFF" stroke="#9EC0EC" strokeWidth="1.5" />
              <text x="58" y="96" textAnchor="middle" fill="#0B2545" fontSize="11" fontWeight="600">Lead Form</text>
              <text x="58" y="111" textAnchor="middle" fill="#486581" fontSize="9.5">Email Capture</text>

              <path d="M100 98 L136 98" stroke="#1D4ED8" strokeWidth="1.75" />

              <rect x="136" y="72" width="108" height="52" rx="6" fill="#FFFFFF" stroke="#9EC0EC" strokeWidth="1.5" />
              <text x="190" y="96" textAnchor="middle" fill="#0B2545" fontSize="11" fontWeight="600">5-Step Nurture</text>
              <text x="190" y="111" textAnchor="middle" fill="#486581" fontSize="9.5">Intent Tagging</text>

              <path d="M244 98 L280 98" stroke="#1D4ED8" strokeWidth="1.75" />

              <rect x="280" y="64" width="104" height="68" rx="6" fill="#1D4ED8" />
              <text x="332" y="94" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">Booked Call</text>
              <text x="332" y="112" textAnchor="middle" fill="#DBEAFE" fontSize="10">21% Conversion</text>
            </>
          )}
        </svg>

        <div className="flex items-center gap-2 text-xs text-[#355070]">
          {isAnalytics ? (
            <BarChart3 className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
          ) : (
            <MailCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
          )}
          <span>{alt}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full rounded-lg overflow-hidden bg-[#EAF2FC] border border-[#C7DAF2]`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="eager"
        decoding={priority ? 'sync' : 'async'}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

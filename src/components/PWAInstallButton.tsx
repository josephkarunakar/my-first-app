import React from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

export const PWAInstallButton: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  const { isInstalled, isIOS, canInstallNatively, showIOSGuide, setShowIOSGuide, promptInstall } =
    usePWAInstall();
  const { t } = useLanguage();

  if (isInstalled) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => void promptInstall()}
        className={`h-9 px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
          variant === 'dark'
            ? 'bg-[#059669] hover:bg-[#047857] text-white'
            : 'bg-[#0B192C] hover:bg-[#162B47] text-white'
        }`}
        title="Install Bharat AutoPool app for offline access"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{t('installApp')}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm bg-white text-[#0F172A] border border-[#E2E8F0] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 id="pwa-guide-title" className="text-base font-extrabold text-[#0B192C]">
                  Install Bharat AutoPool
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Add to your home screen for instant launch and offline pool viewing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="p-1 rounded-lg text-[#64748B] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-[#334155] space-y-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0B192C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon <Share className="inline w-3.5 h-3.5 text-[#059669]" /> in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0B192C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>Scroll and tap <strong>Add to Home Screen</strong>.</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#0B192C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>Tap <strong>Add</strong> to install Bharat AutoPool.</span>
                </li>
              </ol>
            ) : (
              <div className="text-xs text-[#334155] space-y-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 leading-relaxed">
                {canInstallNatively ? (
                  <p>Click Install to add Bharat AutoPool directly to your device.</p>
                ) : (
                  <p>
                    Open your browser menu (<strong>⋮</strong>) and choose{' '}
                    <strong>Install Bharat AutoPool</strong> or <strong>Add to Home Screen</strong>.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full h-10 bg-[#0B192C] text-white text-xs font-bold rounded-lg hover:bg-[#162B47] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

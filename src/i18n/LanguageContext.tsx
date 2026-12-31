import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'hi' | 'te';

interface TranslationDict {
  navDiscover: string;
  navConfigurator: string;
  navMakes: string;
  navBookings: string;
  joinActivePool: string;
  heroBadgeEscrow: string;
  heroBadgeDealers: string;
  heroBadgeToken: string;
  heroTitle: string;
  heroSubtitle: string;
  cityLabel: string;
  viewCityDealers: string;
  referAndEarn: string;
  bulkInquiry: string;
  buyerStorefront: string;
  adminPortal: string;
  dealerPortal: string;
  signIn: string;
  savedPools: string;
  compareVehicles: string;
  inspectPoolCta: string;
  joinWaitlistCta: string;
  filterAll: string;
  searchPlaceholder: string;
  mobilePools: string;
  mobileConfigure: string;
  mobileDealers: string;
  mobileBookings: string;
  installApp: string;
  offlineBanner: string;
  backOnlineBanner: string;
}

const TRANSLATIONS: Record<AppLanguage, TranslationDict> = {
  en: {
    navDiscover: 'Discover Pools',
    navConfigurator: 'Pool Configurator',
    navMakes: 'Makes & Dealers',
    navBookings: 'My Bookings',
    joinActivePool: 'Join Active Pool',
    heroBadgeEscrow: 'SEBI-Compliant Escrow Protection',
    heroBadgeDealers: '42 Authorized OEM Dealers',
    heroBadgeToken: '₹5,000 Refundable Token',
    heroTitle: 'Unlock Fleet-Level Pricing on Your Next Car',
    heroSubtitle:
      'Pool your purchase with verified buyers in your city to unlock institutional ex-showroom rebates, fleet insurance rates, and priority VIN allocation.',
    cityLabel: 'Registration & Delivery City',
    viewCityDealers: 'View {city} Dealers',
    referAndEarn: 'Refer & Earn',
    bulkInquiry: 'Bulk / Society Inquiry',
    buyerStorefront: 'Bharat AutoPool · Buyer Storefront',
    adminPortal: 'Admin Portal',
    dealerPortal: 'Dealer Portal',
    signIn: 'Sign In',
    savedPools: 'Saved',
    compareVehicles: 'Compare',
    inspectPoolCta: 'Configure & Lock Slot',
    joinWaitlistCta: 'Join Priority Waitlist',
    filterAll: 'All',
    searchPlaceholder: 'Search model, brand or city...',
    mobilePools: 'Pools',
    mobileConfigure: 'Configure',
    mobileDealers: 'Dealers',
    mobileBookings: 'Bookings',
    installApp: 'Install App',
    offlineBanner: 'You are offline. Viewing cached pool prices and saved bookings.',
    backOnlineBanner: 'Back online. Syncing live dealer quotes and updates.',
  },
  hi: {
    navDiscover: 'पूल खोजें',
    navConfigurator: 'पूल कॉन्फ़िगरेटर',
    navMakes: 'ब्रांड और डीलर',
    navBookings: 'मेरी बुकिंग',
    joinActivePool: 'एक्टिव पूल जॉइन करें',
    heroBadgeEscrow: 'SEBI-अनुपालित एस्क्रो सुरक्षा',
    heroBadgeDealers: '42 अधिकृत OEM डीलर',
    heroBadgeToken: '₹5,000 रिफंडेबल टोकन',
    heroTitle: 'अपनी नई कार पर पाएं फ्लीट-लेवल डिस्काउंट',
    heroSubtitle:
      'अपने शहर के सत्यापित खरीदारों के साथ मिलकर एक्स-शोरूम छूट, कम बीमा दरें और प्राथमिकता VIN आवंटन अनलॉक करें।',
    cityLabel: 'पंजीकरण और डिलीवरी शहर',
    viewCityDealers: '{city} डीलर देखें',
    referAndEarn: 'रेफर और कमाएं',
    bulkInquiry: 'कॉर्पोरेट / सोसाइटी पूछताछ',
    buyerStorefront: 'भारत ऑटोपूल · खरीदार स्टोरफ्रंट',
    adminPortal: 'एडमिन पोर्टल',
    dealerPortal: 'डीलर पोर्टल',
    signIn: 'साइन इन',
    savedPools: 'सेव किए गए',
    compareVehicles: 'तुलना करें',
    inspectPoolCta: 'कॉन्फ़िगर और स्लॉट लॉक करें',
    joinWaitlistCta: 'वेटलिस्ट से जुड़ें',
    filterAll: 'सभी',
    searchPlaceholder: 'मॉडल, ब्रांड या शहर खोजें...',
    mobilePools: 'पूल',
    mobileConfigure: 'कॉन्फ़िगर',
    mobileDealers: 'डीलर',
    mobileBookings: 'बुकिंग',
    installApp: 'ऐप इंस्टॉल करें',
    offlineBanner: 'आप ऑफ़लाइन हैं। कैश की गई पूल कीमतें और बुकिंग दिखाई जा रही हैं।',
    backOnlineBanner: 'ऑनलाइन वापस आ गए हैं। लाइव डीलर कोट्स सिंक हो रहे हैं।',
  },
  te: {
    navDiscover: 'పూల్స్ చూడండి',
    navConfigurator: 'పూల్ కాన్ఫిగరేటర్',
    navMakes: 'బ్రాండ్స్ & డీలర్లు',
    navBookings: 'నా బుకింగ్స్',
    joinActivePool: 'యాక్టివ్ పూల్‌లో చేరండి',
    heroBadgeEscrow: 'SEBI-ప్రమాణిక ఎస్క్రో భద్రత',
    heroBadgeDealers: '42 అధీకృత OEM డీలర్లు',
    heroBadgeToken: '₹5,000 రిఫండబుల్ టోకెన్',
    heroTitle: 'మీ కొత్త కారుపై ఫ్లీట్-స్థాయి ధరలను పొందండి',
    heroSubtitle:
      'మీ నగరంలోని ధృవీకరించబడిన కొనుగోలుదారులతో కలిసి ఎక్స్-షోరూమ్ తగ్గింపులు, ఇన్సూరెన్స్ ఆదా మరియు ప్రాధాన్య VIN కేటాయింపు పొందండి.',
    cityLabel: 'రిజిస్ట్రేషన్ & డెలివరీ నగరం',
    viewCityDealers: '{city} డీలర్లను చూడండి',
    referAndEarn: 'రెఫర్ & సంపాదించండి',
    bulkInquiry: 'కార్పొరేట్ / సొసైటీ విచారణ',
    buyerStorefront: 'భారత్ ఆటోపూల్ · బయ్యర్ స్టోర్‌ఫ్రంట్',
    adminPortal: 'అడ్మిన్ పోర్టల్',
    dealerPortal: 'డీలర్ పోర్టల్',
    signIn: 'సైన్ ఇన్',
    savedPools: 'సేవ్ చేసినవి',
    compareVehicles: 'పోల్చండి',
    inspectPoolCta: 'స్లాట్ లాక్ చేయండి',
    joinWaitlistCta: 'వెయిట్‌లిస్ట్‌లో చేరండి',
    filterAll: 'అన్నీ',
    searchPlaceholder: 'మోడల్, బ్రాండ్ లేదా నగరం వెతకండి...',
    mobilePools: 'పూల్స్',
    mobileConfigure: 'కాన్ఫిగర్',
    mobileDealers: 'డీలర్లు',
    mobileBookings: 'బుకింగ్స్',
    installApp: 'యాప్ ఇన్‌స్టాల్',
    offlineBanner: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. సేవ్ చేసిన పూల్ ధరలు కనిపిస్తున్నాయి.',
    backOnlineBanner: 'మళ్లీ ఆన్‌లైన్‌లోకి వచ్చారు. లైవ్ కోట్స్ సింక్ అవుతున్నాయి.',
  },
};

const LANG_STORAGE_KEY = 'bharat_autopool_lang_v1';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: keyof TranslationDict, vars?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'hi' || saved === 'te' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  const t = useCallback(
    (key: keyof TranslationDict, vars?: Record<string, string>) => {
      let str = TRANSLATIONS[language][key] || TRANSLATIONS.en[key] || String(key);
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          str = str.replace(`{${k}}`, v);
        });
      }
      return str;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

export const LanguageSwitcher: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  const { language, setLanguage } = useLanguage();
  const options: { id: AppLanguage; label: string; title: string }[] = [
    { id: 'en', label: 'EN', title: 'English' },
    { id: 'hi', label: 'हिं', title: 'Hindi' },
    { id: 'te', label: 'తె', title: 'Telugu' },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-md p-0.5 text-[11px] font-bold ${
        variant === 'dark'
          ? 'bg-white/10 border border-white/15'
          : 'bg-[#F1F5F9] border border-[#E2E8F0]'
      }`}
      role="group"
      aria-label="Select Language"
    >
      {options.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            onClick={() => setLanguage(opt.id)}
            className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? variant === 'dark'
                  ? 'bg-[#059669] text-white'
                  : 'bg-[#0B192C] text-white'
                : variant === 'dark'
                ? 'text-slate-300 hover:text-white'
                : 'text-[#64748B] hover:text-[#0B192C]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

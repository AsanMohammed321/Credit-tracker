import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { Language, ShopProfile } from '../types';
import type { TranslationDictionary } from '../i18n/translations';

interface SettingsViewProps {
  shop: ShopProfile | null;
  language: Language;
  t: TranslationDictionary;
  onSaveShop: (payload: Partial<ShopProfile>) => Promise<void>;
}

export function SettingsView({ shop, language, t, onSaveShop }: SettingsViewProps) {
  const [shopName, setShopName] = useState(shop?.shop_name ?? '');
  const [ownerName, setOwnerName] = useState(shop?.owner_name ?? '');
  const [phone, setPhone] = useState(shop?.phone ?? '');
  const [email, setEmail] = useState(shop?.email ?? '');
  const [upiId, setUpiId] = useState(shop?.upi_id ?? '');
  const [prefLang, setPrefLang] = useState<Language>(language);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await onSaveShop({
        shop_name: shopName,
        owner_name: ownerName,
        phone,
        email,
        upi_id: upiId,
        preferred_language: prefLang,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="bg-[#111d30] border border-slate-700/70 rounded-xl p-6 shadow-[0_6px_24px_rgba(2,6,23,0.45)]">
        <div className="border-b border-slate-700/80 pb-4 mb-6">
          <h2 className="text-base font-semibold text-slate-100">{t.settingsTitle}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{t.settingsSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.shopNameLabel}</label>
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.ownerNameLabel}</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.phoneNumber}</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.emailAddress}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">{t.upiIdLabel}</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#0a121e] border border-slate-700 rounded-lg text-sm font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/25 focus:border-teal-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {t.preferredLanguageLabel}
            </label>
            <div className="inline-flex items-center gap-1 p-1 bg-[#0a121e] border border-slate-700/80 rounded-lg">
              <button
                type="button"
                onClick={() => setPrefLang('en')}
                className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
                  prefLang === 'en' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.englishLabel}
              </button>
              <button
                type="button"
                onClick={() => setPrefLang('ta')}
                className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
                  prefLang === 'ta' ? 'bg-teal-500 text-slate-950 font-semibold shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.tamilLabel}
              </button>
            </div>
          </div>

          <div className="pt-3 flex items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {saving ? '...' : t.saveSettings}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <Check className="w-4 h-4" />
                <span>Saved</span>
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

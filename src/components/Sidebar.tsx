import React from 'react';
import { LayoutGrid, ShieldAlert, Keyboard, Monitor, Sliders, FileCode2 } from 'lucide-react';
import { useLanguage, Lang } from '../i18n';

export type NavTab = 'gaps' | 'rules' | 'keybindings' | 'workspaces' | 'general' | 'raw';

const FlagTR: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 20 14" className={className} preserveAspectRatio="xMidYMid meet">
    <rect width="20" height="14" fill="#E30A17" />
    <circle cx="7.5" cy="7" r="3.6" fill="#fff" />
    <circle cx="8.9" cy="7" r="2.9" fill="#E30A17" />
    <polygon
      fill="#fff"
      points="13.5,4.8 14.02,6.29 15.59,6.32 14.34,7.27 14.79,8.78 13.5,7.88 12.21,8.78 12.66,7.27 11.41,6.32 12.98,6.29"
    />
  </svg>
);

const FlagGB: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 20 14" className={className} preserveAspectRatio="xMidYMid meet">
    <rect width="20" height="14" fill="#012169" />
    <path d="M0,0 L20,14 M20,0 L0,14" stroke="#fff" strokeWidth="2.8" />
    <path d="M0,0 L20,14 M20,0 L0,14" stroke="#C8102E" strokeWidth="1.2" />
    <path d="M10,0 V14 M0,7 H20" stroke="#fff" strokeWidth="4.4" />
    <path d="M10,0 V14 M0,7 H20" stroke="#C8102E" strokeWidth="2.4" />
  </svg>
);

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  configPath?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, configPath }) => {
  const { t, lang, setLang } = useLanguage();
  const tabs = [
    { id: 'gaps', label: t('Boşluk & Efektler'), icon: LayoutGrid, desc: 'Gaps, borders & styles' },
    { id: 'rules', label: t('Pencere Kuralları'), icon: ShieldAlert, desc: 'Window rules & floating' },
    { id: 'keybindings', label: t('Kısayol Tuşları'), icon: Keyboard, desc: 'Hotkeys & keybindings' },
    { id: 'workspaces', label: t('Çalışma Alanları'), icon: Monitor, desc: 'Workspaces & monitors' },
    { id: 'general', label: t('Genel Tercihler'), icon: Sliders, desc: 'Focus & startup scripts' },
    { id: 'raw', label: t('YAML & Yedekler'), icon: FileCode2, desc: 'Direct editor & history' },
  ];

  return (
    <div className="w-64 bg-[#0e111a] border-r border-[#1f2433] flex flex-col justify-between p-3 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {t('Modüller')}
        </div>

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id as NavTab)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-left transition-all group ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#161a26]'
              }`}
            >
              <div
                className={`p-1.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/40'
                    : 'bg-[#181d2c] text-slate-400 group-hover:text-white'
                }`}
              >
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs truncate">{tab.label}</div>
                <div className="text-[10px] text-slate-500 truncate">{tab.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-[#131722] rounded-xl border border-[#22293d] text-[11px] space-y-1">
        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 pb-2 mb-1 border-b border-[#22293d]">
          <button
            onClick={() => setLang('tr' as Lang)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium transition-all border ${
              lang === 'tr'
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                : 'bg-[#181d2a] text-slate-400 border-[#22293d] hover:text-white'
            }`}
            title="Türkçe"
          >
            <FlagTR className="w-5 h-3.5 rounded-[2px] shadow-sm" />
            <span>TR</span>
          </button>
          <button
            onClick={() => setLang('en' as Lang)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium transition-all border ${
              lang === 'en'
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                : 'bg-[#181d2a] text-slate-400 border-[#22293d] hover:text-white'
            }`}
            title="English"
          >
            <FlagGB className="w-5 h-3.5 rounded-[2px] shadow-sm" />
            <span>EN</span>
          </button>
        </div>

        <div className="text-slate-400 font-medium">{t('Config Dosyası:')}</div>
        <div className="text-[10px] text-slate-500 font-mono break-all truncate" title={configPath}>
          {configPath ? configPath.replace(/^.*[\\/]/, '') : 'config.yaml'}
        </div>
        <div className="text-[9px] text-emerald-400/90 pt-1 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
          {t('Her kayıtta otomatik yedek alınır')}
        </div>
      </div>
    </div>
  );
};

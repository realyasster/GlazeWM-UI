import React, { useState, useEffect } from 'react';
import { GlazeConfig, WindowRule, ActiveWindowInfo, RunningAppInfo } from '../../types/config';
import { api } from '../../services/api';
import { useLanguage } from '../../i18n';
import { ShieldCheck, Plus, Trash2, RefreshCw, AppWindow, MonitorPlay, Ban } from 'lucide-react';

interface WindowRulesViewProps {
  config: GlazeConfig;
  onChange: (updated: Partial<GlazeConfig>) => void;
}

export const WindowRulesView: React.FC<WindowRulesViewProps> = ({ config, onChange }) => {
  const { t } = useLanguage();
  const [activeWindows, setActiveWindows] = useState<ActiveWindowInfo[]>([]);
  const [loadingWindows, setLoadingWindows] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // App Picker (Task Manager style) State
  const [showAppPicker, setShowAppPicker] = useState(false);
  const [runningApps, setRunningApps] = useState<RunningAppInfo[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [appSearch, setAppSearch] = useState('');

  // New Rule Form State
  const [ruleAction, setRuleAction] = useState<string>('set-floating');
  const [targetWorkspace, setTargetWorkspace] = useState<string>('2');
  const [matchType, setMatchType] = useState<'process' | 'class' | 'title'>('process');
  const [matchOperator, setMatchOperator] = useState<'equals' | 'contains' | 'regex'>('equals');
  const [matchValue, setMatchValue] = useState<string>('');

  const fetchActiveWindows = async () => {
    setLoadingWindows(true);
    try {
      const windows = await api.queryWindows();
      setActiveWindows(windows);
    } catch {
      setActiveWindows([]);
    } finally {
      setLoadingWindows(false);
    }
  };

  useEffect(() => {
    fetchActiveWindows();
  }, []);

  const openRuleModalForWindow = (win: ActiveWindowInfo) => {
    setMatchType('process');
    setMatchOperator('equals');
    setMatchValue(win.processName || '');
    setRuleAction('set-floating');
    setShowModal(true);
  };

  const openAppPicker = async () => {
    setShowAppPicker(true);
    setLoadingApps(true);
    try {
      const apps = await api.listApps();
      setRunningApps(apps);
    } catch {
      setRunningApps([]);
    } finally {
      setLoadingApps(false);
    }
  };

  const addRuleForApp = (app: RunningAppInfo, command: string) => {
    const existingRules = [...(config.window_rules || [])];
    existingRules.push({
      commands: [command],
      match: [{ window_process: { equals: app.processName } }],
    });
    onChange({ window_rules: existingRules });
    setShowAppPicker(false);
    setAppSearch('');
  };

  const filteredApps = runningApps.filter((app) => {
    const q = appSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      app.processName.toLowerCase().includes(q) ||
      app.title.toLowerCase().includes(q)
    );
  });

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchValue.trim()) return;

    let command = ruleAction;
    if (ruleAction === 'move') {
      command = `move --workspace ${targetWorkspace}`;
    }

    // GlazeWM v3 match types only accept equals/regex/not_regex;
    // "contains" is mapped to a case-insensitive literal regex.
    const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const effectiveOperator = matchOperator === 'contains' ? 'regex' : matchOperator;
    const effectiveValue =
      matchOperator === 'contains'
        ? `(?i)${escapeRegex(matchValue.trim())}`
        : matchValue.trim();

    const matchObj: any = {};
    if (matchType === 'process') {
      matchObj.window_process = { [effectiveOperator]: effectiveValue };
    } else if (matchType === 'class') {
      matchObj.window_class = { [effectiveOperator]: effectiveValue };
    } else {
      matchObj.window_title = { [effectiveOperator]: effectiveValue };
    }

    const newRule: WindowRule = {
      commands: [command],
      match: [matchObj],
    };

    const existingRules = config.window_rules || [];
    onChange({
      window_rules: [...existingRules, newRule],
    });

    setShowModal(false);
    setMatchValue('');
  };

  const handleDeleteRule = (index: number) => {
    const existingRules = [...(config.window_rules || [])];
    existingRules.splice(index, 1);
    onChange({ window_rules: existingRules });
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="text-blue-400" size={20} />
            {t('Pencere Kuralları (Window Rules)')}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {t('Uygulamaların otomatik olarak kayan pencere (floating), yok sayılan (ignore) veya belirli bir çalışma alanına yönlendirilmesini yapılandırın.')}
          </p>
        </div>

        <button
          onClick={() => {
            setMatchValue('');
            setShowModal(true);
          }}
          className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-sm shadow-blue-500/20 transition-all"
        >
          <Plus size={15} />
          <span>{t('Yeni Kural Ekle')}</span>
        </button>
      </div>

      {/* Task Manager Style App Picker */}
      <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <MonitorPlay size={15} className="text-amber-400" />
            <span>{t('Uygulama Seç & Ignore Et')}</span>
            <span className="text-[10px] text-slate-500 font-normal">
              {t('(Görev Yöneticisi tarzı seçici)')}
            </span>
          </div>
          <button
            onClick={openAppPicker}
            className="flex items-center gap-1.5 text-[11px] font-medium text-amber-400 hover:text-white bg-amber-500/10 hover:bg-amber-500 px-3 py-1.5 rounded-lg border border-amber-500/30 transition-all"
          >
            <Ban size={13} />
            <span>{t('Uygulama Seç')}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500">
          {t('Çalışan tüm uygulamaları listeleyip seçtiğin uygulamaya')}{' '}
          <strong className="text-rose-300">{t('ignore')}</strong> (GlazeWM{' '}
          {t('yönetmesin')}) {' '}veya{' '}
          <strong className="text-emerald-300">{t('floating yasağı')}</strong> (set-tiling,{' '}
          {t('kayan pencere olamaz')}) {t('kuralı ekleyebilirsin.')}.
          <br />
          <span className="text-amber-400/80">
            {t('Not: Ignore edilen pencere, kuralı kaldırıp kaydetsen bile ignore kalmaya devam eder; yeniden yönetilmesi için o pencereyi kapatıp yeniden açman gerekir.')}
          </span>
        </p>
      </div>

      {/* Live Active Windows Section */}
      <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <AppWindow size={15} className="text-emerald-400" />
            <span>{t('Açık Pencerelerden Tek Tıkla Kural Oluştur')}</span>
            <span className="text-[10px] text-slate-500 font-normal">
              ({activeWindows.length} {t('pencere algılandı')})
            </span>
          </div>
          <button
            onClick={fetchActiveWindows}
            disabled={loadingWindows}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded bg-[#181d2a] hover:bg-[#202738] transition-colors"
          >
            <RefreshCw size={12} className={loadingWindows ? 'animate-spin' : ''} />
            <span>{t('Yenile')}</span>
          </button>
        </div>

        {activeWindows.length === 0 ? (
          <div className="text-xs text-slate-500 py-4 text-center bg-[#0d1018] rounded-xl border border-dashed border-slate-800">
            {t('Şu an algılanan açık pencere yok veya GlazeWM çalışmıyor.')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
            {activeWindows.map((win, idx) => (
              <div
                key={win.id || idx}
                className="bg-[#161b27] hover:bg-[#1a2131] border border-[#22293b] p-2.5 rounded-xl flex items-center justify-between gap-2 transition-all"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-200 truncate" title={win.title}>
                    {win.title || win.processName || t('İsimsiz Pencere')}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2 mt-0.5 truncate">
                    <span>proc: <strong className="text-blue-400">{win.processName}</strong></span>
                    {win.className && <span>cls: {win.className}</span>}
                  </div>
                </div>
                <button
                  onClick={() => openRuleModalForWindow(win)}
                  className="text-[10px] bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white px-2 py-1 rounded-lg border border-blue-500/30 transition-all font-medium whitespace-nowrap"
                  title={t('Bu uygulama için kural tanımla')}
                >
                  {t('+ Kural')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Configured Rules List */}
      <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 space-y-3">
        <div className="text-xs font-semibold text-slate-200">
          {t('Mevcut Yapılandırılmış Kurallar')} ({config.window_rules?.length || 0})
        </div>

        {(!config.window_rules || config.window_rules.length === 0) ? (
          <div className="text-xs text-slate-500 py-6 text-center bg-[#0d1018] rounded-xl border border-dashed border-slate-800">
            {t('Henüz tanımlanmış bir kural bulunmuyor.')}
          </div>
        ) : (
          <div className="space-y-2">
            {config.window_rules.map((rule, idx) => {
              const cmd = rule.commands?.join(', ') || t('komut yok');
              const matchSummary = rule.match
                ?.map((m) => {
                  if (m.window_process) return `process == "${Object.values(m.window_process)[0]}"`;
                  if (m.window_class) return `class == "${Object.values(m.window_class)[0]}"`;
                  if (m.window_title) return `title == "${Object.values(m.window_title)[0]}"`;
                  return t('kural');
                })
                .join(t(' VEYA '));

              return (
                <div
                  key={idx}
                  className="bg-[#151926] border border-[#22293b] p-3 rounded-xl flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-200 font-mono bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30">
                        {cmd}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {t('Eşleşme:')}: <span className="text-slate-300">{matchSummary}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteRule(idx)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title={t('Kuralı Sil')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* App Picker Modal (Task Manager style) */}
      {showAppPicker && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#121622] border border-[#273046] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-100">{t('Çalışan Uygulamalar')}</h3>
              <button
                onClick={() => setShowAppPicker(false)}
                className="text-xs text-slate-400 hover:text-white bg-[#181d2a] px-2.5 py-1 rounded-lg"
              >
                {t('Kapat')}
              </button>
            </div>

            <input
              type="text"
              value={appSearch}
              onChange={(e) => setAppSearch(e.target.value)}
              placeholder={t('Uygulama ara...')}
              className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              autoFocus
            />

            <div className="max-h-72 overflow-y-auto custom-scroll space-y-1.5">
              {loadingApps ? (
                <div className="text-xs text-slate-500 py-8 text-center">
                  {t('Uygulamalar listeleniyor...')}
                </div>
              ) : filteredApps.length === 0 ? (
                <div className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-800 rounded-xl">
                  {t('Uygulama bulunamadı.')}
                </div>
              ) : (
                filteredApps.map((app) => (
                  <div
                    key={app.id}
                    className="bg-[#161b27] hover:bg-[#1a2131] border border-[#22293b] p-2.5 rounded-xl flex items-center justify-between gap-3 transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-200 font-mono">
                        {app.processName}
                      </div>
                      {app.title && (
                        <div className="text-[10px] text-slate-400 truncate" title={app.title}>
                          {app.title}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => addRuleForApp(app, 'ignore')}
                        className="text-[10px] font-medium text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-500 px-2.5 py-1 rounded-lg border border-rose-500/30 transition-all whitespace-nowrap"
                      >
                        {t('Ignore Ekle')}
                      </button>
                      <button
                        onClick={() => addRuleForApp(app, 'set-tiling')}
                        className="text-[10px] font-medium text-emerald-300 hover:text-white bg-emerald-500/15 hover:bg-emerald-500 px-2.5 py-1 rounded-lg border border-emerald-500/30 transition-all whitespace-nowrap"
                        title={t("Pencerenin floating'e geçmesini engeller")}
                      >
                        {t('Floating Yasağı')}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Rule Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#121622] border border-[#273046] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100">{t('Yeni Pencere Kuralı')}</h3>

            <form onSubmit={handleAddRule} className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1 font-medium">{t('Uygulanacak Eylem')}</label>
                <select
                  value={ruleAction}
                  onChange={(e) => setRuleAction(e.target.value)}
                  className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="set-floating">{t('Her Zaman Kayan Pencere (set-floating)')}</option>
                  <option value="ignore">{t('GlazeWM Yönetmesin (ignore)')}</option>
                  <option value="set-tiling">{t('Her Zaman Döşe (set-tiling)')}</option>
                  <option value="move">{t('Belirli Bir Alana Taşı (move --workspace)')}</option>
                </select>
              </div>

              {ruleAction === 'move' && (
                <div>
                  <label className="text-xs text-slate-300 block mb-1 font-medium">{t('Hedef Çalışma Alanı')}</label>
                  <input
                    type="text"
                    value={targetWorkspace}
                    onChange={(e) => setTargetWorkspace(e.target.value)}
                    placeholder={t('örn: 2 veya 3')}
                    className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-300 block mb-1 font-medium">{t('Eşleşme Kriteri')}</label>
                  <select
                    value={matchType}
                    onChange={(e) => setMatchType(e.target.value as any)}
                    className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="process">{t('İşlem Adı (Process)')}</option>
                    <option value="class">{t('Pencere Sınıfı (Class)')}</option>
                    <option value="title">{t('Pencere Başlığı (Title)')}</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1 font-medium">{t('Operatör')}</label>
                  <select
                    value={matchOperator}
                    onChange={(e) => setMatchOperator(e.target.value as any)}
                    className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="equals">{t('Tam Eşleşme (equals)')}</option>
                    <option value="contains">{t('İçerir (contains)')}</option>
                    <option value="regex">{t('Düzenli İfade (regex)')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1 font-medium">{t('Eşleşecek Değer')}</label>
                <input
                  type="text"
                  required
                  value={matchValue}
                  onChange={(e) => setMatchValue(e.target.value)}
                  placeholder={t('örn: spotify veya chrome')}
                  className="w-full bg-[#181d2a] border border-[#293248] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-white bg-[#181d2a]"
                >
                  {t('İptal')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-sm"
                >
                  {t('Kuralı Ekle')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

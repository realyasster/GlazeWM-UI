import React, { useState, useEffect } from 'react';
import { GlazeConfig } from '../../types/config';
import { api } from '../../services/api';
import { useLanguage } from '../../i18n';
import { Sparkles, Maximize2, Palette } from 'lucide-react';

interface GapsAndEffectsViewProps {
  config: GlazeConfig;
  onChange: (updated: Partial<GlazeConfig>) => void;
}

interface LiveWindow {
  id: string;
  processName: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasFocus: boolean;
  stateType: string;
}

const collectWindows = (container: any, out: LiveWindow[]): LiveWindow[] => {
  if (!container) return out;
  if (container.type === 'window') {
    if (container.displayState !== 'hidden') {
      out.push({
        id: container.id,
        processName: container.processName || 'window',
        title: container.title || '',
        x: container.x ?? 0,
        y: container.y ?? 0,
        width: container.width ?? 0,
        height: container.height ?? 0,
        hasFocus: !!container.hasFocus,
        stateType: container.state?.type || 'tiling',
      });
    }
    return out;
  }
  (container.children || []).forEach((child: any) => collectWindows(child, out));
  return out;
};

export const GapsAndEffectsView: React.FC<GapsAndEffectsViewProps> = ({ config, onChange }) => {
  const { t } = useLanguage();
  // Helper to parse integer pixels from '12px'
  const parsePx = (val?: string, defaultVal = 10) => {
    if (!val) return defaultVal;
    const num = parseInt(val.replace('px', ''), 10);
    return isNaN(num) ? defaultVal : num;
  };

  const innerGapPx = parsePx(config.gaps?.inner_gap, 12);
  const outerTopPx = parsePx(config.gaps?.outer_gap?.top, 12);
  const outerRightPx = parsePx(config.gaps?.outer_gap?.right, 12);
  const outerBottomPx = parsePx(config.gaps?.outer_gap?.bottom, 12);
  const outerLeftPx = parsePx(config.gaps?.outer_gap?.left, 12);

  const focusedBorderColor = config.window_effects?.focused_window?.border?.color || '#3b82f6';
  const otherBorderColor = config.window_effects?.other_windows?.border?.color || '#272d3d';
  const focusedCornerStyle = config.window_effects?.focused_window?.corner_style?.style || 'rounded';

  const [activeMock, setActiveMock] = useState<number>(1);

  // Real live preview state: actual windows of the selected monitor's workspace
  const [liveMonitors, setLiveMonitors] = useState<any[]>([]);
  const [selectedMonitorId, setSelectedMonitorId] = useState<string | null>(null);

  // Pick the requested monitor; default to the focused one
  const previewMonitor: any =
    liveMonitors.find((m) => m.id === selectedMonitorId) ||
    liveMonitors.find((m) => m.hasFocus) ||
    liveMonitors[0] ||
    null;

  useEffect(() => {
    let cancelled = false;
    const fetchLive = async () => {
      try {
        const monitors = await api.queryMonitors();
        if (cancelled) return;
        setLiveMonitors(monitors || []);
      } catch {
        if (!cancelled) {
          setLiveMonitors([]);
        }
      }
    };
    fetchLive();
    const timer = setInterval(fetchLive, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Live windows of the selected monitor's focused/displayed workspace.
  // Window coords are global; normalize them to the monitor's origin.
  const previewWorkspaces: any[] = previewMonitor?.children || [];
  const previewWs =
    previewWorkspaces.find((w: any) => w.hasFocus) ||
    previewWorkspaces.find((w: any) => w.isDisplayed) ||
    previewWorkspaces[0] ||
    null;
  const monX = previewMonitor?.x ?? 0;
  const monY = previewMonitor?.y ?? 0;
  const liveWindows = previewWs
    ? collectWindows(previewWs, []).map((win) => ({
        ...win,
        x: win.x - monX,
        y: win.y - monY,
      }))
    : null;
  const monitorSize = previewMonitor
    ? {
        w: previewMonitor.width || previewMonitor.workingRect?.right || 1,
        h: previewMonitor.height || previewMonitor.workingRect?.bottom || 1,
      }
    : null;

  const updateInnerGap = (px: number) => {
    onChange({
      gaps: {
        ...config.gaps,
        inner_gap: `${px}px`,
        outer_gap: config.gaps?.outer_gap || {
          top: '12px',
          right: '12px',
          bottom: '12px',
          left: '12px',
        },
      },
    });
  };

  const updateAllOuterGaps = (px: number) => {
    onChange({
      gaps: {
        ...config.gaps,
        inner_gap: config.gaps?.inner_gap || '12px',
        outer_gap: {
          top: `${px}px`,
          right: `${px}px`,
          bottom: `${px}px`,
          left: `${px}px`,
        },
      },
    });
  };

  const updateFocusedBorderColor = (color: string) => {
    onChange({
      window_effects: {
        ...config.window_effects,
        focused_window: {
          ...config.window_effects?.focused_window,
          border: {
            enabled: true,
            color,
          },
        },
        other_windows: config.window_effects?.other_windows || {
          border: { enabled: true, color: '#272d3d' },
        },
      },
    });
  };

  const updateOtherBorderColor = (color: string) => {
    onChange({
      window_effects: {
        ...config.window_effects,
        focused_window: config.window_effects?.focused_window || {
          border: { enabled: true, color: '#3b82f6' },
        },
        other_windows: {
          ...config.window_effects?.other_windows,
          border: {
            enabled: true,
            color,
          },
        },
      },
    });
  };

  const updateCornerStyle = (style: 'square' | 'rounded' | 'small_rounded') => {
    onChange({
      window_effects: {
        ...config.window_effects,
        focused_window: {
          ...config.window_effects?.focused_window,
          border: config.window_effects?.focused_window?.border || { enabled: true, color: '#3b82f6' },
          corner_style: { enabled: true, style },
        },
        other_windows: {
          ...config.window_effects?.other_windows,
          border: config.window_effects?.other_windows?.border || { enabled: true, color: '#272d3d' },
          corner_style: { enabled: true, style },
        },
      },
    });
  };

  const getBorderRadiusClass = () => {
    if (focusedCornerStyle === 'square') return 'rounded-none';
    if (focusedCornerStyle === 'small_rounded') return 'rounded-md';
    return 'rounded-xl';
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Sparkles className="text-blue-400" size={20} />
          {t('Boşluklar ve Pencere Efektleri (Gaps & Effects)')}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {t('Döşenen pencerelerin aralarındaki boşlukları, kenarlık renklerini ve köşe stillerini anlık olarak özelleştirin.')}
        </p>
      </div>

      {/* Live Interactive Preview Box */}
      <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">{t('Canlı Masaüstü Önizlemesi')}</span>
          <span>{t('Herhangi bir pencereye tıklayarak odak durumunu değiştirin')}</span>
        </div>

        {/* Monitor selector tabs */}
        {liveMonitors.length > 1 && (
          <div className="flex items-center gap-1.5 mb-3 flex-wrap">
            {liveMonitors.map((m: any, idx: number) => {
              const isActive = previewMonitor && m.id === previewMonitor.id;
              return (
                <button
                  key={m.id || idx}
                  onClick={() => setSelectedMonitorId(m.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                      : 'bg-[#181d2a] text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full inline-block ${
                      m.hasFocus ? 'bg-emerald-400' : 'bg-slate-600'
                    }`}
                  ></span>
                  {t('Monitör')} {idx + 1}
                </button>
              );
            })}
          </div>
        )}

        {/* Live Screen — real windows of the focused workspace */}
        {liveWindows && monitorSize && liveWindows.length > 0 ? (
          <div className="flex justify-center">
            <div
              className="relative bg-[#090b10] rounded-xl border border-[#1e2333] overflow-hidden transition-all"
              style={{
                aspectRatio: `${monitorSize.w} / ${monitorSize.h}`,
                height: '16rem',
              }}
            >
              {liveWindows.map((win) => (
                <div
                  key={win.id}
                  className="absolute bg-[#151926] overflow-hidden transition-all"
                  style={{
                    left: `${(win.x / monitorSize.w) * 100}%`,
                    top: `${(win.y / monitorSize.h) * 100}%`,
                    width: `${(win.width / monitorSize.w) * 100}%`,
                    height: `${(win.height / monitorSize.h) * 100}%`,
                    border: `2px solid ${win.hasFocus ? focusedBorderColor : otherBorderColor}`,
                    boxShadow: win.hasFocus ? `0 0 16px ${focusedBorderColor}33` : 'none',
                    borderRadius:
                      focusedCornerStyle === 'square'
                        ? 0
                        : focusedCornerStyle === 'small_rounded'
                        ? 6
                        : 12,
                    zIndex: win.hasFocus ? 10 : 1,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 px-1.5 py-0.5">
                    <span className="text-[10px] font-medium text-slate-200 truncate" title={win.title}>
                      {win.processName}
                    </span>
                    {win.hasFocus && (
                      <span className="text-[9px] bg-blue-500/20 text-blue-400 px-1 py-0 rounded font-mono shrink-0">
                        {t('Odaklı')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Mock fallback — no live data available */
          <div
            className="bg-[#090b10] rounded-xl border border-[#1e2333] relative h-64 overflow-hidden flex flex-col transition-all"
            style={{
              padding: `${outerTopPx}px ${outerRightPx}px ${outerBottomPx}px ${outerLeftPx}px`,
            }}
          >
            <div
              className="flex-1 flex gap-3"
              style={{ gap: `${innerGapPx}px` }}
            >
              {/* Left Mock Window */}
              <div
                onClick={() => setActiveMock(1)}
                className={`flex-1 bg-[#151926] transition-all cursor-pointer p-3 flex flex-col justify-between ${getBorderRadiusClass()}`}
                style={{
                  border: `2px solid ${activeMock === 1 ? focusedBorderColor : otherBorderColor}`,
                  boxShadow: activeMock === 1 ? `0 0 16px ${focusedBorderColor}33` : 'none',
                }}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                  <span className="font-medium text-slate-200">Terminal (PowerShell)</span>
                  {activeMock === 1 && (
                    <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-mono">
                      {t('Odaklı')}
                    </span>
                  )}
                </div>
                <div className="font-mono text-[10px] text-slate-500">
                  $ glazewm command focus --direction right
                </div>
              </div>

              {/* Right Stack */}
              <div
                className="flex-1 flex flex-col"
                style={{ gap: `${innerGapPx}px` }}
              >
                <div
                  onClick={() => setActiveMock(2)}
                  className={`flex-1 bg-[#151926] transition-all cursor-pointer p-3 flex flex-col justify-between ${getBorderRadiusClass()}`}
                  style={{
                    border: `2px solid ${activeMock === 2 ? focusedBorderColor : otherBorderColor}`,
                    boxShadow: activeMock === 2 ? `0 0 16px ${focusedBorderColor}33` : 'none',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                    <span className="font-medium text-slate-200">Visual Studio Code</span>
                    {activeMock === 2 && (
                    <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-mono">
                      {t('Odaklı')}
                    </span>
                  )}
                  </div>
                  <div className="text-[10px] text-slate-500">src/components/App.tsx</div>
                </div>

                <div
                  onClick={() => setActiveMock(3)}
                  className={`flex-1 bg-[#151926] transition-all cursor-pointer p-3 flex flex-col justify-between ${getBorderRadiusClass()}`}
                  style={{
                    border: `2px solid ${activeMock === 3 ? focusedBorderColor : otherBorderColor}`,
                    boxShadow: activeMock === 3 ? `0 0 16px ${focusedBorderColor}33` : 'none',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800/80 pb-2">
                    <span className="font-medium text-slate-200">Tarayıcı</span>
                    {activeMock === 3 && (
                    <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-mono">
                      {t('Odaklı')}
                    </span>
                  )}
                  </div>
                  <div className="text-[10px] text-slate-500">github.com/glzr-io/glazewm</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Gap Controls Card */}
        <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Maximize2 size={16} className="text-blue-400" />
            {t('Boşluk Ayarları (Gaps)')}
          </div>

          {/* Inner Gap Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">{t('İç Boşluk (Pencereler Arası)')}</span>
              <span className="font-mono text-blue-400 font-bold">{innerGapPx}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="40"
              value={innerGapPx}
              onChange={(e) => updateInnerGap(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* Outer Gap Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">{t('Dış Boşluk (Ekran Kenarları)')}</span>
              <span className="font-mono text-blue-400 font-bold">{outerTopPx}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              value={outerTopPx}
              onChange={(e) => updateAllOuterGaps(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          {/* DPI Scaling Toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-[#1f2535]">
            <span className="text-xs text-slate-300 font-medium">{t('DPI ile Otomatik Ölçekle')}</span>
            <input
              type="checkbox"
              checked={config.gaps?.scale_with_dpi ?? true}
              onChange={(e) =>
                onChange({
                  gaps: {
                    ...config.gaps,
                    inner_gap: config.gaps?.inner_gap || '12px',
                    outer_gap: config.gaps?.outer_gap || {
                      top: '12px',
                      right: '12px',
                      bottom: '12px',
                      left: '12px',
                    },
                    scale_with_dpi: e.target.checked,
                  },
                })
              }
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-800 border-slate-700"
            />
          </div>
        </div>

        {/* Window Styling Card */}
        <div className="bg-[#121520] border border-[#23293a] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Palette size={16} className="text-emerald-400" />
            {t('Kenarlık ve Stil Efektleri')}
          </div>

          {/* Focused Window Border Color */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">{t('Odaklı Pencere Kenarlığı')}</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={focusedBorderColor}
                onChange={(e) => updateFocusedBorderColor(e.target.value)}
                className="w-7 h-7 rounded border border-slate-700 cursor-pointer bg-transparent"
              />
              <span className="font-mono text-slate-400 text-[11px]">{focusedBorderColor}</span>
            </div>
          </div>

          {/* Other Windows Border Color */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">{t('Diğer Pencereler Kenarlığı')}</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={otherBorderColor}
                onChange={(e) => updateOtherBorderColor(e.target.value)}
                className="w-7 h-7 rounded border border-slate-700 cursor-pointer bg-transparent"
              />
              <span className="font-mono text-slate-400 text-[11px]">{otherBorderColor}</span>
            </div>
          </div>

          {/* Corner Style (Windows 11) */}
          <div className="pt-2 border-t border-[#1f2535] space-y-2">
            <div className="text-xs text-slate-300 font-medium">{t('Köşe Stili (Windows 11)')}</div>
            <div className="grid grid-cols-3 gap-2">
              {(['square', 'rounded', 'small_rounded'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => updateCornerStyle(style)}
                  className={`text-xs py-1.5 px-2 rounded-lg border text-center transition-all ${
                    focusedCornerStyle === style
                      ? 'bg-blue-600 text-white border-blue-500 font-medium shadow-sm'
                      : 'bg-[#181d2a] text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {style === 'square' ? t('Köşeli') : style === 'rounded' ? t('Yuvarlak') : t('Hafif Yuvarlak')}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

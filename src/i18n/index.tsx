import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'tr' | 'en';

/**
 * English translations keyed by the Turkish source string.
 * Missing keys fall back to the Turkish literal.
 */
const EN_MAP: Record<string, string> = {
  // Sidebar
  'Modüller': 'Modules',
  'Boşluk & Efektler': 'Gaps & Effects',
  'Pencere Kuralları': 'Window Rules',
  'Kısayol Tuşları': 'Keybindings',
  'Çalışma Alanları': 'Workspaces',
  'Genel Tercihler': 'General',
  'YAML & Yedekler': 'YAML & Backups',
  'Config Dosyası:': 'Config File:',
  'Her kayıtta otomatik yedek alınır': 'Auto backup on every save',

  // TitleBar
  'Simge durumuna küçült': 'Minimize',
  'Ekranı kapla': 'Maximize',
  'Tepsiye Küçült / Kapat': 'Minimize to tray / Close',

  // HeaderBar
  'GlazeWM IPC Bağlı': 'GlazeWM IPC Connected',
  'GlazeWM Bağlı Değil': 'GlazeWM Disconnected',
  'Aktif Alan:': 'Active Workspace:',
  'Odak:': 'Focus:',
  'CLI Komutu': 'CLI Command',
  'örn: focus --workspace 2': 'e.g. focus --workspace 2',
  'Çalıştır': 'Run',
  'Yön Değiştir': 'Toggle Direction',
  'Tiling yönünü değiştir (Yatay / Dikey)': 'Toggle tiling direction (Horizontal / Vertical)',
  'Yenileniyor...': 'Reloading...',
  'Config Yenile': 'Reload Config',
  'GlazeWM config dosyasını anında yeniden yükler (wm-reload-config)':
    'Instantly reloads the GlazeWM config file (wm-reload-config)',
  'Kaydediliyor...': 'Saving...',
  'Kaydet & Uygula *': 'Save & Apply *',
  'Pencere': 'Window',
  'Hata:': 'Error:',
  'yönetmesin': 'does not manage it',
  'kayan pencere olamaz': 'cannot be a floating window',
  'veya': 'or',
  'Monitör': 'Monitor',
  'Kaydet & Uygula': 'Save & Apply',
  'Tüm ayarları config.yaml dosyasına kaydeder ve GlazeWM\'e uygular':
    'Saves all settings to config.yaml and applies them to GlazeWM',
  'GlazeWM CLI komutu çalıştır': 'Run a GlazeWM CLI command',
  'Komut çalıştırıldı': 'Command executed:',
  'Komut hatası:': 'Command error:',
  'Bilinmeyen hata': 'Unknown error',
  'GlazeWM yapılandırması başarıyla yeniden yüklendi!': 'GlazeWM configuration reloaded successfully!',
  'Yeniden yükleme hatası:': 'Reload error:',
  'Komut başarısız oldu': 'Command failed',
  'Tiling yönü değiştirildi': 'Tiling direction changed',

  // App
  'Yapılandırma yükleniyor...': 'Loading configuration...',
  'Yapılandırma kaydedildi ve GlazeWM\'e başarıyla uygulandı!': 'Configuration saved and applied to GlazeWM successfully!',
  'Kaydedildi fakat GlazeWM yenilenemedi:': 'Saved but GlazeWM could not reload:',
  'IPC hatası': 'IPC error',
  'Kaydetme hatası:': 'Save error:',
  'Dosyaya yazılamadı': 'Could not write to file',
  'Beklenmeyen hata': 'Unexpected error',

  // Gaps & Effects
  'Boşluklar ve Pencere Efektleri (Gaps & Effects)': 'Gaps and Window Effects',
  'Döşenen pencerelerin aralarındaki boşlukları, kenarlık renklerini ve köşe stillerini anlık olarak özelleştirin.':
    'Customize gaps between tiled windows, border colors and corner styles in real time.',
  'Canlı Masaüstü Önizlemesi': 'Live Desktop Preview',
  'Herhangi bir pencereye tıklayarak odak durumunu değiştirin': 'Click any window to change the focus state',
  'Odaklı': 'Focused',
  'Boşluk Ayarları (Gaps)': 'Gap Settings (Gaps)',
  'İç Boşluk (Pencereler Arası)': 'Inner Gap (Between Windows)',
  'Dış Boşluk (Ekran Kenarları)': 'Outer Gap (Screen Edges)',
  'DPI ile Otomatik Ölçekle': 'Scale Automatically with DPI',
  'Kenarlık ve Stil Efektleri': 'Border and Style Effects',
  'Odaklı Pencere Kenarlığı': 'Focused Window Border',
  'Diğer Pencereler Kenarlığı': 'Other Windows Border',
  'Köşe Stili (Windows 11)': 'Corner Style (Windows 11)',
  'Köşeli': 'Square',
  'Yuvarlak': 'Rounded',
  'Hafif Yuvarlak': 'Small Rounded',

  // Window Rules
  'Pencere Kuralları (Window Rules)': 'Window Rules',
  'Uygulamaların otomatik olarak kayan pencere (floating), yok sayılan (ignore) veya belirli bir çalışma alanına yönlendirilmesini yapılandırın.':
    'Configure apps to automatically float, be ignored or be routed to a specific workspace.',
  'Uygulama Seç & Ignore Et': 'Pick App & Ignore',
  '(Görev Yöneticisi tarzı seçici)': '(Task Manager style picker)',
  'Uygulama Seç': 'Pick App',
  'Çalışan tüm uygulamaları listeleyip seçtiğin uygulamaya': 'List all running apps and add an',
  'ignore': 'ignore',
  'floating yasağı': 'floating ban',
  'kuralı ekleyebilirsin.': 'rule for the app you pick.',
  'Not: Ignore edilen pencere, kuralı kaldırıp kaydetsen bile ignore kalmaya devam eder; yeniden yönetilmesi için o pencereyi kapatıp yeniden açman gerekir.':
    'Note: An ignored window stays ignored even if you remove the rule and save; to manage it again, close and reopen that window.',
  'Açık Pencerelerden Tek Tıkla Kural Oluştur': 'One-Click Rules From Open Windows',
  'pencere algılandı': 'windows detected',
  'Yenile': 'Refresh',
  'Şu an algılanan açık pencere yok veya GlazeWM çalışmıyor.': 'No open windows detected or GlazeWM is not running.',
  'Bu uygulama için kural tanımla': 'Define a rule for this app',
  '+ Kural': '+ Rule',
  'Mevcut Yapılandırılmış Kurallar': 'Configured Rules',
  'Henüz tanımlanmış bir kural bulunmuyor.': 'No rules defined yet.',
  'Kuralı Sil': 'Delete Rule',
  'komut yok': 'no command',
  'kural': 'rule',
  ' VEYA ': ' OR ',
  'Eşleşme:': 'Match:',
  'Çalışan Uygulamalar': 'Running Applications',
  'Kapat': 'Close',
  'Uygulama ara...': 'Search apps...',
  'Uygulamalar listeleniyor...': 'Listing applications...',
  'Uygulama bulunamadı.': 'No applications found.',
  'Ignore Ekle': 'Add Ignore',
  'Floating Yasağı': 'No Floating',
  'Pencerenin floating\'e geçmesini engeller': 'Prevents the window from becoming floating',
  'Yeni Pencere Kuralı': 'New Window Rule',
  'Uygulanacak Eylem': 'Action to Apply',
  'Her Zaman Kayan Pencere (set-floating)': 'Always Floating (set-floating)',
  'GlazeWM Yönetmesin (ignore)': 'Let GlazeWM Ignore It (ignore)',
  'Her Zaman Döşe (set-tiling)': 'Always Tiled (set-tiling)',
  'Belirli Bir Alana Taşı (move --workspace)': 'Move To A Workspace (move --workspace)',
  'Hedef Çalışma Alanı': 'Target Workspace',
  'örn: 2 veya 3': 'e.g. 2 or 3',
  'Eşleşme Kriteri': 'Match Criteria',
  'İşlem Adı (Process)': 'Process Name (Process)',
  'Pencere Sınıfı (Class)': 'Window Class (Class)',
  'Pencere Başlığı (Title)': 'Window Title (Title)',
  'Operatör': 'Operator',
  'Tam Eşleşme (equals)': 'Exact Match (equals)',
  'İçerir (contains)': 'Contains (contains)',
  'Düzenli İfade (regex)': 'Regex (regex)',
  'Eşleşecek Değer': 'Match Value',
  'örn: spotify veya chrome': 'e.g. spotify or chrome',
  'İptal': 'Cancel',
  'Kuralı Ekle': 'Add Rule',
  'İsimsiz Pencere': 'Unnamed Window',

  // Keybindings
  'Klavye Kısayolları (Keybindings)': 'Keyboard Shortcuts (Keybindings)',
  'GlazeWM komutlarına atanmış tuş kombinasyonlarını görüntüleyin, çakışmaları tespit edin ve yeni kısayol ekleyin.':
    'View key combinations assigned to GlazeWM commands, detect conflicts and add new shortcuts.',
  'Yeni Kısayol Ekle': 'Add Shortcut',
  'Komut veya tuş ara (örn: alt+1, focus, reload)...': 'Search command or key (e.g. alt+1, focus, reload)...',
  'Tümü': 'All',
  'Odak': 'Focus',
  'Taşıma': 'Move',
  'Alanlar': 'Workspaces',
  'Sistem': 'System',
  'Tanımlı Kısayollar': 'Defined Shortcuts',
  'Bazı kısayollarda çakışma tespit edildi': 'Some shortcuts have conflicts',
  'Bu kısayol birden fazla komuta atanmış!': 'This shortcut is assigned to more than one command!',
  'Arama kriterine uygun kısayol bulunamadı.': 'No shortcuts match the search criteria.',
  'Kısayolu Sil': 'Delete Shortcut',
  'Yeni Klavye Kısayolu Tanımla': 'Define New Keyboard Shortcut',
  'GlazeWM Komutu': 'GlazeWM Command',
  'örn: focus --direction right veya close': 'e.g. focus --direction right or close',
  'Tuş Kombinasyonları (Virgülle ayırarak çoklu tuş ekleyebilirsiniz)':
    'Key Combinations (Add multiple keys, separated by commas)',
  'örn: alt+shift+d veya alt+d, alt+right': 'e.g. alt+shift+d or alt+d, alt+right',
  'Kısayolu Ekle': 'Add Shortcut',

  // Workspaces
  'Çalışma Alanları (Workspaces)': 'Workspaces',
  'Sanal masaüstlerinizi, çubuk etiketlerini ve hangi monitöre sabitleneceklerini (pin) yönetin.':
    'Manage your virtual desktops, bar labels and which monitor they are pinned to.',
  'Yeni Çalışma Alanı': 'New Workspace',
  'Workspace': 'Workspace',
  'Bu alana geçiş yap (IPC Test)': 'Switch to this workspace (IPC test)',
  'Alanı Sil': 'Delete Workspace',
  'Monitör Sabitleme:': 'Monitor Pin:',
  'Tüm Monitörler': 'All Monitors',
  'Yeni Çalışma Alanı Ekle': 'Add New Workspace',
  'Alan Adı / ID (Örn: 1, 2, code, web)': 'Workspace Name / ID (e.g. 1, 2, code, web)',
  'örn: 5 veya dev': 'e.g. 5 or dev',
  'Görünür Etiket (Display Name)': 'Visible Label (Display Name)',
  'örn: 5: Eğlence veya [D] Dev': 'e.g. 5: Fun or [D] Dev',
  'Bağlanacak Monitör İndeksi (Opsiyonel)': 'Monitor Index To Bind (Optional)',
  'Boş bırakılırsa tüm monitörlerde serbesttir': 'Leave empty to be free on all monitors',
  'Alanı Ekle': 'Add Workspace',

  // General
  'Genel Tercihler ve Başlangıç Komutları': 'General Preferences and Startup Commands',
  'Pencere odak davranışları, imleç hareketleri ve GlazeWM açılış/kapanış betiklerini yönetin.':
    'Manage window focus behaviors, cursor movements and GlazeWM startup/shutdown scripts.',
  'Odak ve İmleç Davranışları': 'Focus and Cursor Behaviors',
  'Fareyi Takip Eden Odak': 'Focus Follows Cursor',
  'Fare imleci pencere üzerine geldiğinde otomatik olarak odaklanır.':
    'Automatically focuses a window when the cursor moves over it.',
  'Tekrar Tıklamada Geri Dön': 'Refocus Toggles Workspace',
  'Aktif alana tekrar tıklandığında bir önceki çalışma alanına döner.':
    'Clicking the active workspace again returns to the previous one.',
  'Görev Çubuğunda Tümünü Göster': 'Show All In Taskbar',
  'Gizli alanlardaki pencereleri Windows görev çubuğunda gizlemez.':
    'Does not hide windows from hidden workspaces in the Windows taskbar.',
  'Gizleme Yöntemi (Hide Method)': 'Hide Method',
  'Cloak (Önerilen - Hızlı ve temiz)': 'Cloak (Recommended - fast and clean)',
  'Hide (Tamamen gizle)': 'Hide (hide completely)',
  'Place in Corner (Köşeye küçült)': 'Place in Corner (shrink to corner)',
  'Otomatik Başlatma Komutları': 'Automatic Startup Commands',
  'GlazeWM Açıldığında Çalıştırılanlar': 'Run When GlazeWM Starts',
  'GlazeWM Kapanırken Çalıştırılanlar': 'Run When GlazeWM Exits',
  'Ekle': 'Add',

  // Raw YAML
  'Doğrudan YAML Editörü ve Yedekleme Geçmişi': 'Direct YAML Editor and Backup History',
  'GlazeWM config dosyasını satır satır düzenleyin, sözdizimini doğrulayın ve geçmiş yedeklere geri dönün.':
    'Edit the GlazeWM config file line by line, validate syntax and restore past backups.',
  'Sözdizimi Kontrolü': 'Validate Syntax',
  'Geçersiz YAML formatı!': 'Invalid YAML format!',
  'Konfigürasyon kaydedildi ve GlazeWM güncellendi!': 'Configuration saved and GlazeWM updated!',
  'Kaydetme hatası!': 'Save error!',
  'Bu yedeği geri yüklemek istediğinize emin misiniz?': 'Are you sure you want to restore this backup?',
  'Yedek başarıyla geri yüklendi!': 'Backup restored successfully!',
  'YAML sözdizimi geçerli ve hatasız.': 'YAML syntax is valid and error-free.',
  'YAML içeriği yükleniyor...': 'Loading YAML content...',
  'Otomatik Yedekler': 'Automatic Backups',
  'Her kayıt işleminden önce güvenliğiniz için otomatik yedek alınır.':
    'An automatic backup is taken before every save for your safety.',
  'Henüz kayıtlı yedek yok.': 'No saved backups yet.',
  'Geri Yükle': 'Restore',
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Translates the Turkish source string; returns it unchanged for Turkish. */
  t: (source: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'tr',
  setLang: () => {},
  t: (s) => s,
});

const STORAGE_KEY = 'glazewm-ui-lang';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr';
    }
  });

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage may be unavailable; ignore
    }
  };

  const t = (source: string) => (lang === 'tr' ? source : EN_MAP[source] ?? source);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

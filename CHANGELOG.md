# Changelog

## v1.0.11

- **GlazeWM IPC bağlantı düzeltmesi:** Electron main process'te eksik olan `ws` bağımlılığı eklendi; uygulama artık GlazeWM WebSocket IPC'sine düzgün bağlanıyor ve durum rozeti doğru gösteriyor.
- **Görev Yöneticisi tarzı uygulama seçici:** Pencere Kuralları'nda çalışan tüm uygulamalar arama kutulu listede gösteriliyor; seçilen uygulamaya tek tıkla kural eklenebiliyor.
- **Ignore kuralı:** Seçilen uygulama GlazeWM tarafından tamamen yok sayılıyor (`ignore`).
- **Floating yasağı kuralı:** Seçilen uygulamanın kayan pencere (floating) olmasını engelleyen `set-tiling` kuralı eklenebiliyor.
- **Açılışta otomatik başlatma:** GlazeWM çalışmıyorsa Control Center açılırken onu otomatik başlatıyor.
- **Keep-alive:** GlazeWM çalışma sırasında kapanırsa periyodik kontrol ile yeniden başlatılıyor (yeniden başlatma sonrası 30 saniyelik debounce ile çift süreç engelleniyor).
- **Canlı odak göstergesi:** Odaklı pencere ve aktif çalışma alanı, `focus_changed` olaylarına ek olarak 3 saniyelik `query focused` yoklamasıyla güncelleniyor.
- **TR/EN dil seçeneği:** Tüm arayüz Türkçe/İngilizce arasında çevrilebiliyor; seçim localStorage'da saklanıyor.
- **SVG bayraklar:** Windows bayrak emojisi göstermediği için dil seçicisinde inline SVG TR/GB bayrakları kullanılıyor.
- **Canlı masaüstü önizlemesi:** Boşluk & Efektler sayfasındaki önizleme artık odaklı monitörün aktif çalışma alanındaki gerçek pencereleri, gerçek konumlarında ve gerçek kenarlık renkleriyle gösteriyor (mock, canlı veri yoksa yedek olarak kalıyor).
- **Çoklu monitör önizlemesi:** Monitör sekmeleriyle her monitörün kendi çalışma alanı kendi oranında gösteriliyor; global pencere koordinatları monitör başına normalize ediliyor ve slider kısıtları kaldırılarak önizleme gerçek değerleri gösteriyor.

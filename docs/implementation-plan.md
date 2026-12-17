# Implementation Plan

Her adımın sonunda çalışır halde test edilir.

- [x] 1. Kurulum: Astro + TS + React + Tailwind.
- [x] 2. İskelet: layout (top bar + sidebar), sayfalar, tema, i18n (EN/TR).
- [x] 3. GitHub repo listesi.
- [x] 4. Sunucu modu + Cloudflare adapter, D1/R2 binding'leri, şema.
- [x] 5. Admin auth: giriş, oturum, çıkış, brute-force koruması, CSRF.
- [x] 6. Admin: projeler, yazılar, site metinleri, repo seçimi.
- [x] 7. Herkese açık sayfalar D1'den okur.
- [x] 8. Görsel yükleme (R2).
- [x] 9. CV: dosya yükleme, linkler (oluştur / listele / iptal / log), `/cv/[token]`.
- [x] 10. Blog: admin + sayfalar hazır, `site.blogEnabled = false` ile gizli.
- [x] 11. Tasarım: sürüm 4 geçici tasarım olarak seçildi. Kalıcı tasarım içerikten sonra (bkz. design.md).
- [x] 11b. Resim desteği: projelere ve yazılara kapak (seçilebilir) + galeri, listelerde kapak görseli. Migration 0004.
- [x] 11c. Şablon hazırlığı: sahibe özel değerler koddan çıkarıldı. Site adı, sahip adı, GitHub kullanıcı adı, iletişim linkleri ve mod profilleri D1 `site_settings` tablosunda + admin → Ayarlar sayfasında (migration 0007). Alan adı `SITE_URL` ile, kaynak adları nötr (`personal-site*`). README'ye "şablon olarak kullanma" bölümü eklendi.
- [ ] İçerik: proje yazıları, ekran görüntüleri, biyografi (sahibi yazar).
- [ ] 12. Canlıya hazırlık (bkz. pre-launch.md).

## Sonra eklenebilir

- Markdown içerik (HTML sanitize ile), metin içine resim koyma dahil. Blog açılmadan önce.
- Admin'de projeye görsel eklerken önizleme / sıralama.
- Oturumları listele / hepsini kapat.

## Test

Uçtan uca test (2026-12-07, yerel preview): giriş, yanlış şifre, CSRF reddi, brute-force kilidi, oturum cookie'si, proje CRUD, slug ve URL doğrulama, XSS kaçışı, görsel yükleme ve SVG reddi, CV yükleme / link / iptal, çıkış. Hepsi geçti.

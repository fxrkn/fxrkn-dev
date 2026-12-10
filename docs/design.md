# Design

Durum: **Sürüm 4, içerik yazılırken kullanılacak geçici tasarım olarak seçildi (2026-12-10).** Kalıcı tasarım, içerik hazır olunca ve sahibinin kendi imza fikriyle belirlenecek.

## Yön

- Önce içerik, sonra tasarım. Steam örneği: arayüz değil içerik ön planda. İçerik (proje yazıları, ekran görüntüleri, biyografi) olmadan tasarım oturmuyor.
- Hedef: sade ama özgün (rauno.me, emilkowal.ski, paco.me gibi). Sade zemin + sahibine ait tek bir imza fikri. Örnek: sahibinin wallzen.net'teki yıldızlı banner fikri.
- Kaçınılacaklar: süsleme ile nostalji (parlak buton, rozet, desen), klişe "hacker terminali", krem zemin + serif "editoryal" kalıbı, yapay zeka görselleri.
- İmza fikri adayı: sahibinin kendi yaptığı pixel art ikon (henüz yok).

## Sürüm 4 (güncel)

- Üst menü (logo, Projeler, Yazılar, dil, tema). Kenar çubuğu yok. Tek sütun, `max-w-4xl`. Bölümler kutu yerine boşluk ve ince çizgiyle ayrılır.
- Renk: sıcak gri + tek vurgu (turuncu), sadece hover/seçim/odakta. Ana buton metin renginde (açıkta siyah, koyuda beyaz).
- Font: IBM Plex Sans + IBM Plex Mono (`@fontsource`, kendi sunucumuzdan).
- Ana sayfa: giriş (durum, isim, rol, bio, butonlar) → şu an çalışılan proje → seçili işler (ilk 5) → yetenekler → son yazılar.
- Resimler: listelerde (projeler, yazılar) kapak solda (mobilde üstte), yoksa yer tutucu yok. Detay sayfasında kapak başta büyük, diğerleri metnin altında galeri.
- Ortak sınıflar (`src/styles/global.css`): `eyebrow`, `link`, `tag`, `btn`, `btn-ghost`, `nudge`. Bileşenler: `ProjectRow`, `Cover`, `Gallery`.
- Arşiv kopyası: `docs/design-archive/v4.zip` (resim desteğinden önceki hali).

## Açık konular

- Pixel art ikon (sahibi yapacak; araç önerisi: Piskel). Profil fotoğrafı yok.
- Blog: altyapı hazır, gizli. Açmadan önce Markdown (metin içi resim dahil) gerekir.

## Geçmiş

- Sürüm 1-3: toon / Flash havası. Sürüm 3 uygulandı, amatör bulundu.
- Sürüm 4: sade, editoryal. Profesyonel ama kişiliksiz bulundu; yine de geçici tasarım olarak en iyisi seçildi.
- 3 yönlü tuval denemesi (terminal / editoryal / cesur): klişe bulundu.
- Sürüm 5: mavi banner + sol dock. Beğenilmedi, sürüm 4'e dönüldü (arşivlenmedi).

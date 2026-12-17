# Design

Durum: **Sürüm 4, içerik yazılırken kullanılacak geçici tasarım olarak seçildi (2026-12-10).** Kalıcı tasarım, içerik hazır olunca ve sahibinin kendi imza fikriyle belirlenecek.

## Yön

- Önce içerik, sonra tasarım. Steam örneği: arayüz değil içerik ön planda. İçerik (proje yazıları, ekran görüntüleri, biyografi) olmadan tasarım oturmuyor.
- Hedef: sade ama özgün (rauno.me, emilkowal.ski, paco.me gibi). Sade zemin + sahibine ait tek bir imza fikri. Örnek: sahibinin wallzen.net'teki yıldızlı banner fikri.
- Kaçınılacaklar: süsleme ile nostalji (parlak buton, rozet, desen), klişe "hacker terminali", krem zemin + serif "editoryal" kalıbı, yapay zeka görselleri.
- İmza fikri adayı: sahibinin kendi yaptığı pixel art ikon (henüz yok).

## Sürüm 4 (güncel)

- Üst menü (logo = site adı (admin → Ayarlar), Projeler, Yazılar, dil, tema).
- Ana sayfa ismi ve unvanı: varsayılan sahip adı (admin → Ayarlar, `site.owner`; yedek değer `src/config/site.ts`) ve "Software Developer / Yazılım geliştirici" (`ui.ts` `profile.role`). Admin'deki `profile.name` / `profile.role` bunları ezer. "Engineer" / "Mühendis" bilinçli olarak kullanılmıyor (TR'de mühendis unvanı lisans gerektirir). Kenar çubuğu yok. Tek sütun, `max-w-4xl`. Bölümler kutu yerine boşluk ve ince çizgiyle ayrılır.
- Renk: sıcak gri + tek vurgu (turuncu), sadece hover/seçim/odakta ve isimdeki imleçte. Açık temada zemin sıcak kâğıt tonu (`#f0ede6`), yüzeyler (kart, hover) sıcak beyaz (`#fdfcfa`). Neden: göz yorgunluğunu asıl ekran parlaklığı belirliyor; aynı koyulukta sıcak ton griden yumuşak algılanıyor, daha koyu gri ise kirli görünüp kontrastı düşürüyor (denenenler: `#fafaf9`, `#f5f5f4`, `#eeedeb`). Gradyan bilerek nötr/sıcak gri; turuncu imlecin tek odak kalması için. Ana buton metin renginde (açıkta siyah, koyuda beyaz).
- Font: IBM Plex Sans + IBM Plex Mono (`@fontsource`, kendi sunucumuzdan).
- Ana sayfa: giriş (durum, isim, rol, bio, butonlar) → şu an çalışılan proje → seçili işler (ilk 5) → yetenekler → son yazılar.
- Giriş: isim (`profile.name`) mono fontla, terminaldeymiş gibi harf harf yazılır + yanıp sönen turuncu blok imleç. Arkasında aşağı doğru kaybolan zemin (`dot-fade`): koyu temada silik nokta ızgarası, açık temada yumuşak sıcak gri gradyan (beyazda noktalar milimetrik kâğıt gibi duruyordu). Hareket azaltma açıksa animasyon yok; ekran okuyucu ismi düz metin alır.
- Resimler: listelerde (projeler, yazılar) kapak solda (mobilde üstte), yoksa yer tutucu yok. Detay sayfasında kapak başta büyük, diğerleri metnin altında galeri.
- Projeler sayfası satır listesi + tür sekmeleri (alt çizgili); modlar yok. En altta sade "Oyun modlarıma göz at →".
- Modlar sayfası (`/mods/`): oyuna göre gruplanmış satır listesi ("LEFT 4 DEAD 2 · 4"; oyun = teknolojilerin ilki), projeler listesiyle aynı satır (`ProjectRow square`): kare küçük görsel solda (mobilde de), "Oyun modu" etiketi başlığın üstünde. Ana sayfada "Seçili işler"in altında dönen vitrin (`ModCarousel` + `ModCard`): tek seferde bir mod, orta boy kart (görsel 160 px), 6 sn'de bir 0,8 sn'lik çapraz geçiş (kartlar aynı hücrede üst üste, yükseklik zıplamaz), görseller sırası gelmeden hemen önce yüklenir; noktalar + "Durdur" butonu, üzerine gelince/odakta durur, arka plan sekmesinde durur, "hareketi azalt" ayarında kendiliğinden dönmez, JS yoksa ilk mod görünür. Mod kartlarında "Oyun modu" etiketi. Başlığın yanında platform profil butonları (admin → Ayarlar, `mod_profiles`; etiket linkten: Steam Workshop / Nexus Mods), en altta "Diğer projelerime göz at →". Mod detayı kısa: solda kare görsel (288 px), sağda "Oyun modu", ad, oyun etiketi ve en altta platform butonu (Steam Workshop). Uzun açıklama yok; ayrıntılar Workshop'ta (içe aktarma da `body` doldurmaz).
- Raf tarzı vitrin denendi, beğenilmedi.
- Admin paneli sitenin paletini ve açık/koyu temasını kullanır (aynı `localStorage` ayarı); sabit `bg-white` yok. Mesaj kutuları `msg-ok` / `msg-error`.
- "Açık kaynak" rozeti yeşil (`--ok`); turuncu sadece isim imlecine ve hover'a ait.
- Ortak sınıflar (`src/styles/global.css`): `eyebrow`, `link`, `tag`, `btn`, `btn-ghost`, `nudge`. Bileşenler: `ProjectRow`, `Cover`, `Gallery`, `ModCard`, `ProjectDetail`, `OpenSourceBadge`.
- Arşiv kopyası: `docs/design-archive/v4.zip` (resim desteğinden önceki hali).

## Açık konular

- Pixel art ikon (sahibi yapacak; araç önerisi: Piskel). Profil fotoğrafı yok.
- Blog: altyapı hazır, gizli. Açmadan önce Markdown (metin içi resim dahil) gerekir.

## Geçmiş

- Sürüm 1-3: toon / Flash havası. Sürüm 3 uygulandı, amatör bulundu.
- Sürüm 4: sade, editoryal. Profesyonel ama kişiliksiz bulundu; yine de geçici tasarım olarak en iyisi seçildi.
- 3 yönlü tuval denemesi (terminal / editoryal / cesur): klişe bulundu.
- Sürüm 5: mavi banner + sol dock. Beğenilmedi, sürüm 4'e dönüldü (arşivlenmedi).

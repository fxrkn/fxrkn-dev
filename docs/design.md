# Design

Durum: **Sürüm 4, içerik yazılırken kullanılacak geçici tasarım olarak seçildi (2026-12-10).** Kalıcı tasarım, içerik hazır olunca ve sahibinin kendi imza fikriyle belirlenecek.

## Yön

- Önce içerik, sonra tasarım. Steam örneği: arayüz değil içerik ön planda. İçerik (proje yazıları, ekran görüntüleri, biyografi) olmadan tasarım oturmuyor.
- Hedef: sade ama özgün (rauno.me, emilkowal.ski, paco.me gibi). Sade zemin + sahibine ait tek bir imza fikri. Örnek: sahibinin wallzen.net'teki yıldızlı banner fikri.
- Kaçınılacaklar: süsleme ile nostalji (parlak buton, rozet, desen), klişe "hacker terminali", krem zemin + serif "editoryal" kalıbı, yapay zeka görselleri.
- İmza fikri adayı: sahibinin kendi yaptığı pixel art ikon (henüz yok).

## Sürüm 4 (güncel)

- Üst menü (logo = site adı (admin → Ayarlar), Projeler, Yazılar, dil, tema).
- Ana sayfa ismi ve unvanı: varsayılan sahip adı (admin → Ayarlar, `site.owner`; yedek değer `src/config/site.ts`) ve unvan (`profile.role` site metni; koddaki varsayılan kaldırıldı, şablon boş gelir; sahibininki "Software Developer / Yazılım geliştirici", 2026-12-18). Admin'deki `profile.name` sahip adını ezer. "Engineer" / "Mühendis" bilinçli olarak kullanılmıyor (TR'de mühendis unvanı lisans gerektirir). Kenar çubuğu yok. Tek sütun, `max-w-4xl`; büyük ekranda genişler (`xl` 5xl, `2xl` 6xl; header, içerik ve footer birlikte). Bölümler kutu yerine boşluk ve ince çizgiyle ayrılır.
- Renk: sıcak gri + tek vurgu (turuncu), sadece hover/seçim/odakta ve isimdeki imleçte. Açık temada zemin sıcak kâğıt tonu (`#f0ede6`), yüzeyler (kart, hover) sıcak beyaz (`#fdfcfa`). Neden: göz yorgunluğunu asıl ekran parlaklığı belirliyor; aynı koyulukta sıcak ton griden yumuşak algılanıyor, daha koyu gri ise kirli görünüp kontrastı düşürüyor (denenenler: `#fafaf9`, `#f5f5f4`, `#eeedeb`). Gradyan bilerek nötr/sıcak gri; turuncu imlecin tek odak kalması için. Ana buton metin renginde (açıkta siyah, koyuda beyaz).
- Font: IBM Plex Sans + IBM Plex Mono (`@fontsource`, kendi sunucumuzdan).
- Tema: koyu varsayılan; ziyaretçi açığı seçerse `localStorage`'da hatırlanır (işletim sistemi tercihine bakılmaz). Açık tema yukarıdaki palet, koyu tema `.dark`.
- Ana sayfa sadece sahibini gösterir: giriş + hızlı bağlantılar (Projeler ana buton, Hakkımda, Modlar, blog açıksa Yazılar). Ayarlar'daki iletişim bağlantıları (GitHub vb.) ana sayfada tekrar edilmez: footer'da var, GitHub'a avatar zaten götürüyor (2026-12-17). Proje/mod listesi, öne çıkan proje ve son yazılar ana sayfada yok (sahibi istedi, 2026-12-17). Geniş ekranda giriş dikeyde ortalanır (`min-h-[60svh]`).
- Giriş iki sütun: solda durum, isim, rol, bio, yetenekler (`profile.skills`, ayrı bölüm yok; kutusuz mono metin, aralarda soluk nokta; sığmazsa alt satıra geçer, tek satır şartı yok. Kutulu etiketler kalabalık duruyordu, 2026-12-18). Masaüstünde giriş ekranla büyür (`xl`/`2xl`: isim 6xl→7xl, rol 3xl, bio 18→20 px, avatar 208→240 px, butonlar 44 px; sahibi masaüstünde küçük buldu, 2026-12-18) ve butonlar; sağda GitHub avatarı (`github.com/<kullanıcı>.png`, yuvarlatılmış kare, altında silik "github →", profile bağlantı). Mobilde avatar küçük ve metnin üstünde. GitHub kullanıcı adı boşsa avatar yok, giriş tek sütun.
- Hakkımda (`/about/`, menüde ilk sıra): başlık + `about.body` site metni (sahibinin kendi kaleminden; metin boşsa sadece başlık) + altta sade "Projelerime göz at →" (projeler/modlar sayfalarındaki bağlantıyla aynı stil). Home'daki rol ve yetenekler burada tekrar edilmez: home "ne yapıyorum", hakkımda "kimim, buraya nasıl geldim" (2026-12-18). Zaman çizelgesi denendi, kaldırıldı: şimdilik gösterecek yeterli olay yok, kariyer ilerleyince yeniden düşünülebilir (sahibi, 2026-12-18; kod git geçmişinde).
- Giriş: isim (`profile.name`) mono fontla, terminaldeymiş gibi harf harf yazılır + yanıp sönen turuncu blok imleç. Arkasında aşağı doğru kaybolan zemin (`dot-fade`): koyu temada silik nokta ızgarası, açık temada yumuşak sıcak gri gradyan (beyazda noktalar milimetrik kâğıt gibi duruyordu). Hareket azaltma açıksa animasyon yok; ekran okuyucu ismi düz metin alır.
- Resimler: listelerde (projeler, yazılar) kapak solda (mobilde üstte), yoksa yer tutucu yok. Detay sayfasında kapak başta büyük, diğerleri metnin altında galeri.
- Projeler sayfası satır listesi + tür sekmeleri (alt çizgili); modlar yok. En altta sade "Oyun modlarıma göz at →".
- Modlar sayfası (`/mods/`): oyuna göre gruplanmış kare kart ızgarası ("LEFT 4 DEAD 2 · 4"; oyun = teknolojilerin ilki), `ModTile`: kare görsel, altında ad ve varsa oyun dışındaki teknolojiler; mobilde 2, tablette 3, genişte 4 sütun. Görsel yoksa boş kare (ızgara bozulmasın). Neden: Steam önizlemeleri kare; dikey dikdörtgen çerçeve kırpar ya da boşluk bırakır, satır listesinde görsel küçük kalıyordu (sahibi onayladı, 2026-12-17). Başlığın yanında platform profil butonları (admin → Ayarlar, `mod_profiles`; etiket linkten: Steam Workshop / Nexus Mods), en altta "Diğer projelerime göz at →". Mod detayı kısa: solda kare görsel (288 px), sağda "Oyun modu", ad, oyun etiketi ve en altta platform butonu (Steam Workshop). Uzun açıklama yok; ayrıntılar Workshop'ta (içe aktarma da `body` doldurmaz).
- Raf tarzı vitrin denendi, beğenilmedi. Ana sayfadaki dönen mod vitrini (`ModCarousel`) ana sayfa sadeleşince kaldırıldı (git geçmişinde).
- Admin paneli sitenin paletini ve açık/koyu temasını kullanır (aynı `localStorage` ayarı); sabit `bg-white` yok. Mesaj kutuları `msg-ok` / `msg-error`.
- "Açık kaynak" rozeti yeşil (`--ok`); turuncu sadece isim imlecine ve hover'a ait.
- Ortak sınıflar (`src/styles/global.css`): `eyebrow`, `link`, `tag`, `btn`, `btn-ghost`, `nudge`. Bileşenler: `ProjectRow`, `Cover`, `ModTile`, `Gallery`, `ProjectDetail`, `OpenSourceBadge`.
- Arşiv kopyası: `docs/design-archive/v4.zip` (resim desteğinden önceki hali).

## Açık konular

- Pixel art ikon (sahibi yapacak; araç önerisi: Piskel). Profil fotoğrafı yok.
- Blog: altyapı hazır, gizli. Açmadan önce Markdown (metin içi resim dahil) gerekir.

## Geçmiş

- Sürüm 1-3: toon / Flash havası. Sürüm 3 uygulandı, amatör bulundu.
- Sürüm 4: sade, editoryal. Profesyonel ama kişiliksiz bulundu; yine de geçici tasarım olarak en iyisi seçildi.
- 3 yönlü tuval denemesi (terminal / editoryal / cesur): klişe bulundu.
- Sürüm 5: mavi banner + sol dock. Beğenilmedi, sürüm 4'e dönüldü (arşivlenmedi).

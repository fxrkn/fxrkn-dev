# Architecture

Durum: **Onaylandı (2026-12-07), revize: admin panel + sunucu modu.**

- Responsive tasarım zorunlu.
- Tüm canlı altyapı Cloudflare üzerinde. VDS yok.

## Genel yapı

```
Ziyaretçi ──► Cloudflare Worker (Astro, server mode)
               ├─ /en/*, /tr/*  → D1'den render (sayfa isteği kotadan düşer)
               ├─ /admin/*      → Yönetim paneli (korumalı)
               ├─ /cv/*         → Token kontrol → R2'den PDF
               └─ CSS/JS/görsel → Statik dosya (ücretsiz, sınırsız)
```

- Astro `output: 'server'` + `@astrojs/cloudflare` adapter.
- Trafiği yüksek ya da değişmeyen sayfalar `export const prerender = true` ile statiğe alınabilir.
- Workers Free: günde 100.000 istek (00:00 UTC sıfırlanır). Aşılırsa Error 1027. Paid: 5 USD/ay.

## Veri

| Nerede | Ne |
|---|---|
| D1 | Projeler, yazılar, gösterilecek GitHub repoları, CV linkleri, erişim logları |
| D1 `site_settings` | Site adı, sahip adı, GitHub kullanıcı adı, iletişim linkleri, mod profilleri (tek dilli, admin → Ayarlar). `src/config/site.ts` ve `github.ts` sadece kayıt yoksa yedek değer verir |
| R2 `personal-site-media` (binding `MEDIA`) | Görseller |
| R2 `personal-site-cv` (binding `CV`) | CV PDF. Ayrı bucket: medya rotasındaki bir hata CV'yi sunamaz |
| `src/i18n/ui.ts` | Arayüz metinleri (EN/TR) |

- İçerik alanları iki dilli (EN/TR).
- Admin'de kaydedilen değişiklik anında yayında.

## Sayfalar

| Yol | İçerik |
|---|---|
| `/` | Dile yönlendirme |
| `/[lang]/` | Tanıtım, öne çıkan projeler |
| `/[lang]/projects` | Projeler (GitHub + manuel) |
| `/[lang]/projects/[slug]` | Proje detayı |
| `/[lang]/mods` | Oyun modları vitrini |
| `/[lang]/mods/[slug]` | Mod detayı |
| `/admin/*` | İçerik, repo seçimi, CV linkleri |
| `/cv/[token]` | CV PDF'i (geçerli link ise) |
| `/404` | Bulunamadı |

## CV linkleri

- D1 `links`: token hash, etiket, oluşturma, bitiş, iptal. `access_log`: açılışlar.
- Token saklanmaz, sadece hash'i.
- Geçersizse genel "link geçersiz" sayfası.
- Header'lar: `Cache-Control: private, no-store`, `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer`.
- Yönetim admin panelinden.

## GitHub

- Repo listesi GitHub REST API'den (sadece public repolar döner).
- Hangi repoların gösterileceği admin'den seçilir (D1).
- Yanıtlar önbelleğe alınır. Token sadece sunucu tarafında.

## Kod haritası

| Yer | Ne |
|---|---|
| `src/middleware.ts` | `/admin/*` oturum kontrolü + güvenlik header'ları; `Astro.locals.getSettings()` (istek başına en fazla bir D1 sorgusu) |
| `src/lib/db/settings.ts` | `site_settings` okuma / yazma, doğrulama yardımcıları |
| `src/lib/auth/` | Şifre hash, oturum, brute-force |
| `src/lib/db/` | D1 sorguları (içerik, görsel, CV) |
| `src/lib/github.ts` | GitHub API + D1 önbelleği |
| `src/pages/admin/` | Yönetim paneli |
| `src/pages/[lang]/` | Herkese açık sayfalar |
| `src/pages/cv/[token].astro` | CV linki |
| `src/pages/media/[key].ts` | Görselleri R2'den sunar |
| `scripts/create-admin.ts` | Admin oluştur / şifre sıfırla |
| `migrations/` | D1 şeması |

Site ayarları (`site_settings`, admin → Ayarlar): `site.name`, `site.owner`, `github.username` (boşsa repo gösterilmez; değişirse repo önbelleği ve repo seçimleri silinir), `links`, `mod_profiles` (ikisi JSON). Alan adı koda yazılmaz, `SITE_URL` ortam değişkeninden gelir (`.env.example`).

Ayar ayrıntıları:
- Ayarlar izolat içinde 60 sn önbelleğe alınır (`getSettings`, başarısız okuma önbelleğe yazılmaz). Kaydedince o izolatın önbelleği temizlenir; diğer izolatlar 60 sn'ye kadar eski değeri gösterebilir.
- `links` için `mailto:` adresleri de kabul edilir (http, https, mailto; en fazla 10 satır, adres en fazla 2048 karakter). `mod_profiles` sadece http(s).
- GitHub kullanıcı adı başka bir hesapla değişince (büyük/küçük harf farkı sayılmaz) aynı işlemde `github_cache` ve `github_repos` (gösterilecek repo seçimleri) silinir. Kullanıcı adı ilk kez ayarlanıyorsa sadece `github_cache` silinir. Ayarlar sayfası her zaman önbelleksiz okur. Aksi halde yeni hesaptaki aynı adlı repo, sahibi seçmeden yayına girerdi.
- `github_cache.data` artık `{ username, repos }` tutar; başka kullanıcıya ait ya da eski biçimli önbellek geçersiz sayılır.
- Avatar ve favicon (`src/lib/site-images.ts`, karar #42): yükleme gerekmez, GitHub kullanıcı adı varsa sunucu GitHub avatarını kendisi çeker (Cache API'de 1 gün). Sıra: avatar = yüklenen → GitHub → yok; favicon = yüklenen → avatar → site adının ilk harfi (`src/lib/favicon.ts`). Yüklemeler admin → Ayarlar'dan, R2'de sabit anahtarlarla (`site/avatar`, `site/favicon`); `avatar.version` / `favicon.version` ayarları adreslerdeki `?v=` sürümünü değiştirir. Rotalar: `/avatar`, `/favicon.svg` (resim yuvarlak köşeli SVG'ye gömülü), `/touch-icon` (Safari). `public/favicon.svg` yok.
- `SITE_URL` varsa `Layout.astro` canonical, `og:*` ve (ana sayfa, projeler, modlar, blog liste sayfalarında) hreflang etiketlerini ekler. `/cv/*` ve 404 sayfalarında eklenmez. Yoksa `astro.config.mjs` `site` değerini boş bırakır ve production build uyarı verir.

Kullanılan site metni anahtarları: `profile.name`, `profile.role`, `profile.bio`, `profile.location`, `profile.status`, `profile.skills` (virgülle ayrılmış), `about.body` (Hakkımda sayfası).

Ana sayfa: sadece giriş (profil metinleri, yetenekler, GitHub avatarı) ve hızlı bağlantılar; veritabanından yalnız site metinlerini okur. `is_featured` alanı admin'de duruyor ama şu an sitede kullanılmıyor.
İş türleri: `PROJECT_CATEGORIES` (`src/lib/db/content.ts`): web, tools, library, mod, other. Etiketler `ui.ts` içinde `category.*` (tekil, kartta) ve `categories.*` (çoğul, raf/sekme). GitHub repolarının türü `github_repos.category` (admin → GitHub repoları). `/[lang]/projects/?category=tools` ile filtrelenir. "mod" türündeki projeler projeler listesinde görünmez; kendi sayfaları `/[lang]/mods/` ve detayları `/[lang]/mods/[slug]` (yanlış adresten 301 ile yönlenir; ortak detay bileşeni `ProjectDetail.astro`). Proje + repo birleştirme: `src/lib/project-cards.ts`.

Steam Workshop içe aktarma: admin → Projeler → "Steam Workshop'tan ekle" (`src/pages/admin/projects/import.astro`, `src/lib/steam.ts`). Anahtarsız Steam API; sadece sabit Steam adreslerine istek atılır; görsel boyutu sınırlı indirilir; projeler "mod" türünde, açıklamasız taslak olarak eklenir. Projenin görselleri proje düzenleme sayfasından da yönetilir (yükle / kapak yap / sil; görsel o projeye ait olmalı). Görsel türü her yüklemede dosyanın ilk baytlarından belirlenir (`detectImageType`).

"Açık kaynak" rozeti: manuel projede `source_url` doluysa; GitHub reposunda GitHub bir lisans algıladıysa (`Repo.license`, önbellekte saklanır).

## Açık kararlar

- Admin auth detayları (şifre hash, oturum, brute-force koruması, CSRF). Karar: kendi auth (bkz. decisions #17).
- `IMAGES` kapatıldı (passthrough). `SESSION` KV binding'i adapter tarafından deploy'da otomatik oluşturuluyor; kullanılmıyor, ücretsiz, zararsız.

## Notlar

- Yerelde D1/R2 `wrangler` ile simüle edilir (`.wrangler/` klasörü). Cloudflare hesabı canlıya kadar şart değil.
- Binding'lere erişim: `import { env } from 'cloudflare:workers'` → `env.DB`, `env.MEDIA`, `env.CV`.
- `wrangler.jsonc` değişince `npx wrangler types` çalıştırılır (tipleri günceller).
- Şema değişikliği: yeni dosya `migrations/000N_*.sql`, sonra `npx wrangler d1 migrations apply personal-site --local`.

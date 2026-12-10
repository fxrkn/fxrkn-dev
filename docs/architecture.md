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
| R2 `fxrkn-dev-media` (binding `MEDIA`) | Görseller |
| R2 `fxrkn-dev-cv` (binding `CV`) | CV PDF. Ayrı bucket: medya rotasındaki bir hata CV'yi sunamaz |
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
| `src/middleware.ts` | `/admin/*` oturum kontrolü + güvenlik header'ları |
| `src/lib/auth/` | Şifre hash, oturum, brute-force |
| `src/lib/db/` | D1 sorguları (içerik, görsel, CV) |
| `src/lib/github.ts` | GitHub API + D1 önbelleği |
| `src/pages/admin/` | Yönetim paneli |
| `src/pages/[lang]/` | Herkese açık sayfalar |
| `src/pages/cv/[token].astro` | CV linki |
| `src/pages/media/[key].ts` | Görselleri R2'den sunar |
| `scripts/create-admin.ts` | Admin oluştur / şifre sıfırla |
| `migrations/` | D1 şeması |

Kullanılan site metni anahtarları: `profile.name`, `profile.role`, `profile.bio`, `profile.location`, `profile.status`, `profile.skills` (virgülle ayrılmış).

Ana sayfa: giriş (profil metinleri), öne çıkan proje (`is_featured`), projeler + görünür repolar (ilk 5), yetenekler, son yazılar (blog açıksa). Boş olan bölüm gösterilmez.
Proje türleri: `PROJECT_CATEGORIES` (`src/lib/db/content.ts`), etiketleri `ui.ts` içinde `category.*`. `/[lang]/projects/?category=web` ile filtrelenir.

## Açık kararlar

- Admin auth detayları (şifre hash, oturum, brute-force koruması, CSRF). Karar: kendi auth (bkz. decisions #17).
- `IMAGES` kapatıldı (passthrough). `SESSION` KV binding'i adapter tarafından deploy'da otomatik oluşturuluyor; kullanılmıyor, ücretsiz, zararsız.

## Notlar

- Yerelde D1/R2 `wrangler` ile simüle edilir (`.wrangler/` klasörü). Cloudflare hesabı canlıya kadar şart değil.
- Binding'lere erişim: `import { env } from 'cloudflare:workers'` → `env.DB`, `env.MEDIA`, `env.CV`.
- `wrangler.jsonc` değişince `npx wrangler types` çalıştırılır (tipleri günceller).
- Şema değişikliği: yeni dosya `migrations/000N_*.sql`, sonra `npx wrangler d1 migrations apply fxrkn-dev --local`.

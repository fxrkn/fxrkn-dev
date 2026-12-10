# Teknoloji Araştırması (2026-12-07)

Durum: **Öneri, henüz onaylanmadı.**

## Önerilen yapı

| Katman | Seçim | Neden |
|---|---|---|
| Dil | TypeScript | Tip güvenliği, iş piyasasında standart |
| Framework | Astro (statik) + gerektiğinde React bileşenleri | Varsayılan olarak neredeyse sıfır JS gönderir, hızlıdır. React/TS deneyimi de kazandırır |
| İçerik | Repo içinde Markdown/MDX (Astro content collections) | CMS gerekmez, kontrol tamamen sende |
| Hosting | Cloudflare Workers (static assets) | Statik dosya istekleri ücretsiz ve sınırsız, HTTPS ve özel alan adı var |
| Dinamik kısım | Küçük bir Worker (TS), sadece `/cv` için | Sitenin geri kalanı statik kalır |
| CV dosyası | Private R2 bucket | Build çıktısına ve git'e hiç girmez |
| CV erişimi | Cloudflare Access, e-posta + tek kullanımlık kod | Auth kodu yazmaya gerek yok. Kimin göreceğini sen eklersin |
| GitHub | Build sırasında GraphQL API ile çekme + günlük otomatik rebuild | Token istemciye hiç gitmez, runtime yükü olmaz |

Tahmini maliyet: ~0 USD/ay. Sadece alan adı ücreti ödenir.

## Alternatif

**Next.js (Vercel veya Cloudflare üzerinde):** İş ilanlarında daha çok geçer, ama bu site için fazla ağır. Daha fazla JS, daha fazla karmaşıklık getirir. Vercel'in ücretsiz planı ticari kullanımı yasaklıyor. Freelance iş alma amacı varsa Pro plan gerekir.

## Doğrulanan limitler

- Cloudflare Access ücretsiz plan: en fazla 50 kullanıcı. Fazlası kullanıcı başına 7 USD/ay.
- R2 ücretsiz plan: 10 GB depolama, egress (veri çıkışı) ücretsiz.
- Vercel Hobby: sadece kişisel ve ticari olmayan kullanım.
- Astro statik çıktı için Cloudflare adapter'ı gerekmez. Adapter sadece SSR için kullanılır.

## CV güvenliği: kritik noktalar

- PDF hiçbir zaman `public/` klasörüne, build çıktısına veya git'e girmeyecek.
- Yanıt header'ları: `Cache-Control: private, no-store` ve `X-Robots-Tag: noindex`.
- `/cv` sitemap'e eklenmeyecek.
- PDF metadata'sı temizlenecek. Ev adresi ve telefonun çıkarılması düşünülebilir.
- İstenirse ek olarak süreli imzalı linkler kullanılabilir (tek seferlik paylaşım için).

## Senin karar vermen gerekenler

1. Astro + React mı, yoksa Next.js mi?
2. CV erişim yöntemi: e-posta onaylı (Access) mı, süreli link mi, ikisi birden mi?
3. Freelance veya ticari kullanım planı var mı?
4. Cloudflare'e bağımlı olmak (DNS, hosting, Access) senin için sorun mu?
5. Blog, çoklu dil veya analytics gerekli mi?

## Kaynaklar

- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations
- https://developers.cloudflare.com/r2/pricing
- https://www.cloudflare.com/plans/sase-zero-trust.md
- https://vercel.com/docs/plans/hobby
- https://docs.astro.build/en/guides/integrations-guide/cloudflare/

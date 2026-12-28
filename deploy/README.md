# Sunucuya Deploy

Backend + PostgreSQL tek bir Ubuntu 24.04 sunucusunda (VPS/VDS) Docker Compose ile çalışır.
Caddy, `<ip-tireli>.sslip.io` alan adı için otomatik ve ücretsiz HTTPS sertifikası alır.
Frontend Vercel'de, ücretsiz `<proje>.vercel.app` adresinde. En az 2 GB, tercihen 4 GB RAM.

## 1. `.env` dosyasını sunucuya kopyala
Bilgisayarındaki `.env` dosyasını sunucuda ev klasörüne (`root` için `/root/.env`) koy.
- MobaXterm: SSH oturumunda soldaki dosya paneline sürükle bırak.
- ya da PowerShell: `scp .env root@<IP>:~/.env`

## 2. Kurulum komutu (sunucuda)
```bash
curl -fsSL https://raw.githubusercontent.com/efeylm/sigmoid-ai-agent-hackathon/main/deploy/setup.sh | bash
```
Sonunda `HAZIR! API adresi: https://<ip-tireli>.sslip.io` ve erişim kodu yazar.
80 ve 443 portları sağlayıcının panelinde de açık olmalı.

## 3. Vercel
- Root Directory: `frontend`
- Environment Variable: `NEXT_PUBLIC_API_URL = https://<ip-tireli>.sslip.io`
- CORS: `*.vercel.app` varsayılan olarak izinli. Özel alan adı kullanırsan sunucudaki `~/app/.env`'e
  `CORS_ORIGINS=https://alanadin.com` ekleyip kurulum komutunu tekrar çalıştır.

## 4. Erişim kodu (maliyet koruması)
Kod boşsa setup.sh rastgele bir kod üretir. Değiştirmek için `~/app/.env` dosyasını düzenle,
sonra kurulum komutunu tekrar çalıştır:
```
APP_ACCESS_CODE=kodun-buraya
REPORT_DAILY_LIMIT_PER_IP=5
REPORT_DAILY_LIMIT_TOTAL=30
```
- Birden fazla kod virgülle verilebilir (`APP_ACCESS_CODE=cv2026,mulakat`): birini kaldırınca sadece o kod geçersiz olur.
- Ana sayfa herkese açıktır; geçmiş raporlar da kodsuz görüntülenir. Kod yalnızca "Rapor Oluştur"a basınca sorulur.
- Doğrudan açılan link: `https://<vercel-adresin>/?code=kodun-buraya` (kod tarayıcıda saklanır, adres çubuğundan silinir).
- Limitler günlük, gece yarısı sıfırlanır; `0` sınırsız demektir.

## Güncelleme / bakım
Kurulum komutunu tekrar çalıştırmak yeni kodu çeker ve yeniden başlatır.
```bash
# Loglar
cd ~/app && docker compose -f docker-compose.prod.yml logs -f backend
```
`.env` sadece sunucuda durur, repoya asla commit edilmez.

## Oracle Cloud notu
Oracle kullanıyorsan kullanıcı `ubuntu`'dur ve 80/443 için Security List'e ayrıca **Ingress Rule**
(Source `0.0.0.0/0`, TCP, port `80,443`) eklemen gerekir.

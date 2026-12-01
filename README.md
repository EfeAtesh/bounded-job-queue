# Dolu iş kuyruğuna backpressure

Sunucu, devam eden iş dahil en fazla iki işi tutar. Kuyruk dolunca 503 ve Retry-After başlığı döner. Bu örnek servis genelindeki kapasite sınırını gösterir. Kullanıcı başına kota için 429 ayrı bir sözleşmedir. Bellek içi işler süreç kapanınca kaybolur.

## Çalıştırma

Node.js 24 veya üstü yeterli. Harici paket kurulumu gerekmez.

```bash
npm test
npm start             # Ayrı bir terminalden aşağıdaki isteği gönder
curl -i -X POST http://localhost:3000/jobs &
curl -i -X POST http://localhost:3000/jobs &
curl -i -X POST http://localhost:3000/jobs &
wait
```

Otomatik doğrulama için `npm test` çalıştır.

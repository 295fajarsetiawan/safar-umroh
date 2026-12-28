# Go Umroh — OpenAPI Contract & Mock API (Online + Lokal)

Folder `demo/mock_api/` menyatukan **kontrak OpenAPI 3.0.3**, **Swagger UI online**, **static mock JSON di GitHub Pages**, serta **Mock API server lokal (Full CRUD)** untuk pengembangan UI Flutter (`go_umroh` & `go_umroh_mutowif`).

---

## 1. Mode Online via GitHub Pages (Langsung Bisa Diakses Mobile / HP)

Cocok untuk menguji tampilan UI dan data `GET` langsung dari HP fisik di mana saja tanpa perlu satu Wi-Fi lokal:

- **Swagger UI Online:** `https://295fajarsetiawan.github.io/safar-umroh/mock_api/docs.html`
- **OpenAPI YAML (untuk codegen Flutter):** `https://295fajarsetiawan.github.io/safar-umroh/mock_api/openapi.yaml`
- **OpenAPI JSON:** `https://295fajarsetiawan.github.io/safar-umroh/mock_api/openapi.json`
- **Base Static Mock JSON (`GET`):** `https://295fajarsetiawan.github.io/safar-umroh/mock_api/v1/`
  - `v1/programs.json` & `v1/programs/1.json`
  - `v1/travels.json` & `v1/travels/safar.json`
  - `v1/journeys.json`, `v1/journeys/1.json`, `v1/journeys/1/id-card.json`, `v1/journeys/1/docs.json`, `v1/journeys/1/logistics.json`, `v1/journeys/1/checklist.json`, `v1/journeys/1/rundown.json`, `v1/journeys/1/payments.json`
  - `v1/home/banners.json`, `v1/promos.json`, `v1/articles.json`, `v1/announcements/latest.json`
  - `v1/payments/banks.json`, `v1/finance/transactions-jamaah.json`, `v1/finance/transactions-mutowif.json`, `v1/finance/savings.json`
  - `v1/worship/guides.json`, `v1/worship/prayers.json`
  - `v1/mutowif/dashboard.json`, `v1/mutowif/schedules.json`, `v1/mutowif/groups/1/members.json`, `v1/mutowif/tasks.json`
  - `v1/live-sessions/1.json`

> Catatan: GitHub Pages adalah static hosting (hanya melayani `GET`). Untuk operasi tulis (`POST`/`PUT`/`PATCH`), gunakan Mode Lokal di bawah ini.

---

## 2. Mode Lokal Full CRUD (`GET/POST/PUT/PATCH`)

Jalankan dari root workspace:

```bash
HOST=0.0.0.0 node demo/mock_api/server.js
```

- **iOS Simulator / Web:** `http://127.0.0.1:4010`
- **Android Emulator:** `http://10.0.2.2:4010`
- **HP Fisik (satu Wi-Fi):** `http://<IP-LOKAL-MAC>:4010`
- **Swagger UI Lokal:** `http://127.0.0.1:4010/docs`

---

## 3. Generate Model Flutter (Freezed + Dio) dari OpenAPI

Tambahkan `swagger_parser` di `dev_dependencies`, lalu buat `swagger_parser.yaml` di `go_umroh/` atau `go_umroh_mutowif/`:

```yaml
swagger_parser:
  schema_path: ../demo/mock_api/openapi.yaml
  output_directory: lib/core/network/generated
  json_serializer: freezed
  put_clients_in_folder: true
  root_client: true
```

Jalankan:
```bash
dart run swagger_parser
dart run build_runner build --delete-conflicting-outputs
```

---

## 4. Regenerate Setelah Update Data / Kontrak

```bash
node demo/mock_api/build_openapi.js && node demo/mock_api/build_static_mocks.js
```

# AZATH0TH · Автомат нөөц (хувийн репод)

`AZATH0TH-myth` репо нээлттэй (public) тул нөөцийг **тусдаа хувийн (private) `azath0th-backups` репод** хадгална.

Энэ хавтсанд:
- `backup.mjs` — Supabase-ээс бүх өгөгдлийг `backups/YYYY-MM-DD.json` болгон татна; `--media` нэмбэл Storage-ийн бүх файлыг татна.
- `backup.yml` — GitHub Action: долоо хоног бүр JSON нөөц commit хийнэ, сарын эхний долоо хоногт медиаг zip болгож Release-д хавсаргана.

Хувийн репод байрших бүтэц:
```
azath0th-backups/
  backup.mjs
  .github/workflows/backup.yml
  backups/2026-11-29.json …
```
Secrets (`Settings → Secrets and variables → Actions`): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
`service_role` түлхүүрийг зөвхөн хувийн репогийн Secrets-д хадгална — кодонд, чатад, нээлттэй репод хэзээ ч бүү бич.

Сэргээх: `backups/…json` файлыг workspace-ийн Тохиргоо → «⇧ Файлаас импортлох»-оор шууд оруулна (автомат нөөцийн хэлбэрийг таньдаг).

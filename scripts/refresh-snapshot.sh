#!/usr/bin/env bash
# Refresh snapshot deal harian — RENCANA, JANGAN DI-CRON sebelum Cos setuju.
#
# Yang dilakukan script ini (HANYA):
#   1. Ambil ulang 50 deal terbaru lewat scripts/fetch-deals.py
#      (pakai kredensial connector yang tersimpan di VM ini, tidak pernah
#      ditulis ke repo).
#   2. Commit lokal data/deals.json yang berubah.
#
# Yang TIDAK dilakukan script ini:
#   - TIDAK push otomatis ke GitHub. Publish manual setelah dicek:
#         git push origin main
#   - TIDAK dibuat cron. Mengaktifkan refresh harian (cron) adalah
#     keputusan Cos.
#
# Syarat jalan: repo ini sudah punya remote origin + git identity terisi.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/fetch-deals.py --limit 50
git add data/deals.json
if git commit -m "chore: refresh snapshot deal $(date -u +%F)"; then
  echo "Snapshot diperbarui + commit lokal."
else
  echo "Tidak ada perubahan deal."
fi
echo "Untuk publish ke live: git push origin main (manual, setelah dicek)."

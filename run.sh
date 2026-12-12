#!/bin/sh
# Jalankan demo lokal web pencari deal SpillPromo.
# Satu perintah, tanpa login, tanpa build step, tanpa kredensial.
# Buka http://localhost:8080 di browser (atau HP satu Wi-Fi, ganti localhost
# dengan IP laptop).
cd "$(dirname "$0")" || exit 1
echo "Demo lokal: http://localhost:8080"
echo "Berhenti dengan Ctrl+C."
python3 -m http.server 8080

# Pos Ronda 3D

Dunia pos ronda interaktif menggunakan HTML, CSS, JavaScript ES Modules, dan Three.js 0.170.0 dari CDN.

## Menjalankan

Jalankan server HTTP lokal dari folder proyek, misalnya:

```powershell
python -m http.server 8000
```

Buka `http://localhost:8000` di browser. Proyek dapat di-deploy ke GitHub Pages tanpa npm atau proses build.

Proyek ini dikerjakan berdua. Poster menampilkan foto anggota dari `assets/foto-kelompok.jpg` dan `assets/foto-kelompok2.jpg`; keduanya dapat dipilih dan diatur posisi, rotasi, serta skalanya seperti objek lain.

## Kontrol

- Putar kamera dengan menyeret adegan; zoom dengan roda mouse.
- Gunakan tombol Tampak Depan, Tampak Atas, dan Reset Kamera untuk sudut kamera siap pakai.
- Pilih objek dengan klik pada adegan atau namanya di panel.
- Pilih mode Posisi, Rotasi, atau Skala, lalu geser gizmo atau tekan tombol +/- sumbu. Reset objek mengembalikan transformasi awal.
- Atur intensitas dan warna cahaya; tombol mode mengganti suasana siang/malam.
- Pilih Flat, Lambert, Phong, atau Standard; aktifkan Wireframe untuk melihat rangka geometri.
- Klik kentongan untuk menggoyang dan membunyikannya, petromaks untuk menyalakan/mematikan lampu, atau TV untuk mengganti warna layar.

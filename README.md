# Pos Ronda 3D
Tugas 3 Komputer Grafik (IF38022)
Teknik Informatika, Universitas Suryakancana

Aplikasi web 3D interaktif berbasis Three.js bertema pos ronda.

- Website: https://nrlasari.github.io/Computer-Graphics/
- Repositori: https://github.com/Nrlasari/Computer-Graphics.git

## Tema Adegan
Pos ronda tempat warga berjaga, berisi kentongan, meja catur, bangku,
TV tabung, termos, lampu petromaks, dan poster foto anggota.

## Fitur
- Mengatur posisi, rotasi, dan skala benda dengan mouse atau tombol
- Kamera orbit, zoom, Tampak Depan, Tampak Atas, dan Reset Kamera
- Slider intensitas, warna cahaya, dan mode siang/malam
- Shading Flat, Lambert, Phong, Standard, dan wireframe
- Tekstur foto anggota, lantai, dan dinding
- Interaksi kentongan, petromaks, dan TV

## Penjelasan Shading
- Flat: tiap bidang diberi terang yang rata, sehingga sisi-sisinya terlihat tegas.
- Lambert: pantulan cahaya menyebar, permukaan tampak doff tanpa kilap.
- Phong: menambahkan titik kilap, cocok untuk permukaan mengilap.
- Standard: material berbasis fisika, diatur lewat kekasaran (roughness) dan sifat logam (metalness).
- Wireframe: hanya menampilkan garis rangka objek (mode tampilan, bukan jenis shading).

## Pembagian Tugas
1. Siti Dewi Nurlaela Sari (5520123109)
   - Objek dan bangunan, kamera, transformasi
   - Pencahayaan, interaksi, dan tampilan
   - Pengujian, publikasi, dan laporan
2. M Ihsanul Akmal (5520123100)
   - Tekstur foto dan shading: perbaikan, pengujian, dan penjelasan

## Struktur Folder
- `index.html` : halaman utama
- `css/style.css` : tampilan
- `js/main.js` : render loop
- `js/scene.js`, `js/objects.js` : bangunan dan benda
- `js/camera.js`, `js/transform.js` : kamera dan transformasi
- `js/lighting.js`, `js/shading.js` : cahaya dan material
- `js/interaction.js`, `js/ui.js` : interaksi dan panel
- `assets/` : foto anggota

## Cara Menjalankan
1. Jalankan `py -m http.server 8000` di folder proyek.
2. Buka `http://localhost:8000`.

## Cara Mengontrol
- Seret mouse: memutar kamera
- Roda mouse: zoom
- Klik benda atau tombol di panel: memilih benda

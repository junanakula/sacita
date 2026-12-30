# Portal informasi SACITA V2.6 Simple
Portal informasi untuk UPT SMP Negeri 4 Pringsewu. Halaman profil, proses dan galeri saja; tidak ada formulir login, keranjang, harga, pembayaran, atau data transaksi. Aplikasi utama berjalan di Apps Script (tautan eksternal).

1. Ganti APP_URL di config.js dengan URL deployment Apps Script V2.6 yang berakhir /exec.
2. Upload isi folder github-pages ke repository GitHub Pages, aktifkan Pages dari main/root.
3. Atur Custom domain dan CNAME sesuai domain yang diotorisasi sekolah. Aktifkan HTTPS.
4. Uji portal, tautan aplikasi, dan sinkronisasi informasi GET publik (?portal=1). Jika browser memblokir CORS/koneksi, informasi bawaan tetap tersedia dan tautan aplikasi tetap berfungsi. Pengujian pada deployment nyata diperlukan.
5. Jika aset diubah, ganti versi CACHE di sw.js. Jangan simpan token, password, data pembayaran, atau data pribadi di repository. Publikasikan hanya foto/konten yang telah disetujui untuk publik.

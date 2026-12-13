# Echo Room

Website komunitas untuk menemukan ruang obrolan, bergabung dalam percakapan, dan membuat ruang sendiri. Antarmuka berbahasa Indonesia, responsif untuk desktop dan ponsel, dan berjalan langsung tanpa instalasi dependency.

## Menjalankan di VS Code

1. Buka folder ini di VS Code.
2. Buka `index.html`, lalu klik kanan dan pilih **Open with Live Server** (jika ekstensi Live Server tersedia).
3. Alternatif: buka `index.html` langsung di browser. Semua fitur utama tetap berjalan.

Tidak perlu `npm install` atau proses build. Ruang yang dibuat tersimpan di `localStorage` browser yang sedang digunakan.

## Fitur

- Jelajahi ruang berdasarkan kategori dan cari ruang berdasarkan nama/topik.
- Buka ruang dan kirim pesan pada sesi browser.
- Buat ruang kustom; daftar ruang tersimpan di browser.
- Terbitkan utas berbasis teks dengan nama samaran acak yang menetap di browser dan tidak bisa diubah dari antarmuka.
- Tidak menyediakan unggahan gambar atau media pada utas.
- Pemilih emoji dan stiker animasi berbasis emoji; hashtag pada utas bisa diketuk untuk mencari topik.
- Beranda menampilkan feed utas komunitas, termasuk cerita contoh, serta seluruh ruang yang tersedia.
- Suka, komentar anonim beravatar huruf, simpan, dan bagikan utas; utas simpanan dapat dibuka dari menu Tersimpan.
- Halaman Akun berisi preferensi lokal serta riwayat utas dan komentar sendiri; utas/komentar sendiri dapat diedit atau dihapus.
- Halaman Dukung Echo Room menampilkan rancangan Echo Plus, dukungan satu kali, sponsor ruang, paket kampus, dan iklan kontekstual.
- Layar login demonstrasi menyediakan akun admin, user, dan premium; nama pribadi dapat diatur, tetapi posting dan komentar memakai nama anonim.
- Layout responsif untuk desktop dan ponsel.

## Catatan

Ini adalah prototipe front-end mandiri. Pesan, utas, komentar, reaksi, simpanan, preferensi, dan sesi demo disimpan di `localStorage`; data tidak disinkronkan antar pengguna/perangkat. Akun demonstrasi: `admin` / `EchoAdmin123!`, `user` / `EchoUser123!`, `premium` / `EchoPremium123!`. Kredensial disimpan di kode browser dan hanya untuk presentasi—login serta pembatasan peran ini tidak aman untuk produksi. Sistem nyata membutuhkan backend autentikasi, password yang di-hash, database, dan otorisasi server. Feed memiliki 54 utas contoh. Stiker dirender sebagai animasi emoji berbasis CSS, tanpa file gambar. Halaman monetisasi hanya pratinjau dan tombolnya tidak memproses pembayaran. Langganan, dukungan, sponsor, paket kampus, dan iklan memerlukan backend, integrasi pembayaran/kontrak, moderasi, serta kebijakan privasi sebelum diluncurkan. Nama pribadi hanya profil lokal; utas, komentar, dan pesan ruang menggunakan nama anonim. Jangan sertakan detail yang dapat mengenali diri sendiri di dalam utas. Font memakai Google Fonts dengan font sistem sebagai fallback.

# API Perpuskita (Backend)

Express + Prisma + PostgreSQL.

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi `DATABASE_URL` dan `JWT_SECRET` (string acak panjang).
3. `npm run migrate` (membuat/ memperbarui tabel)
4. `npm run seed` (mengisi katalog awal: 8 buku siap baca; aman diulang)
5. `npm run dev`
6. Cek `http://localhost:8080/healthz` dan dokumentasi di `http://localhost:8080/swagger`.

Agar bisa diakses dari HP/emulator, backend harus berjalan di laptop yang sama jaringannya
(port 8080 jangan diblokir firewall).

## Endpoint
| Method | Path | Keterangan |
|---|---|---|
| POST | /api/auth/register | nama, email, password (min 6) |
| POST | /api/auth/login | -> `data.token`, `data.user` |
| GET/PUT | /api/profile | butuh token |
| PUT | /api/profile/password | `password_lama`, `password_baru` |
| GET | /api/buku?q=&page=&limit=&milik=saya | katalog bersama; `q` mencari judul atau penulis (semua buku); `milik=saya` hanya menampilkan buku yang kamu tambahkan -> `data[]` + `meta{page,limit,total}`. Tiap buku memuat `peminjaman_aktif_id` (id pinjaman aktif milikmu, atau null) |
| GET | /api/buku/:id | semua pengguna |
| GET | /api/buku/:id/baca | isi buku; hanya pemilik atau peminjam yang masa pinjamnya belum habis |
| POST | /api/buku | judul, penulis, tahun_terbit, stok, isi (opsional) |
| PUT/DELETE | /api/buku/:id | hanya yang menambahkan buku; tidak bisa dihapus saat sedang dipinjam |
| GET | /api/peminjaman?status=aktif\|selesai | peminjaman milikmu (+ `terlambat`) |
| POST | /api/peminjaman | `{"buku_id": 1}` -> stok -1, jatuh tempo 7 hari |
| PUT | /api/peminjaman/:id/kembali | stok +1 |

Aturan peminjaman: stok harus > 0, satu orang tidak bisa meminjam buku yang sama dua kali sekaligus,
dan hanya peminjam yang bisa mengembalikan. Lama pinjam diatur di `src/services/peminjamanService.js`.

Format error: `{"error": {"message": "...", "code": "..."}}`

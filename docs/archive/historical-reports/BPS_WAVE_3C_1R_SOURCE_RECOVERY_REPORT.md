# Laporan Pemulihan Sumber Geospasial Wave 3C.1-R

**Proyek:** Lampung Insight  
**Tanggal pemeriksaan:** 26 November 2026 (Asia/Jakarta)  
**Status akhir:** **BLOCKED**

## Ringkasan

Katalog Satu Data Indonesia mengidentifikasi dataset **BATAS_KABKOTA_AR_2026** sebagai terbitan Badan Informasi Geospasial (BIG). Resource utamanya menunjuk ke layanan ArcGIS REST BIG, layer 0, yang didokumentasikan sebagai poligon dan menyediakan query dalam format JSON atau GeoJSON dengan CRS EPSG:4326.

Halaman katalog dapat diakses, tetapi endpoint metadata dan query BIG tidak merespons dari lingkungan ini sebelum batas waktu. Fallback unduh pada data.go.id mengembalikan HTTP 400. Tidak ada berkas geometri yang berhasil diunduh; karena itu tidak ada berkas raw atau hash geometri untuk dicatat. Tidak ada join atau pemetaan yang dilakukan.

## Sumber dan identitas layanan

| Elemen | Hasil |
|---|---|
| Penerbit | Badan Informasi Geospasial (BIG), sesuai organisasi dan metadata katalog |
| Dataset katalog | BATAS_KABKOTA_AR_2026 |
| Dataset ID | 1897ac11-744b-466e-bea4-17602ec7c3bc |
| Halaman katalog | [data.go.id — BATAS_KABKOTA_AR_2026](https://data.go.id/dataset/dataset/batas_kabkota_ar_2026) |
| Resource layanan | BATAS_KABKOTA_AR |
| Resource ID | ddf13e07-ad3d-48bc-81ee-8748148df09c |
| Resource URL | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer |
| Layanan / layer | BATASWILAYAH/BATAS_KABKOTA_AR/MapServer, layer ID 0 |
| Endpoint metadata | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0?f=pjson |
| Endpoint query | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query |
| Format respons query | JSON atau GeoJSON (didukung metadata layanan); format yang disasar untuk geometri adalah GeoJSON |
| CRS | EPSG:4326 / WGS 84 menurut metadata layer |
| Jenis geometri | Polygon menurut metadata layer |
| Unduhan lokal | Tidak berhasil |
| SHA-256 geometri | Tidak tersedia karena tidak ada file yang diunduh |

Metadata layer menyebut field administrasi, termasuk KDBBPS, KDPBPS, WADMKK, dan WADMPR. Dokumentasi REST menampilkan operasi Query pada layer tersebut. Referensi resmi: [metadata layer BIG](https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0) dan [form operasi Query](https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query).

Permintaan GeoJSON Lampung yang akan digunakan bila koneksi tersedia (belum berhasil diambil):

https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query?where=WADMPR%3D%27Lampung%27&outFields=*&returnGeometry=true&outSR=4326&f=geojson

Penyebutan URL tersebut hanya merekam parameter endpoint yang didukung; jumlah fitur, cakupan 15 kabupaten/kota, serta keberhasilan respons belum dibuktikan melalui query.

## Akses dan upaya pengambilan

Seluruh pengujian dilakukan dengan HTTP GET tanpa kredensial. Tidak ada API key yang digunakan atau dicetak.

| Tahap | Endpoint / metode | Hasil |
|---|---|---|
| Halaman katalog | GET halaman dataset data.go.id dengan Invoke-WebRequest | HTTP 200; HTML berhasil dibaca |
| Kandidat API metadata katalog | GET /api/3/action/package_show?id=batas_kabkota_ar_2026 | HTTP 404 Not Found; rute ini tidak menyediakan metadata pada portal tersebut |
| Metadata layer BIG | GET endpoint layer dengan Invoke-WebRequest | Timeout; WebException; tidak ada respons HTTP |
| Metadata layer BIG, klien alternatif | GET endpoint layer dengan curl, batas 15 detik | HTTP 000; curl exit 28; connection timed out setelah sekitar 15 detik; alamat remote tidak diperoleh |
| Query count kecil BIG | GET Query dengan WADMPR='Lampung', returnCountOnly=true, f=json; curl, batas 15 detik | HTTP 000; curl exit 28; connection timed out setelah sekitar 15 detik; tidak ada jumlah fitur |
| Fallback unduh portal | GET /api/dataset/download dengan URL resource BIG dan nama file | HTTP 400 Bad Request; body: “URL tidak valid atau format enkripsi salah” |
| Unduhan GeoJSON | Tidak dijalankan setelah metadata/query BIG gagal dan fallback menolak URL | Tidak berhasil; tidak ada file raw |

Katalog live yang dibaca dari shell menyatakan resource utama berstatus aktif dan menyimpan pemeriksaan URL dengan status 200 pada 26 November 2026 pukul 02:08 WIB. Pembacaan katalog melalui indeks web sebelumnya menampilkan status berbeda (“URL Bermasalah”). Apa pun status katalog tersebut, percobaan langsung dari lingkungan ini mengalami timeout. Dua resource tambahan yang tercantum pada halaman menunjuk ke beranda BIG, bukan berkas geometri langsung.

## Lisensi, atribusi, dan provenance

Halaman dataset memberi label **Terbuka**, mencantumkan BIG sebagai penerbit, serta menyebut dataset sebagai geodatabase batas wilayah administrasi kabupaten/kota edisi Juni 2026. BIG menyatakan bahwa data geospasial terbukanya boleh digunakan, diolah, diintegrasikan, dan didistribusikan untuk keperluan pendidikan, penelitian, serta penggunaan komersial maupun nonkomersial; atribusi **“Badan Informasi Geospasial / BIG”** wajib dicantumkan. Data disediakan apa adanya dan data mentah tidak boleh dijual langsung. Ketentuan tercantum di [Syarat Penggunaan Data Terbuka BIG](https://geoportal.big.go.id/indekspetarbi/).

Katalog tidak menampilkan pengenal lisensi standar. Halaman katalog juga menyatakan data masih dalam proses pemenuhan Prinsip Satu Data Indonesia. Terdapat pertentangan internal pada deskripsi edisi: edisi disebut **Juni 2026**, tetapi disebut sebagai pemutakhiran dari edisi **Desember 2026**. Tanggal Desember 2026 berada setelah tanggal publikasi katalog 21 Agustus 2026, sehingga riwayat edisi tidak dapat dipastikan dari deskripsi tersebut. Metadata layer sendiri tidak mengisi kolom Description dan Copyright Text. Isu versi ini perlu diselesaikan sebelum geometri digunakan sebagai versi batas tertentu.

## Integritas proyek

- SHA-256 dataset BPS utama saat pemeriksaan: `fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe` — cocok dengan baseline.
- Folder `data/raw/geospatial/` belum ada; tidak ada geometri yang disimpan.
- Tidak ada dataset, metadata, laporan, atau keluaran Wave 1–3B yang diubah.
- File yang dibuat pada tahap ini hanya laporan ini.
- Tanggal unduh dan SHA-256 file geometri: tidak berlaku karena unduhan gagal.

## Kesimpulan dan kendala

**BLOCKED — sumber belum berhasil diperoleh.** Provenance katalog dan layanan BIG dapat diidentifikasi, serta format query dan CRS tercantum pada metadata layanan. Namun, akses langsung ke BIG mengalami timeout, query kecil tidak memberikan respons HTTP, dan fallback unduh data.go.id menolak URL. Selain itu, deskripsi versi katalog memuat tanggal edisi yang bertentangan. Tidak ada geometri yang diklaim telah diunduh atau diverifikasi.

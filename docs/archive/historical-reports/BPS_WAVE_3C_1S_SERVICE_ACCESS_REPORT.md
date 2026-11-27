# Wave 3C.1-S — Investigasi Akses Layanan BIG

**Proyek:** Lampung Insight  
**Tanggal pemeriksaan:** 26 November 2026 (Asia/Jakarta)  
**Status akhir:** **BLOCKED**

## Ringkasan

Dokumentasi layanan mengonfirmasi bahwa layer 0 pada layanan ArcGIS REST BIG mendukung operasi Query dengan pengembalian geometri, output JSON/GeoJSON, batas maksimum 1.000 record per respons, dan paginasi. DNS untuk host BIG berhasil di lingkungan ini, tetapi koneksi TCP ke BIG pada port 443 timeout. Karena TCP tidak terbentuk, TLS tidak dapat dimulai. Permintaan HTTP metadata dan query GeoJSON terbatas juga tidak menerima respons HTTP.

Sebagai kontrol jaringan, data.go.id berhasil melalui DNS, TCP, TLS 1.3, dan HTTPS. Ini menunjukkan kegagalan yang diamati bersifat spesifik pada jalur koneksi ke host geoservices.big.go.id. Tidak ada berkas geometri diunduh atau disimpan.

## Laporan sebelumnya yang ditinjau

Laporan [Wave 3C.1-R](BPS_WAVE_3C_1R_SOURCE_RECOVERY_REPORT.md) mencatat:

- Halaman katalog BIG/data.go.id berhasil dibaca; resource utama menunjuk ke layanan MapServer BIG.
- Percobaan sebelumnya ke metadata dan query BIG berakhir timeout.
- Fallback portal yang diuji saat itu mengembalikan HTTP 400 dengan pesan “URL tidak valid atau format enkripsi salah”.
- Tidak ada geometri tersimpan; dataset BPS utama cocok dengan baseline SHA-256.

Temuan tersebut diperiksa ulang pada tahap ini, tanpa mengubah laporan pemulihan atau data yang telah ada.

## Dokumentasi layanan dan operasi

| Properti | Dokumentasi resmi |
|---|---|
| Dataset katalog | BATAS_KABKOTA_AR_2026 |
| Penerbit katalog | Badan Informasi Geospasial (BIG) |
| Resource | BATAS_KABKOTA_AR |
| Layanan | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer |
| Layer ID | 0 — Area Batas Wilayah Administrasi Kabupaten/Kota |
| Endpoint metadata yang diuji | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0?f=pjson |
| Endpoint operasi Query yang diuji | https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query |
| Jenis geometri | Polygon |
| CRS | EPSG:4326 |
| Format query | JSON dan GeoJSON |
| MaxRecordCount | 1.000 |
| Paginasi | Didukung |

Metadata layer juga menunjukkan field seperti KDBBPS, KDPBPS, WADMKK, dan WADMPR. Layer mencantumkan operasi Query. Form Query menyediakan parameter returnGeometry, input geometry, where, object IDs, resultOffset, dan resultRecordCount. Dengan demikian, dokumentasi mendukung query yang mengembalikan geometri serta pemisahan/paginasi respons. Belum ada respons aktual yang membuktikan jumlah atau isi fitur Lampung.

Sumber dokumentasi:

- [Metadata layer BIG](https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0)
- [Form operasi Query BIG](https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query)
- [Katalog resmi data.go.id](https://data.go.id/dataset/dataset/batas_kabkota_ar_2026)

### Batas dan pembagian permintaan

Layanan menetapkan maksimum 1.000 record dan menyatakan pagination didukung. Dokumentasi form Query memuat resultOffset dan resultRecordCount; parameter where dan object IDs juga tersedia untuk menyaring permintaan. Secara dokumenter, hasil yang melebihi batas dapat diminta dalam halaman terbatas atau partisi filter. Karena query hitung maupun query fitur gagal tersambung, jumlah fitur Lampung dan kebutuhan pagination tidak diketahui.

## Hasil diagnosis akses

Semua pengujian dilakukan pada 26 November 2026 tanpa kredensial. Batas waktu ditetapkan pada tiap pengujian; tidak ada respons parsial yang disimpan.

| Lapisan pemeriksaan | Host/metode | Hasil |
|---|---|---|
| DNS BIG | Resolve geoservices.big.go.id | Berhasil; alamat terurai 202.4.179.120 |
| TCP BIG | Connect ke geoservices.big.go.id:443, batas 7 detik | Timeout setelah 7 detik; koneksi TCP tidak terbentuk |
| TLS BIG | TLS handshake standar ke host BIG | Tidak dapat dimulai karena TCP timeout; ini bukan hasil kegagalan sertifikat TLS |
| HTTP metadata BIG | GET endpoint metadata dengan Invoke-WebRequest, batas 12 detik | WebException timeout; tidak ada status HTTP |
| HTTP query BIG | GET GeoJSON, satu record, geometri aktif, batas respons 2 MB dan waktu 12 detik | HTTP 000; curl exit 28; connection timed out setelah sekitar 12 detik; tidak ada body |
| DNS kontrol | Resolve data.go.id | Berhasil; alamat terurai 103.170.104.188 |
| TCP kontrol | Connect ke data.go.id:443 | Berhasil |
| TLS kontrol | TLS handshake standar ke data.go.id | Berhasil; TLS 1.3, cipher AES-256 |
| HTTP kontrol | GET halaman katalog resmi data.go.id | HTTP 200, text/html; charset=utf-8 |

URL query terbatas yang diuji:

https://geoservices.big.go.id/rbi/rest/services/BATASWILAYAH/BATAS_KABKOTA_AR/MapServer/0/query?where=WADMPR%3D%27Lampung%27&outFields=WADMKK%2CWADMPR&returnGeometry=true&outSR=4326&resultRecordCount=1&f=geojson

Interpretasi jaringan: DNS berfungsi, tetapi koneksi transport ke host BIG timeout. Oleh sebab itu TLS dan status HTTP BIG tidak tersedia untuk pengujian ini. HTTP 000 adalah keluaran curl saat tidak menerima status HTTP, bukan kode status yang dikirim BIG.

Status resource pada katalog juga tidak konsisten antarrepresentasi: laporan Wave 3C.1-R mencatat metadata HTML langsung yang memuat url_status 200 (pemeriksaan katalog 26 November 2026 pukul 02:08:30 WIB), sedangkan tampilan halaman katalog yang dibaca melalui indeks web menunjukkan “URL Bermasalah” dan pemeriksaan 25 November 2026 pukul 09:17 WIB. Status pemeriksaan katalog ini bukan bukti bahwa query geometri berhasil dari lingkungan ini; uji TCP/HTTP langsung di atas tetap gagal.

## Jalur unduh resmi

Resource katalog mengarah ke layanan MapServer, bukan URL berkas geometri statis yang teridentifikasi. Query REST dengan format GeoJSON merupakan metode akses terdokumentasi untuk fitur layer, tetapi pengujian satu-fitur di atas timeout.

BIG Geoportal menjelaskan pengunduhan GeoJSON dan Shapefile untuk **Indeks Peta RBI**. Halaman itu menerangkan indeks ketersediaan lembar peta RBI; isinya tidak teridentifikasi sebagai pengganti layer batas administrasi kabupaten/kota ini, sehingga tidak dipakai sebagai sumber alternatif.

Fallback /api/dataset/download yang tercatat dalam laporan sebelumnya membalas HTTP 400 dengan pesan URL/enkripsi tidak valid. Rute tersebut tidak tercantum sebagai operasi ArcGIS REST pada dokumentasi layer dan tidak dianggap jalur unduh resmi yang berhasil.

Kesimpulan metode unduh: jalur resmi yang teridentifikasi untuk layer batas adalah Query ArcGIS REST ke endpoint BIG. Tidak ada berkas GeoJSON/Shapefile statis yang berhasil ditemukan dan diambil melalui katalog pada tahap ini.

## Lisensi dan atribusi

Katalog data.go.id memberi dataset label **Terbuka** dan mencantumkan BIG sebagai penerbit. Katalog tidak menampilkan identifier lisensi standar. BIG mensyaratkan atribusi “Badan Informasi Geospasial / BIG”, mengizinkan pemanfaatan dan pengolahan sesuai ketentuan data terbuka, memberi disclaimer “apa adanya”, serta melarang penjualan data mentah secara langsung. Lihat [Ketentuan Penggunaan Data Terbuka BIG](https://geoportal.big.go.id/indekspetarbi/).

Layer metadata mengosongkan Description dan Copyright Text. Karena itu atribusi mengikuti ketentuan BIG pada Geoportal, sementara versi geometri tertentu tetap memerlukan klarifikasi.

## Ketidaksesuaian tanggal edisi

Sumber katalog [BATAS_KABKOTA_AR_2026](https://data.go.id/dataset/dataset/batas_kabkota_ar_2026):

- Tanggal publikasi dan modifikasi dataset: **21 Agustus 2026**.
- Deskripsi menyebut geodatabase batas kabupaten/kota **edisi Juni 2026**.
- Kalimat yang sama menyebutnya sebagai pemutakhiran dari edisi **Desember 2026**.

Desember 2026 berada setelah tanggal publikasi 21 Agustus 2026. Secara terpisah, [Geoportal BIG](https://geoportal.big.go.id/indekspetarbi/) menyebut geometri batas administrasi edisi Juni 2026. Informasi ini mendukung adanya rujukan edisi Juni, tetapi tidak menjelaskan frasa “pemutakhiran dari Desember 2026”. Metadata layer MapServer yang diperiksa tidak mengisi kolom Description atau Copyright Text dan tidak menjelaskan riwayat versi.

Pertentangan dicatat apa adanya. Laporan ini tidak menebak apakah “Desember 2026” salah ketik atau merujuk pada versi lain.

## Status unduhan dan integritas

- Status unduhan: **tidak berhasil**.
- File sumber geometri: tidak dibuat atau disimpan.
- Timestamp pengambilan geometri, format file aktual, dan SHA-256 geometri: tidak berlaku karena tidak ada transfer berkas yang berhasil.
- SHA-256 dataset BPS utama: fbc477529221ba2182f451bf061e13dbd3158fce2903181d3875245891b94ffe (tetap cocok dengan baseline).
- SHA-256 laporan pemulihan sebelumnya sebelum laporan ini dibuat: 29b16fdd83f614c8531f131c29678342531979d20fd51d1978414759435405cc.
- Tidak ada respons parsial yang disimpan sebagai raw.
- Tidak ada join, validasi geometri, atau pembuatan peta.

## Rekomendasi langkah berikutnya

1. Minta jalur jaringan yang diizinkan untuk mengakses geoservices.big.go.id:443, atau minta BIG menyediakan ekspor resmi yang dapat diunduh langsung. Jangan melewati pembatas jaringan.
2. Minta BIG/data.go.id mengklarifikasi apakah “Desember 2026” pada deskripsi katalog keliru dan memastikan edisi layanan yang benar.
3. Setelah konektivitas dan versi sumber dikonfirmasi, ulangi GET metadata dan query berukuran terbatas; hanya simpan respons GeoJSON setelah HTTP sukses, JSON valid, dan provenance file terverifikasi.

## Kesimpulan

**BLOCKED.** Operasi, format, CRS, batas record, dan dukungan pagination terdokumentasi; namun koneksi TCP ke host BIG timeout dan tidak ada respons HTTP untuk metadata maupun query geometri. Versi katalog juga masih memuat pertentangan tanggal yang belum diklarifikasi. Belum ada file geometri yang diperoleh.

# 📘 Buku Panduan Pengguna (User Manual) Lengkap - YN Project Manager

Selamat datang di **YN Project Manager**! Aplikasi ini dirancang agar Anda dan tim dapat berkolaborasi, mengatur tugas, merencanakan acara, dan bertukar ide dalam satu tempat dengan mudah.

Panduan ini dibuat secara rinci dan mendalam untuk membantu Anda memahami cara menggunakan aplikasi dari pemula hingga menjadi ahli, **tanpa menggunakan bahasa teknis yang membingungkan**.

---

## 📑 Daftar Isi
1. [Langkah Pertama: Masuk dan Atur Profil](#1-langkah-pertama-masuk-dan-atur-profil)
2. [Mengenal Tampilan Aplikasi Secara Mendalam](#2-mengenal-tampilan-aplikasi-secara-mendalam)
3. [Ruang Kerja (Workspace) & Peran Anggota](#3-ruang-kerja-workspace--peran-anggota)
4. [Mengelola Event (Acara) & Spreadsheet Excel Pintar](#4-mengelola-event-acara--spreadsheet-excel-pintar)
5. [Manajemen Tugas (Task) & Kalender](#5-manajemen-tugas-task--kalender)
6. [Berkreasi di Brainstorming Board (Papan Tulis Virtual)](#6-berkreasi-di-brainstorming-board-papan-tulis-virtual)
7. [Komunikasi, Mention, dan Bot WhatsApp](#7-komunikasi-mention-dan-bot-whatsapp)
8. [Menggunakan Aplikasi di HP Anda (Mobile App)](#8-menggunakan-aplikasi-di-hp-anda-mobile-app)

---

## 1. Langkah Pertama: Masuk dan Atur Profil

Sebelum mulai bekerja, sangat penting untuk memastikan akun Anda sudah diatur dengan benar agar tidak ketinggalan informasi.

1. **Masuk (Login):** Buka link aplikasi yang diberikan oleh tim Anda. Masukkan Email dan Password Anda.
2. **Pengaturan Profil:** 
   - Klik **Foto Profil** Anda di pojok kanan atas layar.
   - Pilih menu **Pengaturan Akun**.
3. **Mengaktifkan Notifikasi WhatsApp (SANGAT PENTING):**
   - Di halaman profil, cari kolom nomor telepon.
   - Masukkan nomor WhatsApp Anda yang aktif (pastikan menggunakan format yang benar, misalnya berawalan 08... atau 628...).
   - Hal ini memastikan sistem dapat mengirimkan pesan WA langsung ke HP Anda jika Anda ditugaskan sebuah pekerjaan atau jika ada yang memanggil Anda di kolom diskusi.
4. **Foto Profil:** Ganti foto bawaan dengan foto wajah Anda. Ini akan sangat membantu teman setim mengenali Anda saat Anda meninggalkan komentar atau mengambil tugas.

---

## 2. Mengenal Tampilan Aplikasi Secara Mendalam

Tampilan aplikasi dibagi menjadi dua wilayah navigasi utama:

### Menu Atas (Topbar)
* **Lonceng Notifikasi:** Terletak di kanan atas. Jika berkedip atau memiliki angka merah, berarti ada pemberitahuan baru (seperti tugas yang hampir jatuh tempo atau ada teman yang *mention* Anda).
* **Indikator Status Online (Lampu Hijau):** Anda bisa melihat apakah teman-teman Anda sedang aktif membuka aplikasi di waktu yang sama.
* **Pilihan Ruang Kerja (Workspace Switcher):** Jika Anda tergabung di banyak tim (misal: Tim IT dan Tim Marketing), Anda bisa berpindah ruangan kerja di sini.

### Menu Samping Kiri (Sidebar)
Semua menu operasional Anda ada di sini:
- **Dashboard:** Halaman depan yang merangkum tugas apa saja yang menanti Anda hari ini.
- **Event:** Tempat Anda membuat dan memantau proyek skala besar atau acara penting.
- **Task:** Pusat kendali untuk semua tugas-tugas kecil harian.
- **Brainstorming:** Papan kanvas tempat Anda mencorat-coret ide.
- **Activity Log:** Buku catatan abadi yang merekam semua kejadian (misal: "Budi menghapus Tugas X pada jam 10 pagi").

---

## 3. Ruang Kerja (Workspace) & Peran Anggota

Bayangkan **Workspace** sebagai sebuah gedung kantor. Semua dokumen, acara, dan tugas tidak akan bocor ke gedung kantor (workspace) sebelah.

### Mengundang Teman ke Workspace
Jika Anda adalah *Admin* atau *Pembuat* ruang kerja:
1. Klik **Pengaturan Workspace** di kiri bawah.
2. Masukkan alamat email teman yang ingin diundang.
3. Tentukan **Peran (Role)** mereka:
   - **Owner (Pemilik):** Bebas melakukan apa saja, termasuk menghapus ruang kerja.
   - **Admin:** Bisa mengatur anggota lain dan mengelola semua data.
   - **Member (Anggota Biasa):** Bisa membuat dan mengerjakan tugas, tapi tidak bisa mengubah pengaturan ruang kerja.
   - **Guest (Tamu):** Hanya bisa melihat (Read-only). Tamu tidak bisa mengedit data, tidak bisa menghapus, dan tidak bisa berkomentar. Sangat cocok untuk klien atau atasan yang hanya ingin memantau.

### Mengelola Role Kustom (Fitur baru ala Discord)
Selain peran dasar di atas, workspace Anda kini memiliki **role kustom yang sepenuhnya dinamis** — dibuat, diwarnai, dan diatur sendiri oleh tim Anda, mirip seperti mengelola role di Discord.

**Cara membukanya:** Buka **Pengaturan Workspace** → tab **Role**.

Hal yang bisa Anda lakukan di sana:
- **Buat role baru** sesuka hati: *Moderator*, *Ketua Divisi*, *Tim Acara*, *Bendahara*, dan seterusnya.
- **Beri warna** pada setiap role. Warna ini akan muncul sebagai "chip" kecil berwarna di bawah nama anggota, jadi siapa pun bisa langsung mengenali status seseorang.
- **Atur permission per role secara granular**: ada lebih dari 30 permission yang dikelompokkan (Task, Event, Ide, Divisi, Keuangan, dll). Contoh: role *Bendahara* boleh mengelola kas divisi tapi tidak boleh menghapus event; role *Tim Acara* boleh membuat event tapi tidak boleh mengundang anggota.
- **Susun urutan hierarki** role dengan tombol naik/turun (mirip mengurutkan role di Discord). Role yang berada di atas tidak bisa diubah oleh role yang berada di bawahnya.

**Pahami 3 aturan mainnya (sama seperti Discord):**
1. **Role `@everyone`** adalah role dasar yang otomatis dimiliki semua anggota. Permission yang Anda set di sini berlaku untuk semua orang.
2. **Permission dijumlahkan (gabungan/union).** Kalau seseorang punya 2 role, ia mendapat semua permission dari kedua role tersebut sekaligus.
3. **Permission "Administrator"** (ditandai merah) membuat pemiliknya membypass semua permission — gunakan dengan hati-hati.

**Member bisa punya beberapa role sekaligus.** Caranya: buka tab **Member** → klik menu titik tiga di sebelah nama anggota → beri/lepas centang pada role yang diinginkan.

**Kompatibel dengan peran lama:** Member lama (Owner/Admin/Member/Guest) tetap punya semua kemampuan seperti sebelumnya tanpa perlu pengaturan ulang. Role kustom hanya "menambah" kemampuan di atasnya — sehingga aman dicoba kapan saja.

---

## 4. Mengelola Event (Acara) & Spreadsheet Excel Pintar

**Event** adalah fitur untuk proyek besar, misalnya "Pameran Bulan Agustus" atau "Rilis Produk X".

### A. Membuat Detail Acara
Saat membuat Event, Anda dapat mengatur:
- **Judul dan Deskripsi:** Penjelasan lengkap acara tersebut.
- **Warna Penanda (Label):** Anda bisa memberi warna (misal: Merah) agar acara ini mudah terlihat di kalender.
- **Tanggal Mulai & Selesai.**
- **Peserta (Participants):** Siapa saja tim yang terlibat di acara ini.

### B. Fitur Spreadsheet Pintar (Buku Kerja / Excel)
Ini adalah fitur paling canggih di dalam aplikasi. Anda tidak perlu lagi menggunakan Google Sheets atau Microsoft Excel terpisah!
1. Buka Event Anda, lalu klik tab **Spreadsheet**.
2. Anda akan melihat tampilan yang persis seperti Excel.
3. **Fitur yang Tersedia:**
   - Anda bisa menambahkan lembar kerja baru *(Tab/Sheet)* di bagian bawah.
   - Anda bisa menggunakan rumus standar seperti `=SUM()`, `=AVERAGE()`.
   - Mengubah warna kotak, membuat teks tebal, dan menggabungkan kotak *(Merge Cells)*.
4. **Kolaborasi Langsung (Live):** 
   - Jika Anda sedang mengubah angka di baris ke-3, teman Anda yang berada di kota lain dan membuka halaman yang sama akan melihat kursor Anda bergerak dan angka berubah secara langsung di layar mereka!
5. **Ekspor Data:** Anda bisa mengklik tombol panah ke bawah (Export) di pojok kanan atas untuk menyimpan tabel tersebut menjadi file `.csv` atau `.xlsx` (Excel) di komputer Anda.

---

## 5. Manajemen Tugas (Task) & Kalender

Tugas adalah rincian pekerjaan dari sebuah acara. Misalnya, acara "Pameran Agustus" memiliki tugas "Pesan Katering" dan "Sewa Panggung".

### A. Detail Tugas yang Sangat Lengkap
Saat Anda menekan kartu tugas, Anda bisa menambahkan:
- **Assignee:** Orang yang harus mengerjakan.
- **Watchers:** Pengamat (misal atasan yang ingin mendapat notifikasi perkembangan tugas ini meskipun dia bukan yang mengerjakan).
- **Subtask (Anak Tugas):** Jika tugasnya adalah "Sewa Panggung", anak tugasnya bisa berupa "Telepon Vendor A", "Transfer DP", "Cek Ukuran".
- **Blocked By (Tergantung Pada):** Anda bisa menandai bahwa tugas ini "tidak bisa dimulai sebelum tugas yang lain selesai".
- **Attachments (Lampiran):** Tempat mengunggah gambar atau dokumen PDF terkait tugas tersebut.

### B. Menggunakan Papan Kanban
Papan ini membagi tugas dalam bentuk kartu dan kolom (seperti Papan Tulis dengan Kertas Tempel).
- **Cara Pakai:** Jika Anda akan mulai mengerjakan tugas, klik tahan *(drag)* kartu tugas dari kolom "To Do" dan geser *(drop)* ke kolom "In Progress".
- Admin bisa membuat nama kolom bebas sesuka hati (misal: "Menunggu Konfirmasi Klien").

### C. Menggunakan Kalender
- Jika Anda lebih suka melihat batas waktu, buka menu **Kalender**.
- Tugas akan otomatis muncul di tanggal jatuh temponya (*Due Date*).
- Jika Anda ingin mengundur batas waktu, cukup **seret ujung garis tugas** di kalender ke hari berikutnya. Tidak perlu mengetik tanggal manual!

---

## 6. Berkreasi di Brainstorming Board (Papan Tulis Virtual)

Jika tim Anda butuh berdiskusi sebelum mulai bekerja, gunakan papan kanvas digital kami yang tidak memiliki batas tepi (Infinite Canvas).

- **Geser dan Perbesar (Pan & Zoom):** Anda bisa menggunakan *mouse scroll* untuk mendekatkan (*zoom*) ke gambar, dan menahan klik kiri di area kosong untuk menggeser papan ke kiri/kanan.
- **Menambah Diagram Alur (Flowchart):** Anda bisa menarik bentuk kotak, bulat, atau wajik, lalu menghubungkannya dengan garis panah pintar. Sangat cocok untuk membuat alur kerja.
- **Gambar & Catatan (Sticky Notes):** Taruh gambar desain dan tempel catatan warna-warni di sebelahnya.
- **Widget Tugas Ajaib:** Ini fitur yang membedakan papan ini dengan yang lain. Anda bisa menarik *Kartu Tugas Asli* langsung ke atas papan tulis. Jika status tugas tersebut berubah (misal dari *To Do* menjadi *Done*), tampilannya di papan tulis juga akan ikut berubah secara otomatis!

---

## 7. Komunikasi, Mention, dan Bot WhatsApp

Kerja tim tidak akan berjalan tanpa komunikasi yang baik. 

### A. Fitur Mention (@)
Kapanpun Anda sedang mengetik (entah di kolom komentar, atau di dalam deskripsi tulisan panjang), Anda bisa menekan tombol **`@` (Shift + 2)**.
- Daftar nama teman Anda akan muncul.
- Pilih namanya. 
- Ini sama seperti menepuk bahu teman Anda di dunia nyata.

### B. Komunikasi & Tanggapan
Di bagian bawah setiap tugas, terdapat kolom diskusi (mirip sosial media). Anda bisa membalas komentar orang lain dan memberi *Emoji / Emoticon* (seperti Jempol atau Tepuk Tangan).

### C. Bot Pesan WhatsApp Otomatis
Ini adalah asisten pribadi tim Anda!
Jika seseorang men-*mention* Anda, atau mendelegasikan tugas kepada Anda, atau jika besok adalah hari batas waktu tugas Anda:
Sistem aplikasi kami (Bot WhatsApp) akan **langsung mengirim pesan chat otomatis ke nomor WhatsApp Anda**.
Pesan tersebut akan berisi tautan biru, yang jika ditekan di HP Anda, akan langsung membuka aplikasi tepat di bagian tugas yang dimaksud. *(Ingat, Anda harus mengisi nomor WA di profil Anda agar ini berfungsi).*

---

## 8. Menggunakan Aplikasi di HP Anda (Mobile App)

Aplikasi ini tidak hanya untuk laptop. Anda bisa membawanya di kantong Anda.

1. Buka aplikasi peramban/browser (seperti **Google Chrome** di Android atau **Safari** di iPhone).
2. Kunjungi alamat/link YN Project Manager yang biasa Anda buka.
3. **Membuat Jadi Aplikasi (PWA):**
   - **Di Android (Chrome):** Tekan tombol titik tiga di pojok kanan atas, lalu pilih **"Tambahkan ke Layar Utama"** (*Add to Home Screen*).
   - **Di iPhone (Safari):** Tekan tombol bagikan (kotak dengan panah ke atas) di bagian bawah, lalu pilih **"Add to Home Screen"**.
4. Ikon aplikasi akan muncul di jejeran aplikasi HP Anda. 
5. Saat dibuka, tampilannya akan layar penuh seperti aplikasi biasa. Anda bisa menggeser papan kanban ke kanan-kiri cukup dengan jari telunjuk Anda!

---

🎉 **Selamat!** Anda kini sudah siap menggunakan YN Project Manager bersama tim Anda. Aplikasi ini akan mengubah hari kerja Anda menjadi jauh lebih rapi, terpantau, dan menyenangkan. Selamat berkolaborasi!

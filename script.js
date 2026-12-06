// script.js - Tiket Army Fun

// ===== 1. DATA =====
// Alamat foto untuk ikon tiket (ganti per tiket jika ingin foto berbeda)
const fotoTiket = "https://images.harpersbazaar.co.id/unsafe/0x0/smart/media/body_dfa795b4841e413ebea92cda25bc9603.jpg";

// Array berisi object. Setiap tiket punya: id, pertandingan, kelas, harga, stok, ikon, gambar
// gambar: isi dengan alamat file, contoh "img/logo1.png". Jika dikosongkan, yang tampil adalah emoji ikon
const daftarTiket = [
  { id: 1, pertandingan: "BTS FC vs BT21 FC", kelas: "Ekonomi", harga: 18000, stok: 100, ikon: "🎟️", gambar: fotoTiket },
  { id: 2, pertandingan: "BTS FC vs EXO FC", kelas: "Ekonomi", harga: 18000, stok: 100, ikon: "🎟️", gambar: fotoTiket },
  { id: 3, pertandingan: "BTS FC vs ADA FC", kelas: "Tribun", harga: 36000, stok: 60, ikon: "🏟️", gambar: fotoTiket },
  { id: 4, pertandingan: "BTS FC vs TXT FC", kelas: "Tribun", harga: 36000, stok: 60, ikon: "🏟️", gambar: fotoTiket },
  { id: 5, pertandingan: "BTS FC vs NCT FC", kelas: "VIP", harga: 48000, stok: 20, ikon: "⭐", gambar: fotoTiket },
  { id: 6, pertandingan: "BTS FC vs SEVENTEEN FC", kelas: "VIP", harga: 55000, stok: 20, ikon: "⭐", gambar: fotoTiket },
  { id: 7, pertandingan: "BTS FC vs BIGBANG FC", kelas: "VVIP", harga: 1180000, stok: 5, ikon: "👑", gambar: fotoTiket },
  { id: 8, pertandingan: "BTS FC vs BLACKPINK FC", kelas: "VVIP", harga: 1200000, stok: 5, ikon: "👑", gambar: fotoTiket }
];

// Merchandise boleh dipilih lebih dari satu
const daftarMerch = [
  { nama: "Army Bomb", harga: 63000 },
  { nama: "Topi", harga: 75000 },
  { nama: "Jersey", harga: 150000 }
];

// dataPesanan = daftar tiket yang sudah terjual
// Diambil dari localStorage supaya tidak hilang saat halaman di-refresh
let dataPesanan = JSON.parse(localStorage.getItem("pesananTiket")) || [];
let kategoriAktif = "Semua"; // kategori yang sedang difilter

// Perbaikan data lama: pesanan dari versi sebelumnya belum punya tiketId,
// sehingga tidak terhitung sebagai tiket terjual. Di sini tiketId dicarikan dari nama tiketnya.
dataPesanan.forEach(function (d) {
  if (!d.tiketId) {
    let cocok = daftarTiket.find(function (t) {
      return t.pertandingan + " (" + t.kelas + ")" === d.tiket;
    });
    if (cocok) d.tiketId = cocok.id;
  }
  if (!d.merch) d.merch = "tidak ada";
});
// Pesanan yang tiketnya tidak dikenali dibuang agar tabel dan stok tetap sinkron
dataPesanan = dataPesanan.filter(function (d) {
  return d.tiketId;
});
localStorage.setItem("pesananTiket", JSON.stringify(dataPesanan));

// ===== 2. MEMILIH ELEMEN =====
const semuaHalaman = document.querySelectorAll("main > section");
const linkMenu = document.querySelectorAll(".menu > li > a");
const linkSub = document.querySelectorAll(".submenu a");
const panel = document.getElementById("panel");
const submenu = document.getElementById("submenu");
const wadahTiket = document.getElementById("wadahTiket");
const kotakCari = document.getElementById("cari");
const pilihTiket = document.getElementById("pilihTiket");
const kotakJumlah = document.getElementById("jumlah");
const grupMerch = document.getElementById("grupMerch");
const rincian = document.getElementById("rincian");
const pesanError = document.getElementById("pesanError");
const sukses = document.getElementById("sukses");
const isiTabel = document.getElementById("isiTabel");

// Fungsi untuk menulis angka sebagai rupiah, contoh 18000 menjadi Rp18.000
function rupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// ===== 3. STOK TIKET =====
// Menghitung berapa tiket yang sudah terjual untuk satu tiket
function tiketTerjual(id) {
  let jumlah = 0;
  dataPesanan.forEach(function (d) {
    if (d.tiketId === id) {
      jumlah = jumlah + d.jumlah;
    }
  });
  return jumlah;
}

// Sisa tiket = stok awal dikurangi yang terjual
function sisaTiket(t) {
  return t.stok - tiketTerjual(t.id);
}

// ===== 4. PINDAH HALAMAN =====
// Hanya halaman dengan id yang cocok yang ditampilkan, halaman lain disembunyikan
function bukaHalaman(id) {
  semuaHalaman.forEach(function (bagian) {
    if (bagian.id === id) {
      bagian.classList.remove("tersembunyi");
    } else {
      bagian.classList.add("tersembunyi");
    }
  });
  // Menu yang sesuai halaman diberi kelas "aktif"
  linkMenu.forEach(function (a) {
    a.classList.toggle("aktif", a.dataset.page === id);
  });
  document.title = id + " - Tiket Army Fun"; // judul tab berubah
  panel.classList.remove("buka");            // tutup menu di HP
  if (id === "beranda") tampilStatistik();
  if (id === "data") tampilData();
  window.scrollTo(0, 0);                     // halaman mulai dari atas
}

// ===== 5. MENU DAN SUBMENU =====
// Klik menu: Tiket membuka/menutup submenu, menu lain pindah halaman
linkMenu.forEach(function (a) {
  a.addEventListener("click", function (event) {
    event.preventDefault();
    if (a.id === "linkKatalog") {
      submenu.classList.toggle("tersembunyi");
    } else {
      submenu.classList.add("tersembunyi");
      bukaHalaman(a.dataset.page);
    }
  });
});

// Klik submenu: pilih kategori, tampilkan katalog yang sudah difilter
linkSub.forEach(function (a) {
  a.addEventListener("click", function (event) {
    event.preventDefault();
    kategoriAktif = a.dataset.kat;
    tampilKatalog();
    bukaHalaman("katalog");
  });
});

// Tombol ☰ membuka dan menutup panel menu
// HP: panel meluncur masuk/keluar. Laptop: panel disembunyikan supaya halaman lebih lebar
document.getElementById("btnMenu").addEventListener("click", function () {
  if (window.innerWidth <= 768) {
    panel.classList.toggle("buka");
  } else {
    document.body.classList.toggle("panel-tutup");
  }
});

// ===== 6. BERANDA =====
// Sapaan otomatis sesuai jam dan tanggal hari ini
let sekarang = new Date();
let jam = sekarang.getHours();
let sapa = "Selamat malam";
if (jam < 11) {
  sapa = "Selamat pagi";
} else if (jam < 15) {
  sapa = "Selamat siang";
} else if (jam < 18) {
  sapa = "Selamat sore";
}
document.getElementById("sapaan").textContent = sapa + ", Army!";
document.getElementById("tanggal").textContent = sekarang.toLocaleDateString("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});

// Menjumlahkan total uang dari semua pesanan
function totalSemua() {
  let total = 0;
  dataPesanan.forEach(function (d) {
    total = total + d.total;
  });
  return total;
}

// Tiga kotak statistik di Beranda
function tampilStatistik() {
  document.getElementById("statItem").textContent = daftarTiket.length;
  document.getElementById("statData").textContent = dataPesanan.length;
  document.getElementById("statTotal").textContent = rupiah(totalSemua());
}

// Tombol ajakan pindah ke halaman Form
document.getElementById("btnAjakan").addEventListener("click", function () {
  bukaHalaman("form");
});

// ===== 7. KATALOG =====
// Menampilkan tiket dengan perulangan, sudah dengan filter kategori dan pencarian
function tampilKatalog() {
  let kata = kotakCari.value.toLowerCase();
  let jumlah = 0;
  wadahTiket.innerHTML = "";

  daftarTiket.forEach(function (t) {
    // Tiket tampil jika cocok dengan kategori DAN kata pencarian
    let cocokKategori = (kategoriAktif === "Semua") || (t.kelas === kategoriAktif);
    let cocokCari = t.pertandingan.toLowerCase().includes(kata);

    if (cocokKategori && cocokCari) {
      jumlah++;
      let sisa = sisaTiket(t);
      // Jika sisa 0, tombol berubah menjadi "Habis"
      let tombol = `<button class="pilih" data-id="${t.id}">Pilih</button>`;
      if (sisa === 0) {
        tombol = `<button disabled>Habis</button>`;
      }
      // Jika ada gambar, tampilkan gambar. Jika tidak, tampilkan emoji
      let isiIkon = t.ikon;
      if (t.gambar !== "") {
        // referrerpolicy: tidak mengirim alamat situsmu ke situs asal foto
        // onerror: jika foto gagal dimuat, kotak ikon diganti emoji
        isiIkon = `<img src="${t.gambar}" alt="${t.pertandingan}" referrerpolicy="no-referrer" onerror="this.parentElement.textContent='${t.ikon}'">`;
      }
      wadahTiket.innerHTML += `
        <div class="baris">
          <div class="ikon">${isiIkon}</div>
          <div class="ket"><strong>${t.pertandingan}</strong><br>Kelas ${t.kelas} &middot; Sisa ${sisa} tiket</div>
          <div class="harga">${rupiah(t.harga)} ${tombol}</div>
        </div>`;
    }
  });
  document.getElementById("ketKatalog").textContent =
    `Menampilkan ${jumlah} dari ${daftarTiket.length} tiket (kategori: ${kategoriAktif})`;
}

// Mengetik di kotak cari langsung memfilter katalog
kotakCari.addEventListener("input", tampilKatalog);

// Satu pendengar untuk semua tombol Pilih (event delegation)
// Tombol Pilih mengisi form dengan tiket tersebut lalu pindah ke Form
wadahTiket.addEventListener("click", function (event) {
  if (event.target.classList.contains("pilih")) {
    pilihTiket.value = event.target.dataset.id;
    tampilRincian();
    bukaHalaman("form");
  }
});

// ===== 8. ISI FORM DARI ARRAY =====
// Pilihan tiket (select) diisi dari array daftarTiket
function isiPilihan() {
  let terpilih = pilihTiket.value;
  pilihTiket.innerHTML = '<option value="">-- Pilih tiket --</option>';
  daftarTiket.forEach(function (t) {
    let sisa = sisaTiket(t);
    pilihTiket.innerHTML += `<option value="${t.id}" ${sisa === 0 ? "disabled" : ""}>${t.pertandingan} - ${t.kelas} (${rupiah(t.harga)}, sisa ${sisa})</option>`;
  });
  pilihTiket.value = terpilih;
}

// Merchandise (checkbox) diisi dari array daftarMerch
daftarMerch.forEach(function (m, i) {
  grupMerch.innerHTML += `<label><input type="checkbox" name="merch" value="${i}"> ${m.nama} (${rupiah(m.harga)})</label>`;
});
grupMerch.className = "radio-baris";

// Menyegarkan sisa tiket di katalog dan di pilihan form
function perbaruiStok() {
  isiPilihan();
  tampilKatalog();
}

// ===== 9. PERHITUNGAN OTOMATIS =====
// Rincian biaya langsung berubah saat tiket, jumlah, atau merchandise diubah
function tampilRincian() {
  let t = daftarTiket.find(function (x) { return x.id === Number(pilihTiket.value); });
  let jumlah = Number(kotakJumlah.value);
  if (!t || jumlah < 1) {
    rincian.textContent = "Pilih tiket dan isi jumlah untuk melihat rincian.";
    return null;
  }

  // Jumlahkan harga semua merchandise yang dicentang
  let namaMerch = [];
  let hargaMerch = 0;
  document.querySelectorAll('input[name="merch"]:checked').forEach(function (c) {
    namaMerch.push(daftarMerch[c.value].nama);
    hargaMerch = hargaMerch + daftarMerch[c.value].harga;
  });
  let teksMerch = (namaMerch.length > 0) ? namaMerch.join(", ") : "tidak ada";

  // Rumus perhitungan
  let subtotal = t.harga * jumlah;                  // harga x jumlah tiket
  let layanan = subtotal * 0.05;                    // biaya layanan 5%
  let biayaMerch = hargaMerch * jumlah;             // merchandise x jumlah tiket
  let diskon = (jumlah >= 5) ? subtotal * 0.1 : 0;  // diskon 10% jika beli 5 tiket atau lebih
  let total = subtotal + layanan + biayaMerch - diskon;

  rincian.innerHTML = `
    Tiket: ${jumlah} x ${rupiah(t.harga)} = ${rupiah(subtotal)}<br>
    Biaya layanan 5%: ${rupiah(layanan)}<br>
    Merchandise (${teksMerch}): ${rupiah(biayaMerch)}<br>
    Diskon 5+ tiket: -${rupiah(diskon)}<br>
    <strong>Total: ${rupiah(total)}</strong>`;
  return { tiket: t, jumlah: jumlah, merch: teksMerch, total: total };
}

pilihTiket.addEventListener("change", tampilRincian);
kotakJumlah.addEventListener("input", tampilRincian);
grupMerch.addEventListener("change", tampilRincian);

// ===== 10. VALIDASI =====
// Mengumpulkan pesan kesalahan. Jika array kosong, berarti semua isian benar
function validasi() {
  let pesan = [];
  let nama = document.getElementById("nama").value.trim();
  let hp = document.getElementById("hp").value.trim();
  let jumlah = Number(kotakJumlah.value);
  let t = daftarTiket.find(function (x) { return x.id === Number(pilihTiket.value); });

  if (nama.length < 3 || !/^[A-Za-z ]+$/.test(nama)) {
    pesan.push("Nama minimal 3 huruf (hanya huruf dan spasi).");
  }
  if (!hp.startsWith("08") || isNaN(hp) || hp.length < 10 || hp.length > 13) {
    pesan.push("Nomor HP harus diawali 08, berupa angka, 10-13 digit.");
  }
  if (!t) {
    pesan.push("Pilih pertandingan dan kelas tiket.");
  }
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 10) {
    pesan.push("Jumlah tiket harus 1 sampai 10.");
  } else if (t && jumlah > sisaTiket(t)) {
    pesan.push("Stok tidak cukup. Sisa tiket tinggal " + sisaTiket(t) + ".");
  }
  return pesan;
}

// ===== 11. SIMPAN PESANAN =====
document.getElementById("btnSimpan").addEventListener("click", function () {
  let pesan = validasi();

  // Jika ada kesalahan: tampilkan pesan dan data TIDAK disimpan
  if (pesan.length > 0) {
    pesanError.innerHTML = pesan.join("<br>");
    pesanError.classList.remove("tersembunyi");
    sukses.classList.add("tersembunyi");
    return;
  }
  pesanError.classList.add("tersembunyi");

  // Jika benar: masukkan ke array dan simpan ke localStorage
  let hasil = tampilRincian();
  dataPesanan.push({
    tiketId: hasil.tiket.id,
    nama: document.getElementById("nama").value.trim(),
    tiket: hasil.tiket.pertandingan + " (" + hasil.tiket.kelas + ")",
    jumlah: hasil.jumlah,
    merch: hasil.merch,
    total: hasil.total
  });
  localStorage.setItem("pesananTiket", JSON.stringify(dataPesanan));

  // Kosongkan form
  document.getElementById("nama").value = "";
  document.getElementById("hp").value = "";
  pilihTiket.value = "";
  kotakJumlah.value = 1;
  document.querySelectorAll('input[name="merch"]').forEach(function (c) {
    c.checked = false;
  });
  perbaruiStok();
  tampilRincian();
  sukses.classList.remove("tersembunyi"); // pesan sukses dan tombol Lihat Data
});

// Tombol Lihat Data pindah ke halaman Data
document.getElementById("btnLihatData").addEventListener("click", function () {
  sukses.classList.add("tersembunyi");
  bukaHalaman("data");
});

// ===== 12. HALAMAN DATA =====
// Tabel pesanan: satu baris untuk setiap pembelian
function tampilTabel() {
  isiTabel.innerHTML = "";
  dataPesanan.forEach(function (d, i) {
    isiTabel.innerHTML += `
      <tr>
        <td>${i + 1}</td>
        <td>${d.nama}</td>
        <td>${d.tiket}<br>Merchandise: ${d.merch}</td>
        <td>${d.jumlah}</td>
        <td>${rupiah(d.total)}</td>
        <td><button class="daftar-hapus" data-index="${i}">Hapus</button></td>
      </tr>`;
  });
  if (dataPesanan.length === 0) {
    isiTabel.innerHTML = '<tr><td colspan="6">Belum ada data.</td></tr>';
  }
}

// Ringkasan dan rekap: berapa tiket terjual dan sisa untuk setiap tiket
function tampilRekap() {
  let totalTerjual = 0;
  let terlaris = "-";
  let terbanyak = 0;
  let baris = "";

  daftarTiket.forEach(function (t) {
    let terjual = tiketTerjual(t.id);
    let sisa = sisaTiket(t);
    totalTerjual = totalTerjual + terjual;
    if (terjual > terbanyak) {
      terbanyak = terjual;
      terlaris = t.pertandingan;
    }
    baris += `
      <tr>
        <td>${t.pertandingan}</td>
        <td>${t.kelas}</td>
        <td>${t.stok}</td>
        <td>${terjual}</td>
        <td>${sisa === 0 ? "Habis" : sisa}</td>
      </tr>`;
  });

  document.getElementById("ringkasan").innerHTML = `
    Jumlah data: <strong>${dataPesanan.length}</strong><br>
    Total tiket terjual: <strong>${totalTerjual}</strong><br>
    Total nilai: <strong>${rupiah(totalSemua())}</strong><br>
    Tiket terlaris: <strong>${terlaris}</strong><br><br>
    <strong>Rekap tiket terjual dan sisa</strong>
    <div class="tabel-wadah">
      <table>
        <thead>
          <tr><th>Pertandingan</th><th>Kelas</th><th>Stok awal</th><th>Terjual</th><th>Sisa</th></tr>
        </thead>
        <tbody>${baris}</tbody>
      </table>
    </div>`;
}

// Menampilkan tabel pesanan dan rekap sekaligus
function tampilData() {
  tampilTabel();
  tampilRekap();
}

// Satu pendengar untuk semua tombol Hapus (event delegation)
// Setelah dihapus, tiket kembali tersedia karena stok dihitung ulang
isiTabel.addEventListener("click", function (event) {
  if (event.target.classList.contains("daftar-hapus")) {
    dataPesanan.splice(event.target.dataset.index, 1);
    localStorage.setItem("pesananTiket", JSON.stringify(dataPesanan));
    perbaruiStok();
    tampilData();
  }
});

// ===== 13. FAQ =====
// Klik pertanyaan: jawaban (elemen setelahnya) dibuka atau ditutup
document.querySelectorAll(".faq-judul").forEach(function (judul) {
  judul.addEventListener("click", function () {
    judul.nextElementSibling.classList.toggle("tersembunyi");
  });
});

// ===== 14. MODE TERANG / GELAP =====
const btnTema = document.getElementById("btnTema");

// Saat halaman dibuka: pakai tema yang terakhir dipilih (tersimpan di localStorage)
if (localStorage.getItem("tema") === "gelap") {
  document.body.classList.add("gelap");
  btnTema.textContent = "☀️ Mode Terang";
}

// Klik tombol: tambah/hapus kelas "gelap" pada body
btnTema.addEventListener("click", function () {
  document.body.classList.toggle("gelap");
  if (document.body.classList.contains("gelap")) {
    btnTema.textContent = "☀️ Mode Terang";
    localStorage.setItem("tema", "gelap");
  } else {
    btnTema.textContent = "🌙 Mode Gelap";
    localStorage.setItem("tema", "terang");
  }
});

// ===== 15. JAM DI SEMUA HALAMAN =====
// Jam dan tanggal di panel samping, diperbarui setiap 1 detik
function tampilJam() {
  let waktu = new Date();
  document.getElementById("jam").textContent = waktu.toLocaleTimeString("id-ID");
  document.getElementById("tanggalPanel").textContent = waktu.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}
tampilJam();                    // tampilkan sekali di awal
setInterval(tampilJam, 1000);   // lalu ulangi tiap 1000 milidetik

// ===== 16. MULAI =====
document.getElementById("tahun").textContent = new Date().getFullYear(); // tahun di footer
perbaruiStok();
tampilRincian();
bukaHalaman("beranda"); // halaman pertama yang tampil

// =====================================
// BUNGA - APLIKASI PERSEDIAAN WARUNG
// =====================================

// PENYIMPANAN DATA
let daftarBarang = JSON.parse(
    localStorage.getItem("BUNGA_barang_baru")
) || [];

let riwayatStok = JSON.parse(
    localStorage.getItem("BUNGA_riwayat_baru")
) || [];

// SIMPAN DATA
function simpanKePenyimpanan() {
    localStorage.setItem(
        "BUNGA_barang_baru",
        JSON.stringify(daftarBarang)
    );

    localStorage.setItem(
        "BUNGA_riwayat_baru",
        JSON.stringify(riwayatStok)
    );
}

// FORMAT RUPIAH
function formatRupiah(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

// AMANKAN TEKS BARANG
function aman(teks) {
    return String(teks).replace(/[&<>"']/g, function(huruf) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[huruf];
    });
}

// CATAT RIWAYAT
function catatRiwayat(nama, jenis, jumlah) {
    riwayatStok.unshift({
        nama: nama,
        jenis: jenis,
        jumlah: Number(jumlah),
        tanggal: new Date().toLocaleString("id-ID")
    });

    simpanKePenyimpanan();
}

// =====================================
// TAMBAH BARANG
// =====================================

document.getElementById("formBarang").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();
        simpanBarang();
    }
);

function simpanBarang() {
    let nama = document.getElementById("namaBarang").value.trim();
    let beli = Number(document.getElementById("hargaBeli").value);
    let jual = Number(document.getElementById("hargaJual").value);
    let stok = Number(document.getElementById("stok").value);

    if (!nama || beli < 0 || jual < 0 || stok < 0) {
        alert("Periksa kembali data barang!");
        return;
    }

    daftarBarang.push({
        nama: nama,
        beli: beli,
        jual: jual,
        stok: stok
    });

    catatRiwayat(nama, "Stok awal", stok);

    simpanKePenyimpanan();

    document.getElementById("formBarang").reset();

    tampilkanBarang();
    tampilkanRiwayat();
    updateDashboard();

    alert("Barang berhasil disimpan!");
}

// =====================================
// TAMPILKAN BARANG
// =====================================

document.getElementById("cariBarang").addEventListener(
    "input",
    tampilkanBarang
);

function tampilkanBarang() {
    let tempat = document.getElementById("daftarBarang");
    let pencarian = document.getElementById("cariBarang")
        .value.toLowerCase();

    tempat.innerHTML = "";

    let barangTerlihat = daftarBarang
        .map(function(barang, index) {
            return { barang, index };
        })
        .filter(function(data) {
            return data.barang.nama.toLowerCase().includes(pencarian);
        });

    if (barangTerlihat.length === 0) {
        tempat.innerHTML = "<p>Barang belum ditemukan.</p>";
    }

    barangTerlihat.forEach(function(data) {
        let barang = data.barang;
        let index = data.index;

        let status = "";
        let kelas = "";

        if (Number(barang.stok) === 0) {
            status = "🔴 Barang Habis";
            kelas = "status-habis";
        } else if (Number(barang.stok) <= 5) {
            status = "🟠 Stok Menipis";
            kelas = "status-menipis";
        } else {
            status = "🟢 Stok Normal";
            kelas = "status-normal";
        }

        let modal = Number(barang.beli) * Number(barang.stok);
        let keuntungan =
            (Number(barang.jual) - Number(barang.beli)) *
            Number(barang.stok);

        tempat.innerHTML += `
            <div class="item-barang">
                <h3>${aman(barang.nama)}</h3>

                <span class="status-stok ${kelas}">
                    ${status}
                </span>

                <p>Harga Beli: ${formatRupiah(barang.beli)}</p>
                <p>Harga Jual: ${formatRupiah(barang.jual)}</p>
                <p>Stok: ${barang.stok}</p>
                <p>Total Modal: ${formatRupiah(modal)}</p>
                <p>Estimasi Keuntungan Stok: ${formatRupiah(keuntungan)}</p>

                <button class="tombol-stok"
                    onclick="barangMasuk(${index})">
                    + Masuk
                </button>

                <button class="tombol-stok keluar"
                    onclick="barangKeluar(${index})">
                    - Keluar
                </button>

                <button class="tombol-stok edit"
                    onclick="editBarang(${index})">
                    Edit
                </button>

                <button class="tombol-stok hapus"
                    onclick="hapusBarang(${index})">
                    Hapus
                </button>
            </div>
        `;
    });

    tampilkanPeringatan();
}

// =====================================
// PERINGATAN STOK
// =====================================

function tampilkanPeringatan() {
    let tempat = document.getElementById("peringatanStok");

    let barangPeringatan = daftarBarang.filter(function(barang) {
        return Number(barang.stok) <= 5;
    });

    tempat.innerHTML = "";

    barangPeringatan.forEach(function(barang) {
        let pesan = Number(barang.stok) === 0
            ? "Barang habis!"
            : "Stok mulai menipis!";

        tempat.innerHTML += `
            <div class="peringatan-item">
                ⚠️ ${aman(barang.nama)}:
                ${pesan} Sisa ${barang.stok}.
            </div>
        `;
    });
}

// =====================================
// BARANG MASUK
// =====================================

function barangMasuk(index) {
    let jumlah = Number(prompt("Masukkan jumlah barang masuk:"));

    if (!Number.isInteger(jumlah) || jumlah <= 0) {
        alert("Masukkan jumlah yang benar!");
        return;
    }

    daftarBarang[index].stok =
        Number(daftarBarang[index].stok) + jumlah;

    catatRiwayat(
        daftarBarang[index].nama,
        "Barang masuk",
        jumlah
    );

    simpanKePenyimpanan();
    perbaruiTampilan();
}

// =====================================
// BARANG KELUAR
// =====================================

function barangKeluar(index) {
    let jumlah = Number(prompt("Masukkan jumlah barang keluar:"));

    if (!Number.isInteger(jumlah) || jumlah <= 0) {
        alert("Masukkan jumlah yang benar!");
        return;
    }

    if (jumlah > Number(daftarBarang[index].stok)) {
        alert("Stok tidak mencukupi!");
        return;
    }

    daftarBarang[index].stok =
        Number(daftarBarang[index].stok) - jumlah;

    catatRiwayat(
        daftarBarang[index].nama,
        "Barang keluar",
        jumlah
    );

    simpanKePenyimpanan();
    perbaruiTampilan();
}

// =====================================
// EDIT BARANG
// =====================================

function editBarang(index) {
    let barang = daftarBarang[index];

    let nama = prompt("Nama barang:", barang.nama);
    if (nama === null) return;

    let beli = prompt("Harga beli:", barang.beli);
    if (beli === null) return;

    let jual = prompt("Harga jual:", barang.jual);
    if (jual === null) return;

    let stok = prompt("Jumlah stok:", barang.stok);
    if (stok === null) return;

    nama = nama.trim();
    beli = Number(beli);
    jual = Number(jual);
    stok = Number(stok);

    if (
        !nama ||
        !Number.isFinite(beli) || beli < 0 ||
        !Number.isFinite(jual) || jual < 0 ||
        !Number.isInteger(stok) || stok < 0
    ) {
        alert("Data tidak valid!");
        return;
    }

    let stokLama = Number(barang.stok);

    barang.nama = nama;
    barang.beli = beli;
    barang.jual = jual;
    barang.stok = stok;

    if (stok !== stokLama) {
        catatRiwayat(
            nama,
            "Penyesuaian stok",
            stok - stokLama
        );
    }

    simpanKePenyimpanan();
    perbaruiTampilan();

    alert("Barang berhasil diperbarui!");
}

// =====================================
// HAPUS BARANG
// =====================================

function hapusBarang(index) {
    let yakin = confirm(
        "Yakin ingin menghapus barang ini?"
    );

    if (!yakin) return;

    daftarBarang.splice(index, 1);

    simpanKePenyimpanan();
    perbaruiTampilan();

    alert("Barang berhasil dihapus!");
}

// =====================================
// RIWAYAT STOK
// =====================================

function tampilkanRiwayat() {
    let tempat = document.getElementById("riwayatStok");

    tempat.innerHTML = "";

    if (riwayatStok.length === 0) {
        tempat.innerHTML = "<p>Belum ada riwayat.</p>";
        return;
    }

    riwayatStok.forEach(function(item) {
        tempat.innerHTML += `
            <div class="riwayat-item">
                <strong>${aman(item.nama)}</strong>
                <p>${aman(item.jenis)}: ${item.jumlah}</p>
                <small>${aman(item.tanggal)}</small>
            </div>
        `;
    });
}

// =====================================
// DASHBOARD DAN LAPORAN
// =====================================

function updateDashboard() {
    let jumlahJenis = daftarBarang.length;

    let jumlahStok = daftarBarang.reduce(
        function(total, barang) {
            return total + Number(barang.stok);
        }, 0
    );

    let totalModal = daftarBarang.reduce(
        function(total, barang) {
            return total +
                (Number(barang.beli) * Number(barang.stok));
        }, 0
    );

    let totalUntung = daftarBarang.reduce(
        function(total, barang) {
            return total +
                ((Number(barang.jual) - Number(barang.beli)) *
                Number(barang.stok));
        }, 0
    );

    let totalMasuk = riwayatStok
        .filter(item => item.jenis === "Barang masuk")
        .reduce((total, item) => total + Number(item.jumlah), 0);

    let totalKeluar = riwayatStok
        .filter(item => item.jenis === "Barang keluar")
        .reduce((total, item) => total + Number(item.jumlah), 0);

    document.getElementById("jumlahJenis").textContent = jumlahJenis;
    document.getElementById("jumlahStok").textContent = jumlahStok;
    document.getElementById("totalModal").textContent =
        formatRupiah(totalModal);

    document.getElementById("laporanModal").textContent =
        formatRupiah(totalModal);

    document.getElementById("laporanUntung").textContent =
        formatRupiah(totalUntung);

    document.getElementById("laporanMasuk").textContent = totalMasuk;
    document.getElementById("laporanKeluar").textContent = totalKeluar;
}

// =====================================
// PERBARUI TAMPILAN
// =====================================

function perbaruiTampilan() {
    tampilkanBarang();
    tampilkanRiwayat();
    updateDashboard();
}

// =====================================
// BACKUP DATA
// =====================================

function backupData() {
    let data = {
        daftarBarang: daftarBarang,
        riwayatStok: riwayatStok
    };

    let file = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    let url = URL.createObjectURL(file);
    let link = document.createElement("a");

    link.href = url;
    link.download = "backup-warung-bunga.json";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// =====================================
// RESTORE DATA
// =====================================

function restoreData() {
    let file = document.getElementById("fileRestore").files[0];

    if (!file) {
        alert("Pilih file backup terlebih dahulu!");
        return;
    }

    if (!confirm("Data saat ini akan diganti. Lanjutkan?")) {
        return;
    }

    let reader = new FileReader();

    reader.onload = function(event) {
        try {
            let data = JSON.parse(event.target.result);

            if (
                !Array.isArray(data.daftarBarang) ||
                !Array.isArray(data.riwayatStok)
            ) {
                throw new Error("Format backup tidak valid");
            }

            let barangValid = data.daftarBarang.every(function(barang) {
                return (
                    typeof barang.nama === "string" &&
                    Number.isFinite(Number(barang.beli)) &&
                    Number.isFinite(Number(barang.jual)) &&
                    Number.isInteger(Number(barang.stok)) &&
                    Number(barang.stok) >= 0
                );
            });

            if (!barangValid) {
                throw new Error("Data barang tidak valid");
            }

            daftarBarang = data.daftarBarang;
            riwayatStok = data.riwayatStok;

            simpanKePenyimpanan();
            perbaruiTampilan();

            alert("Data berhasil dipulihkan!");

        } catch (error) {
            alert("File backup tidak valid atau rusak!");
        }
    };

    reader.readAsText(file);
}

// =====================================
// EXPORT LAPORAN CSV
// =====================================

function exportLaporan() {
    let csv = "LAPORAN PERSEDIAAN BUNGA\n\n";

    csv += "Nama Barang,Harga Beli,Harga Jual,Stok,Total Modal\n";

    let totalStok = 0;
    let totalModal = 0;

    daftarBarang.forEach(function(barang) {
        let stok = Number(barang.stok);
        let beli = Number(barang.beli);
        let jual = Number(barang.jual);
        let modal = beli * stok;

        totalStok += stok;
        totalModal += modal;

        let nama = '"' + String(barang.nama).replace(/"/g, '""') + '"';

        csv += `${nama},${beli},${jual},${stok},${modal}\n`;
    });

    csv += "\nTOTAL STOK," + totalStok + "\n";
    csv += "TOTAL MODAL," + totalModal + "\n";

    let file = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    let url = URL.createObjectURL(file);
    let link = document.createElement("a");

    link.href = url;
    link.download = "laporan-persediaan-bunga.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Laporan berhasil diexport!");
}

// =====================================
// JALANKAN APLIKASI
// =====================================

perbaruiTampilan();

/* ===== NAVIGASI MENU AKTIF ===== */
const tombolNavigasi = document.querySelectorAll(".bottom-nav button");

tombolNavigasi.forEach((tombol) => {
  tombol.addEventListener("click", function () {
    tombolNavigasi.forEach((item) => {
      item.classList.remove("active");
    });

    this.classList.add("active");
  });
});

// Menu Home aktif saat aplikasi dibuka
document.querySelector(".bottom-nav button")?.classList.add("active");

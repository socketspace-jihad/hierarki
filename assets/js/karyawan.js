$(document).ready(() => {
  // Pastikan form tidak ditampilkan saat pertama kali
  $('#form-tambah').hide();

  // Ambil data dari main process dan tampilkan ke tabel
  window.electronAPI.get_karyawan().then(data => {
    for (let karyawan of data) {
      const row = generateRow(karyawan.id, karyawan.nama);
      $('#data-karyawan').append(row);
    }
  });

  // Fungsi bantu untuk membuat baris
  function generateRow(id, nama) {
    return `
      <tr data-id="${id}">
        <th scope="row">${id}</th>
        <td class="nama-cell">${nama}</td>
        <td>
          <button class="btn btn-warning btn-edit">Edit</button>
          <button class="btn btn-danger text-white btn-delete">Hapus</button>
        </td>
      </tr>`;
  }

  // Klik tombol Tambah
  $('#btn-tambah').on('click', () => {
    $('#index-content table').hide();
    $('#btn-tambah').hide();
    $('#form-tambah').show();
    $('#input-nama').val('');
  });

  // Klik tombol Batal
  $('#btn-batal').on('click', () => {
    $('#form-tambah').hide();
    $('#index-content table').show();
    $('#btn-tambah').show();
    $('#input-nama').val('');
  });

  // Klik tombol Simpan
  $('#btn-simpan').on('click', () => {
    const nama = $('#input-nama').val().trim();
    if (!nama) {
      alert('Nama tidak boleh kosong!');
      return;
    }

    window.electronAPI.tambah_karyawan({ nama });

    // Hindari multiple listener
    window.electronAPI.removeTambahKaryawanResponseListener();
    window.electronAPI.listenTambahKaryawanResponse((event, response) => {
      if (response.success) {
        const row = generateRow(response.id, nama);
        $('#data-karyawan').append(row);
        $('#form-tambah').hide();
        $('#index-content table').show();
        $('#btn-tambah').show();
        $('#input-nama').val('');
      } else {
        alert('Gagal menambahkan data: ' + (response.error || 'Unknown error'));
      }
    });
  });

  // Klik tombol Edit
  $('#data-karyawan').on('click', '.btn-edit', function () {
    const $btn = $(this);
    const $row = $btn.closest('tr');
    const id = $row.data('id');
    const $namaCell = $row.find('.nama-cell');

    if ($btn.text() === 'Edit') {
      const currentNama = $namaCell.text();
      $namaCell.html(`<input type="text" class="form-control form-control-sm" value="${currentNama}" />`);
      $btn.text('Save').removeClass('btn-warning').addClass('btn-success');
    } else {
      const newNama = $namaCell.find('input').val();
      window.electronAPI.update_karyawan({ id, nama: newNama });
      $namaCell.text(newNama);
      $btn.text('Edit').removeClass('btn-success').addClass('btn-warning');
    }
  });

  // Klik tombol Hapus
  $('#data-karyawan').on('click', '.btn-delete', function () {
    const $btn = $(this);
    const $row = $btn.closest('tr');
    const id = $row.data('id');

    window.electronAPI.delete_karyawan({ id });
        $row.remove();

    // Hindari multiple listener
    window.electronAPI.removeDeleteKaryawanResponseListener();
    window.electronAPI.listenDeleteKaryawanResponse((event, response) => {
      if (response.success && response.id === id) {
        $row.remove();
      } else {
        alert('Gagal menghapus karyawan: ' + (response.error || 'Unknown error'));
      }
    });
  });
});

$(document).ready(() => {
  $('#form-tambah').hide();

  // Ambil semua data level
  window.electronAPI.all_job_level((data) => {
    for (let j of data.data) {
      $('#data-jabatan').append(generateRow(j.id, j.nama, j.level));
    }
  });

  function generateRow(id, nama, level) {
    return `
      <tr data-id="${id}">
        <th scope="row">${id}</th>
        <td class="nama-cell">${nama}</td>
        <td class="level-cell">${level}</td>
        <td>
          <button class="btn btn-warning btn-edit">Edit</button>
          <button class="btn btn-danger text-white btn-delete">Hapus</button>
        </td>
      </tr>`;
  }

  $('#btn-tambah').on('click', () => {
    console.log("clicked")
    $('#index-content table').hide();
    $('#btn-tambah').hide();
    $('#form-tambah').show();
    $('#input-nama').val('');
    $('#input-level').val('');
  });

  $('#btn-batal').on('click', () => {
    $('#form-tambah').hide();
    $('#index-content table').show();
    $('#btn-tambah').show();
  });

  $('#btn-simpan').on('click', () => {
    const nama = $('#input-nama').val().trim();
    const level = $('#input-level').val().trim();

    if (!nama || !level) {
      alert('Nama dan level tidak boleh kosong!');
      return;
    }

    window.electronAPI.tambah_job_level({ nama, level });

    window.electronAPI.removeTambahJobLevelListener();
    window.electronAPI.listenTambahJobLevelResponse((event, response) => {
      if (response.success) {
        $('#data-jabatan').append(generateRow(response.id, nama, level));
        $('#form-tambah').hide();
        $('#index-content table').show();
        $('#btn-tambah').show();
      } else {
        alert('Gagal menambah data: ' + response.error);
      }
    });
  });

  $('#data-jabatan').on('click', '.btn-edit', function () {
    const $btn = $(this);
    const $row = $btn.closest('tr');
    const id = $row.data('id');
    const $namaCell = $row.find('.nama-cell');
    const $levelCell = $row.find('.level-cell');

    if ($btn.text() === 'Edit') {
      const nama = $namaCell.text();
      const level = $levelCell.text();
      $namaCell.html(`<input type="text" class="form-control form-control-sm" value="${nama}" />`);
      $levelCell.html(`<input type="text" class="form-control form-control-sm" value="${level}" />`);
      $btn.text('Save').removeClass('btn-warning').addClass('btn-success');
    } else {
      const newNama = $namaCell.find('input').val();
      const newLevel = $levelCell.find('input').val();

      window.electronAPI.update_job_level({ id, nama: newNama, level: newLevel });

      $namaCell.text(newNama);
      $levelCell.text(newLevel);
      $btn.text('Edit').removeClass('btn-success').addClass('btn-warning');
    }
  });

  $('#data-jabatan').on('click', '.btn-delete', function () {
    const $btn = $(this);
    const $row = $btn.closest('tr');
    const id = $row.data('id');

    window.electronAPI.delete_job_level({ id });

    window.electronAPI.removeDeleteJobLevelListener();
    window.electronAPI.listenDeleteJobLevelResponse((event, response) => {
      if (response.success && response.id === id) {
        $row.remove();
      } else {
        alert('Gagal menghapus: ' + response.error);
      }
    });
  });
});

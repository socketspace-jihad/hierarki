function buildHierarchy(data) {
    const idToNodeMap = new Map();
    let root = null;

    for (const item of data) {
        idToNodeMap.set(item.id, {
            id: item.id,
            name: item.nama, // Nama Vacancy
            title: item.nama,            // Nama Jabatan Fungsional
            level: item.level,
            nama_posisi: item.nama_posisi,
            nama_karyawan: item.nama_karyawan ?? "VACANT",
            parent_id: item.parent_id,
            children: []
        });
    }

    for (const item of data) {
        const node = idToNodeMap.get(item.id);
        if (item.parent_id !== null) {
            const parent = idToNodeMap.get(item.parent_id);
            const offset = item.level - parent.level;
            if (offset > 0) {
                node.levelOffset = offset;
            }
            parent.children.push(node);
        } else {
            root = node;
        }
    }

    return root;
}


function nodeTemplate(data) {
    return `
    <div class="title">${data.nama_posisi}</div>
    <div class="content">${data.nama_karyawan}</div>
    <div class="content text-wrap">${data.title}</div>
  `;
}

function renderChart() {
    window.electronAPI.all_job_vacancy((data) => {
        const renderedData = buildHierarchy(data.data);
        $('#target-chart').empty();
        $('#target-chart').orgchart({
            'data': renderedData,
            'nodeContent': 'title',
            'nodeTemplate': nodeTemplate,
            'createNode': function (node, data) {
                node.on('click', async function () {
                    console.log("clicked")
                    await loadDropdowns({
                        level: data.level
                    });
                    $('#edit-id').val(data.id);
                    $('#edit-name').val(data.name);
                    $('#edit-karyawan').val(data.name === "VACANT" ? "" : data.nama_karyawan);
                    $('#edit-nama-posisi').val(data.nama_posisi);
                    $('#edit-parent-id').val(data.parent_id || "");
                    $('#editModal').modal('show');
                });



                if (data.levelOffset) {
                    node.css({
                        'margin-top': (data.levelOffset * 70) + 'px',
                        '--top': (-11 - data.levelOffset * 70) + 'px',
                        '--height': (9 + data.levelOffset * 70) + 'px',
                        '--top-cross-point': (-13 - data.levelOffset * 70) + 'px',
                        '--height-cross-point': (11 + data.levelOffset * 70) + 'px'
                    });
                }
            }
        });
    });
}

async function loadDropdowns(data) {
    console.log("D", data)
    const karyawans = await window.electronAPI.get_all_karyawan();
    const posisis = await window.electronAPI.get_all_posisi();
    let parents;
    if (data.level) {
        parents = await window.electronAPI.get_all_parents(data);
        console.log("using all parents above")
    } else {
        parents = await window.electronAPI.get_all_vacancy_parents();
    }

    const karyawanOptions = [
        `<option value="">-- Kosong (VACANT) --</option>`,
        ...karyawans.map(k => `<option value="${k.nama}" data="${JSON.stringify(k)}">${k.nama}</option>`)
    ].join('');

    const posisiOptions = posisis.data.map(p => `<option value="${p.nama}" data="${JSON.stringify(p)}">${p.nama}</option>`).join('');

    const parentOptions = [
        `<option value="">-- Tidak ada (Tertinggi) --</option>`,
        ...parents.map(p => `<option value="${p.id}" data="${JSON.stringify(p)}">${p.nama}</option>`)
    ].join('');

    $('#tambah-karyawan, #edit-karyawan').html(karyawanOptions);
    $('#tambah-nama-posisi, #edit-nama-posisi').html(posisiOptions);

    $('#tambah-nama-posisi, #edit-nama-posisi').on("change",(e)=>{
        console.log(e.target.attributes);
    })
    $('#tambah-parent-id, #edit-parent-id').html(parentOptions);
}


// Inisialisasi
$(document).ready(() => {

    loadDropdowns({});
    renderChart();
    $('#form-tambah').hide();

    $('#btn-save-edit').on('click', () => {
        const id = $('#edit-id').val();
        const name = $('#edit-name').val();
        const nama_karyawan = $('#edit-karyawan').val() || null;
        const nama_posisi = $('#edit-nama-posisi').val();
        const parent_id = $('#edit-parent-id').val() || null;

        window.electronAPI.update_job_vacancy({
            id,
            name,
            nama: nama_posisi,
            nama_karyawan,
            parent_id
        });

        $('#editModal').modal('hide');
        setTimeout(renderChart, 500);
    });



    $('#btn-delete').on('click', () => {
        const id = $('#edit-id').val();
        if (confirm('Yakin ingin menghapus?')) {
            window.electronAPI.delete_job_vacancy({ id });
            $('#editModal').modal('hide');
            setTimeout(renderChart, 500);
        }
    });

    $('#btn-tambah').on('click', async () => {
        await loadDropdowns({});
        $('#form-tambah').show();
        $('#target-chart').hide();
        $('#btn-tambah').hide();
    });

    $('#btn-batal').on('click', () => {
        $('#form-tambah').hide();
        $('#target-chart').show();
        $('#btn-tambah').show();
    });


    $('#btn-save-tambah').on('click', () => {
        const name = $('#tambah-name').val();
        const nama_karyawan = $('#tambah-karyawan').val() || null;
        const nama_posisi = $('#tambah-nama-posisi').val();
        const parent_id = $('#tambah-parent-id').val() || null;

        if (!name || !nama_posisi) {
            return alert("Nama vacancy dan jabatan wajib diisi.");
        }

        window.electronAPI.insert_job_vacancy({
            name,
            nama: nama_posisi,
            nama_karyawan,
            parent_id
        });

        $('#form-tambah').hide();
        $('#target-chart').show();
        $('#btn-tambah').show();
        setTimeout(renderChart, 500);
    });


});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  init: (callback) => ipcRenderer.on('init', (event, data) => callback(data)),
  all_job_level: (callback) => ipcRenderer.on('all_job_level',(event,data)=>callback(data)),
  all_position: (callback)=>ipcRenderer.on('all_position',(event,data)=>callback(data)),
  get_karyawan: () => ipcRenderer.invoke("get_karyawan"),
  update_karyawan: (data) => ipcRenderer.send('update_karyawan', data),
  delete_karyawan: (data) => ipcRenderer.send('delete_karyawan', data),
  tambah_karyawan: (data) => ipcRenderer.send('tambah_karyawan', data),listenDeleteKaryawanResponse: (callback) => ipcRenderer.on('delete_karyawan_response', callback),
  removeDeleteKaryawanResponseListener: () => ipcRenderer.removeAllListeners('delete_karyawan_response'),

  listenTambahKaryawanResponse: (callback) => ipcRenderer.on('tambah_karyawan_response', callback),
  removeTambahKaryawanResponseListener: () => ipcRenderer.removeAllListeners('tambah_karyawan_response'),

  all_position: (callback) => ipcRenderer.invoke('get_all_position').then(data => callback(data)),
  tambah_position: (data) => ipcRenderer.send('tambah_position', data),
  update_position: (data) => ipcRenderer.send('update_position', data),
  delete_position: (data) => ipcRenderer.send('delete_position', data),

  listenTambahPositionResponse: (cb) => ipcRenderer.on('tambah_position_response', cb),
  removeTambahPositionListener: () => ipcRenderer.removeAllListeners('tambah_position_response'),

  listenDeletePositionResponse: (cb) => ipcRenderer.on('delete_position_response', cb),
  removeDeletePositionListener: () => ipcRenderer.removeAllListeners('delete_position_response'),

  all_job_level: (callback) => ipcRenderer.invoke('get_all_job_level').then(data => callback(data)),

  tambah_job_level: (data) => ipcRenderer.send('tambah_job_level', data),
  update_job_level: (data) => ipcRenderer.send('update_job_level', data),
  delete_job_level: (data) => ipcRenderer.send('delete_job_level', data),

  listenTambahJobLevelResponse: (cb) => ipcRenderer.on('tambah_job_level_response', cb),
  removeTambahJobLevelListener: () => ipcRenderer.removeAllListeners('tambah_job_level_response'),

  listenDeleteJobLevelResponse: (cb) => ipcRenderer.on('delete_job_level_response', cb),
  removeDeleteJobLevelListener: () => ipcRenderer.removeAllListeners('delete_job_level_response'),
  all_job_vacancy: (callback) => ipcRenderer.invoke('get_all_job_vacancy').then(data => callback(data)),
  
  update_job_vacancy: (data) => ipcRenderer.send('update_job_vacancy', data),
  delete_job_vacancy: (data) => ipcRenderer.send('delete_job_vacancy', data),
  insert_job_vacancy: (data) => ipcRenderer.send('insert_job_vacancy', data),
  get_all_karyawan: () => ipcRenderer.invoke('get_karyawan'),
  get_all_posisi: () => ipcRenderer.invoke('get_all_position'),

  get_all_vacancy_parents: () => ipcRenderer.invoke('get_all_vacancy_parents'),
  get_all_parents: (data) => ipcRenderer.invoke('get_all_parents',data),
});


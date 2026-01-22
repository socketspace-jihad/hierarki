const { app, BrowserWindow } = require('electron/main')
const path = require("path");
const fs = require("fs");
const ejs = require("ejs");
const { ipcMain } = require('electron');
const sqlite3 = require('sqlite3').verbose();

let db = new sqlite3.Database('./data.db',(err)=>{
  if(err){
    console.log("can't connect to db")
  }
});


db.run(`
  CREATE TABLE IF NOT EXISTS
    job_level
  (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama VARCHAR(500) NOT NULL,
    deskripsi TEXT
  );
`)

db.run(`  CREATE TABLE IF NOT EXISTS
    position
  (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama VARCHAR(500) NOT NULL,
    job_level_id INTEGER,
    FOREIGN KEY (job_level_id) REFERENCES job_level(id)
  );
`);

db.run(`  CREATE TABLE IF NOT EXISTS
    employee
  (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama VARCHAR(500) NOT NULL
  );
`)

db.run(`  CREATE TABLE IF NOT EXISTS
    position_vacancy
  (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama VARCHAR(500) NOT NULL,
    position_id INTEGER,
    karyawan_id INTEGER,
    FOREIGN KEY (position_id) REFERENCES position(id),
    FOREIGN KEY (karyawan_id) REFERENCES karyawan(id)
  );
`)

const getJobLevel = ()=>{
  return new Promise((resolve,reject)=>{
    db.all(`
      SELECT * FROM job_level ORDER BY level
    `,{},(err,rows)=>{
        if(err) reject(err);
        resolve(rows)
      });
  });
}

const getPosition = () =>{
  return new Promise((resolve,reject)=>{
    db.all(`
      SELECT p.*, jl.nama AS job_level_id,jl.level AS level
      FROM position AS p
      LEFT JOIN
        job_level AS jl
      ON jl.id = p.job_level_id
      ORDER BY jl.level
    `,{},(err,rows)=>{
        if(err) reject(err);
        resolve(rows)
      })

  })
}

const getKaryawan = () =>{
  return new Promise((resolve,reject)=>{
    db.all(`
      SELECT *
      FROM employee
    `,{},(err,rows)=>{
        if(err) reject(err);
        resolve(rows)
      })
  })
}



const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname,'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  win.webContents.openDevTools();


  win.loadFile('index.html');

  win.webContents.on('did-finish-load',()=>{
      win.webContents.send('init',{app:"Hierarki"});
      getJobLevel().then(data=>{
        win.webContents.send('all_job_level',{data: data})
      })
      getPosition().then(data=>{
        win.webContents.send('all_position',{data:data})
      })
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle("get_karyawan",async(event,args)=>{
  let data = await getKaryawan()
  return data;
});

ipcMain.on("update_karyawan",async(event,data)=>{
  db.run("UPDATE employee SET nama = ? WHERE id = ?",[data.nama,data.id],(err)=>{
    if(err) console.log(err)
  })
});

ipcMain.on("delete_karyawan",async(event,data)=>{
  db.run("DELETE FROM employee WHERE id = ?",[data.id],(err)=>{
    if(err) console.log(err)
  })
});

ipcMain.on('tambah_karyawan', (event, data) => {
  const { nama } = data;

  db.run('INSERT INTO employee (nama) VALUES (?)', [nama], function (err) {
    if (err) {
      console.error('Gagal menambah karyawan:', err.message);
      event.reply('tambah_karyawan_response', { success: false, error: err.message });
    } else {
      console.log(`Berhasil menambahkan karyawan baru: ${nama}`);
      event.reply('tambah_karyawan_response', { success: true, id: this.lastID });
    }
  });
});

ipcMain.handle('get_all_position', async () => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT p.*, jl.nama AS job_level_id,jl.level AS level
      FROM position AS p
      LEFT JOIN
        job_level AS jl
      ON jl.id = p.job_level_id
      ORDER BY jl.level`, [], (err, rows) => {
      if (err) return reject({ success: false, error: err.message });
      resolve({ success: true, data: rows });
    });
  });
});

ipcMain.on('tambah_position', (event, data) => {
  const { nama, level } = data;
  db.run('INSERT INTO position (nama, job_level_id) VALUES (?, ?)', [nama, level], function (err) {
    if (err) return event.reply('tambah_position_response', { success: false, error: err.message });
    event.reply('tambah_position_response', { success: true, id: this.lastID });
  });
});

ipcMain.on('update_position', (event, data) => {
  const { id, nama, level } = data;
  db.run('UPDATE position SET nama = ?, job_level_id = ? WHERE id = ?', [nama, level, id], (err) => {
    if (err) console.error(err.message);
  });
});

ipcMain.on('delete_position', (event, data) => {
  const { id } = data;
  db.run('DELETE FROM position WHERE id = ?', [id], function (err) {
    if (err) return event.reply('delete_position_response', { success: false, error: err.message });
    event.reply('delete_position_response', { success: true, id });
  });
});

ipcMain.handle('get_all_job_level', async () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM job_level', [], (err, rows) => {
      if (err) return reject({ success: false, error: err.message });
      resolve({ success: true, data: rows });
    });
  });
});

ipcMain.on('tambah_job_level', (event, data) => {
  const { nama, level } = data;
  db.run('INSERT INTO job_level (nama, level) VALUES (?, ?)', [nama, level], function (err) {
    if (err) return event.reply('tambah_job_level_response', { success: false, error: err.message });
    event.reply('tambah_job_level_response', { success: true, id: this.lastID });
  });
});

ipcMain.on('update_job_level', (event, data) => {
  const { id, nama, level } = data;
  db.run('UPDATE job_level SET nama = ?, level = ? WHERE id = ?', [nama, level, id], (err) => {
    if (err) console.error('Update error:', err.message);
  });
});

ipcMain.on('delete_job_level', (event, data) => {
  const { id } = data;
  db.run('DELETE FROM job_level WHERE id = ?', [id], function (err) {
    if (err) return event.reply('delete_job_level_response', { success: false, error: err.message });
    event.reply('delete_job_level_response', { success: true, id });
  });
});


ipcMain.handle('get_all_job_vacancy', async () => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT  
        pv.id,
        pv.nama,
        pv.parent_id,
        e.nama AS nama_karyawan,
        p.nama AS nama_posisi,
        jl.nama AS nama_job_level,
        jl.level AS level
      FROM position_vacancy AS pv
      LEFT JOIN
        employee AS e
      ON e.id = pv.karyawan_id
      LEFT JOIN
        position AS p
      ON p.id = pv.position_id
      LEFT JOIN
        job_level AS jl
      ON jl.id = p.job_level_id
      ORDER BY jl.level
      `, [], (err, rows) => {
      if (err) return reject({ success: false, error: err.message });
      resolve({ success: true, data: rows });
    });
  });
});

ipcMain.on('update_job_vacancy', (event, data) => {
  const { id, nama, nama_karyawan } = data;
  db.run(`UPDATE job_vacancy SET nama = ?, nama_karyawan = ? WHERE id = ?`, [nama, nama_karyawan, id]);
});

ipcMain.on('delete_job_vacancy', (event, data) => {
  const { id } = data;
  db.run(`DELETE FROM job_vacancy WHERE id = ?`, [id]);
});

ipcMain.on('insert_job_vacancy', (event, data) => {
  const { nama, nama_karyawan, level, parent_id } = data;
  db.run(`INSERT INTO job_vacancy (nama, nama_karyawan, level, parent_id) VALUES (?, ?, ?, ?)`, [nama, nama_karyawan, level, parent_id]);
});

ipcMain.handle('get_all_vacancy_parents', async () => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT  
        pv.id,
        pv.nama,
        pv.parent_id,
        e.nama AS nama_karyawan,
        p.nama AS nama_posisi,
        jl.nama AS nama_job_level,
        jl.level AS level
      FROM position_vacancy AS pv
      LEFT JOIN
        employee AS e
      ON e.id = pv.karyawan_id
      LEFT JOIN
        position AS p
      ON p.id = pv.position_id
      LEFT JOIN
        job_level AS jl
      ON jl.id = p.job_level_id
      ORDER BY jl.level
      `, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
});

ipcMain.handle('get_all_parents', async (event,data) => {
  return new Promise((resolve, reject) => {
    db.all(`SELECT  
        pv.id,
        pv.nama,
        pv.parent_id,
        e.nama AS nama_karyawan,
        p.nama AS nama_posisi,
        jl.nama AS nama_job_level,
        jl.level AS level
      FROM position_vacancy AS pv
      LEFT JOIN
        employee AS e
      ON e.id = pv.karyawan_id
      LEFT JOIN
        position AS p
      ON p.id = pv.position_id
      LEFT JOIN
        job_level AS jl
      ON jl.id = p.job_level_id
      WHERE jl.level <= ?
      ORDER BY jl.level
      `, [data.level], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
});

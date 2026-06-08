const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "database", "arborgen.db");

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error("Erro ao conectar:", err.message);
    } else {
        console.log("Banco SQLite conectado.");
    }
});

db.serialize(() => {

    db.run(`
        CREATE TABLE IF NOT EXISTS funcionarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            viveiro INTEGER NOT NULL
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS registros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            funcionario TEXT NOT NULL,
            data TEXT NOT NULL,
            turno TEXT NOT NULL,
            status TEXT NOT NULL,
            UNIQUE(funcionario, data, turno)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS justificativas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            funcionario TEXT NOT NULL,
            data TEXT NOT NULL,
            descricao TEXT NOT NULL,
            turno TEXT NOT NULL
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS arquivos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            justificativa_id INTEGER,
            nome_original TEXT,
            caminho TEXT
        )
    `);

});

module.exports = db;
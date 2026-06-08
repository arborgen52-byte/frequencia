const db = require("./database");
const path = require("path");
const express = require("express");
const cors = require("cors");

const app = express();
const frontendPath = path.join(__dirname, "../frontend");

app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath, { index: 'index.html' }));

app.get(["/", "/index.html"], (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

app.get(["/app.js", "/style.css"], (req, res) => {
    const arquivo = req.path === "/app.js" ? "app.js" : "style.css";
    res.sendFile(path.join(frontendPath, arquivo));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Servindo frontend estático de: ${frontendPath}`);
});

app.get("/api/status", (req, res) => {
    res.json({ status: "online", sistema: "Arborgen" });
});

app.get("/api/registros", (req, res) => {

    db.all(
        "SELECT * FROM registros ORDER BY id DESC",
        [],
        (err, rows) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                });
            }

            res.json(rows);
        }
    );

});

app.post("/api/registros", (req, res) => {

    const { funcionario, data, turno, status } = req.body;

    db.run(
        `
        INSERT INTO registros (funcionario, data, turno, status)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(funcionario, data, turno) DO UPDATE SET status = excluded.status
        `,
        [funcionario, data, turno, status],
        function (err) {
            if (err) {
                return res.status(500).json({ erro: err.message });
            }

            res.json({ sucesso: true, id: this.lastID });
        }
    );
});

app.post("/api/registros/batch", (req, res) => {
    const registros = req.body.registros || [];
    const stmt = db.prepare(
        `
        INSERT INTO registros (funcionario, data, turno, status)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(funcionario, data, turno) DO UPDATE SET status = excluded.status
        `
    );

    registros.forEach(({ funcionario, data, turno, status }) => {
        stmt.run([funcionario, data, turno, status]);
    });

    stmt.finalize(err => {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }
        res.json({ sucesso: true, total: registros.length });
    });
});

app.get("/api/registros/:data/:turno", (req, res) => {

    const { data, turno } = req.params;

    db.all(
        `
        SELECT *
        FROM registros
        WHERE data = ?
        AND turno = ?
        `,
        [data, turno],
        (err, rows) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                });
            }

            res.json(rows);
        }
    );

});

app.use((req, res) => {
    if (req.method === "GET" && !req.path.startsWith("/api/")) {
        res.sendFile(path.join(frontendPath, "index.html"));
    } else {
        res.status(404).json({ erro: "Rota não encontrada" });
    }
});

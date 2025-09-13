const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

const DB_FILE = path.join(__dirname, "datos.json");

const fotosDir = path.join(__dirname, "fotos");
if (!fs.existsSync(fotosDir)) {
  fs.mkdirSync(fotosDir);
}

function leerMediaJSON() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, "[]", "utf-8");
    }
    const contenido = fs.readFileSync(DB_FILE, "utf-8").trim();
    if (!contenido) {
      fs.writeFileSync(DB_FILE, "[]", "utf-8");
      return [];
    }
    return JSON.parse(contenido);
  } catch (err) {
    fs.writeFileSync(DB_FILE, "[]", "utf-8");
    return [];
  }
}
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const storage = multer.diskStorage({
  destination: fotosDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

app.post("/upload", upload.single("archivo"), (req, res) => {
  if (!req.file) return res.status(400).send("No se recibió ningún archivo");

  const { nombre, tipo } = req.body;
  const ruta = "fotos/" + req.file.filename;

  const data = leerMediaJSON();

  data.push({ nombre, tipo, ruta });

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    res.send("Archivo subido con éxito y registrado en media.json");
  } catch (err) {
    console.error("Error escribiendo media.json:", err);
    res.status(500).send("Error guardando la info del archivo");
  }
});

app.get("/buscar", (req, res) => {
  const nombre = (req.query.nombre || "").toLowerCase();
  const data = leerMediaJSON();

  const resultados = data.filter(item =>
    item.nombre.toLowerCase().includes(nombre)
  );

  res.json(resultados);
});

app.use("/fotos", express.static(fotosDir));
app.use("/", express.static(__dirname));

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});


/********************************************************************
 =======================
 EJERCICIO 1
 =======================
********************************************************************/


/********************************************************************
 1.1 GENERACIÓN DE 100,000 DOCUMENTOS
********************************************************************/


function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

let productos = ["Producto 1", "Producto 2", "Producto 3"];
let colores = ["azul", "rojo", "verde", "negro"];
let idiomas = ["es", "en", "de"];
let temas = ["claro", "oscuro"];

let bulk = db.usuarios.initializeUnorderedBulkOp();

for (let i = 0; i < 100000; i++) {

  let historial = [];
  let compras = Math.floor(Math.random() * 4) + 1;

  for (let j = 0; j < compras; j++) {
    historial.push({
      producto: Math.random() < 0.5 ? "Producto 1" : productos[Math.floor(Math.random()*productos.length)],
      fecha: randomDate(new Date(2024,0,1), new Date())
    });
  }

  let tags = [];
  let posiblesTags = ["tag1", "tag2", "tag3"];
  let numTags = Math.floor(Math.random()*4)+1;

  for (let k = 0; k < numTags; k++) {
    tags.push(Math.random() < 0.4 ? "tag2" : posiblesTags[Math.floor(Math.random()*posiblesTags.length)]);
  }

  bulk.insert({
    nombre: "Usuario" + i,
    email: "usuario" + i + "@mail.com",
    fecha_registro: randomDate(new Date(2020,0,1), new Date()),
    puntos: Math.floor(Math.random() * 1000),
    historial_compras: historial,
    direccion: {
      calle: "Calle " + i,
      ciudad: "Ciudad " + (i % 10),
      codigo_postal: 1000 + i
    },
    tags: tags,
    activo: Math.random() < 0.7,
    notas: "Nota usuario",
    visitas: Math.floor(Math.random() * 500),
    cantidad_amigos: Math.random() < 0.2
      ? Math.floor(Math.random()*2000)+1000
      : Math.floor(Math.random()*1000),
    preferencias: {
      color: colores[Math.floor(Math.random()*colores.length)],
      idioma: idiomas[Math.floor(Math.random()*idiomas.length)],
      tema: temas[Math.floor(Math.random()*temas.length)]
    }
  });

  if (i % 1000 === 0) {
    bulk.execute();
    bulk = db.usuarios.initializeUnorderedBulkOp();
  }
}

bulk.execute()

print("100,000 usuarios insertados.")

/********************************************************************
 1.2 CONSULTAS
********************************************************************/

// a) Activos con más de 500 puntos
db.usuarios.find({ activo: true, puntos: { $gt: 500 } })

// b) Producto 1 última semana
let semana = new Date();
semana.setDate(semana.getDate() - 7);

db.usuarios.find({
  historial_compras: {
    $elemMatch: {
      producto: "Producto 1",
      fecha: { $gte: semana }
    }
  }
})

// c) tag2 y más de 100 visitas
db.usuarios.find({ tags: "tag2", visitas: { $gt: 100 } })

// d) Azul y 1000–2000 amigos
db.usuarios.find({
  "preferencias.color": "azul",
  cantidad_amigos: { $gte: 1000, $lte: 2000 }
})

/********************************************************************
 1.3 EXPLAIN (SIN ÍNDICES)
********************************************************************/

db.usuarios.find({ activo: true, puntos: { $gt: 500 } }).explain("executionStats")
db.usuarios.find({ tags: "tag2", visitas: { $gt: 100 } }).explain("executionStats")

/********************************************************************
 1.4 CREACIÓN DE ÍNDICES
********************************************************************/

db.usuarios.createIndex({ activo: 1, puntos: 1 })

db.usuarios.createIndex({
  "historial_compras.producto": 1,
  "historial_compras.fecha": 1
})

db.usuarios.createIndex({ tags: 1, visitas: 1 })

db.usuarios.createIndex({
  "preferencias.color": 1,
  cantidad_amigos: 1
})

print("Índices creados.")

/********************************************************************
 1.5 EXPLAIN (CON ÍNDICES)
********************************************************************/

db.usuarios.find({ activo: true, puntos: { $gt: 500 } }).explain("executionStats")
db.usuarios.find({ tags: "tag2", visitas: { $gt: 100 } }).explain("executionStats")

/********************************************************************
 1.6 INSERTAR 50,000 MÁS
********************************************************************/

for (let i = 100000; i < 150000; i++) {
  db.usuarios.insertOne({
    nombre: "Usuario" + i,
    email: "usuario" + i + "@mail.com",
    puntos: Math.floor(Math.random() * 1000),
    activo: Math.random() < 0.7,
    visitas: Math.floor(Math.random() * 500),
    tags: ["tag1", "tag2"],
    cantidad_amigos: Math.floor(Math.random() * 2000)
  })
}

print("50,000 usuarios adicionales insertados.")

/********************************************************************
 1.7 CONSULTA AVANZADA
********************************************************************/

db.usuarios.find({
  activo: true,
  puntos: { $gt: 500 },
  visitas: { $gte: 100 },
  tags: { $size: 3 }
}).explain("executionStats")


/********************************************************************
 =======================
 EJERCICIO 2
 =======================
********************************************************************/

/********************************************************************
 2.2 a) RENOMBRAR CAMPOS
********************************************************************/

db.vehiculos.updateMany(
  {},
  {
    $rename: {
      "Id-del-Coche": "carId",
      "Marca-del-Coche": "brand",
      "Modelo-del-Coche": "model",
      "Año-del-Coche": "year",
      "Precio-del-Coche": "price"
    }
  }
)

/********************************************************************
 CONVERTIR PRICE A NÚMERO
********************************************************************/

db.vehiculos.updateMany(
  {},
  [
    {
      $set: {
        price: {
          $toDouble: {
            $substr: ["$price", 1, 20]
          }
        }
      }
    }
  ]
)

/********************************************************************
 2.2 b) AGREGACIÓN POR MARCA Y AÑO
********************************************************************/

db.vehiculos.aggregate([
  {
    $group: {
      _id: { brand: "$brand", year: "$year" },
      cantidad_modelos: { $sum: 1 },
      precio_promedio: { $avg: "$price" }
    }
  },
  {
    $out: "vehiculos_brand_stats"
  }
])

/********************************************************************
 2.2 c) TOP 20 MÁS CAROS DE LOS 90s
********************************************************************/

db.vehiculos.aggregate([
  { $match: { year: { $gte: 1990, $lte: 1999 } } },
  { $sort: { price: -1 } },
  { $limit: 20 },
  { $out: "vehiculos_top_90s" }
])

print("Script completo ejecutado correctamente.")

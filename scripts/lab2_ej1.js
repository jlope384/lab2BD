
try {
  print("Iniciando script...");
  
  db.usuarios.drop();
  print("Colección usuarios eliminada");

  function randomDate(start, end) {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  let productos = ["Producto 1", "Producto 2", "Producto 3"];
  let colores = ["azul", "rojo", "verde", "negro"];
  let idiomas = ["es", "en", "de"];
  let temas = ["claro", "oscuro"];

  let documentsToInsert = [];
  const BATCH_SIZE = 500;
  let insertCount = 0;

  for (let i = 0; i < 200000; i++) {

    let historial = [];
    let compras = Math.floor(Math.random() * 5) + 1;

    for (let j = 0; j < compras; j++) {
      historial.push({
        producto: Math.random() < 0.5 ? "Producto 1" : productos[Math.floor(Math.random()*productos.length)],
        fecha: randomDate(new Date(2024,0,1), new Date())
      });
    }

    let tagsArray = [];
    let posiblesTags = ["tag1", "tag2", "tag3", "tag4"];
    let numTags = Math.floor(Math.random()*4)+1;

    for (let k = 0; k < numTags; k++) {
      tagsArray.push(Math.random() < 0.4 ? "tag2" : posiblesTags[Math.floor(Math.random()*posiblesTags.length)]);
    }

    documentsToInsert.push({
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
      tags: tagsArray,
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

    if (documentsToInsert.length === BATCH_SIZE) {
      let result = db.usuarios.insertMany(documentsToInsert);
      insertCount += documentsToInsert.length;
      if (insertCount % 5000 === 0) {
        print("Insertados " + insertCount + " documentos...");
      }
      documentsToInsert = [];
    }
  }

  if (documentsToInsert.length > 0) {
    db.usuarios.insertMany(documentsToInsert);
    insertCount += documentsToInsert.length;
  }

  print("Insertados " + insertCount + " documentos en total");
  print("Documentos en colección: " + db.usuarios.countDocuments());
  
} catch (error) {
  print("ERROR: " + error.message);
  print("Stack: " + error.stack);
}

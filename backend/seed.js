require('dotenv').config();
const { sequelize, User, Propiedad, PropiedadImagen, Favorito, Conversacion, Mensaje } = require('./models');
const bcrypt = require('bcryptjs');
const https  = require('https');
const http   = require('http');
const fs     = require('fs');
const path   = require('path');

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Descarga con soporte de redirecciones
const descargarImagen = (url, nombre) => new Promise((resolve) => {
  const dest = path.join(uploadsDir, nombre);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
    console.log(`   ya existe  ${nombre}`);
    resolve(nombre);
    return;
  }
  const intento = (urlActual, depth) => {
    if (depth > 6) { console.log(`   ! redireccion: ${nombre}`); resolve(null); return; }
    const mod = urlActual.startsWith('https') ? https : http;
    const req = mod.get(urlActual, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        res.resume();
        return intento(res.headers.location, depth + 1);
      }
      if (res.statusCode !== 200) {
        console.log(`   ! HTTP ${res.statusCode}: ${nombre}`);
        res.resume();
        resolve(null);
        return;
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => { stream.close(); console.log(`   ✓ ${nombre}`); resolve(nombre); });
      stream.on('error', () => resolve(null));
    });
    req.on('error', () => { console.log(`   ! error red: ${nombre}`); resolve(null); });
    req.setTimeout(20000, () => { req.destroy(); console.log(`   ! timeout: ${nombre}`); resolve(null); });
  };
  intento(url, 0);
});

const agregarImagenes = async (propiedadId, lista) => {
  for (let i = 0; i < lista.length; i++) {
    const { archivo, etiqueta } = lista[i];
    if (!archivo) continue;
    await PropiedadImagen.create({ propiedad_id: propiedadId, url: archivo, etiqueta, orden: i });
  }
};

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('✅ Base de datos conectada\n');

    const yaHayDatos = await Propiedad.count();
    if (yaHayDatos > 0) {
      console.log(`⚠  Ya existen ${yaHayDatos} propiedades. Limpia la BD primero si quieres re-sembrar.`);
      process.exit(0);
    }

    // ── USUARIOS ──────────────────────────────────────────────────────────
    console.log('👤 Creando usuarios...');
    const hA = await bcrypt.hash('Agente1234!', 10);
    const hC = await bcrypt.hash('Test1234!', 10);
    const hX = await bcrypt.hash('Admin1234!', 10);

    const buscarOCrear = async (email, datos) => {
      let u = await User.findOne({ where: { email } });
      if (!u) u = await User.create({ email, ...datos }, { hooks: false });
      return u;
    };

    const admin   = await buscarOCrear('admin@estateelite.com',   { nombre: 'Administrador',   password: hX, rol: 'admin' });
    const ana     = await buscarOCrear('ana@estateelite.com',     { nombre: 'Ana García',       password: hA, rol: 'agente',    telefono: '+52 951 123 4567' });
    const roberto = await buscarOCrear('roberto@estateelite.com', { nombre: 'Roberto Sánchez', password: hA, rol: 'agente',    telefono: '+52 951 234 5678' });
    const carlos  = await buscarOCrear('carlos@test.com',         { nombre: 'Carlos Mendoza',  password: hC, rol: 'comprador' });
    const maria   = await buscarOCrear('maria@test.com',          { nombre: 'María López',      password: hC, rol: 'comprador' });
    const juan    = await buscarOCrear('juan@test.com',           { nombre: 'Juan Pérez',       password: hC, rol: 'comprador' });
    console.log('   ✅ 6 usuarios listos\n');

    // ── IMÁGENES ─────────────────────────────────────────────────────────
    console.log('🖼  Descargando imágenes de Unsplash...');
    const imgs = {};
    const descargas = [
      ['casa1',    'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80'],
      ['casa2',    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80'],
      ['casa3',    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'],
      ['casa4',    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80'],
      ['casa5',    'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=80'],
      ['depto1',   'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80'],
      ['depto2',   'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80'],
      ['depto3',   'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80'],
      ['sala1',    'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80'],
      ['sala2',    'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800&q=80'],
      ['cocina1',  'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'],
      ['recamara', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80'],
      ['jardin',   'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80'],
      ['terreno1', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80'],
      ['terreno2', 'https://images.unsplash.com/photo-1504615755583-2916b52192a3?w=800&q=80'],
      ['local1',   'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80'],
      ['local2',   'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80'],
    ];
    for (const [clave, url] of descargas) {
      const nombre = `seed_${clave}.jpg`;
      imgs[clave] = await descargarImagen(url, nombre);
      await sleep(300);
    }
    console.log('   ✅ Imágenes listas\n');

    // ── PROPIEDADES ───────────────────────────────────────────────────────
    console.log('🏠 Creando propiedades...');

    const p1 = await Propiedad.create({
      titulo: 'Casa colonial en el Centro Histórico',
      descripcion: 'Hermosa casa de estilo colonial en el corazón del Centro Histórico de Oaxaca. Patio central con fuente, techos altos de vigas, pisos de barro y acabados en cantera verde. Ideal para vivienda familiar o negocio turístico boutique.',
      precio: 3200000, tipo: 'casa', operacion: 'venta',
      direccion: 'Calle García Vigil 412', colonia: 'Centro Histórico', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 280, recamaras: 4, banos: 3, estacionamientos: 1,
      latitud: 17.0650, longitud: -96.7205, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p1.id, [
      { archivo: imgs.casa3, etiqueta: 'portada' },
      { archivo: imgs.sala1, etiqueta: 'sala' },
      { archivo: imgs.cocina1, etiqueta: 'cocina' },
    ]);

    const p2 = await Propiedad.create({
      titulo: 'Departamento moderno en Jalatlaco',
      descripcion: 'Elegante departamento de diseño contemporáneo en el barrio mágico de Jalatlaco. Vista privilegiada, terraza privada, cocina integral y acabados de lujo. A pasos de restaurantes y galerías.',
      precio: 2100000, tipo: 'departamento', operacion: 'venta',
      direccion: 'Calle Constitución 204, Depto 3B', colonia: 'Jalatlaco', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 95, recamaras: 2, banos: 2, estacionamientos: 1,
      latitud: 17.0712, longitud: -96.7180, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p2.id, [
      { archivo: imgs.depto1, etiqueta: 'portada' },
      { archivo: imgs.sala2, etiqueta: 'sala' },
      { archivo: imgs.recamara, etiqueta: 'recámara' },
    ]);

    const p3 = await Propiedad.create({
      titulo: 'Casa con jardín en Xochimilco',
      descripcion: 'Acogedora casa en el tradicional barrio de Xochimilco. Jardín trasero de 80 m² con árboles frutales, sala amplia, comedor, estudio y bodega. A 10 minutos caminando del zócalo.',
      precio: 1800000, tipo: 'casa', operacion: 'venta',
      direccion: 'Calle Xochimilco 88', colonia: 'Xochimilco', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 220, recamaras: 3, banos: 2, estacionamientos: 2,
      latitud: 17.0680, longitud: -96.7290, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p3.id, [
      { archivo: imgs.casa1, etiqueta: 'portada' },
      { archivo: imgs.jardin, etiqueta: 'jardín' },
      { archivo: imgs.sala1, etiqueta: 'sala' },
    ]);

    const p4 = await Propiedad.create({
      titulo: 'Local en Andador Turístico',
      descripcion: 'Local en el corredor comercial más concurrido de Oaxaca. Ideal para restaurante, galería o tienda de artesanías. Incluye bodega, baño de personal y fachada de cantera.',
      precio: 18000, tipo: 'local', operacion: 'renta',
      direccion: 'Andador Turístico 5 de Mayo 118', colonia: 'Centro', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 65, recamaras: 0, banos: 1, estacionamientos: 0,
      latitud: 17.0635, longitud: -96.7245, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p4.id, [
      { archivo: imgs.local1, etiqueta: 'portada' },
      { archivo: imgs.local2, etiqueta: 'otro' },
    ]);

    const p5 = await Propiedad.create({
      titulo: 'Casa con alberca en Fraccionamiento Reforma',
      descripcion: 'Casa moderna con alberca privada en el exclusivo Fraccionamiento Reforma. Cocina integral, aire acondicionado central, paneles solares y jardín diseñado. Zona residencial de baja densidad.',
      precio: 2500000, tipo: 'casa', operacion: 'venta',
      direccion: 'Blvd. Reforma 1034', colonia: 'Fraccionamiento Reforma', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 320, recamaras: 4, banos: 3, estacionamientos: 2,
      latitud: 17.0590, longitud: -96.7400, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p5.id, [
      { archivo: imgs.casa4, etiqueta: 'portada' },
      { archivo: imgs.sala2, etiqueta: 'sala' },
      { archivo: imgs.cocina1, etiqueta: 'cocina' },
      { archivo: imgs.jardin, etiqueta: 'jardín' },
    ]);

    const p6 = await Propiedad.create({
      titulo: 'Departamento amueblado en Santa Rosa Panzacola',
      descripcion: 'Departamento completamente amueblado para profesionistas o estudiantes. Cocina equipada, internet incluido y acceso controlado. A 5 minutos del ITSAO y hospitales.',
      precio: 8500, tipo: 'departamento', operacion: 'renta',
      direccion: 'Av. Universidad 220, Depto 5', colonia: 'Santa Rosa Panzacola', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 60, recamaras: 1, banos: 1, estacionamientos: 1,
      latitud: 17.0550, longitud: -96.7350, agente_id: ana.id, activo: true,
    });
    await agregarImagenes(p6.id, [
      { archivo: imgs.depto2, etiqueta: 'portada' },
      { archivo: imgs.recamara, etiqueta: 'recámara' },
    ]);

    const p7 = await Propiedad.create({
      titulo: 'Terreno con todos los servicios en San Pablo Villa de Mitla',
      descripcion: 'Terreno plano con agua, luz y drenaje en colonia de rápido crecimiento. Escrituras limpias, sin gravámenes. Fácil acceso por carretera pavimentada.',
      precio: 850000, tipo: 'terreno', operacion: 'venta',
      direccion: 'Calle Benito Juárez S/N', colonia: 'San Pablo Villa de Mitla', ciudad: 'San Pablo Villa de Mitla',
      metros_cuadrados: 250, recamaras: 0, banos: 0, estacionamientos: 0,
      latitud: 16.9200, longitud: -96.4050, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p7.id, [
      { archivo: imgs.terreno1, etiqueta: 'portada' },
    ]);

    const p8 = await Propiedad.create({
      titulo: 'Casa familiar a pasos del Árbol de El Tule',
      descripcion: 'Encantadora casa de un nivel a 2 cuadras del famoso árbol de Santa María del Tule. Patio con naranjos, cuarto de servicio, cisterna y tinaco. Tranquilidad total, excelente vecindad.',
      precio: 1200000, tipo: 'casa', operacion: 'venta',
      direccion: 'Av. Independencia 15', colonia: 'Centro', ciudad: 'Santa María del Tule',
      metros_cuadrados: 185, recamaras: 3, banos: 2, estacionamientos: 1,
      latitud: 17.0467, longitud: -96.6360, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p8.id, [
      { archivo: imgs.casa2, etiqueta: 'portada' },
      { archivo: imgs.sala1, etiqueta: 'sala' },
    ]);

    const p9 = await Propiedad.create({
      titulo: 'Penthouse con vista al Valle de Oaxaca',
      descripcion: 'Exclusivo penthouse en la zona más privilegiada de Oaxaca. Terraza de 80 m² con jacuzzi y vista 360° al Valle y Monte Albán. Cocina tipo isla, acabados de primer nivel y 2 cajones de estacionamiento.',
      precio: 3800000, tipo: 'departamento', operacion: 'venta',
      direccion: 'Blvd. Tecnológico 890, PH', colonia: 'Colinas del Sur', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 180, recamaras: 3, banos: 3, estacionamientos: 2,
      latitud: 17.0480, longitud: -96.7150, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p9.id, [
      { archivo: imgs.depto3, etiqueta: 'portada' },
      { archivo: imgs.sala2, etiqueta: 'sala' },
      { archivo: imgs.recamara, etiqueta: 'recámara' },
    ]);

    const p10 = await Propiedad.create({
      titulo: 'Casa de campo en Tlalixtac de Cabrera',
      descripcion: 'Rústica y acogedora casa de campo con huerto, corral y vista a la Sierra Juárez. Paredes de adobe, techos de teja y fogón en cocina. Perfecta para retiro, glamping o vivienda permanente.',
      precio: 980000, tipo: 'casa', operacion: 'venta',
      direccion: 'Calle Reforma 44', colonia: 'Barrio del Centro', ciudad: 'Tlalixtac de Cabrera',
      metros_cuadrados: 350, recamaras: 3, banos: 1, estacionamientos: 2,
      latitud: 17.0312, longitud: -96.6768, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p10.id, [
      { archivo: imgs.casa5, etiqueta: 'portada' },
      { archivo: imgs.jardin, etiqueta: 'jardín' },
    ]);

    const p11 = await Propiedad.create({
      titulo: 'Local en Mercado de Artesanías de Oaxaca',
      descripcion: 'Puesto en el mercado más visitado por turistas en Oaxaca. Alta afluencia diaria, servicios incluidos y bodega propia. Contrato mínimo de 1 año con opción a renovar.',
      precio: 12000, tipo: 'local', operacion: 'renta',
      direccion: 'Mercado de Artesanías, Local 45', colonia: 'Centro', ciudad: 'Oaxaca de Juárez',
      metros_cuadrados: 30, recamaras: 0, banos: 0, estacionamientos: 0,
      latitud: 17.0640, longitud: -96.7200, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p11.id, [
      { archivo: imgs.local2, etiqueta: 'portada' },
    ]);

    const p12 = await Propiedad.create({
      titulo: 'Terreno con pozo en San Jerónimo Tlacochahuaya',
      descripcion: 'Terreno agrícola y habitable con pozo de agua propio y fácil acceso desde carretera. Vista a la Sierra Juárez, zona de expansión urbana. Excelente para casa de campo o rancho.',
      precio: 650000, tipo: 'terreno', operacion: 'venta',
      direccion: 'Carretera Oaxaca-Mitla Km 23', colonia: 'San Jerónimo Tlacochahuaya', ciudad: 'San Jerónimo Tlacochahuaya',
      metros_cuadrados: 600, recamaras: 0, banos: 0, estacionamientos: 0,
      latitud: 17.0100, longitud: -96.6560, agente_id: roberto.id, activo: true,
    });
    await agregarImagenes(p12.id, [
      { archivo: imgs.terreno2, etiqueta: 'portada' },
    ]);

    console.log('   ✅ 12 propiedades creadas\n');

    // ── FAVORITOS ─────────────────────────────────────────────────────────
    console.log('❤️  Creando favoritos...');
    const favs = [
      { usuario_id: carlos.id, propiedad_id: p1.id },
      { usuario_id: carlos.id, propiedad_id: p3.id },
      { usuario_id: carlos.id, propiedad_id: p9.id },
      { usuario_id: maria.id,  propiedad_id: p2.id },
      { usuario_id: maria.id,  propiedad_id: p5.id },
      { usuario_id: maria.id,  propiedad_id: p8.id },
      { usuario_id: maria.id,  propiedad_id: p10.id },
      { usuario_id: juan.id,   propiedad_id: p4.id },
      { usuario_id: juan.id,   propiedad_id: p6.id },
      { usuario_id: juan.id,   propiedad_id: p11.id },
    ];
    for (const f of favs) await Favorito.create(f);
    console.log('   ✅ 10 favoritos creados\n');

    // ── CONVERSACIONES Y MENSAJES ─────────────────────────────────────────
    console.log('💬 Creando conversaciones...');

    const conv1 = await Conversacion.create({
      propiedad_id: p1.id, comprador_id: carlos.id, agente_id: ana.id,
      ultimo_mensaje: '¿Podríamos agendar una visita para el sábado?',
      no_leidos_agente: 1, no_leidos_comprador: 0,
    });
    await Mensaje.create({ conversacion_id: conv1.id, remitente_id: carlos.id, contenido: 'Buenos días Ana, me interesa mucho la casa colonial del Centro. ¿Sigue disponible?' });
    await Mensaje.create({ conversacion_id: conv1.id, remitente_id: ana.id,    contenido: '¡Hola Carlos! Sí, sigue disponible. Es una propiedad con mucho carácter histórico, creo que te va a encantar verla en persona.' });
    await Mensaje.create({ conversacion_id: conv1.id, remitente_id: carlos.id, contenido: '¿Podríamos agendar una visita para el sábado?' });

    const conv2 = await Conversacion.create({
      propiedad_id: p2.id, comprador_id: maria.id, agente_id: ana.id,
      ultimo_mensaje: 'Perfecto, te confirmo el horario mañana por la mañana.',
      no_leidos_agente: 0, no_leidos_comprador: 1,
    });
    await Mensaje.create({ conversacion_id: conv2.id, remitente_id: maria.id, contenido: 'Hola Ana, vi el departamento en Jalatlaco y me encantó. ¿Los muebles de las fotos están incluidos?' });
    await Mensaje.create({ conversacion_id: conv2.id, remitente_id: ana.id,   contenido: 'Hola María, los muebles son negociables con el propietario. ¿Te gustaría visitarlo esta semana?' });
    await Mensaje.create({ conversacion_id: conv2.id, remitente_id: maria.id, contenido: '¡Sí, claro! ¿Podría ser este fin de semana con mi pareja?' });
    await Mensaje.create({ conversacion_id: conv2.id, remitente_id: ana.id,   contenido: 'Perfecto, te confirmo el horario mañana por la mañana.' });

    const conv3 = await Conversacion.create({
      propiedad_id: p8.id, comprador_id: maria.id, agente_id: roberto.id,
      ultimo_mensaje: 'Sí, el precio es negociable. Ya hablé con el propietario y podemos bajar hasta $1,100,000.',
      no_leidos_agente: 0, no_leidos_comprador: 1,
    });
    await Mensaje.create({ conversacion_id: conv3.id, remitente_id: maria.id,   contenido: 'Buenas tardes Roberto, la casa en El Tule me parece ideal para los fines de semana. ¿El precio tiene margen de negociación?' });
    await Mensaje.create({ conversacion_id: conv3.id, remitente_id: roberto.id, contenido: 'Sí, el precio es negociable. Ya hablé con el propietario y podemos bajar hasta $1,100,000.' });

    const conv4 = await Conversacion.create({
      propiedad_id: p4.id, comprador_id: juan.id, agente_id: ana.id,
      ultimo_mensaje: '¿Cuánto piden de depósito y cuántos meses de anticipado?',
      no_leidos_agente: 1, no_leidos_comprador: 0,
    });
    await Mensaje.create({ conversacion_id: conv4.id, remitente_id: juan.id, contenido: 'Buenas tardes Ana, me interesa el local en el Andador Turístico para instalar una galería de arte fotográfico.' });
    await Mensaje.create({ conversacion_id: conv4.id, remitente_id: ana.id,  contenido: 'Qué proyecto tan bonito Juan. El local tiene excelente visibilidad y pasa mucho turismo internacional. ¿Quiere que lo visitemos?' });
    await Mensaje.create({ conversacion_id: conv4.id, remitente_id: juan.id, contenido: 'Sí, me gustaría visitarlo. Antes dígame, ¿cuánto piden de depósito y cuántos meses de anticipado?' });

    console.log('   ✅ 4 conversaciones y 13 mensajes creados\n');

    console.log('══════════════════════════════════════════');
    console.log('🎉 Seed completado exitosamente');
    console.log('══════════════════════════════════════════');
    console.log('\n📋 Cuentas de acceso:');
    console.log('  Admin:      admin@estateelite.com    / Admin1234!');
    console.log('  Agente 1:   ana@estateelite.com      / Agente1234!');
    console.log('  Agente 2:   roberto@estateelite.com  / Agente1234!');
    console.log('  Comprador:  carlos@test.com           / Test1234!');
    console.log('  Comprador:  maria@test.com            / Test1234!');
    console.log('  Comprador:  juan@test.com             / Test1234!');
    console.log('');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error en seed:', err.message);
    process.exit(1);
  }
}

seed();

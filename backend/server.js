require('dotenv').config();
const bcrypt = require('bcryptjs');
const app = require('./app');
const { sequelize, User } = require('./models');

const PORT = process.env.PORT || 4000;

// Conectar DB y arrancar servidor
sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log('✅ Base de datos conectada y sincronizada');

    const adminExiste = await User.findOne({ where: { email: 'admin@estateelite.com' } });
    if (!adminExiste) {
      const hash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD || 'Admin1234!', 12);
      await User.create({
        nombre: 'Administrador',
        email: 'admin@estateelite.com',
        password: hash,
        rol: 'admin',
      }, { hooks: false });
      console.log('✅ Admin por defecto creado');
    }

    app.listen(PORT, () => {
      console.log(`🚀 EstateElite API corriendo en el puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error conectando a la base de datos:', err);
    process.exit(1);
  });

import app from './src/app.js';
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.APP_PORT ? Number(process.env.APP_PORT) : (process.env.PORT ? Number(process.env.PORT) : 3000);

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

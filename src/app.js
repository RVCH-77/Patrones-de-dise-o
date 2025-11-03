import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './Login/Routes/authRoutes.js'; 
import mvcUsuariosRoutes from './MVC/Controller/usuariosController.js';
import daoUsuariosRoutes from './DAO/Rutas/usuarioRutas.js';
import cqrsRoutes from './CQRS/Routes/cqrsRoutes.js';
import mvpRoutes from './MVP/Routes/mvpRoutes.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const mvvmRoutes = require('./MVVM/Routes/mvvmRoutes.cjs');
const mvvmUserRoutes = require('./MVVM/Routes/userRoutes.cjs');
import path from 'path';
import { fileURLToPath } from 'url';
import UsrPublicoExternoViewModel from './viewmodel/UsrPublicoExternoViewModel.cjs';

dotenv.config(); 

const app = express(); 

app.use(cors()); 
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Servir la página de login en la raíz
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Login', 'Controller', 'Html', 'Index.html'));
});

// Servir el menú principal
app.get('/menu', (req, res) => {
  res.sendFile(path.join(__dirname, 'Login', 'Controller', 'Html', 'Menu.html'));
});

app.use('/api/usuarios/publico', daoUsuariosRoutes);

// API MVC Usuarios
app.use('/api', mvcUsuariosRoutes);

// API DAO Usuarios
app.use('/dao/usuarios', daoUsuariosRoutes);

// API CQRS
app.use('/api/cqrs', cqrsRoutes);

// API MVVM
app.use('/api/mvvm', mvvmRoutes);

// API MVVM Users (para operaciones de base de datos)
app.use('/api/mvvm', mvvmUserRoutes);

// API MVP
app.use('/api/mvp', mvpRoutes);

// API MVVM-CQRS (comentado temporalmente)
// app.use('/api/mvvm-cqrs', mvvmCqrsRoutes);

// Servir página Usuarios MVC
app.get('/mvc/usuarios', (req, res) => {
  res.sendFile(path.join(__dirname, 'MVC', 'HTML', 'Usuarios.html'));
});

// Servir página Usuarios DAO
app.get('/dao/usuarios-page', (req, res) => {
  res.sendFile(path.join(__dirname, 'DAO', 'Html', 'usuario.html'));
});

// Servir página CQRS
app.get('/cqrs', (req, res) => {
  res.sendFile(path.join(__dirname, 'CQRS', 'Html', 'cqrs.html'));
});

// Servir archivos estáticos para CQRS (para acceso desde MVVM-CQRS)
app.use('/CQRS', express.static(path.join(__dirname, 'CQRS')));

// Servir archivos estáticos para MVVM-CQRS con prioridad específica
app.use('/mvvm-cqrs/static', express.static(path.join(__dirname, 'MVVM-CQRS')));

// Servir archivos CQRS desde el contexto MVVM-CQRS
app.use('/mvvm-cqrs/CQRS', express.static(path.join(__dirname, 'CQRS')));

// Servir archivos DAO desde el contexto MVVM-CQRS
app.use('/mvvm-cqrs/DAO', express.static(path.join(__dirname, 'DAO')));

// Servir archivos estáticos para MVVM (solo el directorio static)
app.use('/mvvm/static', express.static(path.join(__dirname, 'MVVM', 'static')));

// Servir página MVVM
app.get('/mvvm', (req, res) => {
    res.sendFile(path.join(__dirname, 'MVVM', 'Views', 'index.html'));
});

// Servir página MVVM-CQRS específica
app.get('/mvvm-cqrs/app', (req, res) => {
    res.sendFile(path.join(__dirname, 'MVVM-CQRS', 'Views', 'index.html'));
});


// Servir archivos estáticos para MVP
app.use('/MVP', express.static(path.join(__dirname, 'MVP')));

// Servir página MVP
app.get('/mvp', (req, res) => {
    res.sendFile(path.join(__dirname, 'MVP', 'View', 'index.html'));
});

// Servir página de usuarios MVP
app.get('/mvp/usuarios', (req, res) => {
    res.sendFile(path.join(__dirname, 'MVP', 'View', 'usuario.html'));
});

// Servir pagina viewmodel UsrPublicoExternoViewModel
app.get('/mvvm-cqrs/UsrPublicoExternoViewModel', (req, res) => {
    res.sendFile(path.join(__dirname, 'MVVM-CQRS', 'Views', 'UsrPublicoExternoViewModel.html'));
});

app.use('/auth', authRoutes);

export default app;
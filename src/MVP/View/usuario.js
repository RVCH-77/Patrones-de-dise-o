import Usuario from '/MVP/Model/Usuario.js';

// Función para mostrar mensajes
function mostrarMensaje(mensaje, tipo = 'success') {
    const messageDiv = document.getElementById('messageContainer');
    messageDiv.textContent = mensaje;
    messageDiv.className = `msg ${tipo}`;
    messageDiv.classList.remove('hidden');
    
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 5000);
}

// Función para cargar todos los usuarios
async function cargarUsuarios() {
    try {
        const response = await fetch('/api/mvp/usuarios');
        const result = await response.json();
        
        if (result.success) {
            mostrarUsuarios(result.data);
        } else {
            throw new Error(result.message || 'Error al cargar usuarios');
        }
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
        mostrarMensaje('Error al cargar la lista de usuarios', 'error');
    }
}

// Función para mostrar usuarios en la tabla
function mostrarUsuarios(usuariosData) {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    if (!usuariosData || usuariosData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay usuarios para mostrar</td></tr>';
        return;
    }

    usuariosData.forEach(usuario => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${usuario.id_usuario || usuario.id}</td>
            <td>${usuario.usuario || usuario.username}</td>
            <td>${usuario.email || 'N/A'}</td>
            <td>
                <button onclick="editarUsuario(${usuario.id_usuario || usuario.id}, '${usuario.usuario || usuario.username}', '${usuario.email || ''}')" class="btn-edit">
                    Editar
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Función para manejar la creación de usuario
async function manejarCrearUsuario(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    // Crear instancia del modelo Usuario desde el formulario
    const usuario = Usuario.crearDesdeFormulario({
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password'),
    });

    // Validar el modelo
    if (!usuario.esValido()) {
        mostrarMensaje('Por favor complete todos los campos requeridos correctamente', 'error');
        return;
    }

    try {
        // Usar la API REST para crear el usuario
        const response = await fetch('/api/mvp/usuarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                usuario: usuario.username,
                contrasena: formData.get('password'),
                email: usuario.email
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarMensaje('Usuario creado exitosamente', 'success');
            e.target.reset();
            cargarUsuarios(); // Recargar la lista
        } else {
            throw new Error(result.message || 'Error al crear usuario');
        }
    } catch (error) {
        console.error('Error al crear usuario:', error);
        mostrarMensaje('Error al crear el usuario', 'error');
    }
}

// Función para buscar usuario por nombre
async function buscarPorUsername() {
    const username = document.getElementById('searchUsername').value.trim();
    if (!username) {
        mostrarMensaje('Por favor ingrese un nombre de usuario para buscar', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/mvp/usuarios/buscar/${encodeURIComponent(username)}`);
        const result = await response.json();
        
        if (result.success) {
            mostrarUsuarios([result.data]);
            mostrarMensaje(`Usuario encontrado: ${username}`, 'success');
        } else {
            mostrarUsuarios([]);
            mostrarMensaje(`No se encontró el usuario: ${username}`, 'error');
        }
    } catch (error) {
        console.error('Error al buscar usuario:', error);
        mostrarUsuarios([]);
        mostrarMensaje('Error al buscar el usuario', 'error');
    }
}

// Función para buscar usuario por ID
async function buscarPorId() {
    const id = document.getElementById('searchId').value.trim();
    if (!id) {
        mostrarMensaje('Por favor ingrese un ID para buscar', 'error');
        return;
    }

    try {
        const response = await fetch(`/api/mvp/usuarios/${encodeURIComponent(id)}`);
        const result = await response.json();
        
        if (result.success) {
            mostrarUsuarios([result.data]);
            mostrarMensaje(`Usuario encontrado con ID: ${id}`, 'success');
        } else {
            mostrarUsuarios([]);
            mostrarMensaje(`No se encontró usuario con ID: ${id}`, 'error');
        }
    } catch (error) {
        console.error('Error al buscar usuario por ID:', error);
        mostrarUsuarios([]);
        mostrarMensaje('Error al buscar el usuario por ID', 'error');
    }
}

// Función para editar usuario
function editarUsuario(id, username, email) {
    // Crear instancia del modelo Usuario con los datos actuales
    const usuario = new Usuario(id, username, email);
    
    // Llenar el formulario con los datos del modelo
    document.getElementById('updateUserId').value = usuario.id;
    document.getElementById('updateUsername').value = usuario.username;
    document.getElementById('updateEmail').value = usuario.email || '';
    document.getElementById('updateSection').classList.remove('hidden');
    
    // Scroll hacia el formulario de actualización
    document.getElementById('updateSection').scrollIntoView({ behavior: 'smooth' });
}

// Función para cancelar actualización
function cancelarActualizacion() {
    document.getElementById('updateSection').classList.add('hidden');
    document.getElementById('updateUserForm').reset();
}

// Función para manejar la actualización de usuario
async function manejarActualizarUsuario(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('updateUserId').value);
    const formData = new FormData(e.target);
    
    // Crear instancia del modelo Usuario con los nuevos datos
    const usuario = new Usuario(
        id,
        formData.get('usuario'),
        formData.get('email'),
        formData.get('contrasena') || undefined
    );

    // Validar datos básicos
    if (!usuario.username || usuario.username.trim() === '') {
        mostrarMensaje('El nombre de usuario es requerido', 'error');
        return;
    }

    try {
        // Preparar datos para actualización
        const datosActualizacion = {
            usuario: usuario.username,
            email: usuario.email || null
        };

        // Solo incluir contraseña si se proporcionó
        if (usuario.password && usuario.password.trim() !== '') {
            datosActualizacion.contrasena = usuario.password;
        }

        // Usar la API REST para actualizar
        const response = await fetch(`/api/mvp/usuarios/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosActualizacion)
        });
        
        const result = await response.json();
        
        if (result.success) {
            mostrarMensaje('Usuario actualizado exitosamente', 'success');
            cancelarActualizacion();
            cargarUsuarios(); // Recargar la lista
        } else {
            throw new Error(result.message || 'Error al actualizar usuario');
        }
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        mostrarMensaje('Error al actualizar el usuario', 'error');
    }
}

// Función para inicializar todos los eventos
function inicializarEventos() {
    // Evento para crear usuario
    document.getElementById('createUserForm').addEventListener('submit', manejarCrearUsuario);
    
    // Eventos para búsqueda
    document.getElementById('searchByUsernameBtn').addEventListener('click', buscarPorUsername);
    document.getElementById('searchByIdBtn').addEventListener('click', buscarPorId);
    document.getElementById('showAllUsersBtn').addEventListener('click', cargarUsuarios);
    
    // Eventos para actualización
    document.getElementById('updateUserForm').addEventListener('submit', manejarActualizarUsuario);
    document.getElementById('cancelUpdateBtn').addEventListener('click', cancelarActualizacion);
}

// Hacer las funciones globales para que puedan ser llamadas desde el HTML
window.editarUsuario = editarUsuario;

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    inicializarEventos();
    cargarUsuarios();
});
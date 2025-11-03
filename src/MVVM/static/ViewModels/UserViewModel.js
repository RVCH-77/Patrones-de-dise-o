import { UserService } from '/mvvm/static/Services/UserService.js';
import { User } from '/mvvm/static/Models/User.js';

/**
 * UserViewModel - ViewModel unificado para MVVM
 * Maneja toda la lógica de presentación sin separación CQRS
 */
export class UserViewModel {
    constructor() {
        this.userService = new UserService();
        
        // Estado del ViewModel
        this.users = [];
        this.currentUser = null;
        this.isLoading = false;
        this.error = null;
        this.isEditing = false;
        
        // Datos del formulario
        this.formData = {
            id: null,
            username: '',
            email: '',
            password: ''
        };
        
        // Errores de validación
        this.validationErrors = {};
        
        // Paginación y búsqueda
        this.searchTerm = '';
        this.currentPage = 1;
        this.itemsPerPage = 5;
        
        // Observadores para data binding
        this.observers = [];
        
        // Cargar datos iniciales
        this.loadUsers();
    }

    /**
     * Agregar observador para data binding (alias para compatibilidad)
     */
    subscribe(callback) {
        this.addObserver(callback);
    }

    /**
     * Agregar observador para data binding
     */
    addObserver(callback) {
        this.observers.push(callback);
    }

    /**
     * Notificar cambios a los observadores
     */
    notifyObservers() {
        this.observers.forEach(callback => callback());
    }

    /**
     * Cargar todos los usuarios
     */
    async loadUsers() {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyObservers();
            
            if (this.searchTerm) {
                this.users = await this.userService.searchUsers(this.searchTerm);
            } else {
                this.users = await this.userService.getAllUsers();
            }
            
            this.isLoading = false;
            this.notifyObservers();
        } catch (error) {
            this.error = 'Error al cargar usuarios: ' + error.message;
            this.isLoading = false;
            this.notifyObservers();
        }
    }

    /**
     * Buscar usuarios
     */
    searchUsers(searchTerm) {
        this.searchTerm = searchTerm;
        this.currentPage = 1;
        this.loadUsers();
    }

    /**
     * Crear nuevo usuario
     */
    async createUser() {
        try {
            if (!this.validateForm()) {
                return;
            }

            this.isLoading = true;
            this.error = null;
            this.notifyObservers();

            const userData = {
                username: this.formData.username,
                email: this.formData.email,
                password: this.formData.password
            };

            const newUser = await this.userService.createUser(userData);
            this.users.unshift(newUser);
            this.clearForm();
            this.isLoading = false;
            this.notifyObservers();
        } catch (error) {
            this.error = 'Error al crear usuario: ' + error.message;
            this.isLoading = false;
            this.notifyObservers();
        }
    }

    /**
     * Actualizar usuario existente
     */
    async updateUser() {
        try {
            if (!this.validateForm()) {
                return;
            }

            this.isLoading = true;
            this.error = null;
            this.notifyObservers();

            const userData = {
                username: this.formData.username,
                email: this.formData.email,
                password: this.formData.password
            };

            const updatedUser = await this.userService.updateUser(this.formData.id, userData);
            const index = this.users.findIndex(u => u.id === this.formData.id);
            if (index !== -1) {
                this.users[index] = updatedUser;
            }
            
            this.clearForm();
            this.isLoading = false;
            this.notifyObservers();
        } catch (error) {
            this.error = 'Error al actualizar usuario: ' + error.message;
            this.isLoading = false;
            this.notifyObservers();
        }
    }

    /**
     * Eliminar usuario
     */
    async deleteUser(id) {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyObservers();
            
            await this.userService.deleteUser(id);
            this.users = this.users.filter(user => user.id !== id);
            
            this.isLoading = false;
            this.notifyObservers();
        } catch (error) {
            this.error = 'Error al eliminar usuario: ' + error.message;
            this.isLoading = false;
            this.notifyObservers();
        }
    }

    /**
     * Preparar formulario para edición
     */
    editUser(user) {
        this.isEditing = true;
        this.formData = {
            id: user.id,
            username: user.username,
            email: user.email,
            password: ''
        };
        this.validationErrors = {};
        this.notifyObservers();
    }

    /**
     * Limpiar formulario
     */
    clearForm() {
        this.isEditing = false;
        this.formData = {
            id: null,
            username: '',
            email: '',
            password: ''
        };
        this.validationErrors = {};
        this.error = null;
        this.notifyObservers();
    }

    /**
     * Validar formulario
     */
    validateForm() {
        const tempUser = new User(this.formData);
        this.validationErrors = tempUser.validate();
        this.notifyObservers();
        return Object.keys(this.validationErrors).length === 0;
    }

    /**
     * Enviar formulario
     */
    submitForm() {
        if (!this.validateForm()) {
            return false;
        }

        if (this.isEditing) {
            return this.updateUser();
        } else {
            return this.createUser();
        }
    }

    /**
     * Obtener usuarios paginados
     */
    getPaginatedUsers() {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        return this.users.slice(startIndex, endIndex);
    }

    /**
     * Obtener información de paginación
     */
    getPaginationInfo() {
        const totalUsers = this.users.length;
        const totalPages = Math.ceil(totalUsers / this.itemsPerPage);
        
        return {
            currentPage: this.currentPage,
            totalPages: totalPages,
            totalUsers: totalUsers,
            hasNext: this.currentPage < totalPages,
            hasPrevious: this.currentPage > 1
        };
    }

    /**
     * Ir a página siguiente
     */
    nextPage() {
        const paginationInfo = this.getPaginationInfo();
        if (paginationInfo.hasNext) {
            this.currentPage++;
            this.notifyObservers();
        }
    }

    /**
     * Ir a página anterior
     */
    previousPage() {
        const paginationInfo = this.getPaginationInfo();
        if (paginationInfo.hasPrevious) {
            this.currentPage--;
            this.notifyObservers();
        }
    }

    /**
     * Ir a página específica
     */
    goToPage(page) {
        const paginationInfo = this.getPaginationInfo();
        if (page >= 1 && page <= paginationInfo.totalPages) {
            this.currentPage = page;
            this.notifyObservers();
        }
    }

    /**
     * Setters para data binding
     */
    setUsername(value) {
        this.formData.username = value;
        this.notifyObservers();
    }

    setEmail(value) {
        this.formData.email = value;
        this.notifyObservers();
    }

    setPassword(value) {
        this.formData.password = value;
        this.notifyObservers();
    }

    // Getters para compatibilidad con el HTML
    get paginatedUsers() {
        return this.getPaginatedUsers();
    }

    get totalPages() {
        return this.getPaginationInfo().totalPages;
    }

    // Métodos adicionales para compatibilidad
    async createUser(userData) {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyObservers();
            
            const newUser = await this.userService.createUser(userData);
            await this.loadUsers(); // Recargar la lista
            
            this.isLoading = false;
            this.notifyObservers();
            return newUser;
        } catch (error) {
            this.error = error.message;
            this.isLoading = false;
            this.notifyObservers();
            throw error;
        }
    }

    async updateUser(id, userData) {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyObservers();
            
            const updatedUser = await this.userService.updateUser(id, userData);
            await this.loadUsers(); // Recargar la lista
            
            this.isLoading = false;
            this.notifyObservers();
            return updatedUser;
        } catch (error) {
            this.error = error.message;
            this.isLoading = false;
            this.notifyObservers();
            throw error;
        }
    }

    async deleteUser(id) {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyObservers();
            
            await this.userService.deleteUser(id);
            await this.loadUsers(); // Recargar la lista
            
            this.isLoading = false;
            this.notifyObservers();
        } catch (error) {
            this.error = error.message;
            this.isLoading = false;
            this.notifyObservers();
            throw error;
        }
    }

    async searchUsers(searchTerm) {
        this.searchTerm = searchTerm;
        this.currentPage = 1; // Reset to first page
        await this.loadUsers();
    }

    clearError() {
        this.error = null;
        this.notifyObservers();
    }
}
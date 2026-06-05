import * as api from './api.js';

let state = {
    user: null,
    inventory: [],
    isEditing: null
};

const app = document.getElementById('app');

function init() {
    const savedUser = localStorage.getItem('inventory_session');
    if (savedUser) {
        state.user = JSON.parse(savedUser);
        renderDashboard();
    } else {
        renderLogin();
    }
}

function renderLogin() {
    app.innerHTML = `
        <div class="login-container">
            <h2>Acceso al Sistema</h2>
            <form id="login-form">
                <div class="form-group">
                    <label>Usuario</label>
                    <input type="text" id="username" placeholder="admin o user" required>
                </div>
                <div class="form-group">
                    <label>Contraseña</label>
                    <input type="password" id="password" value="123456" required>
                </div>
                <button type="submit" class="btn-primary">Entrar</button>
            </form>
            <p style="margin-top: 1rem; font-size: 0.8rem; color: #666;">
                Tip: Usa <b>admin</b> para permisos totales o <b>user</b> para solo lectura/creación.
            </p>
        </div>
    `;
    document.getElementById('login-form').addEventListener('submit', handleLogin);
}

async function renderDashboard() {
    app.innerHTML = `
        <nav class="navbar">
            <h1>Inventario Pro</h1>
            <div>
                <span>Bienvenido, <b>${state.user.username}</b> (${state.user.role})</span>
                <button id="logout-btn" class="btn-danger" style="margin-left: 1rem; padding: 0.4rem 0.8rem;">Cerrar Sesión</button>
            </div>
        </nav>
        <main class="main-content">
            <div class="inventory-header">
                <h2>Gestión de Productos</h2>
                <button id="add-btn" class="btn-success">+ Nuevo Producto</button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Producto</th>
                            <th>Descripción</th>
                            ${state.user.role === 'admin' ? '<th>Acciones</th>' : ''}
                        </tr>
                    </thead>
                    <tbody id="inventory-list">
                        <tr><td colspan="4">Cargando productos...</td></tr>
                    </tbody>
                </table>
            </div>
        </main>
        <div id="product-modal" class="modal hidden">
            <div class="modal-content">
                <h3 id="modal-title">Agregar Producto</h3>
                <form id="product-form">
                    <div class="form-group">
                        <label>Nombre del Producto</label>
                        <input type="text" id="p-nombre" required>
                    </div>
                    <div class="form-group">
                        <label>Descripción</label>
                        <textarea id="p-descripcion" rows="3" required></textarea>
                    </div>
                    <div style="display: flex; gap: 10px; margin-top: 1rem;">
                        <button type="submit" class="btn-primary">Guardar</button>
                        <button type="button" id="close-modal" class="btn-danger">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    `;

    loadInventory();

    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    document.getElementById('add-btn').addEventListener('click', () => openModal());
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);

    document.getElementById('inventory-list').addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        if (!id) return;
        if (e.target.classList.contains('btn-edit')) {
            openModal(id);
        } else if (e.target.classList.contains('btn-danger')) {
            handleDelete(id);
        }
    });
}

async function loadInventory() {
    try {
        state.inventory = await api.fetchProducts();
        renderTable();
    } catch (error) {
        alert('Error al cargar datos');
    }
}

function renderTable() {
    const list = document.getElementById('inventory-list');
    if (state.inventory.length === 0) {
        list.innerHTML = '<tr><td colspan="4">No hay productos disponibles.</td></tr>';
        return;
    }
    list.innerHTML = state.inventory.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.nombre}</td>
            <td>${item.descripcion}</td>
            ${state.user.role === 'admin' ? `
                <td>
                    <button class="btn-edit" data-id="${item.id}">Editar</button>
                    <button class="btn-danger" data-id="${item.id}">Eliminar</button>
                </td>
            ` : ''}
        </tr>
    `).join('');
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.toLowerCase();
    if (username === 'admin' || username === 'user') {
        state.user = { username: username, role: username === 'admin' ? 'admin' : 'user' };
        localStorage.setItem('inventory_session', JSON.stringify(state.user));
        renderDashboard();
    } else {
        alert('Credenciales inválidas. Usa "admin" o "user".');
    }
}

function handleLogout() {
    localStorage.removeItem('inventory_session');
    state.user = null;
    state.inventory = [];
    renderLogin();
}

function openModal(id = null) {
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('modal-title');
    const form = document.getElementById('product-form');
    state.isEditing = id;
    if (id) {
        title.innerText = 'Editar Producto';
        const product = state.inventory.find(p => p.id == id);
        document.getElementById('p-nombre').value = product.nombre;
        document.getElementById('p-descripcion').value = product.descripcion;
    } else {
        title.innerText = 'Agregar Producto';
        form.reset();
    }
    modal.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('product-modal').classList.add('hidden');
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const productData = {
        nombre: document.getElementById('p-nombre').value,
        descripcion: document.getElementById('p-descripcion').value
    };
    if (productData.nombre.toLowerCase().includes('ram') || productData.descripcion.toLowerCase().includes('ram')) {
        alert('Error: No se permite registrar productos con la palabra "Ram".');
        return;
    }
    try {
        if (state.isEditing) {
            const updated = await api.updateProduct(state.isEditing, productData);
            state.inventory = state.inventory.map(p => p.id == state.isEditing ? updated : p);
        } else {
            const created = await api.createProduct(productData);
            state.inventory.unshift(created);
        }
        renderTable();
        closeModal();
    } catch (error) {
        alert('Error al procesar la operación');
    }
}

async function handleDelete(id) {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    try {
        const success = await api.deleteProduct(id);
        if (success) {
            state.inventory = state.inventory.filter(p => p.id != id);
            renderTable();
        }
    } catch (error) {
        alert('Error al eliminar');
    }
}

init();

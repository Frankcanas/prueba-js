const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const fetchProducts = async () => {
    try {
        const response = await fetch(`${BASE_URL}/posts?_limit=10`);
        if (!response.ok) throw new Error('Error al obtener productos');
        const data = await response.json();
        return data.map(item => ({
            id: item.id,
            nombre: item.title,
            descripcion: item.body
        }));
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const createProduct = async (product) => {
    try {
        const response = await fetch(`${BASE_URL}/posts`, {
            method: 'POST',
            body: JSON.stringify({
                title: product.nombre,
                body: product.descripcion,
                userId: 1,
            }),
            headers: { 'Content-type': 'application/json; charset=UTF-8' },
        });
        const data = await response.json();
        return { id: data.id, nombre: product.nombre, descripcion: product.descripcion };
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const updateProduct = async (id, product) => {
    try {
        const response = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'PUT',
            body: JSON.stringify({
                id: id,
                title: product.nombre,
                body: product.descripcion,
                userId: 1,
            }),
            headers: { 'Content-type': 'application/json; charset=UTF-8' },
        });
        const data = await response.json();
        return { id: data.id, nombre: product.nombre, descripcion: product.descripcion };
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const deleteProduct = async (id) => {
    try {
        const response = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'DELETE',
        });
        return response.ok;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

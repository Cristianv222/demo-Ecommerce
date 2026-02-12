import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../comun/Modal';

const Categorias = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Estado del formulario
    const [newCategory, setNewCategory] = useState({
        name: '',
        description: '',
        image: null,
        is_active: true
    });
    const [editingCategory, setEditingCategory] = useState(null);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/api/menu/categories/', {
                baseURL: process.env.REACT_APP_ECOMMERCE_API
            });
            setCategories(response.data.results || response.data || []);
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError('Error al cargar las categorías');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewCategory(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        setNewCategory(prev => ({ ...prev, image: e.target.files[0] }));
    };

    const handleEditCategory = (category) => {
        setEditingCategory(category);
        setNewCategory({
            name: category.name,
            description: category.description,
            image: null,
            is_active: category.is_active !== undefined ? category.is_active : true
        });
        setIsModalOpen(true);
    };

    const handleDeleteCategory = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar esta categoría?')) {
            try {
                await api.delete(`/api/menu/categories/${id}/`, {
                    baseURL: process.env.REACT_APP_ECOMMERCE_API
                });
                fetchCategories();
            } catch (err) {
                console.error('Error deleting category:', err);
                alert('Error al eliminar la categoría');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const slug = newCategory.name.toLowerCase()
            .replace(/ /g, '-')
            .replace(/[^\w-]+/g, '');

        const formData = new FormData();
        formData.append('name', newCategory.name);
        formData.append('slug', slug);
        formData.append('description', newCategory.description);
        formData.append('is_active', newCategory.is_active);
        if (newCategory.image instanceof File) {
            formData.append('image', newCategory.image);
        }

        try {
            if (editingCategory) {
                await api.patch(`/api/menu/categories/${editingCategory.id}/`, formData, {
                    baseURL: process.env.REACT_APP_ECOMMERCE_API,
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            } else {
                await api.post('/api/menu/categories/', formData, {
                    baseURL: process.env.REACT_APP_ECOMMERCE_API,
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }
            setIsModalOpen(false);
            setNewCategory({ name: '', description: '', image: null, is_active: true });
            setEditingCategory(null);
            fetchCategories();
        } catch (err) {
            console.error('Error saving category:', err);
            alert('Error al guardar la categoría. Verifique los datos.');
        }
    };

    if (loading) return <div>Cargando categorías...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', marginTop: '1rem' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', margin: 0, fontSize: '1.5rem', color: '#404040' }}>Gestión de Categorías</h3>
                <button className="ff-button" onClick={() => {
                    setEditingCategory(null);
                    setNewCategory({ name: '', description: '', image: null, is_active: true });
                    setIsModalOpen(true);
                }} style={{ backgroundColor: '#404040', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '6px', cursor: 'pointer' }}>
                    + Nueva Categoría
                </button>
            </div>

            <div className="ff-table-container">
                <table className="ff-table">
                    <thead>
                        <tr style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Imagen</th>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Nombre</th>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Descripción</th>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Estado</th>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Productos Activos</th>
                            <th style={{ backgroundColor: '#E5E5E5', color: '#404040' }}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No hay categorías registradas</td></tr>
                        ) : (
                            categories.map((cat, index) => (
                                <tr key={cat.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb', color: '#404040' }}>
                                    <td>
                                        {cat.image ? (
                                            <img
                                                src={cat.image.startsWith('http') ? cat.image : `${process.env.REACT_APP_ECOMMERCE_API}${cat.image}`}
                                                alt={cat.name}
                                                style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                                            />
                                        ) : (
                                            <span style={{ color: '#ccc', fontStyle: 'italic' }}>Sin img</span>
                                        )}
                                    </td>
                                    <td><strong>{cat.name}</strong></td>
                                    <td>{cat.description}</td>
                                    <td>
                                        <span className={`badge ${cat.is_active ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: cat.is_active ? '#dcfce7' : '#fee2e2', color: cat.is_active ? '#15803d' : '#b91c1c' }}>
                                            {cat.is_active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>{cat.products_count || 0}</td>
                                    <td>
                                        <button
                                            className="ff-button"
                                            onClick={() => handleEditCategory(cat)}
                                            style={{ marginRight: '8px', padding: '0.4rem 0.6rem', fontSize: '1rem', backgroundColor: 'transparent', border: '1px solid #d1d5db', color: '#4b5563', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            <i className="bi bi-pencil"></i>
                                        </button>
                                        <button
                                            className="ff-button"
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            style={{ padding: '0.4rem 0.6rem', fontSize: '1rem', backgroundColor: 'transparent', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCategory ? "Editar Categoría" : "Nueva Categoría"}>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Nombre</label>
                        <input
                            type="text"
                            name="name"
                            className="ff-search-input"
                            value={newCategory.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Descripción</label>
                        <textarea
                            name="description"
                            className="ff-search-input"
                            value={newCategory.description}
                            onChange={handleInputChange}
                            style={{ minHeight: '80px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Imagen</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            required={!editingCategory}
                            style={{ fontFamily: 'var(--font-sans)' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: '600' }}>
                            <input
                                type="checkbox"
                                name="is_active"
                                checked={newCategory.is_active}
                                onChange={(e) => setNewCategory(prev => ({ ...prev, is_active: e.target.checked }))}
                                style={{ width: '20px', height: '20px' }}
                            />
                            Activo
                        </label>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" className="ff-button" style={{ backgroundColor: 'white', border: '1px solid #d1d5db', color: '#374151', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }} onClick={() => setIsModalOpen(false)}>Cancelar</button>
                        <button type="submit" className="ff-button" style={{ backgroundColor: '#404040', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>Guardar</button>
                    </div>
                </form>
            </Modal>
        </div >
    );
};

export default Categorias;



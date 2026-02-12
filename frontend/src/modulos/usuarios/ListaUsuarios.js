import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../comun/Modal';
import FormularioUsuario from './FormularioUsuario';
import '../ecommerce/Loyalty.css';

const ListaUsuarios = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Estado para el Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/auth/api/users/');
            console.log('API Response:', response.data);

            let userData = [];
            if (response.data.results && Array.isArray(response.data.results)) {
                userData = response.data.results;
            } else if (Array.isArray(response.data)) {
                userData = response.data;
            } else {
                userData = [];
            }
            setUsers(userData);
        } catch (err) {
            const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Error desconocido';
            setError(`Error al cargar usuarios: ${errorMsg}`);
            console.error('Error completo:', err);
            console.error('Response:', err.response);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
            try {
                await api.delete(`/auth/api/users/${id}/`);
                setUsers(users.filter(user => user.id !== id));
            } catch (err) {
                alert('Error al eliminar usuario');
                console.error(err);
            }
        }
    };

    const handleCreate = () => {
        setCurrentUser(null);
        setIsModalOpen(true);
    };

    const handleEdit = (user) => {
        setCurrentUser(user);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentUser(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchUsers(); // Recargar lista
    };

    if (loading) return (
        <div className="loyalty-container">
            <div className="boutique-spinner-container">
                <i className="bi bi-arrow-repeat" style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', color: '#404040' }}></i>
                <p style={{ marginTop: '1rem', color: '#595956' }}>Cargando usuarios...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="loyalty-container">
            <div className="boutique-alert alert-error" style={{ padding: '1.5rem', margin: '2rem', borderRadius: '8px', backgroundColor: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>
                <i className="bi bi-exclamation-triangle" style={{ marginRight: '10px', fontSize: '1.5rem' }}></i>
                <div>
                    <strong>Error</strong>
                    <p style={{ margin: '5px 0 0 0' }}>{error}</p>
                    <button
                        onClick={() => { setError(''); setLoading(true); fetchUsers(); }}
                        className="btn-boutique primary"
                        style={{ marginTop: '10px', backgroundColor: '#404040' }}
                    >
                        <i className="bi bi-arrow-clockwise"></i> Reintentar
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="loyalty-container">
            <div className="compact-header-row">
                <div className="title-group">
                    <i className="bi bi-people-fill" style={{ backgroundColor: '#f3f4f6', color: '#404040' }}></i>
                    <div>
                        <h1>Gestión de Usuarios</h1>
                        <p className="subtitle">Administración de usuarios del sistema</p>
                    </div>
                </div>
                <button onClick={handleCreate} className="btn-boutique primary" style={{ backgroundColor: '#404040' }}>
                    <i className="bi bi-plus-lg"></i> Nuevo Usuario
                </button>
            </div>

            <div className="boutique-card">
                <div className="boutique-table-wrapper">
                    <table className="boutique-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Usuario</th>
                                <th>Email</th>
                                <th>Nombre</th>
                                <th>Identificación</th>
                                <th>Rol</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Array.isArray(users) && users.length > 0 ? users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td><strong>{user.username}</strong></td>
                                    <td>{user.email}</td>
                                    <td>{`${user.first_name} ${user.last_name}`}</td>
                                    <td>{user.identification_number || '-'}</td>
                                    <td>
                                        <span className="mini-badge neutral" style={{ backgroundColor: '#f3f4f6', color: '#4b5563', padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600' }}>
                                            {user.role_details ? user.role_details.description : `ID: ${user.role}`}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions" style={{ display: 'flex', gap: '10px' }}>
                                            <button
                                                onClick={() => handleEdit(user)}
                                                className="btn-text primary"
                                                style={{ color: '#404040', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                                                title="Editar"
                                            >
                                                <i className="bi bi-pencil-square"></i>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="btn-text danger"
                                                style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                                                title="Eliminar"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                                        No hay usuarios registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={currentUser ? 'Editar Usuario' : 'Nuevo Usuario'}
            >
                <FormularioUsuario
                    userToEdit={currentUser}
                    onSave={handleSave}
                    onCancel={handleCloseModal}
                />
            </Modal>
        </div>
    );
};

export default ListaUsuarios;



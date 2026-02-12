import React, { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../modulos/ecommerce/Luxe.css'; // Import global boutique styles

const BarraLateral = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);

    // Keeping this state for structure, though the boutique design is fixed width
    // You could expand this later if you want a collapsible boutique sidebar
    const [isCollapsed, setIsCollapsed] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path) ? 'active' : '';
    };

    const menuItems = [
        { path: '/ecommerce', icon: 'bi-grid', label: 'Inicio' },
        { path: '/ecommerce/pos', icon: 'bi-shop', label: 'Punto de Venta' },
        { path: '/ecommerce/orders', icon: 'bi-receipt', label: 'Órdenes' },
        { path: '/ecommerce/inventory', icon: 'bi-box-seam', label: 'Inventario' },
        { path: '/ecommerce/customers', icon: 'bi-people-fill', label: 'Clientes' },
        { path: '/ecommerce/labels', icon: 'bi-tags', label: 'Etiquetas' },
        { path: '/ecommerce/machines', icon: 'bi-gear-wide-connected', label: 'Sistema Máquinas' },
        { path: '/ecommerce/reports', icon: 'bi-graph-up', label: 'Reportes' },
        { path: '/ecommerce/loyalty-config', icon: 'bi-gift', label: 'Config. Puntos' },
        { path: '/ecommerce/loyalty-management', icon: 'bi-star', label: 'Gestión Puntos' },
        { path: '/ecommerce/whatsapp-config', icon: 'bi-whatsapp', label: 'WhatsApp' },

        { path: '/ecommerce/sri-config', icon: 'bi-file-earmark-text', label: 'Facturación SRI' },
        { path: '/users', icon: 'bi-people', label: 'Usuarios del Sistema' },
    ];

    return (
        <>
            {/* Bootstrap Icons */}
            <link
                rel="stylesheet"
                href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css"
            />

            <aside className="sidebar">
                {/* Header */}
                <div className="sidebar-header">
                    ECOMMERCE SYSTEM
                </div>

                {/* Navigation */}
                <ul className="sidebar-nav">
                    {menuItems.map((item) => (
                        <li key={item.path} className={isActive(item.path)}>
                            <Link to={item.path}>
                                <i className={`bi ${item.icon}`} style={{ marginRight: '10px', fontSize: '1.1rem' }}></i>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Footer */}
                <div className="sidebar-footer">
                    <button onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right"></i>
                        CERRAR SESIÓN
                    </button>
                    <div style={{
                        textAlign: 'center',
                        marginTop: '1rem',
                        color: '#A09086',
                        fontSize: '0.7rem',
                        fontFamily: 'Lato, sans-serif'
                    }}>
                        v1.0.0
                    </div>
                </div>
            </aside>
        </>
    );
};

export default BarraLateral;


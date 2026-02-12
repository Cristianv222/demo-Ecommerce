
import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const BarraLateralLuxe = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                ECOMMERCE SYSTEM
            </div>
            <ul className="sidebar-nav">
                <li className={isActive('/ecommerce')}>
                    <Link to="/ecommerce">
                        <i className="bi bi-grid" style={{ marginRight: '10px' }}></i>
                        Panel Principal
                    </Link>
                </li>
                <li className={isActive('/ecommerce/pos')}>
                    <Link to="/ecommerce/pos">
                        <i className="bi bi-shop" style={{ marginRight: '10px' }}></i>
                        Punto de Venta
                    </Link>
                </li>
                <li className={isActive('/ecommerce/orders')}>
                    <Link to="/ecommerce/orders">
                        <i className="bi bi-receipt" style={{ marginRight: '10px' }}></i>
                        Órdenes
                    </Link>
                </li>
                <li className={isActive('/ecommerce/inventory')}>
                    <Link to="/ecommerce/inventory">
                        <i className="bi bi-box-seam" style={{ marginRight: '10px' }}></i>
                        Inventario
                    </Link>
                </li>
                <li className={isActive('/ecommerce/customers')}>
                    <Link to="/ecommerce/customers">
                        <i className="bi bi-people-fill" style={{ marginRight: '10px' }}></i>
                        Clientes
                    </Link>
                </li>
                <li className={isActive('/ecommerce/reports')}>
                    <Link to="/ecommerce/reports">
                        <i className="bi bi-graph-up" style={{ marginRight: '10px' }}></i>
                        Reportes
                    </Link>
                </li>
                <li className={isActive('/ecommerce/shift')}>
                    <Link to="/ecommerce/shift">
                        <i className="bi bi-cash-coin" style={{ marginRight: '10px' }}></i>
                        Caja (Turnos)
                    </Link>
                </li>
                <li className={isActive('/ecommerce/printers')}>
                    <Link to="/ecommerce/printers">
                        <i className="bi bi-printer" style={{ marginRight: '10px' }}></i>
                        Impresoras
                    </Link>
                </li>
                <li className={isActive('/ecommerce/loyalty-config')}>
                    <Link to="/ecommerce/loyalty-config">
                        <i className="bi bi-gear" style={{ marginRight: '10px' }}></i>
                        Config. Puntos
                    </Link>
                </li>
                <li className={isActive('/ecommerce/loyalty-management')}>
                    <Link to="/ecommerce/loyalty-management">
                        <i className="bi bi-star" style={{ marginRight: '10px' }}></i>
                        Gestión Puntos
                    </Link>
                </li>
                <li className={isActive('/ecommerce/whatsapp-config')}>
                    <Link to="/ecommerce/whatsapp-config">
                        <i className="bi bi-whatsapp" style={{ marginRight: '10px' }}></i>
                        WhatsApp
                    </Link>
                </li>
                <li className={isActive('/ecommerce/sri-config')}>
                    <Link to="/ecommerce/sri-config">
                        <i className="bi bi-file-earmark-text" style={{ marginRight: '10px' }}></i>
                        Facturación SRI
                    </Link>
                </li>
            </ul>
            <div className="sidebar-footer">
                <button
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right"></i>
                    Cerrar Sesión
                </button>
            </div>
        </aside>
    );
};

export default BarraLateralLuxe;


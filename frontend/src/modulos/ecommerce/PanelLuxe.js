import React from 'react';
import { useNavigate } from 'react-router-dom';

const PanelLuxe = () => {
    const navigate = useNavigate();

    return (
        <div className="panel-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center' }}>
            <div style={{ marginBottom: '2rem', color: '#404040', fontSize: '4rem' }}>
                <i className="bi bi-shop-window"></i>
            </div>
            <h1 style={{ fontSize: '3rem', fontWeight: '800', letterSpacing: '2px', color: '#404040', marginBottom: '1rem', fontFamily: 'var(--font-serif)', textTransform: 'uppercase' }}>
                ECOMMERCE SYSTEM
            </h1>
            <p style={{ fontSize: '1.2rem', color: '#404040', fontWeight: '400', maxWidth: '600px' }}>
                Bienvenido al sistema de gestión integral. Seleccione una opción del menú lateral para administrar su negocio.
            </p>
        </div>
    );
};

export default PanelLuxe;


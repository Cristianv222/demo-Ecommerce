import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './Loyalty.css';

const ConfiguracionSRI = () => {
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Testing logic
    const [testOrderNumber, setTestOrderNumber] = useState('');
    const [emitResult, setEmitResult] = useState(null);
    const [testing, setTesting] = useState(false);

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/sri/config/', { baseURL: process.env.REACT_APP_ECOMMERCE_API });
            // Since it's a list (ModelViewSet), we expect first one.
            // Wait, we defined list() in backend to return the object directly.
            setConfig(response.data);
        } catch (error) {
            console.error(error);
            // Si es 404/Empty, crear en blanco
            setConfig({
                api_url: 'https://apivendo.fronteratech.ec/api/sri/documents/create_and_process_invoice_complete/',
                auth_token: '',
                environment: 'TEST',
                company_id: null,
                is_active: true
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // La vista es un ModelViewSet pero con pk=1 forzado.
            // Para actualizar podríamos necesitar hacer POST si no existe, o PUT si existe.
            // Pero nuestro backend list() retorna el objeto único.
            // Vamos a intentar hacer POST a /api/sri/config/ (si viewset create) O PUT a /api/sri/config/1/
            // Pero el ViewSet get_object fuerza pk=1.
            // Si el objeto no existe, list() lo puede crear en get_object? No, nuestro list lo toma de get_settings() que hace get_or_create.
            // Entonces para actualizar, debemos hacer PUT/PATCH a /api/sri/config/1/

            await api.patch('/api/sri/config/1/', config, { baseURL: process.env.REACT_APP_ECOMMERCE_API });
            alert('Configuración guardada exitosamente.');
        } catch (error) {
            console.error(error);
            alert('Error al guardar configuración.');
        } finally {
            setSaving(false);
        }
    };

    const handleEmitTest = async () => {
        if (!testOrderNumber) return alert('Ingrese un número de orden');
        setTesting(true);
        setEmitResult(null);
        try {
            const res = await api.post(`/api/sri/documents/emit/${testOrderNumber}/`, {}, { baseURL: process.env.REACT_APP_ECOMMERCE_API });
            setEmitResult({ success: true, data: res.data });
        } catch (error) {
            setEmitResult({
                success: false,
                error: error.response?.data?.error || error.message,
                details: error.response?.data
            });
        } finally {
            setTesting(false);
        }
    };

    if (loading) return (
        <div className="loyalty-container">
            <div className="boutique-spinner-container">
                <i className="bi bi-gear-wide-connected" style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', color: '#404040' }}></i>
                <p style={{ marginTop: '1rem', color: '#595956' }}>Cargando configuración...</p>
            </div>
        </div>
    );

    return (
        <div className="loyalty-container">
            <div className="compact-header-row">
                <div className="title-group">
                    <i className="bi bi-receipt" style={{ backgroundColor: '#f3f4f6', color: '#404040' }}></i>
                    <div>
                        <h1>Configuración Facturación (SRI)</h1>
                        <p className="subtitle">Gestión de credenciales y ambiente de emisión</p>
                    </div>
                </div>
                <div className={`status-indicator-pill ${config.is_active ? 'connected' : 'offline'}`} style={{ backgroundColor: config.is_active ? '#f0fdf4' : '#f3f4f6', color: config.is_active ? '#15803d' : '#374151', borderColor: config.is_active ? '#bbf7d0' : '#d1d5db' }}>
                    <span className="dot" style={{ backgroundColor: config.is_active ? '#15803d' : '#374151' }}></span>
                    {config.is_active ? 'Servicio Activo' : 'Inactivo'}
                </div>
            </div>

            <div className="boutique-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                {/* COLUMNA IZQUIERDA: CONFIGURACION */}
                <div className="boutique-card">
                    <div className="card-header-row" style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#404040' }}><i className="bi bi-shield-lock" style={{ marginRight: '8px' }}></i> Credenciales y Ambiente</h2>
                    </div>
                    <form onSubmit={handleSave} className="boutique-form">
                        <div className="form-group-boutique">
                            <label>Ambiente</label>
                            <select
                                value={config.environment}
                                onChange={e => setConfig({ ...config, environment: e.target.value })}
                                style={{ width: '100%' }}
                            >
                                <option value="TEST">PRUEBAS (Sandbox)</option>
                                <option value="PRODUCTION">PRODUCCIÓN</option>
                            </select>
                            {config.environment === 'TEST' && <small style={{ color: '#15803d', display: 'block', marginTop: '5px' }}><i className="bi bi-check-circle"></i> Modo seguro para pruebas</small>}
                            {config.environment === 'PRODUCTION' && <small style={{ color: '#b91c1c', display: 'block', marginTop: '5px' }}><i className="bi bi-exclamation-triangle"></i> Las facturas generadas serán válidas ante el SRI</small>}
                        </div>

                        <div className="form-group-boutique">
                            <label>Token VSR (API VENDO)</label>
                            <input
                                type="text"
                                value={config.auth_token}
                                // Ocultar parcialmente si es largo
                                onChange={e => setConfig({ ...config, auth_token: e.target.value })}
                                placeholder="vsr_xxxxxxxxxxxxxxxx..."
                                style={{ width: '100%' }}
                            />
                            <small className="hint">Token proporcionado por FronteraTech en el panel de integración.</small>
                        </div>

                        <div className="checkbox-group" style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
                            <input
                                type="checkbox"
                                id="sri_active"
                                checked={config.is_active}
                                onChange={e => setConfig({ ...config, is_active: e.target.checked })}
                            />
                            <label htmlFor="sri_active" style={{ cursor: 'pointer' }}>Activar Integración</label>
                        </div>

                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-boutique primary"
                            style={{ width: '100%', backgroundColor: '#404040', cursor: saving ? 'wait' : 'pointer' }}
                        >
                            {saving ? 'Guardando...' : <><i className="bi bi-save"></i> Guardar Configuración</>}
                        </button>

                        {/* Opciones Avanzadas */}
                        <div style={{ marginTop: '2rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                            <details>
                                <summary style={{ cursor: 'pointer', color: '#666', fontSize: '0.9rem', userSelect: 'none' }}>⚙️ Opciones Avanzadas</summary>
                                <div style={{ marginTop: '1rem', padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '4px' }}>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.85rem' }}>URL del Endpoint (API)</label>
                                        <input
                                            type="url"
                                            value={config.api_url || ''}
                                            onChange={e => setConfig({ ...config, api_url: e.target.value })}
                                            placeholder="https://..."
                                            style={{ width: '100%', padding: '0.4rem', borderRadius: '4px', border: '1px solid #ccc', fontSize: '0.85rem' }}
                                        />
                                        <small style={{ color: '#999', fontSize: '0.75rem' }}>Solo cambiar si FronteraTech provee una URL distinta.</small>
                                    </div>

                                    <div className="form-group-boutique">
                                        <label>ID de Empresa (Forzar)</label>
                                        <input
                                            type="number"
                                            value={config.company_id || ''}
                                            onChange={e => setConfig({ ...config, company_id: e.target.value ? parseInt(e.target.value) : null })}
                                            placeholder="Ej: 4"
                                            style={{ width: '100%' }}
                                        />
                                        <small className="hint">Dejar vacío para usar la empresa predeterminada del Token.</small>
                                    </div>

                                </div>
                            </details>
                        </div>
                    </form>
                </div>

                {/* COLUMNA DERECHA: PRUEBAS */}
                <div className="boutique-card">
                    <div className="card-header-row" style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.2rem', margin: 0, color: '#404040' }}><i className="bi bi-lightning-charge" style={{ marginRight: '8px' }}></i> Entorno de Pruebas</h2>
                    </div>
                    <p style={{ marginBottom: '1.5rem', color: '#595956', fontSize: '0.95rem' }}>
                        Prueba la emisión de una factura tomando una orden existente. Asegúrate de estar en ambiente <strong>TEST</strong> si es una prueba.
                    </p>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
                        <input
                            type="text"
                            placeholder="Número de Orden (ej: ORD-123)"
                            value={testOrderNumber}
                            onChange={e => setTestOrderNumber(e.target.value)}
                            style={{ flex: 1, padding: '0.8rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                        />
                        <button
                            onClick={handleEmitTest}
                            disabled={testing || !config.auth_token}
                            className="btn-boutique primary"
                            style={{ backgroundColor: testing || !config.auth_token ? '#9ca3af' : '#15803d', cursor: (testing || !config.auth_token) ? 'not-allowed' : 'pointer' }}
                        >
                            {testing ? 'Emitiendo...' : '🚀 Emitir Prueba'}
                        </button>
                    </div>

                    {emitResult && (
                        <div style={{
                            padding: '1rem',
                            borderRadius: '4px',
                            backgroundColor: emitResult.success ? '#d4edda' : '#f8d7da',
                            color: emitResult.success ? '#155724' : '#721c24',
                            border: `1px solid ${emitResult.success ? '#c3e6cb' : '#f5c6cb'}`
                        }}>
                            {emitResult.success ? (
                                <div>
                                    <strong>¡Éxito! Factura Emitida</strong>
                                    <ul style={{ paddingLeft: '20px', marginTop: '10px' }}>
                                        <li>Estado: {emitResult.data.status}</li>
                                        <li>Nro. SRI: {emitResult.data.sri_number}</li>
                                        <li>Clave Acceso: <span style={{ fontSize: '0.8em' }}>{emitResult.data.access_key}</span></li>
                                    </ul>
                                </div>
                            ) : (
                                <div>
                                    <strong style={{ display: 'block', marginBottom: '8px' }}>❌ Error al Emitir</strong>

                                    {/* Mensaje principal */}
                                    <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>
                                        {emitResult.details?.error_message || emitResult.error}
                                    </p>

                                    {/* Sugerencias Inteligentes */}
                                    {JSON.stringify(emitResult.details).includes('CERTIFICATE_NOT_AVAILABLE') && (
                                        <div style={{ backgroundColor: '#fff3cd', padding: '10px', borderRadius: '4px', marginBottom: '10px', fontSize: '0.9rem', color: '#856404', border: '1px solid #ffeeba' }}>
                                            <strong>💡 Solución:</strong> Falta subir la <u>Firma Electrónica (.p12)</u> en el panel de FronteraTech.
                                            <br />Luxe se conectó bien, pero la API de facturación no puede firmar sin ese archivo.
                                        </div>
                                    )}

                                    {JSON.stringify(emitResult.details).includes('SRI_CONFIGURATION_MISSING') && (
                                        <div style={{ backgroundColor: '#fff3cd', padding: '10px', borderRadius: '4px', marginBottom: '10px', fontSize: '0.9rem', color: '#856404', border: '1px solid #ffeeba' }}>
                                            <strong>💡 Solución:</strong> Falta configurar el establecimiento y punto de emisión en el panel de FronteraTech.
                                        </div>
                                    )}

                                    {/* Detalles técnicos (collapsible o pequeño) */}
                                    <details style={{ marginTop: '10px' }}>
                                        <summary style={{ cursor: 'pointer', fontSize: '0.8rem', color: '#666' }}>Ver detalles técnicos</summary>
                                        <pre style={{ fontSize: '0.7em', overflowX: 'auto', marginTop: '5px', backgroundColor: 'rgba(255,255,255,0.5)', padding: '5px' }}>
                                            {JSON.stringify(emitResult.details, null, 2)}
                                        </pre>
                                    </details>
                                </div>
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default ConfiguracionSRI;



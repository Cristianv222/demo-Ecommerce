import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from '../../comun/Modal';
import './Luxe.css';

const LUXE_URL = process.env.REACT_APP_ECOMMERCE_API;

const SistemaMaquinas = () => {
    const [activeTab, setActiveTab] = useState('label'); // 'label' o 'thermal'
    const [printers, setPrinters] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPrinter, setEditingPrinter] = useState(null);
    const [testing, setTesting] = useState(null);
    const [testResult, setTestResult] = useState(null);
    const [showJobsModal, setShowJobsModal] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        printer_type: 'label',
        connection_type: 'usb',
        connection_string: '',
        port: 9100,
        paper_width: 57,
        characters_per_line: 42,
        has_cash_drawer: false,
        is_active: true,
        is_default: false
    });

    const CONNECTION_TYPES = [
        { value: 'usb', label: 'USB', placeholder: 'COM1 o /dev/usb/lp0', icon: 'bi-usb-symbol' },
        { value: 'network', label: 'Red/LAN', placeholder: '192.168.1.100', icon: 'bi-ethernet' },
        { value: 'serial', label: 'Serial/COM', placeholder: 'COM3', icon: 'bi-plug' },
    ];

    const LABEL_SIZES = [
        { value: 57, label: '57 x 27 mm (Estándar)' },
        { value: 40, label: '40 x 30 mm' },
        { value: 60, label: '60 x 40 mm' },
        { value: 100, label: '100 x 50 mm' },
    ];

    const PAPER_WIDTHS = [
        { value: 58, label: '58mm' },
        { value: 80, label: '80mm' },
    ];

    useEffect(() => {
        fetchPrinters();
    }, [activeTab]);

    const fetchPrinters = async () => {
        setLoading(true);
        try {
            const printerType = activeTab === 'label' ? 'label' : 'thermal';
            const response = await api.get('/api/hardware/printers/', {
                baseURL: LUXE_URL,
                params: { printer_type: printerType }
            });
            const data = response.data.results || response.data || [];
            setPrinters(data.filter(p => p.printer_type === printerType));
        } catch (error) {
            console.error('Error loading printers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchJobs = async () => {
        try {
            const response = await api.get('/api/hardware/jobs/', {
                baseURL: LUXE_URL,
                params: { ordering: '-created_at', limit: 50 }
            });
            const data = response.data.results || response.data || [];
            if (activeTab === 'label') {
                setJobs(data.filter(j => j.data?.type === 'label'));
            } else {
                setJobs(data.filter(j => j.data?.type !== 'label'));
            }
            setShowJobsModal(true);
        } catch (error) {
            console.error('Error loading jobs:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const printerType = activeTab === 'label' ? 'label' : 'thermal';
            const payload = {
                ...formData,
                printer_type: printerType,
                has_cash_drawer: activeTab === 'thermal' ? formData.has_cash_drawer : false,
                characters_per_line: activeTab === 'thermal' ? formData.characters_per_line : 32
            };

            if (editingPrinter) {
                await api.patch(`/api/hardware/printers/${editingPrinter.id}/`, payload, { baseURL: LUXE_URL });
            } else {
                await api.post('/api/hardware/printers/', payload, { baseURL: LUXE_URL });
            }
            fetchPrinters();
            closeModal();
        } catch (error) {
            console.error('Error saving printer:', error);
            alert(`Error: ${error.response?.data?.detail || JSON.stringify(error.response?.data) || error.message}`);
        }
    };

    const handleDelete = async (printer) => {
        const tipo = activeTab === 'label' ? 'etiquetadora' : 'impresora';
        if (!window.confirm(`¿Eliminar ${tipo} "${printer.name}"?`)) return;
        try {
            await api.delete(`/api/hardware/printers/${printer.id}/`, { baseURL: LUXE_URL });
            fetchPrinters();
        } catch (error) {
            console.error('Error deleting printer:', error);
            alert(`Error: ${error.response?.data?.detail || error.message}`);
        }
    };

    const handleTest = async (printer) => {
        setTesting(printer.id);
        setTestResult(null);
        try {
            let response;
            if (activeTab === 'label') {
                response = await api.post('/api/hardware/print/label/', {
                    products: [{ name: 'PRUEBA ETIQUETA', code: '12345678', price: 9.99 }],
                    copies: 1,
                    printer_id: printer.id
                }, { baseURL: LUXE_URL });
            } else {
                response = await api.post(`/api/hardware/printers/${printer.id}/test_print/`, {}, { baseURL: LUXE_URL });
            }

            if (response.data.status === 'success' || response.data.message) {
                setTestResult({
                    id: printer.id,
                    success: true,
                    message: `✓ Prueba enviada correctamente`
                });
            } else {
                setTestResult({ id: printer.id, success: false, message: `✗ ${response.data.message || 'Error'}` });
            }
        } catch (error) {
            setTestResult({
                id: printer.id,
                success: false,
                message: `✗ ${error.response?.data?.error || error.message}`
            });
        } finally {
            setTesting(null);
        }
    };

    const openModal = (printer = null) => {
        const printerType = activeTab === 'label' ? 'label' : 'thermal';
        if (printer) {
            setEditingPrinter(printer);
            setFormData({
                name: printer.name,
                printer_type: printerType,
                connection_type: printer.connection_type,
                connection_string: printer.connection_string,
                port: printer.port || 9100,
                paper_width: printer.paper_width || (activeTab === 'label' ? 57 : 80),
                characters_per_line: printer.characters_per_line || 42,
                has_cash_drawer: printer.has_cash_drawer || false,
                is_active: printer.is_active,
                is_default: printer.is_default
            });
        } else {
            setEditingPrinter(null);
            setFormData({
                name: '',
                printer_type: printerType,
                connection_type: 'usb',
                connection_string: '',
                port: 9100,
                paper_width: activeTab === 'label' ? 57 : 80,
                characters_per_line: 42,
                has_cash_drawer: false,
                is_active: true,
                is_default: false
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingPrinter(null);
        setTestResult(null);
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: { className: 'status-badge pending', label: 'Pendiente' },
            printing: { className: 'status-badge', style: { backgroundColor: 'rgba(33, 150, 243, 0.1)', color: '#1976D2' }, label: 'Imprimiendo' },
            completed: { className: 'status-badge completed', label: 'Completado' },
            failed: { className: 'status-badge', style: { backgroundColor: 'rgba(211, 47, 47, 0.1)', color: '#D32F2F' }, label: 'Fallido' },
        };
        const badge = badges[status] || badges.pending;
        return (
            <span className={badge.className} style={badge.style}>
                {badge.label}
            </span>
        );
    };

    const isLabelTab = activeTab === 'label';
    const titulo = isLabelTab ? 'Etiquetadoras' : 'Impresoras Térmicas';
    const icono = isLabelTab ? 'bi-tags' : 'bi-printer';
    const descripcionVacia = isLabelTab
        ? 'Agrega tu impresora 3nStar LDT114 u otra etiquetadora TSPL.'
        : 'Configura tus impresoras de tickets y recibos.';

    return (
        <div className="luxe-layout" style={{ padding: '2rem', backgroundColor: '#f9fafb', minHeight: '100vh' }}>
            {/* Header */}
            <div className="ff-welcome-header" style={{ marginBottom: '2rem', padding: '2rem', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', borderTop: '4px solid #404040' }}>
                <div>
                    <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: '#404040', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <i className="bi bi-gear" style={{ color: '#404040' }}></i>
                        Sistema de Máquinas
                    </h1>
                    <p style={{ color: '#595956', fontSize: '1rem' }}>
                        Configura y administra tus impresoras de etiquetas y térmica
                    </p>
                </div>
                <button
                    onClick={fetchJobs}
                    className="ff-button"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'white', color: '#404040', border: '1px solid #d1d5db', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                    <i className="bi bi-clock-history"></i> Historial
                </button>
            </div>

            {/* Tabs */}
            <div className="ff-tabs-container" style={{ marginBottom: '1.5rem', borderBottom: '2px solid #e5e7eb' }}>
                <button
                    onClick={() => { setActiveTab('label'); setTestResult(null); }}
                    className={`ff-tab ${activeTab === 'label' ? 'active' : ''}`}
                    style={{
                        padding: '0.75rem 1.5rem',
                        border: 'none',
                        background: 'transparent',
                        borderBottom: activeTab === 'label' ? '2px solid #404040' : '2px solid transparent',
                        color: activeTab === 'label' ? '#404040' : '#9ca3af',
                        fontWeight: '600',
                        cursor: 'pointer',
                        marginBottom: '-2px'
                    }}
                >
                    <i className="bi bi-tags" style={{ marginRight: '0.5rem' }}></i>
                    Etiquetadoras
                </button>
                <button
                    onClick={() => { setActiveTab('thermal'); setTestResult(null); }}
                    className={`ff-tab ${activeTab === 'thermal' ? 'active' : ''}`}
                    style={{
                        padding: '0.75rem 1.5rem',
                        border: 'none',
                        background: 'transparent',
                        borderBottom: activeTab === 'thermal' ? '2px solid #404040' : '2px solid transparent',
                        color: activeTab === 'thermal' ? '#404040' : '#9ca3af',
                        fontWeight: '600',
                        cursor: 'pointer',
                        marginBottom: '-2px'
                    }}
                >
                    <i className="bi bi-printer" style={{ marginRight: '0.5rem' }}></i>
                    Impresoras
                </button>
            </div>

            {/* Add Button */}
            <div style={{ marginBottom: '1.5rem' }}>
                <button
                    onClick={() => openModal()}
                    className="ff-button"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#404040', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
                >
                    <i className="bi bi-plus-lg"></i> Nueva {isLabelTab ? 'Etiquetadora' : 'Impresora'}
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: '#595956' }}>
                    <i className="bi bi-arrow-repeat" style={{ fontSize: '2rem', animation: 'spin 1s linear infinite', color: '#404040' }}></i>
                    <p style={{ marginTop: '1rem' }}>Cargando...</p>
                </div>
            ) : printers.length === 0 ? (
                <div className="ff-card" style={{ textAlign: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                    <div className="ff-card-icon-wrapper" style={{ margin: '0 auto 1.5rem', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', backgroundColor: '#f3f4f6' }}>
                        <i className={`bi ${icono}`} style={{ fontSize: '2.5rem', color: '#9ca3af' }}></i>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: '#404040', marginBottom: '0.75rem' }}>
                        No hay {titulo.toLowerCase()} configuradas
                    </h3>
                    <p style={{ color: '#595956', marginBottom: '1.5rem' }}>
                        {descripcionVacia}
                    </p>
                    <button
                        onClick={() => openModal()}
                        className="ff-button"
                        style={{ backgroundColor: '#404040', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
                    >
                        <i className="bi bi-plus-lg" style={{ marginRight: '0.5rem' }}></i>
                        Agregar {isLabelTab ? 'Etiquetadora' : 'Impresora'}
                    </button>
                </div>
            ) : (
                <div className="ff-card-grid">
                    {printers.map(printer => {
                        const connInfo = CONNECTION_TYPES.find(c => c.value === printer.connection_type);
                        const result = testResult?.id === printer.id ? testResult : null;

                        return (
                            <div key={printer.id} className="ff-card" style={{ padding: 0, overflow: 'hidden', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                                {/* Card Header */}
                                <div style={{
                                    padding: '1.25rem 1.5rem',
                                    backgroundColor: '#f9fafb',
                                    borderBottom: '1px solid #e5e7eb',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div className="ff-card-icon-wrapper" style={{ margin: 0, width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', backgroundColor: '#e5e7eb' }}>
                                            <i className={`bi ${icono}`} style={{ fontSize: '1.5rem', color: '#404040' }}></i>
                                        </div>
                                        <div>
                                            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: '#404040', marginBottom: '0.25rem' }}>
                                                {printer.name}
                                            </h4>
                                            <span style={{ fontSize: '0.8rem', color: '#595956', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                                {isLabelTab ? 'TSPL' : 'ESC/POS'}
                                            </span>
                                        </div>
                                    </div>
                                    {printer.is_default && (
                                        <span style={{
                                            backgroundColor: '#404040',
                                            color: 'white',
                                            fontSize: '0.7rem',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '2px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '1px',
                                            fontWeight: '600'
                                        }}>
                                            Principal
                                        </span>
                                    )}
                                </div>

                                {/* Card Body */}
                                <div style={{ padding: '1.25rem 1.5rem' }}>
                                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: '#595956', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <i className={`bi ${connInfo?.icon || 'bi-plug'}`}></i> Conexión:
                                            </span>
                                            <span style={{ fontWeight: '600', color: '#404040' }}>{connInfo?.label}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: '#595956' }}>Puerto/Dir:</span>
                                            <span style={{
                                                fontFamily: 'monospace',
                                                fontSize: '0.8rem',
                                                backgroundColor: '#f3f4f6',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '2px',
                                                color: '#404040'
                                            }}>
                                                {printer.connection_string}
                                                {printer.connection_type === 'network' && printer.port && `:${printer.port}`}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: '#595956' }}>
                                                {isLabelTab ? 'Tamaño Etiqueta:' : 'Ancho Papel:'}
                                            </span>
                                            <span style={{ fontWeight: '600', color: '#404040' }}>{printer.paper_width}mm</span>
                                        </div>
                                        {!isLabelTab && (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                                <span style={{ color: '#595956' }}>Caja Registradora:</span>
                                                <span style={{ color: printer.has_cash_drawer ? '#15803d' : '#9ca3af' }}>
                                                    {printer.has_cash_drawer ? '● Sí' : '○ No'}
                                                </span>
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: '#595956' }}>Estado:</span>
                                            <span style={{ color: printer.is_active ? '#15803d' : '#dc2626' }}>
                                                {printer.is_active ? '● Activa' : '○ Inactiva'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Test Result */}
                                    {result && (
                                        <div style={{
                                            marginTop: '1rem',
                                            padding: '0.75rem',
                                            borderRadius: '4px',
                                            backgroundColor: result.success ? '#dcfce7' : '#fee2e2',
                                            color: result.success ? '#15803d' : '#dc2626',
                                            fontSize: '0.85rem',
                                            fontWeight: '500'
                                        }}>
                                            {result.message}
                                        </div>
                                    )}
                                </div>

                                {/* Card Footer */}
                                <div style={{
                                    borderTop: '1px solid #e5e7eb',
                                    padding: '1rem 1.5rem',
                                    display: 'flex',
                                    gap: '0.5rem',
                                    backgroundColor: '#f9fafb'
                                }}>
                                    <button
                                        onClick={() => handleTest(printer)}
                                        disabled={testing === printer.id}
                                        className="ff-button"
                                        style={{ flex: 1, padding: '0.6rem', fontSize: '0.8rem', backgroundColor: '#e5e7eb', color: '#404040', border: '1px solid #d1d5db', borderRadius: '4px', fontWeight: '500' }}
                                    >
                                        {testing === printer.id ? (
                                            <><i className="bi bi-arrow-repeat" style={{ animation: 'spin 1s linear infinite' }}></i> Probando...</>
                                        ) : (
                                            <><i className="bi bi-play-fill"></i> Probar</>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => openModal(printer)}
                                        className="ff-button"
                                        style={{ padding: '0.6rem 1rem', fontSize: '0.8rem', backgroundColor: 'white', color: '#404040', border: '1px solid #d1d5db', borderRadius: '4px' }}
                                    >
                                        <i className="bi bi-pencil"></i>
                                    </button>
                                    <button
                                        onClick={() => handleDelete(printer)}
                                        className="ff-button"
                                        style={{ padding: '0.6rem 1rem', fontSize: '0.8rem', backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '4px' }}
                                    >
                                        <i className="bi bi-trash"></i>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal Add/Edit */}
            <Modal isOpen={showModal} onClose={closeModal} title={editingPrinter ? `Editar ${isLabelTab ? 'Etiquetadora' : 'Impresora'}` : `Nueva ${isLabelTab ? 'Etiquetadora' : 'Impresora'}`}>
                <form onSubmit={handleSubmit}>
                    {/* Name */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">Nombre *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder={isLabelTab ? 'Ej: 3nStar LDT114' : 'Ej: Impresora Caja 1'}
                            className="ff-search-input"
                        />
                    </div>

                    {/* Connection Type */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">Tipo de Conexión *</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                            {CONNECTION_TYPES.map(conn => (
                                <button
                                    key={conn.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, connection_type: conn.value })}
                                    style={{
                                        padding: '0.75rem',
                                        borderRadius: '4px',
                                        border: `2px solid ${formData.connection_type === conn.value ? '#404040' : '#d1d5db'}`,
                                        backgroundColor: formData.connection_type === conn.value ? '#f3f4f6' : 'transparent',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '0.25rem',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <i className={`bi ${conn.icon}`} style={{ fontSize: '1.25rem', color: formData.connection_type === conn.value ? '#404040' : '#9ca3af' }}></i>
                                    <span style={{ fontSize: '0.75rem', color: '#404040' }}>{conn.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Connection String */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">
                            {formData.connection_type === 'network' ? 'Dirección IP' : 'Puerto/Dispositivo'} *
                        </label>
                        <input
                            type="text"
                            value={formData.connection_string}
                            onChange={e => setFormData({ ...formData, connection_string: e.target.value })}
                            required
                            placeholder={CONNECTION_TYPES.find(c => c.value === formData.connection_type)?.placeholder}
                            className="ff-search-input"
                            style={{ fontFamily: 'monospace' }}
                        />
                        <p style={{ fontSize: '0.75rem', color: '#595956', marginTop: '0.5rem' }}>
                            💡 Tu Bot de Windows se encargará de conectar a este puerto.
                        </p>
                    </div>

                    {/* Port (for network) */}
                    {formData.connection_type === 'network' && (
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label className="ff-label">Puerto de Red</label>
                            <input
                                type="number"
                                value={formData.port}
                                onChange={e => setFormData({ ...formData, port: parseInt(e.target.value) || 9100 })}
                                placeholder="9100"
                                className="ff-search-input"
                            />
                        </div>
                    )}

                    {/* Paper Width / Label Size */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">{isLabelTab ? 'Tamaño de Etiqueta' : 'Ancho de Papel'}</label>
                        <select
                            value={formData.paper_width}
                            onChange={e => setFormData({ ...formData, paper_width: parseInt(e.target.value) })}
                            className="ff-search-input"
                        >
                            {(isLabelTab ? LABEL_SIZES : PAPER_WIDTHS).map(size => (
                                <option key={size.value} value={size.value}>{size.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Characters per line (thermal only) */}
                    {!isLabelTab && (
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label className="ff-label">Caracteres por Línea</label>
                            <input
                                type="number"
                                value={formData.characters_per_line}
                                onChange={e => setFormData({ ...formData, characters_per_line: parseInt(e.target.value) || 42 })}
                                placeholder="42"
                                className="ff-search-input"
                            />
                        </div>
                    )}

                    {/* Cash Drawer (thermal only) */}
                    {!isLabelTab && (
                        <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <input
                                type="checkbox"
                                id="hasCashDrawer"
                                checked={formData.has_cash_drawer}
                                onChange={e => setFormData({ ...formData, has_cash_drawer: e.target.checked })}
                                style={{ width: '18px', height: '18px', accentColor: '#404040' }}
                            />
                            <label htmlFor="hasCashDrawer" style={{ color: '#404040', cursor: 'pointer' }}>
                                Tiene Caja Registradora conectada
                            </label>
                        </div>
                    )}

                    {/* Status */}
                    <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={formData.is_active}
                                onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                                style={{ width: '18px', height: '18px', accentColor: '#404040' }}
                            />
                            <label htmlFor="isActive" style={{ color: '#404040', cursor: 'pointer' }}>Activa</label>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                id="isDefault"
                                checked={formData.is_default}
                                onChange={e => setFormData({ ...formData, is_default: e.target.checked })}
                                style={{ width: '18px', height: '18px', accentColor: '#404040' }}
                            />
                            <label htmlFor="isDefault" style={{ color: '#404040', cursor: 'pointer' }}>Principal</label>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                        <button type="button" onClick={closeModal} className="ff-button" style={{ backgroundColor: 'white', color: '#404040', border: '1px solid #d1d5db' }}>
                            Cancelar
                        </button>
                        <button type="submit" className="ff-button" style={{ backgroundColor: '#404040', color: 'white', border: 'none' }}>
                            {editingPrinter ? 'Guardar Cambios' : 'Crear'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Jobs History */}
            <Modal isOpen={showJobsModal} onClose={() => setShowJobsModal(false)} title="Historial de Trabajos">
                <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    {jobs.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-latte)' }}>
                            <i className="bi bi-inbox" style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}></i>
                            <p>No hay trabajos recientes</p>
                        </div>
                    ) : (
                        <div className="ff-table-container">
                            <table className="ff-table">
                                <thead>
                                    <tr>
                                        <th>Job #</th>
                                        <th>Impresora</th>
                                        <th>Estado</th>
                                        <th>Fecha</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.map(job => (
                                        <tr key={job.id}>
                                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{job.job_number}</td>
                                            <td>{job.printer?.name || 'N/A'}</td>
                                            <td>{getStatusBadge(job.status)}</td>
                                            <td style={{ fontSize: '0.85rem', color: 'var(--color-latte)' }}>
                                                {new Date(job.created_at).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </Modal>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default SistemaMaquinas;



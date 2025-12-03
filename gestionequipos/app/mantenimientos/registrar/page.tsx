// gestionequipos/app/mantenimientos/registrar/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/app/context/AuthContext';
import { useSede } from '@/app/context/SedeContext';

interface Equipo {
  id: number;
  nombre_equipo: string;
  marca: string;
  modelo: string;
  serial: string;
  sede: number;
}

interface Usuario {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
}

export default function RegistrarMantenimientoPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { sedeActiva } = useSede();

  const [formData, setFormData] = useState({
    equipo: '',
    usuario_asignado: '',
    fecha_inicio: '',
    fecha_finalizacion: '',
    estado_mantenimiento: 'pendiente',
    tipo_mantenimiento: 'preventivo',
    notas: '',
    sede: sedeActiva?.id || '',
  });

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (!sedeActiva && !user?.is_superuser) {
      setError('Por favor, selecciona una sede para registrar mantenimientos.');
      setLoading(false);
      return;
    }
    
    setFormData((prev) => ({ ...prev, sede: sedeActiva?.id || '' }));

    const fetchInitialData = async () => {
      try {
        const headers = { 'Authorization': `Token ${token}` };
        
        // Fetch equipos
        const equiposRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${user?.is_superuser ? '' : `?sede_id=${sedeActiva?.id}`}`, { headers });
        if (!equiposRes.ok) throw new Error('Error al cargar equipos.');
        const equiposData = await equiposRes.json();
        setEquipos(equiposData);

        // Fetch usuarios
        const usuariosRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/`, { headers });
        if (!usuariosRes.ok) throw new Error('Error al cargar usuarios.');
        const usuariosData = await usuariosRes.json();
        setUsuarios(usuariosData);

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [isAuthenticated, isAuthLoading, router, token, sedeActiva, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!formData.sede) {
      setError('La sede es obligatoria.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/mantenimientos/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al registrar el mantenimiento.');
      }

      setSuccessMessage('Mantenimiento registrado exitosamente.');
      setFormData({
        equipo: '',
        usuario_asignado: '',
        fecha_inicio: '',
        fecha_finalizacion: '',
        estado_mantenimiento: 'pendiente',
        tipo_mantenimiento: 'preventivo',
        notas: '',
        sede: sedeActiva?.id || '',
      });
      router.push('/mantenimientos');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !isAuthLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600 font-semibold text-lg">Cargando formulario...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error && !successMessage) {
    return (
      <Layout>
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg p-6 shadow-lg">
          <div className="flex items-center">
            <span className="text-3xl mr-3">⚠️</span>
            <p className="text-red-700 font-semibold">Error: {error}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-2">
          <span className="text-4xl mr-3">🔧</span>
          <h1 className="text-3xl font-black text-gray-800">Registrar Nuevo Mantenimiento</h1>
        </div>
        <p className="text-gray-600 ml-14">Completa los datos para registrar un mantenimiento de equipo.</p>
      </div>

      {/* Mensaje de éxito */}
      {successMessage && (
        <div className="bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-green-500 rounded-lg p-5 mb-6 shadow-lg animate-fadeIn">
          <div className="flex items-center">
            <span className="text-3xl mr-3">✅</span>
            <div>
              <p className="text-green-800 font-bold">¡Éxito!</p>
              <p className="text-green-700">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mensaje de error en formulario */}
      {error && (
        <div className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg p-5 mb-6 shadow-lg">
          <div className="flex items-center">
            <span className="text-3xl mr-3">⚠️</span>
            <div>
              <p className="text-red-800 font-bold">Error</p>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Formulario */}
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <span className="text-3xl mr-3">📝</span>
            Formulario de Registro
          </h2>
        </div>

        <div className="p-8">
          <div className="space-y-8" onSubmit={handleSubmit}>
            {/* Información General */}
            <div>
              <div className="flex items-center mb-5 pb-3 border-b-2 border-green-200">
                <span className="text-2xl mr-2">📋</span>
                <h3 className="text-xl font-bold text-gray-800">Información General</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Equipo */}
                <div className="space-y-2">
                  <label htmlFor="equipo" className="block text-sm font-bold text-gray-700">
                    💻 Equipo <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="equipo"
                    name="equipo"
                    value={formData.equipo}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                    required
                  >
                    <option value="">Selecciona un equipo</option>
                    {equipos.map((equipo) => (
                      <option key={equipo.id} value={equipo.id}>
                        {equipo.nombre_equipo} ({equipo.marca} - {equipo.modelo} - {equipo.serial})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Usuario Asignado */}
                <div className="space-y-2">
                  <label htmlFor="usuario_asignado" className="block text-sm font-bold text-gray-700">
                    👤 Usuario Responsable <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="usuario_asignado"
                    name="usuario_asignado"
                    value={formData.usuario_asignado}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                    required
                  >
                    <option value="">Selecciona un usuario</option>
                    {usuarios.map((usuario) => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.first_name} {usuario.last_name} ({usuario.username})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Detalles del Mantenimiento */}
            <div>
              <div className="flex items-center mb-5 pb-3 border-b-2 border-orange-200">
                <span className="text-2xl mr-2">🔧</span>
                <h3 className="text-xl font-bold text-gray-800">Detalles del Mantenimiento</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Fecha de Inicio */}
                <div className="space-y-2">
                  <label htmlFor="fecha_inicio" className="block text-sm font-bold text-gray-700">
                    📅 Fecha de Inicio <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="fecha_inicio"
                    name="fecha_inicio"
                    value={formData.fecha_inicio}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                    required
                  />
                </div>

                {/* Fecha de Finalización */}
                <div className="space-y-2">
                  <label htmlFor="fecha_finalizacion" className="block text-sm font-bold text-gray-700">
                    🏁 Fecha de Finalización
                  </label>
                  <input
                    type="date"
                    id="fecha_finalizacion"
                    name="fecha_finalizacion"
                    value={formData.fecha_finalizacion}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                {/* Estado del Mantenimiento */}
                <div className="space-y-2">
                  <label htmlFor="estado_mantenimiento" className="block text-sm font-bold text-gray-700">
                    📊 Estado del Mantenimiento
                  </label>
                  <select
                    id="estado_mantenimiento"
                    name="estado_mantenimiento"
                    value={formData.estado_mantenimiento}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                  >
                    <option value="pendiente">⏳ Pendiente</option>
                    <option value="en_proceso">🔄 En Proceso</option>
                    <option value="finalizado">✅ Finalizado</option>
                    <option value="atrasado">⚠️ Atrasado</option>
                  </select>
                </div>

                {/* Tipo de Mantenimiento */}
                <div className="space-y-2">
                  <label htmlFor="tipo_mantenimiento" className="block text-sm font-bold text-gray-700">
                    🛠️ Tipo de Mantenimiento
                  </label>
                  <select
                    id="tipo_mantenimiento"
                    name="tipo_mantenimiento"
                    value={formData.tipo_mantenimiento}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                  >
                    <option value="preventivo">🔍 Preventivo</option>
                    <option value="correctivo">🔧 Correctivo</option>
                  </select>
                </div>

                {/* Notas */}
                <div className="md:col-span-2 space-y-2">
                  <label htmlFor="notas" className="block text-sm font-bold text-gray-700">
                    📝 Notas y Observaciones
                  </label>
                  <textarea
                    id="notas"
                    name="notas"
                    rows={4}
                    value={formData.notas}
                    onChange={handleChange}
                    placeholder="Escribe cualquier detalle adicional sobre el mantenimiento..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all resize-none"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t-2 border-gray-200">
              <button
                type="button"
                onClick={() => router.push('/mantenimientos')}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
              >
                <span>❌</span>
                <span>Cancelar</span>
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Registrando...</span>
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    <span>Registrar Mantenimiento</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
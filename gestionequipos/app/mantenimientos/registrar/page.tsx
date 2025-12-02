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
  // Otros campos relevantes del equipo si fueran necesarios
}

interface Usuario {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  // Otros campos relevantes del usuario si fueran necesarios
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
      // Opcional: limpiar el formulario o redirigir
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
      router.push('/mantenimientos'); // Redirigir a la lista de mantenimientos
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !isAuthLoading) return <Layout><p>Cargando formulario...</p></Layout>;
  if (error) return <Layout><p className="text-red-500">Error: {error}</p></Layout>;

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-800">Registrar Nuevo Mantenimiento</h1>
        <p className="text-gray-600 mt-1">Completa los datos para registrar un mantenimiento de equipo.</p>
      </div>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Éxito:</strong>
          <span className="block sm:inline"> {successMessage}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md">
        <form onSubmit={handleSubmit}>
          {/* Información General */}
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Información General</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="equipo" className="block text-sm font-medium text-gray-700">Equipo</label>
              <select
                id="equipo"
                name="equipo"
                value={formData.equipo}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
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
            <div>
              <label htmlFor="usuario_asignado" className="block text-sm font-medium text-gray-700">Usuario Asignado</label>
              <select
                id="usuario_asignado"
                name="usuario_asignado"
                value={formData.usuario_asignado}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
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

          {/* Detalles del Mantenimiento */}
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Detalles del Mantenimiento</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="fecha_inicio" className="block text-sm font-medium text-gray-700">Fecha de Inicio</label>
              <input
                type="date"
                id="fecha_inicio"
                name="fecha_inicio"
                value={formData.fecha_inicio}
                onChange={handleChange}
                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                required
              />
            </div>
            <div>
              <label htmlFor="fecha_finalizacion" className="block text-sm font-medium text-gray-700">Fecha de Finalización</label>
              <input
                type="date"
                id="fecha_finalizacion"
                name="fecha_finalizacion"
                value={formData.fecha_finalizacion}
                onChange={handleChange}
                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="estado_mantenimiento" className="block text-sm font-medium text-gray-700">Estado del Mantenimiento</label>
              <select
                id="estado_mantenimiento"
                name="estado_mantenimiento"
                value={formData.estado_mantenimiento}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
              >
                <option value="pendiente">Pendiente</option>
                <option value="en_proceso">En Proceso</option>
                <option value="finalizado">Finalizado</option>
                <option value="atrasado">Atrasado</option>
              </select>
            </div>
            <div>
              <label htmlFor="tipo_mantenimiento" className="block text-sm font-medium text-gray-700">Tipo de Mantenimiento</label>
              <select
                id="tipo_mantenimiento"
                name="tipo_mantenimiento"
                value={formData.tipo_mantenimiento}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
              >
                <option value="preventivo">Preventivo</option>
                <option value="correctivo">Correctivo</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="notas" className="block text-sm font-medium text-gray-700">Notas</label>
              <textarea
                id="notas"
                name="notas"
                rows={3}
                value={formData.notas}
                onChange={handleChange}
                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => router.push('/mantenimientos')}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-md mr-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md"
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Mantenimiento'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

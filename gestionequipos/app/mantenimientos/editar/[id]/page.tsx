// gestionequipos/app/mantenimientos/editar/[id]/page.tsx
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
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

interface MantenimientoData {
  equipo: number | string;
  usuario_asignado: number | string;
  fecha_inicio: string;
  fecha_finalizacion: string | null;
  estado_mantenimiento: string;
  tipo_mantenimiento: string;
  notas: string;
  sede: number | string;
}

function EditMantenimientoForm() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const searchParams = useSearchParams();
  const isViewMode = searchParams.get('view') === 'true';

  const { user, token, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { sedeActiva } = useSede();

  const [formData, setFormData] = useState<MantenimientoData>({
    equipo: '',
    usuario_asignado: '',
    fecha_inicio: '',
    fecha_finalizacion: '',
    estado_mantenimiento: 'pendiente',
    tipo_mantenimiento: 'preventivo',
    notas: '',
    sede: '',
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
      setError('Por favor, selecciona una sede para gestionar mantenimientos.');
      setLoading(false);
      return;
    }

    const fetchMantenimientoData = async () => {
      try {
        const headers = { 'Authorization': `Token ${token}` };

        const [equiposRes, usuariosRes, mantenimientoRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${user?.is_superuser ? '' : `?sede_id=${sedeActiva?.id}`}`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/mantenimientos/${id}/`, { headers })
        ]);

        if (!equiposRes.ok) throw new Error('Error al cargar equipos.');
        if (!usuariosRes.ok) throw new Error('Error al cargar usuarios.');
        if (!mantenimientoRes.ok) throw new Error('Error al cargar los datos del mantenimiento.');

        const equiposData = await equiposRes.json();
        const usuariosData = await usuariosRes.json();
        const mantenimientoData = await mantenimientoRes.json();

        setEquipos(equiposData);
        setUsuarios(usuariosData);
        setFormData({
          equipo: mantenimientoData.equipo,
          usuario_asignado: mantenimientoData.usuario_asignado,
          fecha_inicio: mantenimientoData.fecha_inicio.split('T')[0], // Format date
          fecha_finalizacion: mantenimientoData.fecha_finalizacion ? mantenimientoData.fecha_finalizacion.split('T')[0] : null, // Format date
          estado_mantenimiento: mantenimientoData.estado_mantenimiento,
          tipo_mantenimiento: mantenimientoData.tipo_mantenimiento,
          notas: mantenimientoData.notas,
          sede: mantenimientoData.sede,
        });

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMantenimientoData();
    }
  }, [isAuthenticated, isAuthLoading, router, token, sedeActiva, user, id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/mantenimientos/${id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al actualizar el mantenimiento.');
      }

      setSuccessMessage('Mantenimiento actualizado exitosamente.');
      setTimeout(() => router.push('/mantenimientos'), 2000);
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
        <h1 className="text-3xl font-black text-gray-800">
          {isViewMode ? 'Detalles del Mantenimiento' : 'Editar Mantenimiento'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isViewMode ? 'Visualiza los datos del mantenimiento.' : 'Modifica los datos del mantenimiento seleccionado.'}
        </p>
      </div>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Éxito:</strong>
          <span className="block sm:inline"> {successMessage}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow-md">
        <form onSubmit={handleSubmit}>
          <fieldset disabled={isViewMode}>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Información General</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="equipo" className="block text-sm font-medium text-gray-700">Equipo</label>
                <select
                  id="equipo"
                  name="equipo"
                  value={formData.equipo}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md bg-gray-100"
                  required
                  disabled // El equipo no debería cambiarse nunca en la edición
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
                  value={formData.fecha_finalizacion || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="estado_mantenimiento" className="block text-sm font-medium text-gray-700">Estado</label>
                <select
                  id="estado_mantenimiento"
                  name="estado_mantenimiento"
                  value={formData.estado_mantenimiento}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="En proceso">En proceso</option>
                  <option value="Finalizado">Finalizado</option>
                </select>
              </div>
              <div>
                <label htmlFor="tipo_mantenimiento" className="block text-sm font-medium text-gray-700">Tipo</label>
                <select
                  id="tipo_mantenimiento"
                  name="tipo_mantenimiento"
                  value={formData.tipo_mantenimiento}
                  onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-.sm rounded-md"
                >
                  <option value="Preventivo">Preventivo</option>
                  <option value="Correctivo">Correctivo</option>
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
          </fieldset>

          <div className="flex justify-end mt-6">
            {isViewMode ? (
              <button
                type="button"
                onClick={() => router.push('/mantenimientos/historial')}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-md"
              >
                Volver al Historial
              </button>
            ) : (
              <>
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
                  {loading ? 'Actualizando...' : 'Actualizar Mantenimiento'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default function EditarMantenimientoPage() {
  return (
    <Suspense fallback={<Layout><p>Cargando...</p></Layout>}>
      <EditMantenimientoForm />
    </Suspense>
  );
}

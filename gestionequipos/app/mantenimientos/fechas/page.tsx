// app/mantenimientos/fechas/page.tsx
"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useSede } from '@/app/context/SedeContext';
import { Layout } from '@/components/Layout';


// --- 1. Definición de Tipos ---
interface Equipo {
  id: number;
  nombre: string;
  serial: string;
  fecha_ultimo_mantenimiento: string | null;
  fecha_proximo_mantenimiento: string | null;
}

const FechasMantenimientoPage = () => {
  const { token, user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { sedeActiva, isLoading: sedeLoading } = useSede();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modified, setModified] = useState<Record<number, boolean>>({});

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // --- 2. Carga de Datos ---
  useEffect(() => {
    if (authLoading || sedeLoading) {
      setLoading(true);
      return;
    }
    if (!isAuthenticated) {
      setError("Acceso no autorizado. Por favor, inicie sesión.");
      setLoading(false);
      return;
    }

    if (!sedeActiva && !user?.is_superuser) {
      setEquipos([]);
      setLoading(false);
      return;
    }

    const fetchEquipos = async () => {
      setLoading(true);
      setError(null);
      
      const url = new URL(`${API_URL}/api/equipos/`);
      if (sedeActiva) {
        url.searchParams.append('sede', String(sedeActiva.id));
      }

      try {
        const response = await fetch(url.toString(), {
          headers: {
            'Authorization': `Token ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Error ${response.status}: No se pudieron obtener los equipos.`);
        }

        const data = await response.json();
        setEquipos(data.results || data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEquipos();
  }, [token, user, isAuthenticated, authLoading, sedeActiva, sedeLoading, API_URL]);

  // --- 3. Manejo de Cambios y Guardado ---
  const handleDateChange = (id: number, field: 'fecha_ultimo_mantenimiento' | 'fecha_proximo_mantenimiento', value: string) => {
    setEquipos(prev =>
      prev.map(equipo =>
        equipo.id === id ? { ...equipo, [field]: value } : equipo
      )
    );
    setModified(prev => ({ ...prev, [id]: true }));
  };

  const handleSave = async (id: number) => {
    const equipoToSave = equipos.find(e => e.id === id);
    if (!equipoToSave) return;

    try {
      const response = await fetch(`${API_URL}/api/equipos/${id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fecha_ultimo_mantenimiento: equipoToSave.fecha_ultimo_mantenimiento || null,
          fecha_proximo_mantenimiento: equipoToSave.fecha_proximo_mantenimiento || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error ${response.status}: No se pudo actualizar el equipo. ${JSON.stringify(errorData)}`);
      }

      setModified(prev => ({ ...prev, [id]: false }));
      alert('¡Fechas actualizadas correctamente!');

    } catch (err: any) {
      setError(err.message);
      alert('Error al guardar. Por favor, intente de nuevo.');
    }
  };

  // --- 4. Renderizado del Componente ---
  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-screen">
          <p>Cargando...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return <Layout><div className="text-red-500 text-center mt-10">{error}</div></Layout>;
  }

  return (
    <Layout>
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Fechas de Mantenimiento</h1>
      <p className="text-gray-600 mb-6">
        {sedeActiva 
          ? `Equipos para la sede: ${sedeActiva.nombre}. Aquí puedes editar las fechas de mantenimiento.`
          : 'Todos los equipos (Vista de Superusuario).'}
      </p>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="px-5 py-3">Equipo</th>
                <th className="px-5 py-3">Serial</th>
                <th className="px-5 py-3">Último Mantenimiento</th>
                <th className="px-5 py-3">Próximo Mantenimiento</th>
                <th className="px-5 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {equipos.length > 0 ? equipos.map((equipo) => (
                <tr key={equipo.id} className="border-b border-gray-200">
                  <td className="px-5 py-5 text-sm">{equipo.nombre}</td>
                  <td className="px-5 py-5 text-sm">{equipo.serial}</td>
                  <td className="px-5 py-5 text-sm">
                    <input
                      type="date"
                      className="form-input w-full border-gray-300 rounded-md shadow-sm"
                      value={equipo.fecha_ultimo_mantenimiento || ''}
                      onChange={(e) => handleDateChange(equipo.id, 'fecha_ultimo_mantenimiento', e.target.value)}
                    />
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <input
                      type="date"
                      className="form-input w-full border-gray-300 rounded-md shadow-sm"
                      value={equipo.fecha_proximo_mantenimiento || ''}
                      onChange={(e) => handleDateChange(equipo.id, 'fecha_proximo_mantenimiento', e.target.value)}
                    />
                  </td>
                  <td className="px-5 py-5 text-sm">
                    <button
                      onClick={() => handleSave(equipo.id)}
                      disabled={!modified[equipo.id]}
                      className={`px-4 py-2 font-semibold text-white rounded-lg shadow-md transition-colors duration-200 ${
                        modified[equipo.id]
                          ? 'bg-blue-500 hover:bg-blue-600'
                          : 'bg-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Guardar
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-500">
                    No hay equipos para mostrar en la sede actual.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default FechasMantenimientoPage;

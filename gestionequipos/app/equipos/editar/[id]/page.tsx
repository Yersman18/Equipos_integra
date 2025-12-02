'use client';

import { useState, useEffect, FormEvent, useRef } from 'react';
import { Layout } from '@/components/Layout';
import { useRouter, useParams } from 'next/navigation';
import SignatureCanvas from 'react-signature-canvas';
import { useAuth } from '@/app/context/AuthContext';
import { useSede } from '@/app/context/SedeContext';

// --- 1. Definición de Tipos (similar a la página de registro) ---
interface Sede {
  id: number;
  nombre: string;
}

interface Usuario {
  id: number;
  username: string;
}

const ESTADO_TECNICO_CHOICES = [
  'Nuevo', 'Funcional', 'Con fallas', 'Dañado', 'Desguazado', 'En reparación'
];

export default function EditarEquipoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  // --- Hooks de Contexto ---
  const { token, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { sedesPermitidas } = useSede();

  // --- Estados del formulario (similar a la página de registro) ---
  const [nombre, setNombre] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [serial, setSerial] = useState('');
  const [ram, setRam] = useState('');
  const [rom, setRom] = useState('');
  const [sedeId, setSedeId] = useState<number | ''>('');
  const [estadoTecnico, setEstadoTecnico] = useState('Nuevo');
  const [notas, setNotas] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // --- Efecto para cargar los datos del equipo a editar ---
  useEffect(() => {
    if (isAuthLoading || isSedeLoading) return; // Esperar a que la autenticación y las sedes carguen
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!id || !token || sedesPermitidas.length === 0) return; // Asegurarse de que las sedes estén disponibles

    const fetchEquipoData = async () => {
      setIsDataLoading(true);
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${id}/`, {
          headers: { 'Authorization': `Token ${token}` },
        });

        if (!response.ok) {
          throw new Error('No se pudieron cargar los datos del equipo.');
        }

        const data = await response.json();
        
        // --- Llenar el estado del formulario con los datos cargados ---
        setNombre(data.nombre || '');
        setMarca(data.marca || '');
        setModelo(data.modelo || '');
        setSerial(data.serial || '');
        setRam(data.ram || '');
        setRom(data.rom || '');
        setSedeId(data.sede || ''); // This is where `data.sede` is set
        setEstadoTecnico(data.estado_tecnico || 'Funcional');
        setNotas(data.notas || '');

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchEquipoData();
  }, [id, isAuthenticated, isAuthLoading, router, token, isSedeLoading, sedesPermitidas]);


  // --- Lógica para enviar el formulario ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const equipoData = {
      nombre,
      marca,
      modelo,
      serial,
      ram,
      rom,
      sede: sedeId,
      estado_tecnico: estadoTecnico,
      notas,
    };

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${id}/`, {
        method: 'PUT', // Usamos PUT para actualizar el recurso completo
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify(equipoData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = Object.entries(errorData).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`).join('; ');
        throw new Error(errorMessage || 'Ocurrió un error al actualizar el equipo.');
      }

      router.push('/equipos');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Renderizado ---
  if (isDataLoading || isAuthLoading) {
    return (
        <Layout>
            <p className="text-center text-gray-500">Cargando datos del equipo...</p>
        </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Editar Equipo</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset className="border p-4 rounded-lg">
            <legend className="text-lg font-semibold text-gray-700 px-2">Descripción del Equipo</legend>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
              <div>
                <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre del Equipo</label>
                <input type="text" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="marca" className="block text-sm font-medium text-gray-700">Marca</label>
                <input type="text" id="marca" value={marca} onChange={(e) => setMarca(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="modelo" className="block text-sm font-medium text-gray-700">Modelo</label>
                <input type="text" id="modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="serial" className="block text-sm font-medium text-gray-700">Serial</label>
                <input type="text" id="serial" value={serial} onChange={(e) => setSerial(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="ram" className="block text-sm font-medium text-gray-700">RAM</label>
                <input type="text" id="ram" value={ram} onChange={(e) => setRam(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="rom" className="block text-sm font-medium text-gray-700">Almacenamiento (ROM)</label>
                <input type="text" id="rom" value={rom} onChange={(e) => setRom(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/>
              </div>
              <div>
                <label htmlFor="sede" className="block text-sm font-medium text-gray-700">Sede</label>
                <select id="sede" value={sedeId} onChange={(e) => setSedeId(Number(e.target.value))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900">
                  <option value="" disabled>Seleccione una sede</option>
                  {sedesPermitidas.map((s: Sede) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="estadoTecnico" className="block text-sm font-medium text-gray-700">Estado Técnico</label>
                <select id="estadoTecnico" value={estadoTecnico} onChange={(e) => setEstadoTecnico(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900">
                  {ESTADO_TECNICO_CHOICES.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>
          </fieldset>

          <div>
            <label htmlFor="notas" className="block text-sm font-medium text-gray-700">Notas Internas (TI)</label>
            <textarea id="notas" value={notas} onChange={(e) => setNotas(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"></textarea>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm">
              <p><span className="font-bold">Error:</span> {error}</p>
            </div>
          )}

          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button type="button" onClick={() => router.back()} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg transition-colors">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-400">
              {isLoading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
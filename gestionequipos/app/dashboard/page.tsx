'use client';

import { useEffect, useState } from 'react';
import {Layout} from '@/components/Layout';
import { useRouter } from 'next/navigation';

interface StatItem {
  [key: string]: string | number;
  count: number;
}

interface Totals {
  equipos: number;
  perifericos: number;
  mantenimientos_pendientes: number;
}

interface DashboardStats {
  equipos_por_estado_tecnico: StatItem[];
  equipos_por_disponibilidad: StatItem[];
  perifericos_por_disponibilidad: StatItem[];
  licencias_por_estado: StatItem[];
  totales: Totals;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchStats = async () => {
      try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/dashboard/stats/`;
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Token ${token}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          try {
            const errorData = JSON.parse(errorText);
            throw new Error(errorData.detail || `Error del servidor (${response.status}).`);
          } catch (jsonError) {
            throw new Error(`Error del servidor (${response.status}). Detalles: ${errorText || 'Error desconocido.'}`);
          }
        }

        const data: DashboardStats = await response.json();
        setStats(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600 font-semibold text-lg">Cargando Dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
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

  // Calcular valores reales del API
  const equiposActivos = stats?.equipos_por_estado_tecnico.find(
    (item) => item.estado_tecnico === 'Funcional'
  )?.count || 0;

  const equiposDisponibles = stats?.equipos_por_disponibilidad.find(
    (item) => item.estado_disponibilidad === 'Disponible'
  )?.count || 0;

  const equiposDesguazados = stats?.equipos_por_estado_tecnico.find(
    (item) => item.estado_tecnico === 'Desguazado'
  )?.count || 0;

  const equiposEnMantenimiento = stats?.equipos_por_disponibilidad.find(
    (item) => item.estado_disponibilidad === 'En mantenimiento'
  )?.count || 0;

  const mantenimientosPendientes = stats?.totales.mantenimientos_pendientes || 0;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        
        {/* Grid principal - Layout mejorado */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Columna izquierda - 2 tarjetas */}
          <div className="space-y-6">
            {/* Card: Mantenimientos próximos */}
            <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-br from-green-400 to-green-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full p-3">
                    <span className="text-4xl">⚙️</span>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-black text-white drop-shadow-lg">
                      {mantenimientosPendientes}
                    </div>
                  </div>
                </div>
                <h3 className="text-white font-bold text-lg">Mantenimientos próximos</h3>
                <p className="text-white/80 text-sm mt-1">Equipos pendientes de revisión</p>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-3">
                <span className="text-green-700 text-xs font-semibold">📅 Programados</span>
              </div>
            </div>

            {/* Card: Equipos activos */}
            <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-br from-blue-400 to-blue-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full p-3">
                    <span className="text-4xl">💻</span>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-black text-white drop-shadow-lg">
                      {equiposActivos}
                    </div>
                  </div>
                </div>
                <h3 className="text-white font-bold text-lg">Equipos activos</h3>
                <p className="text-white/80 text-sm mt-1">En operación actualmente</p>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-3">
                <span className="text-blue-700 text-xs font-semibold">✓ Funcionales</span>
              </div>
            </div>
          </div>

          {/* Columna central - 2 tarjetas */}
          <div className="space-y-6">
            {/* Card: Equipos disponibles */}
            <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-br from-emerald-400 to-emerald-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full p-3">
                    <span className="text-4xl">✅</span>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-black text-white drop-shadow-lg">
                      {equiposDisponibles}
                    </div>
                  </div>
                </div>
                <h3 className="text-white font-bold text-lg">Equipos disponibles</h3>
                <p className="text-white/80 text-sm mt-1">Listos para asignar</p>
              </div>
              <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 px-6 py-3">
                <span className="text-emerald-700 text-xs font-semibold">📦 En stock</span>
              </div>
            </div>

            {/* Card: Equipos desguazados */}
            <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-br from-gray-400 to-gray-500 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-white/30 backdrop-blur-sm rounded-full p-3">
                    <span className="text-4xl">🗑️</span>
                  </div>
                  <div className="text-right">
                    <div className="text-5xl font-black text-white drop-shadow-lg">
                      {equiposDesguazados}
                    </div>
                  </div>
                </div>
                <h3 className="text-white font-bold text-lg">Equipos desguazados</h3>
                <p className="text-white/80 text-sm mt-1">Dados de baja</p>
              </div>
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3">
                <span className="text-gray-700 text-xs font-semibold">🚫 Fuera de servicio</span>
              </div>
            </div>
          </div>

          {/* Columna derecha - Card destacada grande */}
          <div className="lg:row-span-2">
            <div className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border-2 border-orange-200 h-full">
              <div className="bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 p-8 h-full flex flex-col justify-between">
                <div>
                  <div className="bg-white/30 backdrop-blur-sm rounded-full p-4 w-fit mb-6">
                    <span className="text-6xl">🔧</span>
                  </div>
                  <h3 className="text-white font-black text-2xl mb-3">Equipos en mantenimiento</h3>
                  <p className="text-white/90 text-base mb-6">Actualmente en proceso de reparación o revisión técnica</p>
                </div>
                
                <div className="text-center">
                  <div className="text-8xl font-black text-white drop-shadow-2xl mb-4">
                    {equiposEnMantenimiento}
                  </div>
                  <div className="bg-white/20 backdrop-blur-md rounded-full px-6 py-3 inline-block">
                    <span className="text-white font-bold text-sm">🛠️ En servicio técnico</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Resumen rápido */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-gray-800 font-bold text-lg mb-4 flex items-center">
            <span className="text-2xl mr-2">📊</span>
            Resumen General
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
              <div className="text-3xl font-bold text-green-600">{stats?.totales.equipos || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Total Equipos</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
              <div className="text-3xl font-bold text-blue-600">{stats?.totales.perifericos || 0}</div>
              <div className="text-sm text-gray-600 mt-1">Periféricos</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">
                {stats?.licencias_por_estado.reduce((acc, item) => acc + item.count, 0) || 0}
              </div>
              <div className="text-sm text-gray-600 mt-1">Licencias</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
              <div className="text-3xl font-bold text-orange-600">{mantenimientosPendientes}</div>
              <div className="text-sm text-gray-600 mt-1">Mantenimientos</div>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
}
'use client';

import { useState, useEffect, FormEvent, useRef } from 'react';
import { Layout } from '@/components/Layout';
import { useRouter } from 'next/navigation';
import SignatureCanvas from 'react-signature-canvas';
import { useAuth } from '../../context/AuthContext'
import { useSede} from '../../context/SedeContext'
 
interface Sede {
  id: number;
  nombre: string;
}

interface Usuario {
  id: number;
  username: string;
  cargo?: string;
  area?: string;
}

const ESTADO_TECNICO_CHOICES = [
  'Nuevo', 'Funcional', 'Con fallas', 'Dañado', 'Desguazado', 'En reparación'
];

const ESTADO_DISPONIBILIDAD_CHOICES = [
  'Disponible', 'Asignado', 'Reservado', 'No disponible por daño', 'No disponible por mantenimiento'
];

export default function RegistrarEquipoPage() {
  const router = useRouter();
  const { token, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { sedeActiva, sedesPermitidas, isLoading: isSedeLoading } = useSede();

  const [nombre, setNombre] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [serial, setSerial] = useState('');
  const [ram, setRam] = useState('');
  const [rom, setRom] = useState('');
  const [sedeId, setSedeId] = useState<number | ''>('');
  const [usuarioAsignadoId, setUsuarioAsignadoId] = useState<number | ''>('');
  const [cargoUsuario, setCargoUsuario] = useState('');
  const [areaUsuario, setAreaUsuario] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [fechaRecibido, setFechaRecibido] = useState('');
  const [horaRecibido, setHoraRecibido] = useState('');
  const [nombreJefe, setNombreJefe] = useState('');
  const [cargoJefe, setCargoJefe] = useState('');
  const [estadoTecnico, setEstadoTecnico] = useState('Nuevo');
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [notas, setNotas] = useState('');
  const [observacionesUsuario, setObservacionesUsuario] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrandoAsignacion, setMostrandoAsignacion] = useState(false);

  const sigCanvasUsuario = useRef<SignatureCanvas>(null);
  const sigCanvasJefe = useRef<SignatureCanvas>(null);
  const sigCanvasCompromiso = useRef<SignatureCanvas>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (sedeActiva) {
      setSedeId(sedeActiva.id);
    }

    const fetchData = async () => {
      try {
        const usuariosRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/`, { headers: { 'Authorization': `Token ${token}` } });
        if (!usuariosRes.ok) {
          throw new Error('No se pudieron cargar los datos para el formulario.');
        }
        const usuariosData = await usuariosRes.json();
        setUsuarios(usuariosData);
      } catch (err: any) {
        setError(err.message);
      }
    };

    fetchData();
  }, [router, isAuthenticated, isAuthLoading, sedeActiva, token]);

  useEffect(() => {
    if (usuarioAsignadoId) {
      const selectedUser = usuarios.find(u => u.id === usuarioAsignadoId);
      if (selectedUser) {
        setCargoUsuario(selectedUser.cargo || '');
        setAreaUsuario(selectedUser.area || '');
      }
    } else {
      setCargoUsuario('');
      setAreaUsuario('');
    }
  }, [usuarioAsignadoId, usuarios]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const esAsignado = usuarioAsignadoId && mostrandoAsignacion;
    const nuevaDisponibilidad = esAsignado ? 'Asignado' : 'Disponible';

    let equipoData: any = {
      nombre,
      marca,
      modelo,
      serial,
      ram,
      rom,
      sede: sedeId,
      estado_tecnico: estadoTecnico,
      estado_disponibilidad: nuevaDisponibilidad,
      notas,
    };

    if (esAsignado) {
      const fechaRecibidoCompleta = fechaRecibido && horaRecibido ? `${fechaRecibido}T${horaRecibido}` : null;
      equipoData = {
        ...equipoData,
        usuario_asignado: usuarioAsignadoId,
        fecha_entrega_a_colaborador: fechaEntrega || null,
        fecha_recibido_satisfaccion: fechaRecibidoCompleta,
        nombre_jefe: nombreJefe,
        cargo_jefe: cargoJefe,
        observaciones_usuario: observacionesUsuario,
        firma_recibido_usuario: sigCanvasUsuario.current?.isEmpty() ? undefined : sigCanvasUsuario.current?.toDataURL(),
        firma_recibido_jefe: sigCanvasJefe.current?.isEmpty() ? undefined : sigCanvasJefe.current?.toDataURL(),
        firma_compromiso: sigCanvasCompromiso.current?.isEmpty() ? undefined : sigCanvasCompromiso.current?.toDataURL(),
      };
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify(equipoData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = Object.entries(errorData).map(([key, value]) => `${key}: ${value}`).join('; ');
        throw new Error(errorMessage || 'Ocurrió un error al registrar el equipo.');
      }

      if (esAsignado) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/${usuarioAsignadoId}/profile/`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
          body: JSON.stringify({ cargo: cargoUsuario, area: areaUsuario }),
        });
      }

      router.push('/dashboard');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const clearSignature = (canvasRef: React.RefObject<SignatureCanvas | null>) => {
    canvasRef.current?.clear();
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-2">
          <span className="text-4xl mr-3">💻</span>
          <h1 className="text-3xl font-black text-gray-800">Registrar Nuevo Equipo</h1>
        </div>
        <p className="text-gray-600 ml-14">Completa los datos para registrar un equipo en el inventario.</p>
      </div>

      {/* Mensaje de error */}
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
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <span className="text-3xl mr-3">📝</span>
            Formulario de Registro
          </h2>
        </div>

        <div className="p-8">
          <div className="space-y-8" onSubmit={handleSubmit}>
            
            {/* Descripción del Equipo */}
            <div>
              <div className="flex items-center mb-5 pb-3 border-b-2 border-blue-200">
                <span className="text-2xl mr-2">💻</span>
                <h3 className="text-xl font-bold text-gray-800">Descripción del Equipo</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label htmlFor="nombre" className="block text-sm font-bold text-gray-700">
                    📌 Nombre del Equipo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="marca" className="block text-sm font-bold text-gray-700">
                    🏷️ Marca <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="marca"
                    value={marca}
                    onChange={(e) => setMarca(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="modelo" className="block text-sm font-bold text-gray-700">
                    📱 Modelo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="modelo"
                    value={modelo}
                    onChange={(e) => setModelo(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="serial" className="block text-sm font-bold text-gray-700">
                    🔢 Serial <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="serial"
                    value={serial}
                    onChange={(e) => setSerial(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="ram" className="block text-sm font-bold text-gray-700">
                    🧠 RAM
                  </label>
                  <input
                    type="text"
                    id="ram"
                    value={ram}
                    onChange={(e) => setRam(e.target.value)}
                    placeholder="Ej: 8GB"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="rom" className="block text-sm font-bold text-gray-700">
                    💾 Almacenamiento (ROM)
                  </label>
                  <input
                    type="text"
                    id="rom"
                    value={rom}
                    onChange={(e) => setRom(e.target.value)}
                    placeholder="Ej: 256GB SSD"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="sede" className="block text-sm font-bold text-gray-700">
                    📍 Sede <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="sede"
                    value={sedeId}
                    onChange={(e) => setSedeId(Number(e.target.value))}
                    required
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                  >
                    {(sedesPermitidas.length === 0 || sedeId === '') && (
                      <option value="" disabled>
                        {sedesPermitidas.length === 0 ? 'No hay sedes disponibles' : 'Seleccione una sede'}
                      </option>
                    )}
                    {sedesPermitidas.map((s: Sede) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="estadoTecnico" className="block text-sm font-bold text-gray-700">
                    🔧 Estado Técnico
                  </label>
                  <select
                    id="estadoTecnico"
                    value={estadoTecnico}
                    onChange={(e) => setEstadoTecnico(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                  >
                    {ESTADO_TECNICO_CHOICES.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <label htmlFor="notas" className="block text-sm font-bold text-gray-700">
                  📝 Notas Internas (TI)
                </label>
                <textarea
                  id="notas"
                  value={notas}
                  onChange={(e) => setNotas(e.target.value)}
                  rows={3}
                  placeholder="Información adicional del equipo..."
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all resize-none"
                ></textarea>
              </div>
            </div>

            {/* Botón para mostrar asignación */}
            {!mostrandoAsignacion && (
              <div className="text-center border-t-2 border-gray-200 pt-6">
                <button
                  type="button"
                  onClick={() => setMostrandoAsignacion(true)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 mx-auto"
                >
                  <span className="text-xl">👤</span>
                  <span>Asignar a Colaborador</span>
                </button>
              </div>
            )}

            {/* Formulario de Asignación */}
            {mostrandoAsignacion && (
              <div className="space-y-8 border-t-2 border-blue-200 pt-8">
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <h2 className="text-xl font-bold text-blue-800 flex items-center">
                    <span className="text-2xl mr-2">📄</span>
                    Acta de Entrega y Asignación
                  </h2>
                </div>

                {/* A Cargo de */}
                <div>
                  <div className="flex items-center mb-5 pb-3 border-b-2 border-green-200">
                    <span className="text-2xl mr-2">👤</span>
                    <h3 className="text-xl font-bold text-gray-800">A Cargo de</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="usuarioAsignado" className="block text-sm font-bold text-gray-700">
                        👥 Usuario
                      </label>
                      <select
                        id="usuarioAsignado"
                        value={usuarioAsignadoId}
                        onChange={(e) => setUsuarioAsignadoId(Number(e.target.value))}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all bg-white"
                      >
                        <option value="">Sin asignar</option>
                        {usuarios.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="cargoUsuario" className="block text-sm font-bold text-gray-700">
                        💼 Cargo
                      </label>
                      <input
                        type="text"
                        id="cargoUsuario"
                        value={cargoUsuario}
                        onChange={(e) => setCargoUsuario(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="areaUsuario" className="block text-sm font-bold text-gray-700">
                        🏢 Área
                      </label>
                      <input
                        type="text"
                        id="areaUsuario"
                        value={areaUsuario}
                        onChange={(e) => setAreaUsuario(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="fechaEntrega" className="block text-sm font-bold text-gray-700">
                        📅 Fecha Entrega
                      </label>
                      <input
                        type="date"
                        id="fechaEntrega"
                        value={fechaEntrega}
                        onChange={(e) => setFechaEntrega(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Recibido a Satisfacción */}
                <div>
                  <div className="flex items-center mb-5 pb-3 border-b-2 border-purple-200">
                    <span className="text-2xl mr-2">✅</span>
                    <h3 className="text-xl font-bold text-gray-800">Recibido a Satisfacción</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="fechaRecibido" className="block text-sm font-bold text-gray-700">
                          📅 Fecha
                        </label>
                        <input
                          type="date"
                          id="fechaRecibido"
                          value={fechaRecibido}
                          onChange={(e) => setFechaRecibido(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="horaRecibido" className="block text-sm font-bold text-gray-700">
                          ⏰ Hora
                        </label>
                        <input
                          type="time"
                          id="horaRecibido"
                          value={horaRecibido}
                          onChange={(e) => setHoraRecibido(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-gray-700">
                        ✍️ Firma de quien recibe
                      </label>
                      <div className="border-2 border-gray-300 rounded-lg p-2 bg-white">
                        <SignatureCanvas ref={sigCanvasUsuario} canvasProps={{className: 'w-full h-24 border border-gray-200 rounded'}} />
                      </div>
                      <button
                        type="button"
                        onClick={() => clearSignature(sigCanvasUsuario)}
                        className="text-sm text-red-600 hover:text-red-700 font-semibold"
                      >
                        🗑️ Limpiar firma
                      </button>
                    </div>
                  </div>
                </div>

                {/* Datos de Jefe Inmediato */}
                <div>
                  <div className="flex items-center mb-5 pb-3 border-b-2 border-orange-200">
                    <span className="text-2xl mr-2">👔</span>
                    <h3 className="text-xl font-bold text-gray-800">Datos de Jefe Inmediato</h3>
                    <span className="ml-2 text-sm text-gray-500">(Opcional)</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="nombreJefe" className="block text-sm font-bold text-gray-700">
                        📛 Nombre
                      </label>
                      <input
                        type="text"
                        id="nombreJefe"
                        value={nombreJefe}
                        onChange={(e) => setNombreJefe(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="cargoJefe" className="block text-sm font-bold text-gray-700">
                        💼 Cargo
                      </label>
                      <input
                        type="text"
                        id="cargoJefe"
                        value={cargoJefe}
                        onChange={(e) => setCargoJefe(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-sm font-bold text-gray-700">
                        ✍️ Firma del Jefe Inmediato
                      </label>
                      <div className="border-2 border-gray-300 rounded-lg p-2 bg-white">
                        <SignatureCanvas ref={sigCanvasJefe} canvasProps={{className: 'w-full h-24 border border-gray-200 rounded'}} />
                      </div>
                      <button
                        type="button"
                        onClick={() => clearSignature(sigCanvasJefe)}
                        className="text-sm text-red-600 hover:text-red-700 font-semibold"
                      >
                        🗑️ Limpiar firma
                      </button>
                    </div>
                  </div>
                </div>

                {/* Compromiso */}
                <div>
                  <div className="flex items-center mb-5 pb-3 border-b-2 border-red-200">
                    <span className="text-2xl mr-2">📋</span>
                    <h3 className="text-xl font-bold text-gray-800">Compromiso</h3>
                  </div>
                  
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-lg border-l-4 border-orange-400 mb-4">
                    <p className="text-sm text-gray-700 leading-relaxed">
                      Declaro haber recibido el equipo descrito y me comprometo a mantenerlo en buen estado. Notificaré de inmediato al área de TI cualquier falla para su atención. Autorizo el descuento del valor del equipo en caso de daños, pérdidas o uso indebido, y asumo la responsabilidad de aplicar las medidas necesarias para su cuidado y seguridad.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-700">
                      ✍️ Firma de leído y entendido
                    </label>
                    <div className="border-2 border-gray-300 rounded-lg p-2 bg-white">
                      <SignatureCanvas ref={sigCanvasCompromiso} canvasProps={{className: 'w-full h-24 border border-gray-200 rounded'}} />
                    </div>
                    <button
                      type="button"
                      onClick={() => clearSignature(sigCanvasCompromiso)}
                      className="text-sm text-red-600 hover:text-red-700 font-semibold"
                    >
                      🗑️ Limpiar firma
                    </button>
                  </div>
                </div>

                {/* Observaciones */}
                <div className="space-y-2">
                  <label htmlFor="observacionesUsuario" className="block text-sm font-bold text-gray-700">
                    📝 Observaciones del Colaborador
                    <span className="ml-2 text-sm text-gray-500 font-normal">(Opcional)</span>
                  </label>
                  <textarea
                    id="observacionesUsuario"
                    value={observacionesUsuario}
                    onChange={(e) => setObservacionesUsuario(e.target.value)}
                    rows={3}
                    placeholder="Cualquier observación adicional..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all resize-none"
                  ></textarea>
                </div>
              </div>
            )}

            {/* Botones de acción */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t-2 border-gray-200">
              <button
                type="button"
                onClick={() => router.back()}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
              >
                <span>❌</span>
                <span>Cancelar</span>
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? (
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
                    <span>Registrar Equipo</span>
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
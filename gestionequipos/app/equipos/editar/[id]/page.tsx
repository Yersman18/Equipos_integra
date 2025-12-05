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
  cargo?: string;
  area?: string;
}

const ESTADO_TECNICO_CHOICES = [
  'Nuevo', 'Funcional', 'Con fallas', 'Dañado', 'Desguazado', 'En reparación'
];

const ESTADO_DISPONIBILIDAD_CHOICES = [
  'Disponible', 'Asignado', 'Reservado', 'No disponible por daño', 'No disponible por mantenimiento'
];

export default function EditarEquipoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  // --- Hooks de Contexto ---
  const { token, isAuthenticated, user, isLoading: isAuthLoading } = useAuth();
  const { sedesPermitidas, isLoading: isSedeLoading } = useSede();

  // --- Estados del formulario ---
  const [nombre, setNombre] = useState('');
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [serial, setSerial] = useState('');
  const [ram, setRam] = useState('');
  const [rom, setRom] = useState('');
  const [sedeId, setSedeId] = useState<number | ''>('');
  const [estadoTecnico, setEstadoTecnico] = useState('Nuevo');
  const [notas, setNotas] = useState('');
  
  // Lista de usuarios para el selector
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  
  // --- Estados de Asignación ---
  const [usuarioAsignadoId, setUsuarioAsignadoId] = useState<number | ''>('');
  const [cargoUsuario, setCargoUsuario] = useState('');
  const [areaUsuario, setAreaUsuario] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [fechaRecibido, setFechaRecibido] = useState('');
  const [horaRecibido, setHoraRecibido] = useState('');
  const [nombreJefe, setNombreJefe] = useState('');
  const [cargoJefe, setCargoJefe] = useState('');
  const [estadoDisponibilidad, setEstadoDisponibilidad] = useState(''); // Nuevo estado

  // Estado para controlar la visibilidad del formulario de asignación
  const [mostrandoAsignacion, setMostrandoAsignacion] = useState(false);

  const [isInitialLoadOfUserFields, setIsInitialLoadOfUserFields] = useState(true); // Nuevo estado

  // Referencias para las firmas
  const sigCanvasUsuario = useRef<SignatureCanvas>(null);
  const sigCanvasJefe = useRef<SignatureCanvas>(null);
  const sigCanvasCompromiso = useRef<SignatureCanvas>(null);
  
  // --- Estados de Carga y Error ---
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDataLoading, setIsDataLoading] = useState(true); // Carga de datos del equipo
  
  // Estado para las sedes que se mostrarán en el formulario
  const [sedesParaFormulario, setSedesParaFormulario] = useState<Sede[]>([]);
  const [isSedesFormularioLoading, setIsSedesFormularioLoading] = useState(true);

  // Estado para los datos del equipo cargado
  const [equipoData, setEquipoData] = useState<any>(null);

  // --- Efecto para determinar qué sedes mostrar en el formulario ---
  useEffect(() => {
    if (isAuthLoading) return; // Esperar a que el usuario cargue

    const fetchAllSedes = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sedes/`, {
          headers: { 'Authorization': `Token ${token}` },
        });
        if (!response.ok) throw new Error('No se pudieron cargar todas las sedes.');
        const data = await response.json();
        setSedesParaFormulario(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsSedesFormularioLoading(false);
      }
    };

    if (user?.is_superuser) {
      // Si es superusuario, cargar todas las sedes
      setIsSedesFormularioLoading(true);
      fetchAllSedes();
    } else {
      // Si no es superusuario, usar las sedes del contexto
      if (!isSedeLoading) {
        setSedesParaFormulario(sedesPermitidas);
        setIsSedesFormularioLoading(false);
      }
    }
  }, [user, isAuthLoading, token, sedesPermitidas, isSedeLoading]);


  // --- Efecto para cargar los datos del equipo a editar ---
  useEffect(() => {
    // No hacer nada hasta que las dependencias clave estén listas
    if (isAuthLoading || isSedesFormularioLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // Si el array de sedes está vacío, no podemos continuar.
    if (!id || !token || sedesParaFormulario.length === 0) {
      setIsDataLoading(false);
      return;
    }

    const fetchEquipoData = async () => {
      setIsDataLoading(true); // Iniciar carga de datos del equipo
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${id}/`, {
          headers: { 'Authorization': `Token ${token}` },
        });

        if (!response.ok) {
          throw new Error('No se pudieron cargar los datos del equipo.');
        }

        const data = await response.json();
        setEquipoData(data); // Guardar los datos completos del equipo
        console.log('Datos de Equipo recibidos del Backend:', data); // LOG
        
        setNombre(data.nombre || '');
        setMarca(data.marca || '');
        setModelo(data.modelo || '');
        setSerial(data.serial || '');
        setRam(data.ram || '');
        setRom(data.rom || '');
        setSedeId(data.sede || '');
        setEstadoTecnico(data.estado_tecnico || 'Funcional');
        setNotas(data.notas || '');
        setEstadoDisponibilidad(data.estado_disponibilidad || 'Disponible');

        if (data.estado_disponibilidad === 'Asignado' && data.usuario_asignado) {
          setMostrandoAsignacion(true);
          setUsuarioAsignadoId(data.usuario_asignado.id || '');
          setCargoUsuario(data.usuario_asignado.cargo || '');
          setAreaUsuario(data.usuario_asignado.area || '');
          setIsInitialLoadOfUserFields(false); 
          
          if (data.fecha_entrega_a_colaborador) {
            setFechaEntrega(data.fecha_entrega_a_colaborador.split('T')[0]);
          }
          if (data.fecha_recibido_satisfaccion) {
            const [datePart, timePart] = data.fecha_recibido_satisfaccion.split('T');
            setFechaRecibido(datePart);
            if (timePart) {
              setHoraRecibido(timePart.substring(0, 5)); // HH:MM
            }
          }

          setNombreJefe(data.nombre_jefe || '');
          setCargoJefe(data.cargo_jefe || '');
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchEquipoData();
  }, [id, isAuthenticated, isAuthLoading, router, token, isSedesFormularioLoading, sedesParaFormulario]);

  // --- Efecto para cargar las firmas en los canvas ---
  useEffect(() => {
    // Se ejecuta después de que los datos del equipo y los canvas estén listos.
    if (equipoData && !isDataLoading) {
      if (equipoData.firma_recibido_jefe && sigCanvasJefe.current) {
        sigCanvasJefe.current.fromDataURL(equipoData.firma_recibido_jefe);
      }
      if (equipoData.firma_compromiso && sigCanvasCompromiso.current) {
        sigCanvasCompromiso.current.fromDataURL(equipoData.firma_compromiso);
      }
      if (equipoData.firma_recibido_usuario && sigCanvasUsuario.current) {
        sigCanvasUsuario.current.fromDataURL(equipoData.firma_recibido_usuario);
      }
    }
  }, [equipoData, isDataLoading]);

  // --- Efecto para cargar datos de Usuarios ---
  useEffect(() => {
    if (isAuthLoading) return; // Esperar a que el usuario cargue

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const fetchUsuarios = async () => {
      try {
        const usuariosRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/`, { headers: { 'Authorization': `Token ${token}` } });

        if (!usuariosRes.ok) {
          throw new Error('No se pudieron cargar los usuarios.');
        }

        const usuariosData = await usuariosRes.json();
        setUsuarios(usuariosData);

      } catch (err: any) {
        setError(err.message);
      }
    };

    fetchUsuarios();
  }, [router, isAuthenticated, isAuthLoading, token]);

  // --- Efecto para auto-rellenar Cargo y Área ---
  useEffect(() => {
    // Si es la carga inicial de los datos de usuario asignado, no sobrescribir
    if (isInitialLoadOfUserFields) {
      return;
    }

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
  }, [usuarioAsignadoId, usuarios, isInitialLoadOfUserFields]);


  // --- Lógica para enviar el formulario ---
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const esAsignado = usuarioAsignadoId && mostrandoAsignacion;
    const nuevaDisponibilidad = esAsignado ? 'Asignado' : 'Disponible';

    // Objeto base con los datos que siempre se envían
    let equipoData: any = {
      nombre,
      marca,
      modelo,
      serial,
      ram,
      rom,
      sede: sedeId,
      estado_tecnico: estadoTecnico,
      notas, // El estado 'notas' unificado se incluye siempre
      estado_disponibilidad: nuevaDisponibilidad,
    };
    
    // Si es una asignación, añadir los campos específicos de la asignación
    if (esAsignado) {
      const fechaRecibidoCompleta = fechaRecibido && horaRecibido ? `${fechaRecibido}T${horaRecibido}` : null;
      equipoData = {
        ...equipoData,
        usuario_asignado_id: usuarioAsignadoId,
        fecha_entrega_a_colaborador: fechaEntrega || null,
        fecha_recibido_satisfaccion: fechaRecibidoCompleta,
        nombre_jefe: nombreJefe,
        cargo_jefe: cargoJefe,
        firma_recibido_jefe: sigCanvasJefe.current?.isEmpty() ? undefined : sigCanvasJefe.current?.toDataURL(),
        firma_compromiso: sigCanvasCompromiso.current?.isEmpty() ? undefined : sigCanvasCompromiso.current?.toDataURL(),
        firma_recibido_usuario: sigCanvasUsuario.current?.isEmpty() ? undefined : sigCanvasUsuario.current?.toDataURL(),
      };
    }

    // Depuración: Muestra el payload final en la consola del navegador
    console.log("DEBUG: Payload final a enviar:", equipoData);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/equipos/${id}/`, {
        method: 'PATCH',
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

  const clearSignature = (canvasRef: React.RefObject<SignatureCanvas | null>) => {
    canvasRef.current?.clear();
  };

  // --- Renderizado ---
  if (isDataLoading || isAuthLoading || isSedesFormularioLoading) {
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
                  {sedesParaFormulario.map((s: Sede) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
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

          {/* --- BOTÓN PARA MOSTRAR FORMULARIO DE ASIGNACIÓN --- */}
          {!mostrandoAsignacion && (
            <div className="text-center border-t pt-6">
              <button type="button" onClick={() => setMostrandoAsignacion(true)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                Asignar a Colaborador
              </button>
            </div>
          )}

          {/* --- FORMULARIO DE ASIGNACIÓN (CONDICIONAL) --- */}
          {mostrandoAsignacion && (
            <div className="space-y-6 border-t-2 border-gray-200 pt-6">
              <h2 className="text-xl font-semibold text-gray-700">Acta de Entrega y Asignación</h2>
              
              {/* --- SECCIÓN: A Cargo de --- */}
              <fieldset className="border p-4 rounded-lg"><legend className="text-lg font-semibold text-gray-700 px-2">A Cargo de</legend><div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2"><div><label htmlFor="usuarioAsignado" className="block text-sm font-medium text-gray-700">Usuario</label><select id="usuarioAsignado" value={usuarioAsignadoId} onChange={(e) => setUsuarioAsignadoId(Number(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"><option value="">Sin asignar</option>{usuarios.map(u => <option key={u.id} value={u.id}>{u.username}</option>)}</select></div><div><label htmlFor="cargoUsuario" className="block text-sm font-medium text-gray-700">Cargo</label><input type="text" id="cargoUsuario" value={cargoUsuario} onChange={(e) => setCargoUsuario(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div><div><label htmlFor="areaUsuario" className="block text-sm font-medium text-gray-700">Área</label><input type="text" id="areaUsuario" value={areaUsuario} onChange={(e) => setAreaUsuario(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div><div><label htmlFor="fechaEntrega" className="block text-sm font-medium text-gray-700">Fecha Entrega</label><input type="date" id="fechaEntrega" value={fechaEntrega} onChange={(e) => setFechaEntrega(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div></div></fieldset>

              {/* --- SECCIÓN: Recibido a Satisfacción --- */}
              <fieldset className="border p-4 rounded-lg"><legend className="text-lg font-semibold text-gray-700 px-2">Recibido a Satisfacción</legend><div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2"><div className="grid grid-cols-2 gap-4"><div><label htmlFor="fechaRecibido" className="block text-sm font-medium text-gray-700">Fecha</label><input type="date" id="fechaRecibido" value={fechaRecibido} onChange={(e) => setFechaRecibido(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div><div><label htmlFor="horaRecibido" className="block text-sm font-medium text-gray-700">Hora</label><input type="time" id="horaRecibido" value={horaRecibido} onChange={(e) => setHoraRecibido(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div></div><div><label className="block text-sm font-medium text-gray-700">Firma de quien recibe</label><div className="mt-1 border border-gray-300 rounded-md"><SignatureCanvas ref={sigCanvasUsuario} canvasProps={{className: 'w-full h-24'}} /></div><button type="button" onClick={() => clearSignature(sigCanvasUsuario)} className="text-xs text-blue-600 hover:text-blue-800 mt-1">Limpiar</button></div></div></fieldset>

              {/* --- SECCIÓN: Datos de Jefe Inmediato --- */}
              <fieldset className="border p-4 rounded-lg"><legend className="text-lg font-semibold text-gray-700 px-2">Datos de Jefe Inmediato (Opcional)</legend><div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2"><div><label htmlFor="nombreJefe" className="block text-sm font-medium text-gray-700">Nombre</label><input type="text" id="nombreJefe" value={nombreJefe} onChange={(e) => setNombreJefe(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div><div><label htmlFor="cargoJefe" className="block text-sm font-medium text-gray-700">Cargo</label><input type="text" id="cargoJefe" value={cargoJefe} onChange={(e) => setCargoJefe(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"/></div><div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700">Firma del Jefe Inmediato</label><div className="mt-1 border border-gray-300 rounded-md"><SignatureCanvas ref={sigCanvasJefe} canvasProps={{className: 'w-full h-24'}} /></div><button type="button" onClick={() => clearSignature(sigCanvasJefe)} className="text-xs text-blue-600 hover:text-blue-800 mt-1">Limpiar</button></div></div></fieldset>

              {/* --- SECCIÓN: Compromiso --- */}
              <fieldset className="border p-4 rounded-lg"><legend className="text-lg font-semibold text-gray-700 px-2">Compromiso</legend><p className="text-sm text-gray-600 mt-2 p-2 bg-gray-50 rounded-md">Declaro haber recibido el equipo descrito y me comprometo a mantenerlo en buen estado. Notificaré de inmediato al área de TI cualquier falla para su atención. Autorizo el descuento del valor del equipo en caso de daños, pérdidas o uso indebido, y asumo la responsabilidad de aplicar las medidas necesarias para su cuidado y seguridad.</p><div className="mt-4"><label className="block text-sm font-medium text-gray-700">Firma de leído y entendido</label><div className="mt-1 border border-gray-300 rounded-md"><SignatureCanvas ref={sigCanvasCompromiso} canvasProps={{className: 'w-full h-24'}} /></div><button type="button" onClick={() => clearSignature(sigCanvasCompromiso)} className="text-xs text-blue-600 hover:text-blue-800 mt-1">Limpiar</button></div></fieldset>

              {/* --- SECCIÓN: Observaciones --- */}
              <div>
                <label htmlFor="observacionesUsuario" className="block text-sm font-medium text-gray-700">Observaciones del Colaborador (Opcional)</label>
                <textarea id="observacionesUsuario" value={notas} onChange={(e) => setNotas(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 text-gray-900"></textarea>
              </div>
            </div>
          )}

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
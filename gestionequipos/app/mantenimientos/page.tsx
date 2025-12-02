import React from 'react';

const MantenimientosPage: React.FC = () => {
  return (
    <div className="container mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestión de Mantenimientos</h1>
      
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Mantenimientos Actuales</h2>
        <p className="text-gray-600">Aquí se mostrará una tabla resumida con los mantenimientos actuales de todos los equipos.</p>
        {/* Placeholder para la tabla de mantenimientos actuales */}
        <div className="bg-gray-100 p-4 rounded-md mt-4">
          <p className="text-gray-500">Tabla de Mantenimientos (próximamente)</p>
          {/* Ejemplo de estructura de tabla */}
          <table className="min-w-full bg-white mt-2">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Usuario asignado</th>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Marca</th>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Estado</th>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tipo</th>
                <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acción</th>
              </tr>
            </thead>
            <tbody>
              {/* Filas de datos aquí */}
              <tr>
                <td className="py-2 px-4 border-b border-gray-200">1</td>
                <td className="py-2 px-4 border-b border-gray-200">Juan Pérez</td>
                <td className="py-2 px-4 border-b border-gray-200">Dell</td>
                <td className="py-2 px-4 border-b border-gray-200">En proceso</td>
                <td className="py-2 px-4 border-b border-gray-200">Preventivo</td>
                <td className="py-2 px-4 border-b border-gray-200">Ver/Editar</td>
              </tr>
              {/* Más filas */}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Secciones Detalladas</h2>
        <p className="text-gray-600">Puedes acceder a las secciones detalladas de historial y fechas de mantenimiento desde el menú lateral.</p>
        <ul className="list-disc list-inside text-gray-600 mt-2">
          <li><strong>Historial de Mantenimiento:</strong> Registros de todos los mantenimientos ya realizados.</li>
          <li><strong>Fechas (Ciclo de Mantenimiento):</strong> Tabla que muestra el ciclo de mantenimiento de cada equipo (último, próximo, estado).</li>
        </ul>
      </div>

      {/* Aquí se pueden añadir más componentes o lógica para la gestión general de mantenimientos */}
    </div>
  );
};

export default MantenimientosPage;

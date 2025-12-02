import React from 'react';

const HistorialMantenimientosPage: React.FC = () => {
  return (
    <div className="container mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Historial de Mantenimientos</h1>
      
      <p className="text-gray-600 mb-4">Aquí se mostrará un registro de todos los mantenimientos ya realizados.</p>

      {/* Placeholder para la tabla de historial de mantenimientos */}
      <div className="bg-gray-100 p-4 rounded-md mt-4">
        <p className="text-gray-500">Tabla de Historial de Mantenimientos (próximamente)</p>
        {/* Ejemplo de estructura de tabla */}
        <table className="min-w-full bg-white mt-2">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Serial del equipo</th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fecha de inicio</th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fecha de finalización</th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tipo</th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acción</th>
            </tr>
          </thead>
          <tbody>
            {/* Filas de datos aquí */}
            <tr>
              <td className="py-2 px-4 border-b border-gray-200">101</td>
              <td className="py-2 px-4 border-b border-gray-200">SN-XYZ-123</td>
              <td className="py-2 px-4 border-b border-gray-200">2023-01-15</td>
              <td className="py-2 px-4 border-b border-gray-200">2023-01-16</td>
              <td className="py-2 px-4 border-b border-gray-200">Preventivo</td>
              <td className="py-2 px-4 border-b border-gray-200">Ver</td>
            </tr>
            {/* Más filas */}
          </tbody>
        </table>
        <p className="text-sm text-gray-500 mt-2">Nota: No se puede editar un mantenimiento ya finalizado (solo visualizar).</p>
      </div>
    </div>
  );
};

export default HistorialMantenimientosPage;

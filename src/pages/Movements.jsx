import { useState } from 'react';
import { useAssetStore } from '../store/useAssetStore';
import { ArrowRightLeft, Trash2, Plus } from 'lucide-react';

export default function Movements() {
  const assets = useAssetStore((state) => state.assets);
  const movements = useAssetStore((state) => state.movements);
  const addMovement = useAssetStore((state) => state.addMovement);
  const updateAsset = useAssetStore((state) => state.updateAsset);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    assetId: '',
    type: 'Transferencia',
    date: new Date().toISOString().split('T')[0],
    reason: '',
    newLocation: '',
    authorizedBy: ''
  });

  const [error, setError] = useState('');

  const activeAssets = assets.filter(a => a.status !== 'Desincorporado');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.assetId || !formData.date || !formData.reason || !formData.authorizedBy) {
      setError('Complete todos los campos obligatorios.');
      return;
    }

    if (formData.type === 'Transferencia' && !formData.newLocation) {
      setError('Debe especificar la nueva ubicación para la transferencia.');
      return;
    }

    const selectedAsset = assets.find(a => a.id === formData.assetId);

    if (!selectedAsset) {
      setError('Bien no encontrado.');
      return;
    }

    // Registrar movimiento
    const movementRecord = {
      id: crypto.randomUUID(),
      ...formData,
      assetInventoryNumber: selectedAsset.inventoryNumber,
      assetDescription: selectedAsset.description,
      previousLocation: selectedAsset.location
    };

    addMovement(movementRecord);

    // Actualizar el estado del bien
    if (formData.type === 'Transferencia') {
      updateAsset(formData.assetId, { location: formData.newLocation });
    } else if (formData.type === 'Desincorporación') {
      updateAsset(formData.assetId, { status: 'Desincorporado' });
    }

    // Resetear formulario
    setFormData({
      assetId: '',
      type: 'Transferencia',
      date: new Date().toISOString().split('T')[0],
      reason: '',
      newLocation: '',
      authorizedBy: ''
    });
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Control de Movimientos
          </h2>
          <p className="mt-1 text-sm text-gray-500">Gestión de Transferencias y Desincorporaciones (Formato BM-2)</p>
        </div>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="inline-flex items-center justify-center rounded-md border border-transparent bg-govblue px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-govbluelight sm:w-auto"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          {isFormOpen ? 'Cancelar' : 'Registrar Movimiento'}
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6 border-t-4 border-govblue">
          <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Formulario de Movimiento</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-6 gap-6">
              <div className="col-span-6 sm:col-span-3">
                <label className="block text-sm font-medium text-gray-700">Tipo de Movimiento *</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                >
                  <option value="Transferencia">Transferencia Interna</option>
                  <option value="Desincorporación">Desincorporación</option>
                </select>
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label className="block text-sm font-medium text-gray-700">Fecha del Movimiento *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                />
              </div>

              <div className="col-span-6">
                <label className="block text-sm font-medium text-gray-700">Bien a Mover *</label>
                <select
                  name="assetId"
                  value={formData.assetId}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                >
                  <option value="">Seleccione un bien del inventario activo...</option>
                  {activeAssets.map(asset => (
                    <option key={asset.id} value={asset.id}>
                      {asset.inventoryNumber} - {asset.description} ({asset.location})
                    </option>
                  ))}
                </select>
              </div>

              {formData.type === 'Transferencia' && (
                <div className="col-span-6">
                  <label className="block text-sm font-medium text-gray-700">Nueva Ubicación / Dependencia *</label>
                  <input
                    type="text"
                    name="newLocation"
                    value={formData.newLocation}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                  />
                </div>
              )}

              <div className="col-span-6">
                <label className="block text-sm font-medium text-gray-700">Motivo de {formData.type} *</label>
                <input
                  type="text"
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label className="block text-sm font-medium text-gray-700">Autorizado Por *</label>
                <input
                  type="text"
                  name="authorizedBy"
                  value={formData.authorizedBy}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="mt-4 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-govblue py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-govbluelight focus:outline-none focus:ring-2 focus:ring-govblue focus:ring-offset-2"
              >
                Registrar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Historial de Movimientos */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Historial de Movimientos</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bien (Código)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalles</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movements.length > 0 ? (
                [...movements].reverse().map((mov) => (
                  <tr key={mov.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{mov.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        mov.type === 'Transferencia' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {mov.type === 'Transferencia' ? <ArrowRightLeft className="mr-1 h-3 w-3" /> : <Trash2 className="mr-1 h-3 w-3" />}
                        {mov.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-medium text-govblue">{mov.assetInventoryNumber}</div>
                      <div className="text-xs text-gray-500">{mov.assetDescription}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div><span className="font-medium">Motivo:</span> {mov.reason}</div>
                      {mov.type === 'Transferencia' && (
                        <div className="text-xs mt-1">
                          <span className="line-through text-red-400">{mov.previousLocation}</span> &rarr; <span className="text-green-600 font-medium">{mov.newLocation}</span>
                        </div>
                      )}
                      <div className="text-xs mt-1">Aut: {mov.authorizedBy}</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">
                    No se han registrado movimientos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

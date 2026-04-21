import { useState, useEffect } from 'react';
import { useAssetStore } from '../store/useAssetStore';
import { ASSET_CATEGORIES, ASSET_STATUSES } from '../lib/constants';
import { generateInventoryNumber } from '../lib/utils';
import { Plus, Search } from 'lucide-react';

export default function Assets() {
  const assets = useAssetStore((state) => state.assets);
  const addAsset = useAssetStore((state) => state.addAsset);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    description: '',
    inventoryNumber: '',
    category: '',
    serialNumber: '',
    acquisitionDate: '',
    cost: '',
    location: '',
    responsible: '',
    status: 'Bueno'
  });

  const [error, setError] = useState('');

  // Auto-generate ID when form opens if empty
  useEffect(() => {
    if (isFormOpen && !formData.inventoryNumber) {
      const newId = generateInventoryNumber(assets.length);
      setFormData(prev => ({ ...prev, inventoryNumber: newId }));
    }
  }, [isFormOpen, assets.length, formData.inventoryNumber]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(''); // Clear errors on change
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.description || !formData.category || !formData.cost || !formData.inventoryNumber) {
      setError('Por favor complete todos los campos obligatorios.');
      return;
    }

    if (assets.some(a => a.inventoryNumber === formData.inventoryNumber)) {
      setError('El número de inventario ya existe. Debe ser único.');
      return;
    }

    // Add to store
    addAsset({
      ...formData,
      id: crypto.randomUUID(),
      cost: parseFloat(formData.cost)
    });

    // Reset and close
    setFormData({
      description: '',
      inventoryNumber: '',
      category: '',
      serialNumber: '',
      acquisitionDate: '',
      cost: '',
      location: '',
      responsible: '',
      status: 'Bueno'
    });
    setIsFormOpen(false);
  };

  const filteredAssets = assets.filter(a => 
    a.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.inventoryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.category.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Catálogo y Registro de Bienes
          </h2>
          <p className="mt-1 text-sm text-gray-500">Gestione el inventario físico según el Clasificador Institucional</p>
        </div>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="inline-flex items-center justify-center rounded-md border border-transparent bg-govblue px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-govbluelight focus:outline-none focus:ring-2 focus:ring-govblue focus:ring-offset-2 sm:w-auto"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          {isFormOpen ? 'Cancelar' : 'Nuevo Bien'}
        </button>
      </div>

      {isFormOpen && (
        <div className="bg-white shadow px-4 py-5 sm:rounded-lg sm:p-6 border-t-4 border-govblue">
          <div className="md:grid md:grid-cols-3 md:gap-6">
            <div className="md:col-span-1">
              <h3 className="text-lg font-medium leading-6 text-gray-900">Formulario de Incorporación</h3>
              <p className="mt-1 text-sm text-gray-500">
                Complete la información del bien público a registrar. El número de inventario se sugiere automáticamente.
              </p>
            </div>
            <div className="mt-5 md:col-span-2 md:mt-0">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-6 gap-6">
                  
                  {/* Categoría Institucional */}
                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                      Clasificador (Pub. 21) *
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-govblue focus:outline-none focus:ring-govblue sm:text-sm"
                    >
                      <option value="">Seleccione una categoría</option>
                      {ASSET_CATEGORIES.map(cat => (
                        <option key={cat.code} value={cat.code}>
                          {cat.code} - {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Número de Inventario */}
                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="inventoryNumber" className="block text-sm font-medium text-gray-700">
                      N° de Inventario (Código) *
                    </label>
                    <input
                      type="text"
                      name="inventoryNumber"
                      id="inventoryNumber"
                      value={formData.inventoryNumber}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Descripción */}
                  <div className="col-span-6">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                      Descripción del Bien *
                    </label>
                    <input
                      type="text"
                      name="description"
                      id="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Ej. Laptop Dell Latitude 5420, Procesador i7, 16GB RAM"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Serial */}
                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="serialNumber" className="block text-sm font-medium text-gray-700">
                      Número de Serial o Placa
                    </label>
                    <input
                      type="text"
                      name="serialNumber"
                      id="serialNumber"
                      value={formData.serialNumber}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Fecha de Adquisición */}
                  <div className="col-span-6 sm:col-span-3">
                    <label htmlFor="acquisitionDate" className="block text-sm font-medium text-gray-700">
                      Fecha de Adquisición *
                    </label>
                    <input
                      type="date"
                      name="acquisitionDate"
                      id="acquisitionDate"
                      value={formData.acquisitionDate}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Costo */}
                  <div className="col-span-6 sm:col-span-2">
                    <label htmlFor="cost" className="block text-sm font-medium text-gray-700">
                      Costo de Adquisición (Bs.) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="cost"
                      id="cost"
                      value={formData.cost}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Ubicación */}
                  <div className="col-span-6 sm:col-span-4">
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                      Ubicación (Departamento / Área)
                    </label>
                    <input
                      type="text"
                      name="location"
                      id="location"
                      value={formData.location}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Responsable */}
                  <div className="col-span-6 sm:col-span-4">
                    <label htmlFor="responsible" className="block text-sm font-medium text-gray-700">
                      Empleado Responsable
                    </label>
                    <input
                      type="text"
                      name="responsible"
                      id="responsible"
                      value={formData.responsible}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-govblue focus:ring-govblue sm:text-sm border py-2 px-3"
                    />
                  </div>

                  {/* Estado */}
                  <div className="col-span-6 sm:col-span-2">
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                      Condición / Estado
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-govblue focus:outline-none focus:ring-govblue sm:text-sm"
                    >
                      {ASSET_STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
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
                    Registrar Bien
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* List of Assets */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 sm:mb-0">Inventario Actual</h3>
          <div className="relative rounded-md shadow-sm sm:w-64">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              name="search"
              id="search"
              className="block w-full rounded-md border-gray-300 pl-10 focus:border-govblue focus:ring-govblue sm:text-sm border py-2"
              placeholder="Buscar por código, cuenta o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código / Cuenta</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsable</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha / Costo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAssets.length > 0 ? (
                filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-govblue">{asset.inventoryNumber}</div>
                      <div className="text-xs text-gray-500">Cat: {asset.category}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{asset.description}</div>
                      <div className="text-xs text-gray-500">Serial: {asset.serialNumber || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{asset.responsible || 'Sin asignar'}</div>
                      <div className="text-xs text-gray-500">{asset.location}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{asset.acquisitionDate}</div>
                      <div className="text-sm font-medium text-gray-900">
                        {new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'VED' }).format(asset.cost)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        asset.status === 'Bueno' ? 'bg-green-100 text-green-800' : 
                        asset.status === 'Regular' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-red-100 text-red-800'
                      }`}>
                        {asset.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-sm text-gray-500">
                    No se encontraron bienes en el inventario que coincidan con la búsqueda.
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

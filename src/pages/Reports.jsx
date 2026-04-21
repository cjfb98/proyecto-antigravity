import { useState } from 'react';
import { useAssetStore } from '../store/useAssetStore';
import { USEFUL_LIFE_YEARS, ASSET_CATEGORIES } from '../lib/constants';
import { calculateDepreciation } from '../lib/utils';
import { FileText, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Reports() {
  const assets = useAssetStore((state) => state.assets);
  const movements = useAssetStore((state) => state.movements);
  const [activeTab, setActiveTab] = useState('BM-1');

  const formatCurrency = (value) => new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'VED' }).format(value);

  // BM-1 Data
  const activeAssets = assets.filter(a => a.status !== 'Desincorporado');
  const bm1TotalCost = activeAssets.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
  
  // BM-2 Data (Movimientos)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const additionsThisMonth = assets.filter(a => {
    const d = new Date(a.acquisitionDate);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  
  const movementsThisMonth = movements.filter(m => {
    const d = new Date(m.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  // BM-3 Data (Resumen por Cuenta)
  const bm3Data = ASSET_CATEGORIES.map(cat => {
    const catAssets = activeAssets.filter(a => a.category === cat.code);
    const count = catAssets.length;
    const totalCost = catAssets.reduce((sum, a) => sum + (Number(a.cost) || 0), 0);
    const totalDepreciation = catAssets.reduce((sum, a) => {
      const usefulLife = USEFUL_LIFE_YEARS[cat.code] || 0;
      return sum + calculateDepreciation(a.cost, a.acquisitionDate, usefulLife);
    }, 0);
    const netValue = totalCost - totalDepreciation;

    return { ...cat, count, totalCost, totalDepreciation, netValue };
  }).filter(data => data.count > 0);

  const bm3TotalCost = bm3Data.reduce((sum, d) => sum + d.totalCost, 0);
  const bm3TotalDep = bm3Data.reduce((sum, d) => sum + d.totalDepreciation, 0);
  const bm3TotalNet = bm3Data.reduce((sum, d) => sum + d.netValue, 0);

  const exportToPDF = (type) => {
    try {
      const doc = new jsPDF();
      
      // Encabezado institucional
      doc.setFontSize(14);
      doc.setTextColor(30, 58, 138); // govblue
      doc.text('Sistema de Control de Bienes Públicos', 14, 15);
      
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text(`Según lineamientos de la Publicación 21`, 14, 21);
      
      doc.setFontSize(12);
      doc.setTextColor(0, 0, 0);
      doc.text(`Formato Oficial: ${type}`, 14, 30);
      doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString('es-VE')}`, 14, 36);

      let startY = 42;

      if (type === 'BM-1') {
        doc.text('Inventario Detallado de Bienes Muebles', 14, startY);
        
        const tableColumn = ["Cuenta", "Código", "Descripción", "Costo Adq.", "Deprec. Acum.", "Valor Neto"];
        const tableRows = [];
        
        activeAssets.forEach(asset => {
          const usefulLife = USEFUL_LIFE_YEARS[asset.category] || 0;
          const dep = calculateDepreciation(asset.cost, asset.acquisitionDate, usefulLife);
          const net = asset.cost - dep;
          tableRows.push([
            asset.category,
            asset.inventoryNumber,
            asset.description,
            formatCurrency(asset.cost),
            formatCurrency(dep),
            formatCurrency(net)
          ]);
        });
        
        tableRows.push([
          "", "TOTALES:", "", 
          formatCurrency(bm1TotalCost),
          formatCurrency(activeAssets.reduce((s, a) => s + calculateDepreciation(a.cost, a.acquisitionDate, USEFUL_LIFE_YEARS[a.category]), 0)),
          formatCurrency(activeAssets.reduce((s, a) => s + (a.cost - calculateDepreciation(a.cost, a.acquisitionDate, USEFUL_LIFE_YEARS[a.category])), 0))
        ]);
        
        autoTable(doc, {
          head: [tableColumn],
          body: tableRows,
          startY: startY + 5,
          theme: 'grid',
          styles: { fontSize: 8 },
          headStyles: { fillColor: [30, 58, 138] }
        });
        
      } else if (type === 'BM-2') {
        doc.text(`Movimiento Mensual - Mes: ${currentMonth + 1} / ${currentYear}`, 14, startY);
        
        const tableColumn = ["Tipo", "Código", "Descripción", "Fecha", "Detalle"];
        const tableRows = [];
        
        additionsThisMonth.forEach(a => {
          tableRows.push([
            "Incorporación",
            a.inventoryNumber,
            a.description,
            a.acquisitionDate,
            `Costo: ${formatCurrency(a.cost)}`
          ]);
        });

        movementsThisMonth.forEach(m => {
          tableRows.push([
            m.type,
            m.assetInventoryNumber,
            m.assetDescription,
            m.date,
            m.type === 'Transferencia' ? `Hacia: ${m.newLocation}` : m.reason
          ]);
        });

        if (tableRows.length === 0) {
          tableRows.push([{ content: 'No hubo movimientos en el mes actual.', colSpan: 5, styles: { halign: 'center' } }]);
        }
        
        autoTable(doc, {
          head: [tableColumn],
          body: tableRows,
          startY: startY + 5,
          theme: 'grid',
          styles: { fontSize: 8 },
          headStyles: { fillColor: [30, 58, 138] }
        });

      } else if (type === 'BM-3') {
        doc.text('Resumen de Cuenta (Contable)', 14, startY);
        
        const tableColumn = ["Cuenta / Clasificador", "Cantidad", "Costo Total", "Deprec. Acumulada", "Valor Neto"];
        const tableRows = [];
        
        bm3Data.forEach(cat => {
          tableRows.push([
            `${cat.code} - ${cat.name}`,
            cat.count,
            formatCurrency(cat.totalCost),
            formatCurrency(cat.totalDepreciation),
            formatCurrency(cat.netValue)
          ]);
        });
        
        tableRows.push([
          "TOTAL GENERAL:",
          bm3Data.reduce((s, d) => s + d.count, 0).toString(),
          formatCurrency(bm3TotalCost),
          formatCurrency(bm3TotalDep),
          formatCurrency(bm3TotalNet)
        ]);
        
        autoTable(doc, {
          head: [tableColumn],
          body: tableRows,
          startY: startY + 5,
          theme: 'grid',
          styles: { fontSize: 8 },
          headStyles: { fillColor: [30, 58, 138] }
        });
      }
      
      // Pie de página (Firmas)
      const finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY : 150;
      if (finalY + 40 > doc.internal.pageSize.getHeight()) {
        doc.addPage();
      }
      const sigY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 30 : 200;
      
      doc.line(20, sigY, 80, sigY);
      doc.text("Preparado Por", 35, sigY + 5);
      
      doc.line(120, sigY, 180, sigY);
      doc.text("Aprobado Por", 135, sigY + 5);

      doc.save(`Reporte_${type}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error(err);
      alert(`Error al generar PDF: ${err.message}`);
    }
  };

  const renderBM1 = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">BM-1: Inventario Detallado</h3>
        <button 
          onClick={() => exportToPDF('BM-1')}
          className="flex items-center text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-3 rounded"
        >
          <Download className="w-4 h-4 mr-2" /> Exportar PDF
        </button>
      </div>
      <div className="overflow-x-auto shadow rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Cuenta</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Código</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Descripción</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Costo Adq.</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Deprec. Acumulada</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Valor Neto</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activeAssets.map(asset => {
              const usefulLife = USEFUL_LIFE_YEARS[asset.category] || 0;
              const dep = calculateDepreciation(asset.cost, asset.acquisitionDate, usefulLife);
              const net = asset.cost - dep;
              return (
                <tr key={asset.id}>
                  <td className="px-4 py-2">{asset.category}</td>
                  <td className="px-4 py-2 font-medium text-govblue">{asset.inventoryNumber}</td>
                  <td className="px-4 py-2">{asset.description}</td>
                  <td className="px-4 py-2">{formatCurrency(asset.cost)}</td>
                  <td className="px-4 py-2 text-red-600">{formatCurrency(dep)}</td>
                  <td className="px-4 py-2 font-semibold text-green-700">{formatCurrency(net)}</td>
                </tr>
              );
            })}
            <tr className="bg-gray-50 font-bold">
              <td colSpan="3" className="px-4 py-3 text-right">TOTALES:</td>
              <td className="px-4 py-3">{formatCurrency(bm1TotalCost)}</td>
              <td className="px-4 py-3 text-red-600">{formatCurrency(activeAssets.reduce((s, a) => s + calculateDepreciation(a.cost, a.acquisitionDate, USEFUL_LIFE_YEARS[a.category]), 0))}</td>
              <td className="px-4 py-3 text-green-700">{formatCurrency(activeAssets.reduce((s, a) => s + (a.cost - calculateDepreciation(a.cost, a.acquisitionDate, USEFUL_LIFE_YEARS[a.category])), 0))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBM2 = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">BM-2: Movimiento Mensual (Mes Actual)</h3>
        <button 
          onClick={() => exportToPDF('BM-2')}
          className="flex items-center text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-3 rounded"
        >
          <Download className="w-4 h-4 mr-2" /> Exportar PDF
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-green-200 rounded-lg p-4 bg-green-50">
          <h4 className="font-semibold text-green-800 mb-2">Incorporaciones ({additionsThisMonth.length})</h4>
          <ul className="space-y-1 text-sm">
            {additionsThisMonth.map(a => (
              <li key={a.id}>+ {a.inventoryNumber}: {a.description} ({formatCurrency(a.cost)})</li>
            ))}
            {additionsThisMonth.length === 0 && <li className="text-gray-500">Sin incorporaciones este mes.</li>}
          </ul>
        </div>
        <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
          <h4 className="font-semibold text-blue-800 mb-2">Movimientos / Desincorporaciones ({movementsThisMonth.length})</h4>
          <ul className="space-y-1 text-sm">
            {movementsThisMonth.map(m => (
              <li key={m.id}>
                {m.type === 'Transferencia' ? '⇄' : '−'} {m.assetInventoryNumber}: {m.type}
              </li>
            ))}
            {movementsThisMonth.length === 0 && <li className="text-gray-500">Sin movimientos este mes.</li>}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderBM3 = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">BM-3: Resumen de Cuenta (Contable)</h3>
        <button 
          onClick={() => exportToPDF('BM-3')}
          className="flex items-center text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 py-1 px-3 rounded"
        >
          <Download className="w-4 h-4 mr-2" /> Exportar PDF
        </button>
      </div>
      <div className="overflow-x-auto shadow rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Cuenta / Clasificador</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Cantidad</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Costo Total</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Deprec. Acumulada</th>
              <th className="px-4 py-3 text-left font-medium text-gray-500 uppercase">Valor Neto</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {bm3Data.map(cat => (
              <tr key={cat.code}>
                <td className="px-4 py-2 font-medium">{cat.code} - {cat.name}</td>
                <td className="px-4 py-2 text-center">{cat.count}</td>
                <td className="px-4 py-2">{formatCurrency(cat.totalCost)}</td>
                <td className="px-4 py-2 text-red-600">{formatCurrency(cat.totalDepreciation)}</td>
                <td className="px-4 py-2 font-semibold text-green-700">{formatCurrency(cat.netValue)}</td>
              </tr>
            ))}
            {bm3Data.length === 0 && (
              <tr><td colSpan="5" className="text-center py-4 text-gray-500">No hay cuentas con saldo.</td></tr>
            )}
            <tr className="bg-gray-100 font-bold">
              <td className="px-4 py-3 text-right">TOTAL GENERAL:</td>
              <td className="px-4 py-3 text-center">{bm3Data.reduce((s, d) => s + d.count, 0)}</td>
              <td className="px-4 py-3">{formatCurrency(bm3TotalCost)}</td>
              <td className="px-4 py-3 text-red-600">{formatCurrency(bm3TotalDep)}</td>
              <td className="px-4 py-3 text-green-700">{formatCurrency(bm3TotalNet)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Reportes e Informes
          </h2>
          <p className="mt-1 text-sm text-gray-500">Generación de formatos oficiales según la Contraloría (BM-1, BM-2, BM-3)</p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex" aria-label="Tabs">
            {['BM-1', 'BM-2', 'BM-3'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-govblue text-govblue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'BM-1' ? 'BM-1: Inventario' : tab === 'BM-2' ? 'BM-2: Movimientos' : 'BM-3: Resumen'}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="p-6">
          {activeTab === 'BM-1' && renderBM1()}
          {activeTab === 'BM-2' && renderBM2()}
          {activeTab === 'BM-3' && renderBM3()}
        </div>
      </div>
    </div>
  );
}

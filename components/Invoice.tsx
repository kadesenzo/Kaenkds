import React from 'react';
import { ServiceOrder, PaymentStatus } from '../types';
import { Wrench } from 'lucide-react';

interface InvoiceProps {
  os: ServiceOrder;
}

const safeMoney = (val: any): string => {
  const n = typeof val === 'number' ? val : parseFloat(String(val || 0).replace(',', '.')) || 0;
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const safeDate = (val: any): string => {
  try {
    const d = val ? new Date(val) : new Date();
    return isNaN(d.getTime()) ? new Date().toLocaleDateString('pt-BR') : d.toLocaleDateString('pt-BR');
  } catch {
    return new Date().toLocaleDateString('pt-BR');
  }
};

const Invoice: React.FC<InvoiceProps> = ({ os }) => {
  if (!os) return null;

  // Ensure all items with description or price are displayed cleanly
  const rawItems = Array.isArray(os.items) ? os.items : [];
  const validItems = rawItems
    .filter(item => item && (String(item.description || '').trim() !== '' || Number(item.unitPrice || 0) > 0 || Number(item.quantity || 0) > 0))
    .map((item, idx) => ({
      ...item,
      description: String(item.description || '').trim() || `SERVIÃ‡O MECÃ‚NICO #${idx + 1}`,
      quantity: Number(item.quantity) || 1,
      unitPrice: Number(item.unitPrice) || 0
    }));

  const laborValue = Number(os.laborValue) || 0;
  const totalItems = validItems.length + (laborValue > 0 ? 1 : 0);
  
  let densityClass = '';
  if (totalItems > 18) densityClass = 'micro-mode';
  else if (totalItems > 10) densityClass = 'compact-mode';

  const computedTotal = Number(os.totalValue) || (validItems.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0) + laborValue);

  return (
    <div className={`kaen-invoice-render ${densityClass}`}>
      <div className="inv-watermark">KAEN MECÃ‚NICA</div>
      
      {/* Header */}
      <div className="inv-header">
        <div className="inv-logo-area">
          <div className="inv-logo-box">
            <Wrench size={36} />
          </div>
          <div className="inv-company-info">
            <h1>Auto MecÃ¢nica Kaen</h1>
            <p>Rua Joaquim Marques Alves, 765 - Registro/SP</p>
            <p>Celular / WhatsApp: (13) 99689-2958</p>
          </div>
        </div>
        <div className="inv-os-info">
          <h2>Ordem de ServiÃ§o</h2>
          <p className="os-number">{String(os.osNumber || '000000')}</p>
          <p className="os-date">{safeDate(os.createdAt)}</p>
        </div>
      </div>

      {/* Client & Vehicle Info */}
      <div className="inv-client-card">
        <div className="inv-info-group">
          <label>Cliente</label>
          <span>{String(os.clientName || 'CLIENTE BALCÃƒO')}</span>
        </div>
        <div className="inv-info-group">
          <label>Telefone</label>
          <span>{String(os.clientPhone || '(13) 99689-2958')}</span>
        </div>
        <div className="inv-info-group">
          <label>VeÃ­culo</label>
          <span>{String(os.vehicleModel || 'VEÃCULO DIVERSOS')}</span>
        </div>
        <div className="inv-info-group">
          <label>Placa</label>
          <span>{String(os.vehiclePlate || 'SEM PLACA')}</span>
        </div>
        <div className="inv-info-group">
          <label>Kilometragem</label>
          <span>{String(os.vehicleKm || '0')} KM</span>
        </div>
        <div className="inv-info-group">
          <label>Garantia</label>
          <span>90 Dias (MÃ£o de Obra)</span>
        </div>
      </div>

      {/* Items Table */}
      <div className="inv-table-container">
        <table className="invoice-table">
          <thead>
            <tr>
              <th className="col-desc">DescriÃ§Ã£o TÃ©cnica do ServiÃ§o / PeÃ§a</th>
              <th className="col-qtd">Qtd</th>
              <th className="col-unit">UnitÃ¡rio</th>
              <th className="col-total">Total</th>
            </tr>
          </thead>
          <tbody>
            {validItems.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="col-desc">{item.description}</td>
                <td className="col-qtd">{item.quantity}</td>
                <td className="col-unit">R$ {safeMoney(item.unitPrice)}</td>
                <td className="col-total">R$ {safeMoney(item.quantity * item.unitPrice)}</td>
              </tr>
            ))}
            {laborValue > 0 && (
              <tr>
                <td className="col-desc">SMR - ServiÃ§o de ManutenÃ§Ã£o Relatada (MÃ£o de Obra)</td>
                <td className="col-qtd">1</td>
                <td className="col-unit">R$ {safeMoney(laborValue)}</td>
                <td className="col-total">R$ {safeMoney(laborValue)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Vistoria FotogrÃ¡fica: Fotos Antes & Depois anexadas Ã  Nota */}
      {Array.isArray(os.proofPhotos) && os.proofPhotos.length > 0 && (
        <div className="mb-6 p-4 rounded-xl border border-zinc-200 bg-zinc-50/70">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[9px] font-black uppercase tracking-wider text-zinc-700">
              Vistoria TÃ©cnica & Registros FotogrÃ¡ficos (Entrada / ConclusÃ£o)
            </span>
            <span className="text-[8px] font-bold text-zinc-500 uppercase">
              {os.proofPhotos.length} Fotos Anexadas
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {os.proofPhotos.slice(0, 4).map((photo, i) => (
              <div key={photo.id || i} className="border border-zinc-300 rounded-lg overflow-hidden bg-white">
                <img src={photo.url} alt={photo.label || 'Foto'} className="w-full h-16 object-cover" referrerPolicy="no-referrer" />
                <div className="p-1 bg-zinc-100 text-center">
                  <span className={`text-[7px] font-black uppercase px-1 py-0.2 rounded inline-block ${photo.type === 'AFTER' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {photo.type === 'AFTER' ? 'DEPOIS' : 'ANTES'}
                  </span>
                  <p className="text-[7px] text-zinc-600 truncate mt-0.5">{photo.label || 'Vistoria'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="inv-footer">
        <div className="flex flex-col gap-8">
          <div className={`inv-status-box inline-block border ${os.paymentStatus === PaymentStatus.PAGO ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            Financeiro: {os.paymentStatus === PaymentStatus.PAGO ? 'Documento Quitado' : 'Pagamento Pendente'}
          </div>
          <div className="inv-signature">
            Declaro estar de acordo com os serviÃ§os prestados
          </div>
        </div>
        <div className="inv-total-box">
          <label>Valor Total do Investimento</label>
          <p className="total-value">R$ {safeMoney(computedTotal)}</p>
        </div>
      </div>

      <div className="inv-review-card">
        <div className="inv-review-copy">
          <strong>Como foi seu atendimento?</strong>
          <span>Escaneie o QR Code e avalie a Kaen no Google. Sua opinião ajuda nossa oficina a melhorar.</span>
        </div>
        <img
          className="inv-review-qr"
          src="/images/google-review-qr.png"
          alt="QR Code para avaliar a Kaen no Google"
          width={112}
          height={112}
        />
      </div>

      <div className="absolute bottom-8 left-0 w-full text-center opacity-30">
        <p className="text-[9px] font-black uppercase tracking-[0.6em]">Auto MecÃ¢nica Kaen â€¢ ExcelÃªncia em Performance â€¢ Registro/SP</p>
      </div>
    </div>
  );
};

export default Invoice;

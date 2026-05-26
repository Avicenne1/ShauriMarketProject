import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { getSaleItemsDetails } from '@/database/queries';

// Configuration du thème pour les PDF
const PDF_COLORS = {
  primary: '#4f46e5', // Ton Indigo
  secondary: '#1e293b',
  success: '#10b981',
  danger: '#ef4444',
  gray: '#64748b',
  light: '#f8fafc'
};

/**
 * Génère une facture stylisée
 */
export const generateInvoicePDF = async (cart: any[], total: number, saleId?: string) => {
  const dateStr = new Date().toLocaleString('fr-FR', { 
    day: 'numeric', month: 'long', year: 'numeric', 
    hour: '2-digit', minute: '2-digit' 
  });
  const ticketNumber = saleId ?? `T-${Date.now()}`;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          @page { margin: 0; }
          body { font-family: 'Helvetica', sans-serif; padding: 40px; color: ${PDF_COLORS.secondary}; line-height: 1.5; }
          .header { text-align: center; margin-bottom: 40px; }
          .brand { font-size: 28px; font-weight: 900; color: ${PDF_COLORS.primary}; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
          .address { font-size: 11px; color: ${PDF_COLORS.gray}; margin-top: 5px; }
          
          .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; padding: 15px; background: ${PDF_COLORS.light}; border-radius: 12px; }
          .info-block span { display: block; font-size: 10px; color: ${PDF_COLORS.gray}; text-transform: uppercase; }
          .info-block strong { font-size: 14px; }

          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { text-align: left; padding: 12px 8px; border-bottom: 2px solid ${PDF_COLORS.primary}; font-size: 12px; text-transform: uppercase; color: ${PDF_COLORS.primary}; }
          td { padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
          
          .total-container { text-align: right; margin-top: 20px; }
          .total-box { display: inline-block; background: ${PDF_COLORS.secondary}; color: white; padding: 15px 25px; border-radius: 15px; }
          .total-label { font-size: 12px; display: block; opacity: 0.8; }
          .total-amount { font-size: 24px; font-weight: 900; }

          .footer { text-align: center; margin-top: 60px; border-top: 1px dashed #cbd5e1; padding-top: 20px; font-size: 11px; color: ${PDF_COLORS.gray}; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="brand">SHAURI Market</h1>
          <p class="address">Av. du Commerce, Goma • Nord-Kivu<br/>Contact: +243 970 798 688</p>
        </div>

        <div class="info-section">
          <div class="info-block">
            <span>Numéro de Ticket</span>
            <strong>#${ticketNumber}</strong>
          </div>
          <div class="info-block" style="text-align: right;">
            <span>Date d'émission</span>
            <strong>${dateStr}</strong>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Désignation</th>
              <th style="text-align: center;">Qté</th>
              <th style="text-align: right;">P.U</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${cart.map(item => `
              <tr>
                <td style="font-weight: 600;">${item.name}</td>
                <td style="text-align: center;">${item.quantiteAchat}</td>
                <td style="text-align: right;">${item.price.toLocaleString('fr-FR')}</td>
                <td style="text-align: right; font-weight: 700;">${(item.price * item.quantiteAchat).toLocaleString('fr-FR')} Fc</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-container">
          <div class="total-box">
            <span class="total-label">Net à Payer</span>
            <span class="total-amount">${total.toLocaleString('fr-FR')} Fc</span>
          </div>
        </div>

        <div class="footer">
          <p>Merci de votre confiance !<br/>Les marchandises vendues ne sont pas reprises.</p>
          <p style="margin-top: 10px; font-style: italic;">Généré par Shauri Apk</p>
        </div>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  } catch (error) {
    console.error("Erreur PDF:", error);
  }
};

/**
 * Génère un rapport de caisse professionnel
 */
export const generateDailyReportPDF = async (
  transactions: any[],
  totalSales: number,
  totalExpenses: number,
  selectedDate: Date
) => {
  const dateStr = selectedDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  const renderRows = () => {
    return transactions.map(t => {
      const isVente = t.type === 'VENTE';
      let detailContent = t.description || "Vente de produits";

      if (isVente) {
        const items = getSaleItemsDetails(t.id);
        detailContent = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
      }

      return `
        <tr>
          <td><span style="color: ${PDF_COLORS.gray}">${new Date(t.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span></td>
          <td><b style="color: ${isVente ? PDF_COLORS.success : PDF_COLORS.danger}">${t.type}</b></td>
          <td style="font-size: 11px;">${detailContent}</td>
          <td style="text-align: right; font-weight: 700;">${(t.total_amount ?? 0).toLocaleString('fr-FR')} Fc</td>
        </tr>
      `;
    }).join('');
  };

  const html = `
    <html>
      <head>
        <style>
          body { font-family: 'Helvetica', sans-serif; padding: 30px; color: #1e293b; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid ${PDF_COLORS.primary}; padding-bottom: 20px; margin-bottom: 30px; }
          h1 { margin: 0; color: ${PDF_COLORS.primary}; font-size: 24px; }
          
          .summary-grid { display: flex; gap: 20px; margin-bottom: 30px; }
          .stat-card { flex: 1; padding: 20px; border-radius: 15px; color: white; }
          
          table { width: 100%; border-collapse: collapse; }
          th { background: ${PDF_COLORS.light}; padding: 12px; text-align: left; font-size: 12px; color: ${PDF_COLORS.secondary}; border-bottom: 1px solid #e2e8f0; }
          td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>Rapport de Caisse</h1>
            <span style="color: ${PDF_COLORS.gray}">${dateStr}</span>
          </div>
          <div style="text-align: right">
            <b style="font-size: 18px; color: ${PDF_COLORS.primary}">SHAURI MARKET</b>
          </div>
        </div>

        <div class="summary-grid">
          <div class="stat-card" style="background: ${PDF_COLORS.success}">
            <span style="font-size: 10px; text-transform: uppercase;">Total Ventes</span>
            <div style="font-size: 20px; font-weight: 900;">${totalSales.toLocaleString('fr-FR')} Fc</div>
          </div>
          <div class="stat-card" style="background: ${PDF_COLORS.danger}">
            <span style="font-size: 10px; text-transform: uppercase;">Total Dépenses</span>
            <div style="font-size: 20px; font-weight: 900;">${totalExpenses.toLocaleString('fr-FR')} Fc</div>
          </div>
          <div class="stat-card" style="background: ${PDF_COLORS.primary}">
            <span style="font-size: 10px; text-transform: uppercase;">Net en Caisse</span>
            <div style="font-size: 20px; font-weight: 900;">${(totalSales - totalExpenses).toLocaleString('fr-FR')} Fc</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 15%;">Heure</th>
              <th style="width: 15%;">Type</th>
              <th style="width: 45%;">Détails</th>
              <th style="text-align: right; width: 25%;">Montant</th>
            </tr>
          </thead>
          <tbody>
            ${renderRows()}
          </tbody>
        </table>
      </body>
    </html>
  `;

  await Print.printAsync({ html });
};
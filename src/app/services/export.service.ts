import { Injectable } from '@angular/core';
import { Player, PlayerRole, ROLE_ORDER } from '../models/player.model';
import { WidgetSettings } from '../models/settings.model';
import * as XLSX from 'xlsx';

@Injectable({ providedIn: 'root' })
export class ExportService {

  generateWhatsAppText(takenPlayers: Player[], settings: WidgetSettings): string {
    if (!takenPlayers.length) return '';

    const roleOrder: PlayerRole[] = ['P', 'D', 'C', 'A'];
    const roleNames: Record<PlayerRole, string> = {
      P: '🧤 PORTIERI',
      D: '🛡️ DIFENSORI',
      C: '⚙️ CENTROCAMPISTI',
      A: '⚽ ATTACCANTI'
    };

    const isBudgetOn = settings.enableBudget;
    const initialBudget = settings.budget || 500;
    const totalSpent = takenPlayers.reduce((sum, p) => sum + (p.price || 0), 0);
    const remaining = initialBudget - totalSpent;

    let text = `🏆 *LA MIA ROSA - FANTACALCIO* 🏆\n`;
    text += `👥 Giocatori acquistati: ${takenPlayers.length}\n`;
    if (isBudgetOn) {
      text += `💰 Budget: ${initialBudget} cr | 💸 Spesi: ${totalSpent} cr | 🟢 Rimanenti: ${remaining} cr\n`;
    }
    text += `────────────────────\n`;

    roleOrder.forEach((r) => {
      const playersInRole = takenPlayers.filter((p) => p.ruolo === r);
      if (playersInRole.length > 0) {
        text += `\n${roleNames[r]} (${playersInRole.length}):\n`;
        playersInRole.forEach((p) => {
          const rmText = p.rm ? ` [${p.rm}]` : '';
          const priceText = isBudgetOn && p.price ? ` - *${p.price} cr*` : ` - (Qt. ${p.quotazione || 1})`;
          text += `• *${p.nome}* (${p.squadra})${rmText}${priceText}\n`;
        });
      }
    });

    text += `\n────────────────────\n`;
    text += `⚡ _Generato con FantaCheck_`;
    return text;
  }

  async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }

    return this.fallbackCopy(text);
  }

  exportExcel(takenPlayers: Player[], settings: WidgetSettings): void {
    const sorted = [...takenPlayers].sort((a, b) => (ROLE_ORDER[a.ruolo] || 99) - (ROLE_ORDER[b.ruolo] || 99));
    const isBudgetOn = settings.enableBudget;

    const exportData = sorted.map((p) => {
      const row: Record<string, string | number> = {
        Ruolo: p.ruolo,
        'Ruolo Mantra': p.rm || '',
        Nome: p.nome,
        Squadra: p.squadra,
        Quotazione: p.quotazione || 1
      };
      if (isBudgetOn) {
        row['Prezzo Pagato (cr)'] = p.price || 0;
      }
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'La Mia Rosa');
    XLSX.writeFile(workbook, 'la_mia_rosa_fantacalcio.xlsx');
  }

  exportCSV(takenPlayers: Player[], settings: WidgetSettings): void {
    const sorted = [...takenPlayers].sort((a, b) => (ROLE_ORDER[a.ruolo] || 99) - (ROLE_ORDER[b.ruolo] || 99));
    const isBudgetOn = settings.enableBudget;

    const headers = ['Ruolo', 'Ruolo Mantra', 'Nome', 'Squadra', 'Quotazione'];
    if (isBudgetOn) headers.push('Prezzo Pagato (cr)');

    const csvRows = [headers.join(';')];
    sorted.forEach((p) => {
      const row: (string | number)[] = [
        `"${(p.ruolo || '').replace(/"/g, '""')}"`,
        `"${(p.rm || '').replace(/"/g, '""')}"`,
        `"${(p.nome || '').replace(/"/g, '""')}"`,
        `"${(p.squadra || '').replace(/"/g, '""')}"`,
        p.quotazione || 1
      ];
      if (isBudgetOn) {
        row.push(p.price || 0);
      }
      csvRows.push(row.join(';'));
    });

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'la_mia_rosa_fantacalcio.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  private fallbackCopy(text: string): boolean {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let success = false;
    try {
      success = document.execCommand('copy');
    } catch { success = false; }
    document.body.removeChild(textarea);
    return success;
  }
}

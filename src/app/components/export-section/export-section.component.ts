import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayersService } from '../../services/players.service';
import { ExportService } from '../../services/export.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'fc-export-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="export-section">
      <h2 class="section-title">📤 Esporta la Mia Rosa</h2>
      <div class="export-btn-grid">
        <button class="btn btn-whatsapp" (click)="onExportWhatsApp()" title="Copia testo formattato per WhatsApp o Telegram">
          <span>💬 Copia per WhatsApp</span>
        </button>
        <div class="export-files-group">
          <button class="btn btn-excel" (click)="onExportExcel()" title="Scarica foglio Excel (.xlsx)">
            <span>📊 Excel (.xlsx)</span>
          </button>
          <button class="btn btn-csv" (click)="onExportCSV()" title="Scarica file CSV (.csv)">
            <span>📄 CSV (.csv)</span>
          </button>
        </div>
      </div>
      <div *ngIf="showToast" class="export-toast">
        <span>✅ Rosa copiata negli appunti!</span>
      </div>
    </section>
  `,
  styles: [`
    .export-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      padding: 10px;
      border-radius: 8px;
    }
    .section-title {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.4px;
      margin-bottom: 6px;
    }
    .export-btn-grid {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .export-files-group {
      display: flex;
      gap: 6px;
    }
    .export-files-group .btn {
      flex: 1;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 7px 12px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: background-color 0.2s, transform 0.1s;
    }
    .btn:active {
      transform: scale(0.98);
    }
    .btn-whatsapp {
      background-color: #25D366;
      color: #000;
      font-weight: 700;
      width: 100%;
    }
    .btn-whatsapp:hover {
      background-color: #20bd5a;
    }
    .btn-excel {
      background-color: #107C41;
      color: #FFF;
    }
    .btn-excel:hover {
      background-color: #0e6b37;
    }
    .btn-csv {
      background-color: #0078D4;
      color: #FFF;
    }
    .btn-csv:hover {
      background-color: #006bbf;
    }
    .export-toast {
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid var(--accent-emerald);
      color: var(--accent-emerald);
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 11px;
      font-weight: 600;
      text-align: center;
      margin-top: 4px;
    }
  `]
})
export class ExportSectionComponent {
  showToast = false;

  constructor(
    private playersService: PlayersService,
    private exportService: ExportService,
    private settingsService: SettingsService
  ) {}

  async onExportWhatsApp(): Promise<void> {
    const taken = this.playersService.players.filter((p) => p.taken);
    if (!taken.length) {
      alert('Nessun giocatore acquistato da esportare!');
      return;
    }
    const text = this.exportService.generateWhatsAppText(taken, this.settingsService.settings);
    const success = await this.exportService.copyToClipboard(text);
    if (success) {
      this.showToast = true;
      setTimeout(() => (this.showToast = false), 3000);
    } else {
      alert('Impossibile copiare negli appunti.');
    }
  }

  onExportExcel(): void {
    const taken = this.playersService.players.filter((p) => p.taken);
    if (!taken.length) {
      alert('Nessun giocatore acquistato da esportare!');
      return;
    }
    this.exportService.exportExcel(taken, this.settingsService.settings);
  }

  onExportCSV(): void {
    const taken = this.playersService.players.filter((p) => p.taken);
    if (!taken.length) {
      alert('Nessun giocatore acquistato da esportare!');
      return;
    }
    this.exportService.exportCSV(taken, this.settingsService.settings);
  }
}

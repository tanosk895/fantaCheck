import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayersService } from '../../services/players.service';

@Component({
  selector: 'fc-data-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="controls-section">
      <h2 class="section-title">📂 Gestione Listone</h2>
      <div class="btn-group">
        <button class="btn btn-secondary" (click)="onDownloadSample()">
          📥 Scarica Esempio
        </button>
        <button class="btn btn-danger" (click)="onClearData()">
          🗑️ Svuota Listone
        </button>
      </div>
    </section>
  `,
  styles: [`
    .controls-section {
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
    .btn-group {
      display: flex;
      gap: 6px;
    }
    .btn-group .btn {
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
    .btn-secondary {
      background-color: var(--bg-card);
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }
    .btn-secondary:hover {
      background-color: var(--border-color);
    }
    .btn-danger {
      background-color: rgba(239, 68, 68, 0.2);
      color: var(--accent-red);
      border: 1px solid rgba(239, 68, 68, 0.4);
    }
    .btn-danger:hover {
      background-color: rgba(239, 68, 68, 0.35);
    }
  `]
})
export class DataManagementComponent {
  constructor(private playersService: PlayersService) {}

  onDownloadSample(): void {
    this.playersService.downloadSampleExcel();
  }

  async onClearData(): Promise<void> {
    if (confirm('Sei sicuro di voler svuotare il listone?')) {
      await this.playersService.clearAll();
    }
  }
}

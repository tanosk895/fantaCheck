import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayersService } from '../../services/players.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'fc-status-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="status-card">
      <div class="status-header">
        <span class="status-indicator" [class.active]="(playersService.players$ | async)?.length"></span>
        <span>{{ statusText }}</span>
      </div>
      <div class="counters-grid" *ngIf="(playersService.players$ | async)?.length"
           [style.grid-template-columns]="isBudgetOn ? 'repeat(5, 1fr)' : 'repeat(3, 1fr)'">
        <div class="counter-item">
          <span class="count-val">{{ totalCount }}</span>
          <span class="count-label">Totali</span>
        </div>
        <div class="counter-item count-avail">
          <span class="count-val">{{ availCount }}</span>
          <span class="count-label">Liberi</span>
        </div>
        <div class="counter-item count-taken">
          <span class="count-val">{{ takenCount }}</span>
          <span class="count-label">Presi</span>
        </div>
        <div class="counter-item count-spent" *ngIf="isBudgetOn">
          <span class="count-val">{{ spentCount }} cr</span>
          <span class="count-label">Spesi</span>
        </div>
        <div class="counter-item count-rem" *ngIf="isBudgetOn">
          <span class="count-val">{{ remCount }} cr</span>
          <span class="count-label">Rimanenti</span>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .status-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 10px;
    }
    .status-header { display: flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 500; }
    .status-indicator { width: 8px; height: 8px; border-radius: 50%; background-color: #64748B; }
    .status-indicator.active { background-color: var(--accent-emerald); box-shadow: 0 0 8px var(--accent-emerald); }
    .counters-grid {
      display: grid;
      gap: 4px;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border-color);
    }
    .counter-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: var(--bg-primary);
      padding: 4px 2px;
      border-radius: 4px;
    }
    .count-val { font-size: 12px; font-weight: 700; color: var(--text-main); white-space: nowrap; }
    .count-avail .count-val { color: var(--accent-emerald); }
    .count-taken .count-val { color: var(--accent-red); }
    .count-spent .count-val { color: #F59E0B; }
    .count-rem .count-val { color: #3B82F6; }
    .count-label { font-size: 9px; color: var(--text-muted); }
  `]
})
export class StatusCardComponent {
  constructor(
    public playersService: PlayersService,
    private settingsService: SettingsService
  ) {}

  get isBudgetOn(): boolean {
    return this.settingsService.settings.enableBudget;
  }

  get totalCount(): number {
    return this.playersService.players.length;
  }

  get takenCount(): number {
    return this.playersService.players.filter((p) => p.taken).length;
  }

  get availCount(): number {
    return this.totalCount - this.takenCount;
  }

  get spentCount(): number {
    return this.playersService.players.filter((p) => p.taken).reduce((sum, p) => sum + (p.price || 0), 0);
  }

  get remCount(): number {
    return (this.settingsService.settings.budget || 500) - this.spentCount;
  }

  get statusText(): string {
    return this.totalCount > 0
      ? `${this.totalCount} Giocatori Caricati`
      : 'Nessun listone caricato';
  }
}

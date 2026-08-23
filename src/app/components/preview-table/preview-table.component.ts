import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayersService } from '../../services/players.service';

@Component({
  selector: 'fc-preview-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="preview-section" *ngIf="(playersService.players$ | async)?.length as count">
      <h2 class="section-title">📋 Anteprima Giocatori ({{ count }})</h2>
      <div class="table-wrapper">
        <table class="preview-table">
          <thead>
            <tr>
              <th>R</th>
              <th>Nome</th>
              <th>Squadra</th>
              <th>Qt</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of (playersService.players$ | async)?.slice(0, 15)">
              <td>
                <span class="role-badge" [class]="'role-' + p.ruolo.toLowerCase()">{{ p.ruolo }}</span>
              </td>
              <td class="player-name">{{ p.nome }}</td>
              <td class="team-name">{{ p.squadra }}</td>
              <td class="price-val">{{ p.quotazione || 1 }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .preview-section {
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
    .table-wrapper {
      max-height: 180px;
      overflow-y: auto;
      border-radius: 4px;
      border: 1px solid var(--border-color);
    }
    .preview-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }
    .preview-table th {
      background: var(--bg-card);
      color: var(--text-muted);
      font-size: 10px;
      font-weight: 600;
      text-align: left;
      padding: 6px 8px;
      position: sticky;
      top: 0;
    }
    .preview-table td {
      padding: 5px 8px;
      border-bottom: 1px solid var(--border-color);
      color: var(--text-main);
    }
    .preview-table tr:last-child td {
      border-bottom: none;
    }
    .role-badge {
      display: inline-block;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 9px;
      font-weight: 700;
      text-align: center;
    }
    .role-p {
      background: rgba(234, 179, 8, 0.2);
      color: #EAB308;
    }
    .role-d {
      background: rgba(59, 130, 246, 0.2);
      color: #3B82F6;
    }
    .role-c {
      background: rgba(16, 185, 129, 0.2);
      color: var(--accent-emerald);
    }
    .role-a {
      background: rgba(239, 68, 68, 0.2);
      color: var(--accent-red);
    }
    .player-name {
      font-weight: 600;
    }
    .team-name {
      color: var(--text-muted);
      font-size: 10px;
    }
    .price-val {
      font-weight: 700;
      color: var(--accent-emerald);
    }
  `]
})
export class PreviewTableComponent {
  constructor(public playersService: PlayersService) {}
}

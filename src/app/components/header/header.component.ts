import { Component } from '@angular/core';

@Component({
  selector: 'fc-header',
  standalone: true,
  template: `
    <header class="app-header">
      <div class="logo-box">
        <span class="logo-icon">⚽</span>
        <div>
          <h1>FantaCheck</h1>
          <p class="subtitle">Pannello fisso</p>
        </div>
      </div>
      <div class="version-badge">v2.0</div>
    </header>
  `,
  styles: [`
    .app-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 10px;
    }
    .logo-box {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .logo-icon {
      font-size: 24px;
      background: rgba(16, 185, 129, 0.15);
      padding: 4px;
      border-radius: 8px;
      border: 1px solid var(--accent-emerald);
    }
    h1 {
      font-size: 16px;
      font-weight: 700;
      color: #FFFFFF;
      line-height: 1.2;
      margin: 0;
    }
    .subtitle {
      font-size: 10px;
      color: var(--text-muted);
      margin: 0;
    }
    .version-badge {
      font-size: 10px;
      font-weight: 600;
      background: var(--bg-secondary);
      color: var(--accent-emerald);
      padding: 2px 6px;
      border-radius: 12px;
      border: 1px solid var(--accent-emerald);
    }
  `]
})
export class HeaderComponent {}

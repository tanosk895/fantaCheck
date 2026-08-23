import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService } from '../../services/settings.service';
import { ChromeStorageService } from '../../services/chrome-storage.service';
import { ThemeType, FontSizeType, WidgetScope } from '../../models/settings.model';

@Component({
  selector: 'fc-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="settings-section">
      <h2 class="section-title">⚙️ Impostazioni &amp; Budget</h2>

      <!-- Toggle Budget -->
      <div class="toggle-row">
        <div class="toggle-info">
          <span class="toggle-title">Gestione Budget &amp; Crediti</span>
          <span class="toggle-desc">Chiedi costo acquisto e traccia i crediti</span>
        </div>
        <label class="switch">
          <input type="checkbox" [ngModel]="settings.enableBudget"
                 (ngModelChange)="onBudgetToggle($event)">
          <span class="slider round"></span>
        </label>
      </div>

      <!-- Budget Input -->
      <div class="setting-row" *ngIf="settings.enableBudget">
        <span class="setting-label">Budget Iniziale (cr)</span>
        <div class="input-budget-wrap">
          <input type="number" [ngModel]="settings.budget" (ngModelChange)="onBudgetChange($event)"
                 min="1" max="10000" class="input-budget">
        </div>
      </div>

      <!-- Font Size -->
      <div class="setting-row">
        <span class="setting-label">Dimensione Testo</span>
        <div class="btn-toggle-group">
          <button *ngFor="let size of fontSizes" class="btn-opt"
                  [class.active]="settings.fontSize === size.value"
                  (click)="onFontSizeChange(size.value)">{{ size.label }}</button>
        </div>
      </div>

      <!-- Theme -->
      <div class="setting-row">
        <span class="setting-label">Tema Grafico</span>
        <div class="btn-toggle-group">
          <button *ngFor="let theme of themes" class="btn-opt"
                  [class.active]="settings.theme === theme.value"
                  (click)="onThemeChange(theme.value)">{{ theme.label }}</button>
        </div>
      </div>

      <!-- Widget Visibility -->
      <div class="toggle-row">
        <div class="toggle-info">
          <span class="toggle-title">Mostra Widget sulle Pagine</span>
          <span class="toggle-desc">Attiva/disattiva il widget fluttuante</span>
        </div>
        <label class="switch">
          <input type="checkbox" [ngModel]="isVisible"
                 (ngModelChange)="onVisibilityToggle($event)">
          <span class="slider round"></span>
        </label>
      </div>

      <!-- Scope -->
      <div class="setting-row">
        <span class="setting-label">Ambito Visibilità</span>
        <div class="btn-toggle-group">
          <button *ngFor="let scope of scopes" class="btn-opt"
                  [class.active]="currentScope === scope.value"
                  (click)="onScopeChange(scope.value)">{{ scope.label }}</button>
        </div>
      </div>

      <!-- Reset Position -->
      <div class="action-row">
        <button class="btn btn-secondary w-100" (click)="resetPosition()">
          📍 Ripristina Posizione Widget
        </button>
      </div>
    </section>
  `,
  styles: [`
    .settings-section {
      display: flex; flex-direction: column; gap: 8px;
      background: var(--bg-secondary); border: 1px solid var(--border-color);
      padding: 10px; border-radius: 8px;
    }
    .section-title {
      font-size: 11px; font-weight: 700; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 6px;
    }
    .setting-row { display: flex; flex-direction: column; gap: 4px; }
    .setting-label { font-size: 10px; color: var(--text-muted); font-weight: 600; }
    .btn-toggle-group { display: flex; gap: 4px; }
    .btn-opt {
      flex: 1; padding: 5px 2px; background: var(--bg-primary);
      border: 1px solid var(--border-color); border-radius: 4px;
      color: var(--text-muted); font-size: 10px; font-weight: 600;
      cursor: pointer; text-align: center; transition: all 0.15s;
    }
    .btn-opt:hover { background: var(--bg-card); color: #fff; }
    .btn-opt.active {
      background: var(--accent-emerald); color: #000;
      border-color: var(--accent-emerald); font-weight: 700;
    }
    .toggle-row { display: flex; align-items: center; justify-content: space-between; padding-top: 4px; }
    .toggle-info { display: flex; flex-direction: column; }
    .toggle-title { font-size: 11px; font-weight: 600; }
    .toggle-desc { font-size: 9px; color: var(--text-muted); }
    .switch { position: relative; display: inline-block; width: 36px; height: 20px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0;
      background-color: var(--bg-card); transition: .3s;
    }
    .slider:before {
      position: absolute; content: ""; height: 14px; width: 14px;
      left: 3px; bottom: 3px; background-color: white; transition: .3s;
    }
    input:checked + .slider { background-color: var(--accent-emerald); }
    input:checked + .slider:before { transform: translateX(16px); }
    .slider.round { border-radius: 20px; }
    .slider.round:before { border-radius: 50%; }
    .input-budget-wrap { width: 90px; }
    .input-budget {
      width: 100%; padding: 4px 6px; border-radius: 4px;
      border: 1px solid var(--border-color); background: var(--bg-primary);
      color: var(--accent-emerald); font-weight: 700; font-size: 13px; text-align: center;
    }
    .input-budget:focus { outline: none; border-color: var(--accent-emerald); }
    .action-row { margin-top: 2px; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 7px 12px; border-radius: 6px; font-size: 11px; font-weight: 600;
      cursor: pointer; border: none; transition: background-color 0.2s, transform 0.1s;
    }
    .btn:active { transform: scale(0.98); }
    .btn-secondary {
      background-color: var(--bg-card); color: var(--text-main);
      border: 1px solid var(--border-color);
    }
    .btn-secondary:hover { background-color: var(--border-color); }
    .w-100 { width: 100%; }
  `]
})
export class SettingsComponent {
  fontSizes = [
    { value: 'small' as FontSizeType, label: 'Piccolo' },
    { value: 'medium' as FontSizeType, label: 'Medio' },
    { value: 'large' as FontSizeType, label: 'Grande' }
  ];

  themes = [
    { value: 'dark' as ThemeType, label: 'Scuro 🌙' },
    { value: 'light' as ThemeType, label: 'Bianco ☀️' },
    { value: 'cyber' as ThemeType, label: 'Cyber ⚡' },
    { value: 'gold' as ThemeType, label: 'Oro 🏆' }
  ];

  scopes = [
    { value: 'all' as WidgetScope, label: 'Tutte le schede 🌐' },
    { value: 'current' as WidgetScope, label: 'Solo questa scheda 🎯' }
  ];

  currentScope: WidgetScope = 'all';
  isVisible = true;

  constructor(
    private settingsService: SettingsService,
    private chromeStorage: ChromeStorageService
  ) {
    this.settingsService.visible$.subscribe((v) => this.isVisible = v);
    this.settingsService.scope$.subscribe((s) => this.currentScope = s);
  }

  get settings() {
    return this.settingsService.settings;
  }

  onBudgetToggle(value: boolean): void {
    this.settingsService.updateSettings({ enableBudget: value });
  }

  onBudgetChange(value: number): void {
    this.settingsService.updateSettings({ budget: Math.max(1, value || 500) });
  }

  onFontSizeChange(size: FontSizeType): void {
    this.settingsService.updateSettings({ fontSize: size });
  }

  onThemeChange(theme: ThemeType): void {
    this.settingsService.updateSettings({ theme });
  }

  onVisibilityToggle(visible: boolean): void {
    this.settingsService.setVisible(visible);
  }

  async onScopeChange(scope: WidgetScope): Promise<void> {
    if (scope === 'current') {
      const tabId = await this.chromeStorage.getCurrentTabId();
      this.settingsService.setScope('current', tabId);
    } else {
      this.settingsService.setScope('all');
    }
  }

  resetPosition(): void {
    this.settingsService.resetPosition();
    alert('Posizione del widget ripristinata in alto a destra!');
  }
}

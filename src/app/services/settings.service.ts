import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { WidgetSettings, WidgetScope, WidgetPosition, DEFAULT_SETTINGS, DEFAULT_POSITION } from '../models/settings.model';
import { ChromeStorageService } from './chrome-storage.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private settingsSubject = new BehaviorSubject<WidgetSettings>(DEFAULT_SETTINGS);
  private visibleSubject = new BehaviorSubject<boolean>(true);
  private scopeSubject = new BehaviorSubject<WidgetScope>('all');

  settings$ = this.settingsSubject.asObservable();
  visible$ = this.visibleSubject.asObservable();
  scope$ = this.scopeSubject.asObservable();

  constructor(private storage: ChromeStorageService) {
    this.loadSettings();
    this.storage.onChanged().subscribe((changes) => {
      if (changes['widgetSettings']) {
        this.settingsSubject.next({ ...DEFAULT_SETTINGS, ...changes['widgetSettings'].newValue });
      }
      if (changes['widgetVisible'] !== undefined) {
        this.visibleSubject.next(changes['widgetVisible'].newValue !== false);
      }
      if (changes['widgetScope']) {
        this.scopeSubject.next(changes['widgetScope'].newValue || 'all');
      }
    });
  }

  get settings(): WidgetSettings {
    return this.settingsSubject.value;
  }

  get isVisible(): boolean {
    return this.visibleSubject.value;
  }

  async loadSettings(): Promise<void> {
    const data = await this.storage.get<{
      widgetSettings?: Partial<WidgetSettings>;
      widgetVisible?: boolean;
      widgetScope?: WidgetScope;
    }>(['widgetSettings', 'widgetVisible', 'widgetScope']);

    if (data.widgetSettings) {
      this.settingsSubject.next({ ...DEFAULT_SETTINGS, ...data.widgetSettings });
    }
    this.visibleSubject.next(data.widgetVisible !== false);
    this.scopeSubject.next(data.widgetScope || 'all');
  }

  async updateSettings(partial: Partial<WidgetSettings>): Promise<void> {
    const updated = { ...this.settings, ...partial };
    this.settingsSubject.next(updated);
    await this.storage.set({ widgetSettings: updated });
    this.storage.notifyUpdate();
  }

  async setVisible(visible: boolean): Promise<void> {
    this.visibleSubject.next(visible);
    await this.storage.set({ widgetVisible: visible });
    this.storage.notifyUpdate();
  }

  async setScope(scope: WidgetScope, tabId?: number | null): Promise<void> {
    this.scopeSubject.next(scope);
    await this.storage.set({
      widgetScope: scope,
      targetTabId: scope === 'current' ? tabId ?? null : null
    });
    this.storage.notifyUpdate();
  }

  async resetPosition(): Promise<void> {
    await this.storage.set({ widgetPosition: DEFAULT_POSITION });
    this.storage.notifyUpdate();
  }
}

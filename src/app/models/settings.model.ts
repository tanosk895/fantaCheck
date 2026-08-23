export type ThemeType = 'dark' | 'light' | 'cyber' | 'gold';
export type FontSizeType = 'small' | 'medium' | 'large';
export type WidgetScope = 'all' | 'current';

export interface WidgetSettings {
  fontSize: FontSizeType;
  theme: ThemeType;
  height: number;
  width: number;
  budget: number;
  enableBudget: boolean;
}

export interface WidgetPosition {
  top: number;
  right?: number;
  left?: number;
}

export interface ExtensionState {
  playersData: import('./player.model').Player[];
  widgetVisible: boolean;
  widgetPosition: WidgetPosition;
  widgetSettings: WidgetSettings;
  widgetScope: WidgetScope;
  targetTabId: number | null;
  lastUpdated: string | null;
}

export const DEFAULT_SETTINGS: WidgetSettings = {
  fontSize: 'medium',
  theme: 'dark',
  height: 380,
  width: 300,
  budget: 500,
  enableBudget: false
};

export const DEFAULT_POSITION: WidgetPosition = {
  top: 20,
  right: 20
};

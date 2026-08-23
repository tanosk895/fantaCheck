import { Injectable, NgZone } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChromeStorageService {
  private changesSubject = new Subject<{ [key: string]: chrome.storage.StorageChange }>();

  constructor(private ngZone: NgZone) {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local') {
          this.ngZone.run(() => this.changesSubject.next(changes));
        }
      });
    }
  }

  get<T>(keys: string | string[]): Promise<T> {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(keys, (result) => {
          this.ngZone.run(() => resolve(result as T));
        });
      } else {
        resolve({} as T);
      }
    });
  }

  set(data: Record<string, unknown>): Promise<void> {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set(data, () => {
          this.ngZone.run(() => resolve());
        });
      } else {
        resolve();
      }
    });
  }

  onChanged(): Observable<{ [key: string]: chrome.storage.StorageChange }> {
    return this.changesSubject.asObservable();
  }

  notifyUpdate(): void {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ action: 'NOTIFY_UPDATE' }).catch(() => {});
    }
  }

  openExternalUrl(url: string): void {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank');
    }
  }

  getCurrentTabId(): Promise<number | null> {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          resolve(tabs?.[0]?.id ?? null);
        });
      } else {
        resolve(null);
      }
    });
  }
}

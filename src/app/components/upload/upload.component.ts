import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlayersService } from '../../services/players.service';
import { ChromeStorageService } from '../../services/chrome-storage.service';

@Component({
  selector: 'fc-upload',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="upload-section">
      <div class="drop-zone"
           [class.dragover]="isDragover"
           (dragenter)="onDragEnter($event)"
           (dragover)="onDragOver($event)"
           (dragleave)="onDragLeave($event)"
           (drop)="onDrop($event)">
        <div class="upload-icon">📊</div>
        <p class="drop-title">Carica Listone (Excel / CSV)</p>
        <a class="link-download-excel" (click)="openDownloadLink($event)">
          🔗 Scarica Listone da Fantacalcio.it
        </a>
        <p class="drop-sub">Supporta .xlsx, .xls e .csv (es. Svincolati)</p>
        <label for="excelInput" class="btn btn-primary">
          <span>📁 Sfoglia File</span>
          <input type="file" id="excelInput" #fileInput accept=".xlsx,.xls,.csv" hidden
                 (change)="onFileSelected($event)">
        </label>
      </div>
    </section>
  `,
  styles: [`
    .upload-section { width: 100%; }
    .drop-zone {
      border: 2px dashed var(--border-color);
      border-radius: 10px;
      padding: 12px;
      text-align: center;
      background: rgba(30, 41, 59, 0.5);
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .drop-zone.dragover {
      border-color: var(--accent-emerald);
      background: rgba(16, 185, 129, 0.1);
    }
    .upload-icon { font-size: 26px; }
    .drop-title { font-size: 12px; font-weight: 600; margin: 0; }
    .drop-sub { font-size: 10px; color: var(--text-muted); margin: 0; }
    .link-download-excel {
      color: var(--accent-emerald);
      font-size: 11px;
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      border-radius: 4px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
      transition: all 0.15s ease;
      cursor: pointer;
    }
    .link-download-excel:hover {
      background: rgba(16, 185, 129, 0.25);
      border-color: var(--accent-emerald);
      text-decoration: underline;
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
    .btn:active { transform: scale(0.98); }
    .btn-primary {
      background-color: var(--accent-emerald);
      color: #000;
    }
    .btn-primary:hover {
      background-color: var(--accent-emerald-hover);
    }
  `]
})
export class UploadComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  isDragover = false;

  constructor(
    private playersService: PlayersService,
    private chromeStorage: ChromeStorageService
  ) {}

  openDownloadLink(event: Event): void {
    event.preventDefault();
    this.chromeStorage.openExternalUrl('https://www.fantacalcio.it/quotazioni-fantacalcio');
  }

  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragover = true;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragover = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragover = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFile(input.files[0]);
    }
  }

  private async processFile(file: File): Promise<void> {
    try {
      const count = await this.playersService.handleFile(file);
      alert(`Caricati con successo ${count} giocatori!`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Errore nel parsing del file.');
    }
  }
}

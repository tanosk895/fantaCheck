import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from './components/header/header.component';
import { UploadComponent } from './components/upload/upload.component';
import { StatusCardComponent } from './components/status-card/status-card.component';
import { SettingsComponent } from './components/settings/settings.component';
import { ExportSectionComponent } from './components/export-section/export-section.component';
import { DataManagementComponent } from './components/data-management/data-management.component';
import { PreviewTableComponent } from './components/preview-table/preview-table.component';

@Component({
  selector: 'fc-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeaderComponent,
    UploadComponent,
    StatusCardComponent,
    SettingsComponent,
    ExportSectionComponent,
    DataManagementComponent,
    PreviewTableComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'FantaCheck';
}

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Player, PlayerRole } from '../models/player.model';
import { ChromeStorageService } from './chrome-storage.service';
import * as XLSX from 'xlsx';

@Injectable({ providedIn: 'root' })
export class PlayersService {
  private playersSubject = new BehaviorSubject<Player[]>([]);
  players$ = this.playersSubject.asObservable();

  constructor(private storage: ChromeStorageService) {
    this.loadPlayers();
    this.storage.onChanged().subscribe((changes) => {
      if (changes['playersData']) {
        this.playersSubject.next(changes['playersData'].newValue || []);
      }
    });
  }

  get players(): Player[] {
    return this.playersSubject.value;
  }

  async loadPlayers(): Promise<void> {
    const data = await this.storage.get<{ playersData?: Player[] }>('playersData');
    this.playersSubject.next(data.playersData || []);
  }

  async handleFile(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target!.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];

          let jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

          if (!this.hasColumns(jsonRows)) {
            jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '', range: 1 });
          }

          if (jsonRows.length > 0) {
            jsonRows = jsonRows.map((row) => {
              const normalized: Record<string, unknown> = {};
              Object.keys(row).forEach((k) => { normalized[k.trim()] = row[k]; });
              return normalized;
            });
          }

          if (!this.hasColumns(jsonRows)) {
            reject(new Error('Intestazioni colonne non trovate. Assicurati che il file abbia le colonne: R, RM, Nome, Squadra, Qt.A'));
            return;
          }

          if (jsonRows.length === 0) {
            reject(new Error('Il file caricato è vuoto o non ha righe valide.'));
            return;
          }

          const existingData = await this.storage.get<{ playersData?: Player[] }>('playersData');
          const oldPlayers = existingData.playersData || [];
          const oldTakenMap = new Map<string, { taken: boolean; price: number }>();
          oldPlayers.forEach((p) => {
            if (p.taken) {
              oldTakenMap.set(p.nome.toLowerCase().trim(), { taken: true, price: p.price });
            }
          });

          const normalizedPlayers = this.parseAndNormalizeRows(jsonRows, oldTakenMap);

          await this.storage.set({
            playersData: normalizedPlayers,
            lastUpdated: new Date().toISOString()
          });
          this.playersSubject.next(normalizedPlayers);
          this.storage.notifyUpdate();
          resolve(normalizedPlayers.length);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  async toggleTaken(id: string, price?: number): Promise<void> {
    const players = [...this.players];
    const idx = players.findIndex((p) => p.id === id);
    if (idx === -1) return;

    const p = { ...players[idx] };
    if (!p.taken) {
      p.taken = true;
      p.price = price ?? p.quotazione;
    } else {
      p.taken = false;
      p.price = 0;
    }
    players[idx] = p;

    await this.storage.set({ playersData: players });
    this.playersSubject.next(players);
    this.storage.notifyUpdate();
  }

  async clearAll(): Promise<void> {
    await this.storage.set({ playersData: [] });
    this.playersSubject.next([]);
    this.storage.notifyUpdate();
  }

  downloadSampleExcel(): void {
    const sampleData = [
      { Nome: 'Sommer Yann', R: 'P', RM: 'Por', Squadra: 'Inter', Quotazione: 18 },
      { Nome: 'Maignan Mike', R: 'P', RM: 'Por', Squadra: 'Milan', Quotazione: 17 },
      { Nome: 'Di Gregorio Michele', R: 'P', RM: 'Por', Squadra: 'Juventus', Quotazione: 16 },
      { Nome: 'Dimarco Federico', R: 'D', RM: 'Ds;E', Squadra: 'Inter', Quotazione: 22 },
      { Nome: 'Theo Hernandez', R: 'D', RM: 'Ds;E', Squadra: 'Milan', Quotazione: 21 },
      { Nome: 'Bremer Gleison', R: 'D', RM: 'Dc', Squadra: 'Juventus', Quotazione: 20 },
      { Nome: 'Barella Nicolo', R: 'C', RM: 'C', Squadra: 'Inter', Quotazione: 24 },
      { Nome: 'Pulisic Christian', R: 'C', RM: 'W;T', Squadra: 'Milan', Quotazione: 28 },
      { Nome: 'Koopmeiners Teun', R: 'C', RM: 'C;T', Squadra: 'Juventus', Quotazione: 27 },
      { Nome: 'Lautaro Martinez', R: 'A', RM: 'Pc', Squadra: 'Inter', Quotazione: 38 },
      { Nome: 'Vlahovic Dusan', R: 'A', RM: 'Pc', Squadra: 'Juventus', Quotazione: 36 },
      { Nome: 'Kvaratskhelia Khvicha', R: 'A', RM: 'A', Squadra: 'Napoli', Quotazione: 35 },
      { Nome: 'Thuram Marcus', R: 'A', RM: 'A;Pc', Squadra: 'Inter', Quotazione: 34 },
      { Nome: 'Retegui Mateo', R: 'A', RM: 'Pc', Squadra: 'Atalanta', Quotazione: 33 }
    ];
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Fantacalcio');
    XLSX.writeFile(workbook, 'listone_fantacalcio_esempio.xlsx');
  }

  private hasColumns(rows: Record<string, unknown>[]): boolean {
    if (!rows || rows.length === 0) return false;
    const keys = Object.keys(rows[0]);
    return keys.some((k) => /^nome$/i.test(k)) && keys.some((k) => /^r$/i.test(k));
  }

  private parseAndNormalizeRows(
    rows: Record<string, unknown>[],
    oldTakenMap: Map<string, { taken: boolean; price: number }>
  ): Player[] {
    return rows.map((row, index) => {
      const keys = Object.keys(row);

      const keyNome = keys.find((k) => /^nome$/i.test(k));
      const keyRuolo = keys.find((k) => /^r$/i.test(k));
      const keyRM = keys.find((k) => /^rm$/i.test(k));
      const keySquadra = keys.find((k) => /^squadra$/i.test(k));
      const keyQt = keys.find((k) => /^qt\.a$/i.test(k));

      const rawNome = String(row[keyNome!] || '').trim();
      const rawRuolo = String(row[keyRuolo!] || '').trim().toUpperCase();
      const rawRM = String(row[keyRM!] || '').trim();
      const cleanRM = rawRM.split(/[\s;,;/]+/).filter(Boolean).join(';');
      const rawSquadra = String(row[keySquadra!] || '').trim();
      const rawQt = parseInt(String(row[keyQt!])) || 1;

      let role: PlayerRole = 'C';
      if (rawRuolo.startsWith('P') || rawRuolo.includes('POR')) role = 'P';
      else if (rawRuolo.startsWith('D') || rawRuolo.includes('DIF')) role = 'D';
      else if (rawRuolo.startsWith('C') || rawRuolo.includes('CEN')) role = 'C';
      else if (rawRuolo.startsWith('A') || rawRuolo.includes('ATT')) role = 'A';

      const oldData = oldTakenMap.get(rawNome.toLowerCase());

      return {
        id: `p_${index}_${rawNome.replace(/[^a-zA-Z0-9]/g, '_')}`,
        nome: rawNome || `Giocatore ${index + 1}`,
        ruolo: role,
        rm: cleanRM,
        squadra: rawSquadra || 'Serie A',
        quotazione: rawQt,
        taken: oldData?.taken ?? false,
        price: oldData?.price ?? 0
      };
    }).filter((p) => p.nome.length > 0);
  }
}

import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';

export interface Entry {
  id?: number;
  type: 'vocabulary' | 'verb' | 'phrase';
  euskera: string;
  castellano: string;
  nextReviewTime: number; // Timestamp for next review
  streak: number; // Consecutive correct answers
  createdAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class DbService extends Dexie {
  entries!: Table<Entry, number>;

  constructor() {
    super('EuskeraLearningDB');
    this.version(1).stores({
      entries: '++id, type, nextReviewTime, createdAt'
    });
  }

  async addEntry(entry: Omit<Entry, 'id' | 'nextReviewTime' | 'streak' | 'createdAt'>) {
    const newEntry: Entry = {
      ...entry,
      nextReviewTime: Date.now(),
      streak: 0,
      createdAt: Date.now()
    };
    return this.entries.add(newEntry);
  }

  async getEntriesByType(type: 'vocabulary' | 'verb' | 'phrase') {
    return this.entries.where('type').equals(type).toArray();
  }

  async getAllEntries() {
    return this.entries.orderBy('createdAt').reverse().toArray();
  }

  async getDueEntries() {
    const now = Date.now();
    return this.entries.where('nextReviewTime').belowOrEqual(now).toArray();
  }

  async updateEntryProgress(id: number, knowIt: boolean) {
    const entry = await this.entries.get(id);
    if (!entry) return;

    if (knowIt) {
      entry.streak += 1;
      // Exponential backoff for known words (e.g., 1 day, 2 days, 4 days...)
      const hoursDelay = 24 * Math.pow(2, entry.streak - 1);
      entry.nextReviewTime = Date.now() + hoursDelay * 60 * 60 * 1000;
    } else {
      entry.streak = 0;
      // Repeat later in 10 minutes
      entry.nextReviewTime = Date.now() + 10 * 60 * 1000;
    }

    await this.entries.put(entry);
  }

  async exportData() {
    const allEntries = await this.getAllEntries();
    const dataStr = JSON.stringify(allEntries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', url);
    linkElement.setAttribute('download', 'euskera_data.json');
    linkElement.click();
    
    URL.revokeObjectURL(url);
  }

  async importData(file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const contents = e.target?.result as string;
          const data: Entry[] = JSON.parse(contents);
          
          if (!Array.isArray(data)) {
            throw new Error('El archivo no tiene el formato correcto');
          }
          
          await this.entries.clear();
          await this.entries.bulkPut(data);
          resolve();
        } catch (error) {
          console.error('Error al importar datos', error);
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  }

  async deleteEntry(id: number) {
    return this.entries.delete(id);
  }
}

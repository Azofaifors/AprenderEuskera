import { Injectable, signal } from '@angular/core';
import { DbService, Entry } from './db.service';

@Injectable({
  providedIn: 'root'
})
export class LearningService {
  queue = signal<Entry[]>([]);
  currentIndex = signal<number>(0);
  currentSessionCount = signal<number>(0);

  constructor(private db: DbService) {}

  async loadDueEntries() {
    let entries = await this.db.getDueEntries();
    
    // Si no hay nada "pendiente" para repasar por el algoritmo de tiempo, 
    // pero el usuario quiere seguir estudiando, le damos todas las entradas.
    if (entries.length === 0) {
      entries = await this.db.getAllEntries();
    }

    // Shuffle the entries for random order
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    
    this.queue.set(entries);
    this.currentIndex.set(0);
    this.currentSessionCount.set(0);
  }

  get currentEntry() {
    return this.queue()[this.currentIndex()];
  }

  get remaining() {
    return this.queue().length - this.currentIndex();
  }

  get isDone() {
    return this.currentIndex() >= this.queue().length;
  }

  async answer(knowIt: boolean) {
    const entry = this.currentEntry;
    if (!entry || !entry.id) return;

    await this.db.updateEntryProgress(entry.id, knowIt);
    
    // Log stats for this session
    this.currentSessionCount.update(c => c + 1);

    if (!knowIt) {
      // If we didn't know it, push it to the end of the queue to see it again in this session
      this.queue.update(q => [...q, entry]);
    }
    
    this.currentIndex.update(i => i + 1);
  }
}

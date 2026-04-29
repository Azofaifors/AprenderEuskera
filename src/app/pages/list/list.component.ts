import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DbService, Entry } from '../../core/db.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss'
})
export class ListComponent implements OnInit {
  type = signal<'vocabulary' | 'verb' | 'phrase'>('vocabulary');
  entries = signal<Entry[]>([]);
  
  typeLabels = {
    vocabulary: 'Vocabulario',
    verb: 'Verbos',
    phrase: 'Frases'
  };

  constructor(private route: ActivatedRoute, private db: DbService) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const typeParam = params.get('type') as 'vocabulary' | 'verb' | 'phrase';
      if (typeParam) {
        this.type.set(typeParam);
        this.loadEntries();
      }
    });
  }

  async loadEntries() {
    const data = await this.db.getEntriesByType(this.type());
    this.entries.set(data);
  }

  async deleteEntry(id?: number) {
    if (!id) return;
    if (confirm('¿Seguro que quieres eliminar esta entrada?')) {
      await this.db.deleteEntry(id);
      this.loadEntries();
    }
  }
}

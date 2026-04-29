import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DbService } from '../../core/db.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  stats = signal({
    vocabulary: 0,
    verbs: 0,
    phrases: 0,
    due: 0
  });

  constructor(private db: DbService) {}

  async ngOnInit() {
    const vocab = await this.db.getEntriesByType('vocabulary');
    const verbs = await this.db.getEntriesByType('verb');
    const phrases = await this.db.getEntriesByType('phrase');
    const due = await this.db.getDueEntries();

    this.stats.set({
      vocabulary: vocab.length,
      verbs: verbs.length,
      phrases: phrases.length,
      due: due.length
    });
  }
}

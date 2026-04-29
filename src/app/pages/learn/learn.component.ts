import { Component, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LearningService } from '../../core/learning.service';

@Component({
  selector: 'app-learn',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './learn.component.html',
  styleUrl: './learn.component.scss'
})
export class LearnComponent implements OnInit {
  isFlipped = false;
  direction: 'toEuskera' | 'toCastellano' = 'toCastellano';
  studyMode: 'random' | 'showCastellano' | 'showEuskera' = 'random';

  currentEntry = computed(() => this.learning.currentEntry);
  isDone = computed(() => this.learning.isDone);
  remaining = computed(() => this.learning.remaining);
  sessionCount = computed(() => this.learning.currentSessionCount());

  isAnimating = false;

  constructor(public learning: LearningService) {}

  ngOnInit() {
    this.learning.loadDueEntries();
    this.updateDirection();
  }

  updateDirection() {
    if (this.studyMode === 'showCastellano') {
      this.direction = 'toEuskera'; // Front is Castellano, target Euskera
    } else if (this.studyMode === 'showEuskera') {
      this.direction = 'toCastellano'; // Front is Euskera, target Castellano
    } else {
      this.direction = Math.random() > 0.5 ? 'toEuskera' : 'toCastellano';
    }
  }

  onStudyModeChange() {
    if (!this.isFlipped) {
      this.updateDirection();
    }
  }

  flipCard() {
    if (this.isAnimating) return;
    this.isFlipped = !this.isFlipped;
  }

  async answer(knowIt: boolean) {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    this.isFlipped = false; // Start flipping back immediately
    
    // Wait for the flip animation (600ms according to SCSS) before updating the internal data
    setTimeout(async () => {
      await this.learning.answer(knowIt);
      this.updateDirection();
      this.isAnimating = false;
    }, 600);
  }

  restart() {
    this.learning.loadDueEntries();
  }
}

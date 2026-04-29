import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DbService } from '../../core/db.service';

@Component({
  selector: 'app-add',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add.component.html',
  styleUrl: './add.component.scss'
})
export class AddComponent {
  type: 'vocabulary' | 'verb' | 'phrase' = 'vocabulary';
  castellano: string = '';
  euskera: string = '';
  isSaving = false;
  successMessage = '';
  
  // Masive import
  isMassive = false;
  massJson: string = '';

  constructor(private db: DbService) {}

  async onSubmit() {
    if (!this.castellano || !this.euskera) return;
    
    this.isSaving = true;
    try {
      await this.db.addEntry({
        type: this.type,
        castellano: this.castellano,
        euskera: this.euskera
      });
      
      this.successMessage = '¡Añadido correctamente!';
      this.castellano = '';
      this.euskera = '';
      
      setTimeout(() => {
        this.successMessage = '';
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      this.isSaving = false;
    }
  }

  async onMassiveSubmit() {
    if (!this.massJson) return;
    this.isSaving = true;
    try {
      const parsed = JSON.parse(this.massJson);
      const entries = Array.isArray(parsed) ? parsed : [parsed];
      
      for (const item of entries) {
        if (item.type && item.castellano && item.euskera) {
           await this.db.addEntry({
             type: item.type,
             castellano: item.castellano,
             euskera: item.euskera
           });
        }
      }
      this.successMessage = `¡${entries.length} entradas masivas importadas con éxito!`;
      this.massJson = '';
      setTimeout(() => this.successMessage = '', 4000);
    } catch (e) {
      alert('Formato JSON inválido. Revisa la estructura.');
    } finally {
      this.isSaving = false;
    }
  }
}

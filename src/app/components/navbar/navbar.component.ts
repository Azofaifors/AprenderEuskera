import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DbService } from '../../core/db.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  private db = inject(DbService);

  async exportData() {
    await this.db.exportData();
  }

  async onFileSelected(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      try {
        await this.db.importData(file);
        alert('Datos importados correctamente.');
        window.location.reload();
      } catch (e) {
        alert('Hubo un error al importar los datos.');
      }
    }
  }
}

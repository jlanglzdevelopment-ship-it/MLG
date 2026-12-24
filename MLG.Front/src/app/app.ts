import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [MatTabsModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly secciones = [
    { ruta: '/articulos', nombre: 'Artículos' },
    { ruta: '/tiendas', nombre: 'Tiendas' },
    { ruta: '/clientes', nombre: 'Clientes' },
  ];
}

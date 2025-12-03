import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { MateriasService } from 'src/app/services/materias.service';
import { FacadeService } from 'src/app/services/facade.service';
import { MatDialog } from '@angular/material/dialog';
import { EditarMateriaModalComponent } from 'src/app/models/editar-materia-modal/editar-materia-modal.component';
import { EliminarUserModalComponent } from 'src/app/models/eliminar-user-modal/eliminar-user-modal.component';

@Component({
  selector: 'app-lista-materias-screen',
  templateUrl: './lista-materias-screen.component.html',
  styleUrls: ['./lista-materias-screen.component.scss']
})
export class ListaMateriasScreenComponent implements OnInit {

  userRole: string = '';
  public name_user: string = '';
  public rol: string = '';

  // 🔹 columnas base (las que ven todos)
  private columnasComunes: string[] = [
    'nrc',
    'nombre_materia',
    'seccion',
    'dias',
    'hora_inicio',
    'hora_fin',
    'salon',
    'programa_educativo',
    'profesor_nombre',
    'creditos'
  ];

  // 🔹 columnas que realmente usa la tabla
  displayedColumns: string[] = [];

  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private materiasService: MateriasService,
    private facadeService: FacadeService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.userRole = this.facadeService.getUserGroup();
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();

    // Solo admin y maestro pueden ver esta pantalla
    if (this.userRole !== 'administrador' && this.userRole !== 'maestro') {
      this.router.navigate(['/home']);
      return;
    }

    // 👉 armamos las columnas según el rol
    this.displayedColumns = [...this.columnasComunes];
    if (this.userRole === 'administrador') {
      this.displayedColumns.push('editar', 'eliminar');
    }

    this.cargarMaterias();
  }

  // 🔹 LISTAR TODAS LAS MATERIAS
  cargarMaterias(): void {
    this.materiasService.listar().subscribe({
      next: (resp: any[]) => {
        console.log('Materias desde backend:', resp);

        this.dataSource.data = resp;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;

        // filtro por nrc, nombre, programa, profesor
        this.dataSource.filterPredicate = (data: any, filter: string) => {
          const texto = (
            (data.nrc || '') + ' ' +
            (data.nombre_materia || '') + ' ' +
            (data.programa_educativo || '') + ' ' +
            (data.profesor_nombre || '')
          ).toLowerCase();
          return texto.includes(filter.trim().toLowerCase());
        };
      },
      error: (err) => {
        console.error('Error al listar materias', err);
      }
    });
  }

  applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.dataSource.filter = value.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  limpiarFiltro(input: HTMLInputElement): void {
    input.value = '';
    this.dataSource.filter = '';
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  nuevaMateria(): void {
    this.router.navigate(['/registro-materias']);
  }

  editarMateria(row: any): void {
    const dialogRef = this.dialog.open(EditarMateriaModalComponent, {
      width: '360px',
      data: {
        rol: 'materia',
        nombreMateria: row.nombre_materia
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.confirmar) {
        this.router.navigate(['/registro-materias', row.id]);
      }
    });
  }

  eliminarMateria(row: any): void {
    const dialogRef = this.dialog.open(EliminarUserModalComponent, {
      width: '328px',
      height: '288px',
      data: {
        id: row.id,
        rol: 'materia',
        nombre: row.nombre_materia,
        nrc: row.nrc
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.isDelete) {
        this.cargarMaterias();
      }
    });
  }
}

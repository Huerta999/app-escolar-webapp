import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AdministradoresService } from 'src/app/services/administradores.service';
import { AlumnosService } from 'src/app/services/alumnos.service';
import { MaestrosService } from 'src/app/services/maestros.service';
import { MateriasService } from 'src/app/services/materias.service';

@Component({
  selector: 'app-eliminar-user-modal',
  templateUrl: './eliminar-user-modal.component.html',
  styleUrls: ['./eliminar-user-modal.component.scss']
})
export class EliminarUserModalComponent implements OnInit {

  public rol: string = '';
  public id: number = 0;

  constructor(
    private administradoresService: AdministradoresService,
    private maestrosService: MaestrosService,
    private alumnosService: AlumnosService,
    private dialogRef: MatDialogRef<EliminarUserModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private materiasService: MateriasService
  ) { }

  ngOnInit(): void {
    this.rol = this.data.rol;
    this.id = this.data.id;
  }

  public cerrar_modal(): void {
    this.dialogRef.close({ isDelete: false });
  }

  public eliminarUser(): void {
    if (this.rol === 'administrador') {

      this.administradoresService.eliminarAdministrador(this.id).subscribe(
        response => {
          console.log(response);
          this.dialogRef.close({ isDelete: true });
        },
        error => {
          this.dialogRef.close({ isDelete: false });
        }
      );

    } else if (this.rol === 'maestro') {

      this.maestrosService.eliminarMaestro(this.id).subscribe(
        response => {
          console.log(response);
          this.dialogRef.close({ isDelete: true });
        },
        error => {
          this.dialogRef.close({ isDelete: false });
        }
      );

    } else if (this.rol === 'alumno') {

      this.alumnosService.eliminarAlumno(this.id).subscribe(
        response => {
          console.log(response);
          this.dialogRef.close({ isDelete: true });
        },
        error => {
          this.dialogRef.close({ isDelete: false });
        }
      );

    } else if (this.rol === 'materia') {

      this.materiasService.eliminar(this.id).subscribe({
        next: () => {
          console.log('Materia eliminada correctamente');
          this.dialogRef.close({ isDelete: true });
        },
        error: (err) => {
          console.error('Error al eliminar materia desde modal', err);
          this.dialogRef.close({ isDelete: false });
        }
      });

    }
  }
}

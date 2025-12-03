import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-editar-materia-modal',
  templateUrl: './editar-materia-modal.component.html',
  styleUrls: ['./editar-materia-modal.component.scss']
})
export class EditarMateriaModalComponent {
  rol: string = 'materia';
  nombreMateria: string = '';

  constructor(
    public dialogRef: MatDialogRef<EditarMateriaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { rol?: string; nombreMateria?: string }
  ) {
    if (data?.rol) {
      this.rol = data.rol;
    }
    if (data?.nombreMateria) {
      this.nombreMateria = data.nombreMateria;
    }
  }

  cerrar_modal(): void {
    this.dialogRef.close({ confirmar: false });
  }
  confirmarEdicion(): void {
    this.dialogRef.close({ confirmar: true });
  }
}

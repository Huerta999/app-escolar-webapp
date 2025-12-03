import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MateriasService, Materia } from 'src/app/services/materias.service';
import { FacadeService } from 'src/app/services/facade.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MaestrosService } from 'src/app/services/maestros.service';

@Component({
  selector: 'app-registro-materias-screen',
  templateUrl: './registro-materias-screen.component.html',
  styleUrls: ['./registro-materias-screen.component.scss']
})
export class RegistroMateriasScreenComponent implements OnInit {

  materiaForm!: FormGroup;

  programasEducativos = [
    'Ingeniería en Ciencias de la Computación',
    'Licenciatura en Ciencias de la Computación',
    'Ingeniería en Tecnologías de la Información'
  ];

  diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

  maestros: any[] = [];
  esEdicion = false;
  materiaId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private materiasService: MateriasService,
    private facadeService: FacadeService,
    private route: ActivatedRoute,
    private router: Router,
    private maestrosService: MaestrosService
  ) { }

  ngOnInit(): void {
    if (this.facadeService.getUserGroup() !== 'administrador') {
      this.router.navigate(['/home']);
      return;
    }

    this.inicializarFormulario();
    this.cargarMaestros();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.esEdicion = true;
      this.materiaId = +idParam;
      this.cargarMateria(this.materiaId);
    }
  }

  inicializarFormulario(): void {
    this.materiaForm = this.fb.group({
      nrc: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{5}$/)
        ]
      ],
      nombre: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/)
        ]
      ],
      seccion: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d{1,3}$/)
        ]
      ],
      dias: this.fb.group({
        Lunes: [false],
        Martes: [false],
        Miércoles: [false],
        Jueves: [false],
        Viernes: [false]
      }),
      hora_inicio: ['', Validators.required],
      hora_fin: ['', Validators.required],
      salon: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Za-z0-9\s-]{1,15}$/)
        ]
      ],
      programa_educativo: ['', Validators.required],
      profesor_id: ['', Validators.required],
      creditos: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[1-9][0-9]?$/)
        ]
      ]
    });
  }

  private cargarMaestros(): void {
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response: any) => {
        console.log('Respuesta de /lista-maestros/ para materias:', response);

        const lista = Array.isArray(response)
          ? response
          : (response.results || response.maestros || []);

        this.maestros = lista.map((m: any) => ({
          ...m,
          first_name: m.first_name ?? m.user?.first_name ?? '',
          last_name:  m.last_name  ?? m.user?.last_name  ?? '',
          email:      m.email      ?? m.user?.email      ?? ''
        }));

        console.log('Maestros procesados para el select:', this.maestros);
      },
      error: (err) => {
        console.error('Error al cargar maestros para materias', err);
        this.maestros = [];
      }
    });
  }

  cargarMateria(id: number): void {
    this.materiasService.obtener(id).subscribe((materiaApi: any) => {
      console.log('Materia para edición (API):', materiaApi);

      const diasArray: string[] = (materiaApi.dias || '')
        .split(',')
        .map((d: string) => d.trim())
        .filter((d: string) => d !== '');

      const diasGroup: any = {};
      this.diasSemana.forEach(dia => {
        diasGroup[dia] = diasArray.includes(dia);
      });

      this.materiaForm.patchValue({
        nrc: materiaApi.nrc,
        nombre: materiaApi.nombre_materia || '',
        seccion: materiaApi.seccion || '',
        dias: diasGroup,
        hora_inicio: materiaApi.hora_inicio || '',
        hora_fin: materiaApi.hora_fin || '',
        salon: materiaApi.salon || '',
        programa_educativo: materiaApi.programa_educativo || '',
        profesor_id: materiaApi.profesor || '',
        creditos: materiaApi.creditos || ''
      });
    });
  }

  obtenerDiasSeleccionados(): string[] {
    const dias = this.materiaForm.get('dias')?.value;
    const seleccionados: string[] = [];
    this.diasSemana.forEach(dia => {
      if (dias[dia]) {
        seleccionados.push(dia);
      }
    });
    return seleccionados;
  }

  hayAlMenosUnDia(): boolean {
    return this.obtenerDiasSeleccionados().length > 0;
  }

  horarioValido(): boolean {
    const inicio = this.materiaForm.get('hora_inicio')?.value;
    const fin = this.materiaForm.get('hora_fin')?.value;
    if (!inicio || !fin) {
      return true;
    }
    return inicio < fin;
  }

  guardar(): void {
    console.log('Intentando guardar materia...', this.materiaForm.value);

    if (this.materiaForm.invalid || !this.hayAlMenosUnDia() || !this.horarioValido()) {
      this.materiaForm.markAllAsTouched();
      alert('Revisa los campos marcados en rojo.');
      return;
    }

    const form = this.materiaForm.value;

    const materia: Materia = {
      nrc: form.nrc,
      nombre: form.nombre,
      seccion: form.seccion,
      dias: this.obtenerDiasSeleccionados(),
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin,
      salon: form.salon,
      programa_educativo: form.programa_educativo,
      profesor_id: +form.profesor_id,
      creditos: +form.creditos
    };

    const ejecutarGuardado = () => {
      if (this.esEdicion && this.materiaId !== null) {
        if (confirm('¿Seguro que deseas actualizar la materia?')) {
          this.materiasService.actualizar(this.materiaId, materia).subscribe({
            next: () => {
              alert('Materia actualizada correctamente.');
              this.router.navigate(['/lista-materias']);
            },
            error: (err) => {
              console.error('Error al actualizar materia', err);
              alert('Ocurrió un error al actualizar la materia.');
            }
          });
        }
      } else {
        this.materiasService.crear(materia).subscribe({
          next: () => {
            alert('Materia registrada correctamente.');
            this.router.navigate(['/lista-materias']);
          },
          error: (err) => {
            console.error('Error al crear materia', err);
            alert('Ocurrió un error al registrar la materia.');
          }
        });
      }
    };

    if (this.esEdicion) {
      ejecutarGuardado();
      return;
    }

    this.materiasService.verificarNrc(materia.nrc).subscribe({
      next: (resp: any) => {
        console.log('Respuesta verificarNrc:', resp);
        if (resp && resp.existe) {
          this.materiaForm.get('nrc')?.setErrors({ nrcRepetido: true });
          this.materiaForm.get('nrc')?.markAsTouched();
          alert('Ya existe una materia con ese NRC. Usa uno diferente.');
        } else {
          ejecutarGuardado();
        }
      },
      error: (err) => {
        console.error('Error al verificar NRC', err);
        ejecutarGuardado();
      }
    });
  }

  regresar(): void {
    this.router.navigate(['/lista-materias']);
  }

}

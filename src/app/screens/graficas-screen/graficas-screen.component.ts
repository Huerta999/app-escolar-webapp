import { Component, OnInit } from '@angular/core';
import DatalabelsPlugin from 'chartjs-plugin-datalabels';
import { AdministradoresService } from 'src/app/services/administradores.service';
import { ChartData, ChartType } from 'chart.js';

@Component({
  selector: 'app-graficas-screen',
  templateUrl: './graficas-screen.component.html',
  styleUrls: ['./graficas-screen.component.scss']
})
export class GraficasScreenComponent implements OnInit {

  // Variables
  public total_user: any = {};

  // ==========================================
  // 1. Histograma (Materias) - Este se queda estático por ahora
  // ==========================================
  lineChartData: ChartData<'line'> = {
    labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [
      {
        data: [89, 34, 43, 54, 28, 74, 93],
        label: 'Registro de materias',
        backgroundColor: '#F88406',
        borderColor: '#F88406', // Agregué color de línea
        pointBackgroundColor: '#fff',
        pointBorderColor: '#F88406',
        fill: true,
      }
    ]
  };
  lineChartOption = { responsive: true };
  lineChartPlugins = [DatalabelsPlugin];


  // ==========================================
  // 2. Barras (Eventos) - Este se queda estático por ahora
  // ==========================================
  barChartData: ChartData<'bar'> = {
    labels: ["Congreso", "FePro", "Presentación Doctoral", "Feria Matemáticas", "T-System"],
    datasets: [
      {
        data: [34, 43, 54, 28, 74],
        label: 'Eventos Académicos',
        backgroundColor: [
          '#F88406',
          '#FCFF44',
          '#82D3FB',
          '#FB82F5',
          '#2AD84A'
        ]
      }
    ]
  };
  barChartOption = { responsive: true };
  barChartPlugins = [DatalabelsPlugin];


  // ==========================================
  // 3. Circular (Pie) - DINÁMICO (USUARIOS)
  // ==========================================
  pieChartData: ChartData<'pie'> = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data: [0, 0, 0], // Inicializamos en 0
        label: 'Registro de usuarios',
        backgroundColor: [
          '#FCFF44', // Color Admins
          '#F1C8F2', // Color Maestros
          '#31E731'  // Color Alumnos
        ]
      }
    ]
  };
  pieChartOption = { responsive: true };
  pieChartPlugins = [DatalabelsPlugin];


  // ==========================================
  // 4. Doughnut - DINÁMICO (USUARIOS)
  // ==========================================
  doughnutChartData: ChartData<'doughnut'> = {
    labels: ["Administradores", "Maestros", "Alumnos"],
    datasets: [
      {
        data: [0, 0, 0], // Inicializamos en 0
        label: 'Registro de usuarios',
        backgroundColor: [
          '#F88406', // Color Admins
          '#FCFF44', // Color Maestros
          '#31E7E7'  // Color Alumnos
        ]
      }
    ]
  };
  doughnutChartOption = { responsive: true };
  doughnutChartPlugins = [DatalabelsPlugin];


  constructor(
    private administradoresServices: AdministradoresService
  ) { }

  ngOnInit(): void {
    this.obtenerTotalUsers();
  }

  public obtenerTotalUsers() {
    this.administradoresServices.getTotalUsuarios().subscribe(
      (response) => {
        this.total_user = response;
        console.log("Total usuarios: ", this.total_user);

        // EXTRAER DATOS REALES
        // Asegúrate que tu backend responda con estas llaves exactas: admins, maestros, alumnos
        const admins = response.admins;
        const maestros = response.maestros;
        const alumnos = response.alumnos;

        // ACTUALIZAR GRÁFICA DE PASTEL (PIE)
        this.pieChartData = {
          ...this.pieChartData,
          datasets: [
            {
              ...this.pieChartData.datasets[0],
              data: [admins, maestros, alumnos] // <--- AQUÍ INYECTAMOS LOS DATOS REALES
            }
          ]
        };

        // ACTUALIZAR GRÁFICA DE DONA (DOUGHNUT)
        this.doughnutChartData = {
          ...this.doughnutChartData,
          datasets: [
            {
              ...this.doughnutChartData.datasets[0],
              data: [admins, maestros, alumnos] // <--- AQUÍ INYECTAMOS LOS DATOS REALES
            }
          ]
        };

      }, (error) => {
        console.error("Error al obtener total de usuarios ", error);
        alert("No se pudo obtener el total de cada rol de usuarios");
      }
    );
  }
}

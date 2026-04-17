import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  model,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { MaterialModule } from '../../material.module';
import { CellService } from '../../core/services/cell.service';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { Cell } from '../../core/models/cell.model';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CepService } from '../../core/services/cep.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { TitleCasePipe } from '@angular/common';
import { Area } from '../../core/models/area.model';
import { AreaService } from '../../core/services/area.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, throttleTime } from 'rxjs';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-celulas',
  imports: [
    MaterialModule,
    FormsModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatExpansionModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatListModule
  ],
  templateUrl: './celulas.html',
  styleUrl: './celulas.scss',
})
export class Celulas implements OnInit, AfterViewInit {
  cellList!: Cell[];
  newCell!: Cell;
  cells = signal<Cell[]>([]);
  isLoading = signal<boolean>(true);
  private cd = inject(ChangeDetectorRef);
  private cellService = inject(CellService);
  readonly cellName = signal('');
  readonly name = model('');
  readonly dialog = inject(MatDialog);
  readonly panelOpenState = signal(false);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);
  displayedColumns: string[] = ['nome', 'area', 'tipo'];
  dataSource!: MatTableDataSource<Cell>;
  expandedElement = signal<Cell | null>(null);
  private refreshClick$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.refreshClick$.pipe(throttleTime(3000)).subscribe(() => {
      this.loadCells();
    });
  }

  ngOnInit(): void {
    this.cellList = [new Cell()];
    this.newCell = new Cell();
    this.getAllCells();
    this.loadCells();
  }

  loadCells() {
    this.cellService.getAll().subscribe({
      next: (data: Cell[]) => {
        this.dataSource = new MatTableDataSource(data);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;

        this.dataSource.filterPredicate = (data: Cell, filter: string) => {
          const searchStr = (
            data.nome! +
            data.address?.neighborhood +
            data.tipo +
            data.area?.nome +
            data.dia_semana
          ).toLowerCase();
          return searchStr.indexOf(filter.toLowerCase()) !== -1;
        };

        this.cd.detectChanges();
      },
      complete: () => {
        this.isLoading.set(false);
        this.snackBar.open('Lista atualizada com sucesso!', 'Fechar', { duration: 2000 });
      },
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  getAllCells(): void {
    this.cellService.getAll().subscribe({
      next: (resp: Cell[]) => {
        this.cellList = resp;
      },
      error: (err: Error) => console.log(err),
      complete: () => {
        this.cd.detectChanges();
      },
    });
  }

  editCell(cell: Cell) {
    this.router.navigate(['/cells/editar', cell._id]);
  }

  viewDetails(cell: Cell) {
    this.router.navigate(['/cells/detalhes', cell._id]);
  }

  openDetailDialog(cell: Cell) {
    this.dialog.open(CellDetailDialog, {
      data: { cell },
      height: '500px',
      width: '500px',
    });
  }

  openDialog(): void {
    const dialogRef = this.dialog.open(CreateCellDialog, {
      data: { name: this.name(), animal: this.cellName() },
      height: '700px',
      width: '500px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log('The dialog was closed');
      if (result !== undefined) {
        this.cellName.set(result);
      }
    });
  }
}

@Component({
  selector: 'dialog-overview-example-dialog',
  templateUrl: './nova-celula/newCell-dialog.html',
  styleUrls: ['./celulas.scss'],
  imports: [
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MaterialModule,
    ReactiveFormsModule,
  ],
})
export class CreateCellDialog {
  readonly dialogRef = inject(MatDialogRef<CreateCellDialog>);
  readonly data = inject<Cell>(MAT_DIALOG_DATA);
  area: Area = new Area();
  areas: Area[] = [];
  readonly cellName = model(this.data.nome);
  form: FormGroup;
  tiposArr: string[] = ['Casais', 'Solteiros', 'Solteiras', 'Mista'];
  schedulesArr: string[] = ['Segunda', 'Terça', 'Quarta', 'Sexta', 'Sábado'];

  private fb = inject(FormBuilder);
  private cepService = inject(CepService);
  private areaService = inject(AreaService);
  private cellService = inject(CellService);
  private snackBar: MatSnackBar = inject(MatSnackBar);
  private cd: ChangeDetectorRef = inject(ChangeDetectorRef);

  constructor() {
    this.getAllAreas();
    this.form = this.fb.group({
      nome: ['', Validators.required],
      horario: ['', Validators.required],
      dia_semana: ['', Validators.required],
      tipo: ['', Validators.required],
      areaNome: ['', Validators.required],
      area: this.fb.group({
        _id: [''],
        nome: ['', Validators.required],
        cidade: [''],
        pastores_gestores: [[]],
      }),
      ativa: [true],
      lideres: [[]],
      colideres: [[]],
      membros: [[]],
      visitas: [[]],
      address: this.fb.group({
        cep: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
        state: [{ value: '', disabled: true }],
        city: [{ value: '', disabled: true }],
        neighborhood: ['', Validators.required],
        street: ['', Validators.required],
        detail: [''],
        location: this.fb.group({
          type: ['Point'],
          coordinates: [[-49.066, -26.918]],
        }),
      }),
    });
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  buscarCep() {
    const cep = this.form.get('address.cep')?.value;
    if (cep && cep.length === 8) {
      this.cepService.buscarCep(cep).subscribe({
        next: (dados) => {
          // Preenche os campos do sub-grupo address
          this.form.get('address')?.patchValue({
            state: dados.state,
            city: dados.city,
            neighborhood: dados.neighborhood,
            street: dados.street,
          });
        },
        error: () => console.error('Erro ao buscar CEP'),
      });
    }
  }

  getAllAreas(): void {
    this.areaService.getAll().subscribe({
      next: (resp: Cell[]) => {
        this.areas = resp;
      },
    });
  }

  getAreaById(id: string) {
    this.areaService.getById(id).subscribe({
      next: (resp: Area) => {
        console.log(resp);
        this.area._id = resp._id;
        this.area.nome = resp.nome;
        this.area.cidade = resp.cidade;
        this.area.pastores_gestores = resp.pastores_gestores;
      },
      error: () => console.error('Erro ao buscar CEP'),
      complete: () => {
        this.cd.detectChanges();
      },
    });
  }

  onSubmit() {
    this.getAreaById(this.form.get('area._id')?.value);
    console.log('Objeto Area para API:', this.area);
    if (this.area) {
      const newCell: Cell = this.form.getRawValue();
      newCell.area = new Area();
      newCell.area.nome = this.area.nome;
      newCell.area.cidade = this.area.cidade;
      newCell.area.pastores_gestores = this.area.pastores_gestores;
      console.log('Objeto para API:', newCell);
      this.cellService.create(newCell).subscribe({
        next: (resp) => {
          this.snackBar.open('Célula criada com sucesso!', 'Fechar', { duration: 2000 });
          this.dialogRef.close();
        },
        error: (err: Error) => {
          this.snackBar.open(
            'Erro ao criar célula. Verifique conexão e informações digitadas',
            'Fechar',
            { duration: 2000 },
          );
        },
      });
    }
  }
}
@Component({
  selector: 'cellDetail-dialog',
  templateUrl: './detalhes-celula/cellDetail-dialog.html',
  styleUrls: ['./celulas.scss'],
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButtonModule, MatListModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CellDetailDialog implements OnInit {
  readonly dialogRef = inject(MatDialogRef<CellDetailDialog>);
  readonly data = inject<any>(MAT_DIALOG_DATA);
  detailCell: Cell = new Cell();

  ngOnInit() {
    this.detailCell = this.data.cell;
  }
}

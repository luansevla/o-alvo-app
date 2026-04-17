import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MaterialModule } from '../../material.module';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import {
  faUser,
  faArrowLeft,
  faCheck,
  faArrowRight,
  faEnvelope,
  faAddressCard,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CepService } from '../../core/services/cep.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User } from '../../core/models/user.model';
import UserService from '../../core/services/user.service';
import { AreaService } from '../../core/services/area.service';
import { Area } from '../../core/models/area.model';
import { first } from 'rxjs';
import { Router } from '@angular/router';
import { BrasilApi } from '../../core/models/brasilAPI.model';

@Component({
  selector: 'app-subscribe',
  standalone: true, // Adicionado se for standalone, caso contrário remova
  imports: [
    MaterialModule,
    MatStepperModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    MatProgressSpinnerModule,
  ],
  providers: [provideNgxMask()],
  templateUrl: './subscribe.html',
  styleUrl: './subscribe.scss',
})
export class Subscribe implements OnInit {
  firstFormGroup!: FormGroup;
  secondFormGroup!: FormGroup;
  thirdFormGroup!: FormGroup;
  newUser: User = new User();
  areas!: Area[];
  hidePassword = true;
  loadingCep = false;

  // Ícones
  faUser = faUser;
  faEnvelope = faEnvelope;
  faPhone = faPhone;
  faCheck = faCheck;
  faAddressCard = faAddressCard;
  faNext = faArrowRight;
  faPrev = faArrowLeft;

  constructor(
    private _formBuilder: FormBuilder,
    private cepService: CepService,
    private userService: UserService,
    private areaService: AreaService,
    private _snackBar: MatSnackBar,
    private router: Router,
    private cdRef: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.firstFormGroup = this._formBuilder.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      nascimento: [new Date(), [Validators.required]],
      contato: ['', Validators.required],
    });

    this.secondFormGroup = this._formBuilder.group({
      cep: ['', [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
      logradouro: ['', Validators.required],
      bairro: ['', Validators.required],
      cidade: ['', Validators.required],
      estado: [''],
      detail: ['', Validators.required],
      type: ['Point'],
      longitude: [''],
      latitude: [''],
    });

    this.thirdFormGroup = this._formBuilder.group({
      area: ['', Validators.required],
      document: [Validators.required],
      senha: ['', Validators.required],
      acordo: [false, [Validators.requiredTrue]],
    });
    this.loadAreas();
  }

  loadAreas() {
    this.areaService
      .getAll()
      .pipe(first()) // Pega o resultado e encerra o Observable
      .subscribe({
        next: (data: Area[]) => {
          this.areas = data;
          // Informa ao Angular que os dados mudaram após o check inicial
          this.cdRef.detectChanges();
        },
        error: (err: Error) => {
          console.error('Erro ao carregar áreas:', err);
          this._snackBar.open('Erro ao carregar lista de áreas', 'Fechar', { duration: 3000 });
        },
      });
  }

  userConstructor() {
    this.newUser = {
      name: this.firstFormGroup.get('name')?.value,
      email: this.firstFormGroup.get('email')?.value,
      birthDate: this.firstFormGroup.get('nascimento')?.value,
      contactPhone: this.firstFormGroup.get('contato')?.value,
      area: this.thirdFormGroup.get('area')?.value,
      password: this.thirdFormGroup.get('senha')?.value,
      accessLevel: 'MEMBRO',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),

      // PROPRIEDADES QUE ESTAVAM FALTANDO:
      document: this.thirdFormGroup.get('document')?.value,
      cells: [],

      address: {
        cep: this.secondFormGroup.get('cep')?.value,
        street: this.secondFormGroup.get('logradouro')?.value,
        neighborhood: this.secondFormGroup.get('bairro')?.value,
        city: this.secondFormGroup.get('cidade')?.value,
        state: this.secondFormGroup.get('estado')?.value,
        detail: this.secondFormGroup.get('detail')?.value,
        location: {
          type: 'Point',
          coordinates:
              [
                +this.secondFormGroup.get('latitude')?.value,
                +this.secondFormGroup.get('longitude')?.value
            ]
          ,
        },
      },
    } as User;
  }

  submit() {
    console.warn('Entrando no submit:  ', this.newUser)
      try {
        this.userConstructor();
        console.log('Usuário pronto para envio:', this.newUser);
        this.userService.create(this.newUser).subscribe({
          next: (data: User) => {
            this._snackBar.open(
              'Usuário criado com sucesso. Realize seu login.',
              'Fechar',
              {
                duration: 3000,
              },
            );
            this.firstFormGroup.reset();
            this.secondFormGroup.reset();
            this.thirdFormGroup.reset();
            this.router.navigateByUrl(`entrar`);
          },error: () => {
            this._snackBar.open('Não foi possível registrar o usuário. Verifique os dados inseridos e tente novamente.', 'Fechar', {
              duration: 3000,
            });
          }

        })
      } catch (error) {
        console.error('Erro ao construir objeto de usuário:', error);
      }
  }

  consultaCep() {
    const cep = this.secondFormGroup.get('cep')?.value;

    if (cep && cep.length >= 8) {
      this.loadingCep = true;

      this.cepService.buscarCep(cep).subscribe({
        next: (dados: BrasilApi) => {
          this.secondFormGroup.patchValue({
            logradouro: dados.street,

            bairro: dados.neighborhood,
            cidade: dados.city,
            estado: dados.state,
            longitude: dados.location!.coordinates!.longitude,
            latitude: dados.location!.coordinates!.latitude,
            type: 'Point',
          });
          this.loadingCep = false;
        },
        error: () => {
          this.loadingCep = false;
          this._snackBar.open('CEP não encontrado. Verifique os números.', 'Fechar', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        },
      });
    }
  }
}

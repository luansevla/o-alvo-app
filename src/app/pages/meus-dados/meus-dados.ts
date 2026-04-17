import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import UserService from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { MaterialModule } from '../../material.module';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-meus-dados',
  imports: [MaterialModule, MatProgressSpinnerModule, MatExpansionModule],
  templateUrl: './meus-dados.html',
  styleUrl: './meus-dados.scss',
})
export class MeusDados implements OnInit {
  user!: User
  readonly panelOpenState = signal(false);

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private userService: UserService,
    private cd: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.user = new User();
    const userEmail = localStorage.getItem('email');
    if (userEmail) {
      this.userService.getByEmail(userEmail!).subscribe({
        next: (data) => {
          this.user = data;
          localStorage.setItem('user_data', JSON.stringify(this.user));
        },
        error: (err) => {
          this.snackBar.open(err.message, 'fechar', { duration: 3000 });
        },
        complete: () => {
          this.cd.detectChanges();
          // this.getUserReload();
        },
      });
    } else {
      this.fetchUserData();
    }
    this.getUserData();
  }

  validToken() {
    const email = localStorage.getItem('email');
    if (email) {
      this.snackBar.open('Usuário recuperado com sucesso.', 'Fechar', { duration: 2000 });
    } else if (email) {
      this.userService.getByEmail(email).subscribe({
        next: (user) => {
          this.user = user;
          localStorage.setItem('user_data', JSON.stringify(user));
        },
      });
    }
  }

  getUserReload() {
    const email = localStorage.getItem('email');
    this.userService.getByEmail(email!).subscribe({
      next: (user) => {
        this.user = user;
        localStorage.setItem('user_data', JSON.stringify(user));
      },
    });
  }

  getUserData() {
    const userEmail = localStorage.getItem('email');
    if (userEmail) {
      this.userService.getByEmail(userEmail!).subscribe({
        next: (data) => {
          this.user = data;
          localStorage.setItem('user_data', JSON.stringify(this.user));
        },
        error: (err) => {
          this.snackBar.open(err.message, 'fechar', { duration: 3000 });
        },
      });
    } else {
      this.fetchUserData();
    }
  }

  fetchUserData() {
    const userEmail = localStorage.getItem('email');
    this.userService.getByEmail(userEmail!).subscribe({
      next: (data) => {
        this.user = data;
      },
      error: (err) => {
        this.snackBar.open(err.message, 'fechar', { duration: 3000 });
      },
    });
  }
}

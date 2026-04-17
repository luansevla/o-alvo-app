import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import UserService from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { MaterialModule } from '../../material.module';

@Component({
  selector: 'app-home',
  imports: [MaterialModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  loggedUser!: User;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    private userService: UserService,
  ) {}

  ngOnInit() {
    this.tokenGuard();
  }

  tokenGuard() {
    const token = localStorage.getItem('access_token');
    const name = localStorage.getItem('name');
    const email = localStorage.getItem('email');
    if (token || name || email) {
      this.userService.getByEmail(email!).subscribe({
        next: (result) => {
          this.loggedUser = result;
        },
      });
    } else {
      this.snackBar.open('Redirecionando para o login...', 'Fechar', { duration: 3000 });
      localStorage.clear();
      this.router.navigate(['entrar']);
    }
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/entrar']);
  }
}

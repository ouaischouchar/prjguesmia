import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent implements OnInit {
  mode: 'login' | 'register' = 'login';
  loading = false;
  error = '';
  success = '';

  form = this.fb.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['ROLE_PARTICIPANT', Validators.required]
  });

  constructor(
    private fb: NonNullableFormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.mode = (this.route.snapshot.data['mode'] as 'login' | 'register') || 'login';
  }

  switchMode(): void {
    this.mode = this.mode === 'login' ? 'register' : 'login';
    this.error = '';
    this.success = '';
  }

  submit(): void {
    this.error = '';
    this.success = '';
    const raw = this.form.getRawValue();
    if (this.mode === 'register' && !raw.fullName.trim()) {
      this.error = 'Le nom complet est requis';
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;

    const { email, password, fullName, role } = raw;
    const action$ = this.mode === 'login'
      ? this.authService.login({ email: email ?? '', password: password ?? '' })
      : this.authService.register({
          email: email ?? '',
          password: password ?? '',
          fullName: fullName ?? '',
          role: role ?? 'ROLE_PARTICIPANT'
        });

    action$.subscribe({
      next: () => {
        this.loading = false;
        const redirectUrl = this.route.snapshot.queryParamMap.get('redirect') || '/events';
        this.success = this.mode === 'login' ? 'Connexion reussie' : 'Compte cree avec succes';
        setTimeout(() => this.router.navigateByUrl(redirectUrl), 350);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || err?.message || 'Une erreur est survenue';
      }
    });
  }
}

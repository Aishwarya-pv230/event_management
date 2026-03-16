import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html'
})
export class LoginComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private auth  = inject(AuthService);
  private route = inject(ActivatedRoute);
  info  = '';
  error = '';

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  get emailErr() {
    const c = this.form.get('email');
    if (!c?.dirty) return '';
    if (c.errors?.['required']) return 'Email is required';
    if (c.errors?.['email'])    return 'Please enter a valid email address';
    return '';
  }

  get passErr() {
    const c = this.form.get('password');
    if (!c?.dirty) return '';
    if (c.errors?.['required'])   return 'Password is required';
    if (c.errors?.['minlength'])  return 'Password must be at least 6 characters';
    return '';
  }

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      if (p['info']) this.info = p['info'];
    });
  }

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    try {
      await this.auth.login(
        this.form.value.email!,
        this.form.value.password!
      );
    } catch (err: any) {
      if (err.code === 'auth/user-not-found' ||
          err.code === 'auth/wrong-password' ||
          err.code === 'auth/invalid-credential') {
        this.error = 'No account found with these credentials. Please check your email and password.';
      } else if (err.code === 'auth/too-many-requests') {
        this.error = 'Too many failed attempts. Please try again later.';
      } else {
        this.error = err.message;
      }
    }
  }
}
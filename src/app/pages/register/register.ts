import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, 
         ValidationErrors, Validators, 
         ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';

function passwordStrength(control: AbstractControl): ValidationErrors | null {
  const val = control.value || '';
  if (val.length < 6) return { tooShort: true };
  if (!/[0-9]/.test(val)) return { noNumber: true };
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html'
})
export class RegisterComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  error = '';

  form = this.fb.group({
    name:     ['', [Validators.required, Validators.minLength(2)]],
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, passwordStrength]]
  });

  get nameErr() {
    const c = this.form.get('name');
    if (!c?.dirty) return '';
    if (c.errors?.['required'])   return 'Name is required';
    if (c.errors?.['minlength'])  return 'Name must be at least 2 characters';
    return '';
  }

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
    if (c.errors?.['required'])  return 'Password is required';
    if (c.errors?.['tooShort'])  return 'Password must be at least 6 characters';
    if (c.errors?.['noNumber'])  return 'Password must contain at least one number';
    return '';
  }

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    try {
      await this.auth.register(
        this.form.value.email!,
        this.form.value.password!,
        this.form.value.name!
      );
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        this.router.navigate(['/login'],
          { queryParams: { info: 'Account already exists. Please log in.' } });
      } else {
        this.error = err.message;
      }
    }
  }
}
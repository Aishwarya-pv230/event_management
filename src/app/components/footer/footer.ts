import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './footer.html'
})
export class FooterComponent {
  contactForm = {
    name: '',
    email: '',
    subject: 'general',
    message: ''
  };
  submitted = false;
  error = '';

  subjects = [
    { id: 'general',   label: 'General Inquiry' },
    { id: 'admin',     label: 'Become an Admin / Organizer' },
    { id: 'bug',       label: 'Report a Bug / Issue' },
    { id: 'event',     label: 'Event Related Query' },
    { id: 'payment',   label: 'Payment Issue' },
  ];

  submit() {
    if (!this.contactForm.name ||
        !this.contactForm.email ||
        !this.contactForm.message) {
      this.error = 'Please fill in all fields.';
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.contactForm.email)) {
      this.error = 'Please enter a valid email address.';
      return;
    }
    this.error = '';
    this.submitted = true;
    this.contactForm = {
      name: '', email: '',
      subject: 'general', message: ''
    };
    setTimeout(() => this.submitted = false, 5000);
  }
}
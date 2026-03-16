import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';
import { User } from '@angular/fire/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html'
})
export class NavbarComponent implements OnInit {
  auth = inject(AuthService);
  user: User | null = null;
  admin = signal(false);

  ngOnInit() {
    this.auth.currentUser$.subscribe(async u => {
      this.user = u;
      this.admin.set(u ? await this.auth.isAdmin() : false);
    });
  }
  logout() { this.auth.logout(); }
}
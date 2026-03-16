import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Firestore, collection, getDocs, query, orderBy } from '@angular/fire/firestore';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './home.html'
})
export class HomeComponent implements OnInit {
  private fs     = inject(Firestore);
  private router = inject(Router);
  events: any[]  = [];

  async ngOnInit() {
    try {
      const col = collection(this.fs, 'events');
      const snapshot = await getDocs(query(col, orderBy('date', 'asc')));
      this.events = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      console.log('Events loaded:', this.events.length);
    } catch (err) {
      console.log('Error:', err);
    }
  }

  goToEvents() {
    this.router.navigate(['/events']);
  }
}
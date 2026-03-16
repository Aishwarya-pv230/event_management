import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Firestore, collection, getDocs, addDoc, deleteDoc, doc, orderBy, query } from '@angular/fire/firestore';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './admin-dashboard.html'
})
export class AdminDashboardComponent implements OnInit {
  private fs = inject(Firestore);
  private fb = inject(FormBuilder);
  events: any[] = [];
  success = '';

  form = this.fb.group({
    title:       ['', Validators.required],
    description: ['', Validators.required],
    category:    ['', Validators.required],
    date:        ['', Validators.required],
    location:    ['', Validators.required],
    capacity:    [50, Validators.required],
    price:       [0, Validators.required],
  });

  async ngOnInit() { await this.loadEvents(); }

  async loadEvents() {
    const col = collection(this.fs, 'events');
    const snapshot = await getDocs(query(col, orderBy('date', 'asc')));
    this.events = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  }

  async createEvent() {
    if (this.form.invalid) return;
    const v = this.form.value;
    const col = collection(this.fs, 'events');
    await addDoc(col, {
      title:       v.title,
      description: v.description,
      category:    v.category,
      date:        new Date(v.date!).toISOString(),
      location:    v.location,
      capacity:    v.capacity,
      price:       v.price,
      registered:  0,
      createdAt:   new Date().toISOString()
    });
    this.form.reset({ capacity: 50, price: 0 });
    this.success = 'Event created successfully!';
    setTimeout(() => this.success = '', 3000);
    await this.loadEvents();
  }

  async remove(id: string) {
    if (confirm('Delete this event?')) {
      await deleteDoc(doc(this.fs, 'events', id));
      await this.loadEvents();
    }
  }
}
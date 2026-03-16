import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, getDocs, query, orderBy, doc, updateDoc, addDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  templateUrl: './events.html'
})
export class EventsComponent implements OnInit {
  private fs   = inject(Firestore);
  private auth = inject(Auth);

  categories = ['All', 'Music', 'Technology', 'Sports', 'Art', 'Business'];
  active     = signal('All');
  allEvents: any[] = [];
  events:    any[] = [];

  selectedEvent: any = null;
  step = 1;

  reg = {
    name: '', email: '', phone: '',
    tickets: 1, payment: ''
  };

  // Validation errors
  errors = {
    name: '', email: '', phone: ''
  };

  paymentMethods = [
    { id: 'UPI',        icon: '📱', name: 'UPI (GPay / PhonePe / Paytm)' },
    { id: 'Card',       icon: '💳', name: 'Credit / Debit Card' },
    { id: 'NetBanking', icon: '🏦', name: 'Net Banking' },
    { id: 'Cash',       icon: '💵', name: 'Pay at Venue' },
  ];

  async ngOnInit() { await this.loadAllEvents(); }

  async loadAllEvents() {
    try {
      const col      = collection(this.fs, 'events');
      const snapshot = await getDocs(query(col, orderBy('date', 'asc')));
      this.allEvents = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      this.events    = this.allEvents;
    } catch (err) { console.log('Error:', err); }
  }

  filter(cat: string) {
    this.active.set(cat);
    this.events = cat === 'All'
      ? this.allEvents
      : this.allEvents.filter(e => e.category === cat);
  }

  openEvent(event: any) {
    this.selectedEvent = event;
    this.step = 1;
    this.reg  = { name: '', email: '', phone: '', tickets: 1, payment: '' };
    this.errors = { name: '', email: '', phone: '' };
    const user = this.auth.currentUser;
    if (user?.email) this.reg.email = user.email;
  }

  closeModal() {
    this.selectedEvent = null;
    this.step = 1;
  }

  changeTickets(delta: number) {
    const max = this.selectedEvent.capacity - this.selectedEvent.registered;
    this.reg.tickets = Math.min(max, Math.max(1, this.reg.tickets + delta));
  }

  // ── Validation ─────────────────────────────────────
  validateName(): boolean {
    if (!this.reg.name.trim()) {
      this.errors.name = 'Full name is required';
      return false;
    }
    if (this.reg.name.trim().length < 3) {
      this.errors.name = 'Name must be at least 3 characters';
      return false;
    }
    if (!/^[a-zA-Z\s]+$/.test(this.reg.name.trim())) {
      this.errors.name = 'Name can only contain letters and spaces';
      return false;
    }
    this.errors.name = '';
    return true;
  }

  validateEmail(): boolean {
    if (!this.reg.email.trim()) {
      this.errors.email = 'Email is required';
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.reg.email.trim())) {
      this.errors.email = 'Please enter a valid email address';
      return false;
    }
    this.errors.email = '';
    return true;
  }

  validatePhone(): boolean {
    if (!this.reg.phone.trim()) {
      this.errors.phone = 'Phone number is required';
      return false;
    }
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!/^\d+$/.test(this.reg.phone.trim())) {
      this.errors.phone = 'Phone number can only contain digits';
      return false;
    }
    if (this.reg.phone.trim().length !== 10) {
      this.errors.phone = 'Phone number must be exactly 10 digits';
      return false;
    }
    if (!phoneRegex.test(this.reg.phone.trim())) {
      this.errors.phone = 'Please enter a valid Indian mobile number';
      return false;
    }
    this.errors.phone = '';
    return true;
  }

  validateAndProceed() {
    const nameOk  = this.validateName();
    const emailOk = this.validateEmail();
    const phoneOk = this.validatePhone();
    if (nameOk && emailOk && phoneOk) {
      this.step = 3;
    }
  }

  get totalPrice() {
    return this.reg.tickets * (this.selectedEvent?.price || 0);
  }

  async confirmRegistration() {
    try {
      const regCol = collection(this.fs, 'registrations');
      await addDoc(regCol, {
        eventId:      this.selectedEvent.id,
        eventTitle:   this.selectedEvent.title,
        name:         this.reg.name,
        email:        this.reg.email,
        phone:        this.reg.phone,
        tickets:      this.reg.tickets,
        totalPrice:   this.totalPrice,
        payment:      this.reg.payment,
        userId:       this.auth.currentUser?.uid || 'guest',
        registeredAt: new Date().toISOString()
      });

      const eventRef = doc(this.fs, 'events', this.selectedEvent.id);
      await updateDoc(eventRef, {
        registered: this.selectedEvent.registered + this.reg.tickets
      });

      this.step = 4;
      await this.loadAllEvents();
    } catch (err) {
      console.log('Registration error:', err);
    }
  }
}
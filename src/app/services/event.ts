import { Injectable, inject } from '@angular/core';
import { Firestore, collection, getDocs,
         addDoc, deleteDoc, doc,
         query, where, orderBy } from '@angular/fire/firestore';

export interface EventItem {
  id?: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  capacity: number;
  registered: number;
  imageUrl?: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class EventService {
  private fs = inject(Firestore);

  private get col() {
    return collection(this.fs, 'events');
  }

  async getEvents(): Promise<EventItem[]> {
    const snapshot = await getDocs(query(this.col, orderBy('date', 'asc')));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as EventItem));
  }

  async getUpcomingEvents(): Promise<EventItem[]> {
    const snapshot = await getDocs(query(this.col, orderBy('date', 'asc')));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as EventItem));
  }

  async getEventsByCategory(category: string): Promise<EventItem[]> {
    const snapshot = await getDocs(
      query(this.col,
        where('category', '==', category),
        orderBy('date', 'asc'))
    );
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as EventItem));
  }

  async addEvent(event: Omit<EventItem, 'id'>) {
    return addDoc(this.col, event);
  }

  async deleteEvent(id: string) {
    return deleteDoc(doc(this.fs, 'events', id));
  }
}
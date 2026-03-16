import { Injectable, inject } from '@angular/core';
import { Auth, user, signInWithEmailAndPassword,
         createUserWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);

  get currentUser$() {
    return user(this.auth);
  }
  async register(email: string, password: string, name: string) {
    try {
      const credential = await createUserWithEmailAndPassword(this.auth, email, password);
      await setDoc(doc(this.firestore, 'users', credential.user.uid), {
        uid: credential.user.uid, email, name,
        role: 'customer',
        createdAt: new Date().toISOString()
      });
      this.router.navigate(['/home']);
    } catch (err: any) {
      throw err;
    }
  }

  async login(email: string, password: string) {
    await signInWithEmailAndPassword(this.auth, email, password);
    this.router.navigate(['/home']);
  }

  async logout() {
    await signOut(this.auth);
    this.router.navigate(['/login']);
  }

  async getUserProfile(uid: string) {
    const snap = await getDoc(doc(this.firestore, 'users', uid));
    return snap.exists() ? snap.data() : null;
  }

  async isAdmin(): Promise<boolean> {
    const u = this.auth.currentUser;
    if (!u) return false;
    const profile = await this.getUserProfile(u.uid);
    return profile?.['role'] === 'admin';
  }
}
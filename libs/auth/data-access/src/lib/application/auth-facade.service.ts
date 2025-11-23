import { Injectable, signal } from '@angular/core';
import { delay, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthFacade {
  private _currentUser = signal<{ name: string, email: string } | null>(null);
  private _loading = signal<boolean>(false);

  // Read-only exposures
  readonly currentUser = this._currentUser.asReadonly();
  readonly loading = this._loading.asReadonly();

  login(email: string, password: string) {
    this._loading.set(true);

    // Mock Response: In real life, this 'token' comes from the server
    const mockResponse = {
      user: { name: 'Dishant', email },
      token: 'fake-jwt-token-12345'
    };

    return of(mockResponse).pipe(
      delay(1500),
      tap(response => {
        this._currentUser.set(response.user);
        this._loading.set(false);

        // ✅ FIX: Actually save the token so AuthGuard can find it
        localStorage.setItem('access_token', response.token);
      })
    );
  }

  register(email: string, password: string) {
    this._loading.set(true);

    const mockResponse = {
      user: { name: 'New User', email },
      token: 'fake-jwt-token-67890'
    };

    return of(mockResponse).pipe(
      delay(1500),
      tap(response => {
        this._currentUser.set(response.user);
        this._loading.set(false);

        // ✅ FIX: Auto-login after register
        localStorage.setItem('access_token', response.token);
      })
    );
  }

  logout() {
    localStorage.removeItem('access_token');
    this._currentUser.set(null);
    // Navigate to login via Component or Router
  }
}

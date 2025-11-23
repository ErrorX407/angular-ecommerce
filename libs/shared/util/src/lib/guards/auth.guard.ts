import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const AuthGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // Prevent SSR Error
  if (!isPlatformBrowser(platformId)) {
    console.warn('AuthGuard: Not running in browser, skipping localStorage check.');
    return true; // OR return true depending on your SSR strategy
  }

  // 1. Check for the "ticket"
  // In a real app, inject your AuthService here: inject(AuthService).isAuthenticated()
  const token = localStorage.getItem('access_token');

  if (token) {
    // 2. ✅ Access Granted
    return true;
  } else {
    // 3. ⛔ Access Denied
    console.warn('⛔ Blocked by AuthGuard - Redirecting to login');

    // Redirect them, and optionally pass the URL they TRIED to visit
    // so we can send them back there after login.
    router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });

    return false;
  }
};

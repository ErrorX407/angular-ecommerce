import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // 1. Get the token (In a real app, inject a AuthService here)
  const token = localStorage.getItem('access_token'); // or inject(AuthService).getToken()

  // 2. Clone the request (Requests are immutable!)
  // We only add the header if a token exists.
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  // 3. Pass the request to the next handler (The Backend)
  return next(authReq).pipe(
    // 4. Listen for the Response
    catchError((error: HttpErrorResponse) => {

      // Handle Unauthorized (401) globally
      if (error.status === 401) {
        console.error('⛔ Unauthorized request - Redirecting to login...');
        // Clear invalid token
        localStorage.removeItem('access_token');
        // Redirect to login page
        router.navigate(['/login']);
      }

      // Handle Server Errors (500)
      if (error.status === 500) {
        console.error('🔥 Server Error - Please try again later.');
      }

      // Re-throw the error so the Component knows something went wrong
      return throwError(() => error);
    })
  );
};

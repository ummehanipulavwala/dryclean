import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private baseUrl = 'http://localhost:3000/api';
    private tokenKey = 'auth_token';

    constructor(private http: HttpClient) { }

    login(credentials: any): Observable<any> {
        return this.http.post(`${this.baseUrl}/auth/signin`, credentials).pipe(
            tap((response: any) => {
                console.log('Login response:', response);
                if (response.data && response.data.token) {
                    console.log('Storing token:', response.data.token);
                    localStorage.setItem(this.tokenKey, response.data.token);
                } else {
                    console.warn('Login response missing token. Full response:', response);
                }
            })
        );
    }

    getAllUsers(): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        console.log('Fetching all users with token:', token);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get(`${this.baseUrl}/auth/allusers`, { headers });
    }

    getProfile(): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get(`${this.baseUrl}/auth/profile`, { headers });
    }

    getAllPayments(): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get(`${this.baseUrl}/payments`, { headers });
    }

    deleteUser(id: string): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.delete(`${this.baseUrl}/users/${id}`, { headers });
    }

    updateUser(id: string, data: any): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.put(`${this.baseUrl}/users/${id}`, data, { headers });
    }

    getOrderHistory(): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get(`${this.baseUrl}/orders/OrderHistory`, { headers });
    }

    getFeedbacks(): Observable<any> {
        return this.http.get(`${this.baseUrl}/feedback`);
    }

    getAdminShops(): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.get(`${this.baseUrl}/shop-details/admin`, { headers });
    }

    adminCreateShop(shopData: any): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.post(`${this.baseUrl}/shop-details/admin/create`, shopData, { headers });
    }

    deleteOrder(id: string): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.delete(`${this.baseUrl}/orders/${id}`, { headers });
    }

    updateOrder(id: string, data: any): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.put(`${this.baseUrl}/orders/${id}`, data, { headers });
    }

    deleteShop(id: string): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.delete(`${this.baseUrl}/shop-details/admin/${id}`, { headers });
    }

    updateShop(id: string, data: any): Observable<any> {
        const token = localStorage.getItem(this.tokenKey);
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`
        });
        return this.http.put(`${this.baseUrl}/shop-details/admin/${id}`, data, { headers });
    }

    logout(): void {
        localStorage.removeItem(this.tokenKey);
    }

    isLoggedIn(): boolean {
        return !!localStorage.getItem(this.tokenKey);
    }
}

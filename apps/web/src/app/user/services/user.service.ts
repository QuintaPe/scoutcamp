import { Injectable } from '@angular/core';
import { User } from '@models/user';
import { fetch } from '@utils/api';

@Injectable({ providedIn: 'root' })
export class UserService {
  getUsers(opts: object) {
    return fetch('GET', 'users', { opts });
  }

  getUser(id: string) {
    return fetch('GET', `users/${id}`);
  }

  putUser(user: User) {
    return fetch('PUT', `users/${user._id}`, { ...user });
  }

  deleteUser(id: string) {
    return fetch('DELETE', `users/${id}`);
  }

  getUserBooking(id: string, opts: object) {
    return fetch('GET', `users/${id}/bookings`, { opts });
  }
}

import { createContext } from 'react';
import type { AuthSession, LoginCredentials, RegisterPayload } from '../services/auth';
import type { CartItem } from '../services/api';
import type { Category, Course, Instructor, User } from './appTypes';

export type LoadStatus = 'loading' | 'ready' | 'error';

export interface CartTotals {
  subtotal: number;
  tax: number;
  total: number;
}

export interface AppContextType {
  user: User | null;
  courses: Course[];
  instructors: Instructor[];
  categories: Category[];
  catalogStatus: LoadStatus;
  /** Course ids in the cart (kept for quick `includes` checks). */
  cart: string[];
  /** Cart lines as returned by the API — the source of truth for prices. */
  cartItems: CartItem[];
  cartTotals: CartTotals;
  login: (credentials: LoginCredentials) => Promise<User>;
  loginWithSession: (session: AuthSession) => void;
  registerUser: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  refreshCatalog: () => Promise<void>;
  addToCart: (courseId: string) => Promise<void>;
  removeFromCart: (courseId: string) => Promise<void>;
  clearCart: () => void;
  checkout: () => Promise<string>;
  addCourse: (course: Omit<Course, 'id'>) => Promise<void>;
  updateCourse: (id: string, course: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addInstructor: (instructor: Omit<Instructor, 'id'>) => Promise<void>;
  updateInstructor: (id: string, instructor: Partial<Instructor>) => Promise<void>;
  deleteInstructor: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

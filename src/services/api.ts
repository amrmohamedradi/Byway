import toast from 'react-hot-toast';
import type { Category, Course, Instructor } from '../context/appTypes';
import {
  API_BASE_URL,
  clearToken,
  getRefreshToken,
  getStoredSession,
  getToken,
  refreshRequest,
  saveRefreshToken,
  saveToken,
} from './auth';

interface ApiEnvelope<T> {
  success: boolean;
  message: string | null;
  data: T;
}

interface ApiErrorBody {
  message?: string | null;
  errors?: Record<string, string[]>;
}

interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

interface CourseDto {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  createdAt: string;
  level: number;
  imagePath: string | null;
  categoryId: string;
  instructorId: string;
}

interface InstructorDto {
  id: string;
  name: string;
  jobTitle: string | number;
  bio: string | null;
  imagePath: string | null;
}

export interface CartItem {
  courseId: string;
  name: string;
  description: string;
  price: number;
  imagePath: string | null;
}

export interface CartDto {
  courses: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
}

export interface DashboardStats {
  coursesCount: number;
  categoriesCount: number;
  instructorsCount: number;
  monthlySales: number;
}

export interface CategoryPayload {
  name: string;
  imagePath?: string;
}

export interface CoursePayload {
  name: string;
  description: string;
  price: number;
  rating: number;
  imagePath?: string;
  createdAt: string;
  level: number;
  categoryId: string;
  instructorId: string;
}

export interface InstructorPayload {
  name: string;
  jobTitle: string;
  bio?: string;
  imagePath?: string;
}

const levelLabels: Record<number, string> = {
  1: 'All Levels',
  2: 'Beginner',
  3: 'Intermediate',
  4: 'Expert',
};

const jobTitleLabels: Record<string, string> = {
  '0': 'Full Stack Developer',
  '1': 'Full Stack Developer',
  '2': 'Back-End Developer',
  '3': 'Front-End Developer',
  '4': 'UX/UI Designer',
  FullStackDeveloper: 'Full Stack Developer',
  BackEndDeveloper: 'Back-End Developer',
  FrontEndDeveloper: 'Front-End Developer',
  UXUIDesigner: 'UX/UI Designer',
};

const fallbackCourseImage = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80';
const fallbackInstructorImage = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80';

const buildHeaders = (options: RequestInit, token = getToken()) => {
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return headers;
};

const readJson = async (response: Response): Promise<unknown> => {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const getApiErrorMessage = (body: unknown) => {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const errorBody = body as ApiErrorBody;

  if (typeof errorBody.message === 'string' && errorBody.message.trim()) {
    return errorBody.message;
  }

  const firstValidationMessage = Object.values(errorBody.errors ?? {})[0]?.[0];
  return firstValidationMessage ?? null;
};

const notifyApiError = (message: string) => {
  // Same id => repeated failures (e.g. several parallel requests) show one toast, not five.
  toast.error(message, { id: message });
};

export const SESSION_EXPIRED_EVENT = 'byway:session-expired';

/**
 * Single-flight token refresh.
 *
 * Refresh tokens are one-time use (the API rotates them). Before this, every request that
 * got a 401 started its own refresh with the SAME refresh token: the first one won, all the
 * others were rejected, and the user was effectively logged out at random when a page fired
 * several requests at once. Now all concurrent 401s await one shared refresh promise.
 */
let refreshInFlight: Promise<boolean> | null = null;

const refreshSession = (): Promise<boolean> => {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const session = getStoredSession();
      const refreshToken = getRefreshToken();
      if (!session?.user.email || !refreshToken) return false;
      try {
        const next = await refreshRequest(session.user.email, refreshToken);
        saveToken(next.token);
        saveRefreshToken(next.refreshToken);
        return true;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};

interface RequestOptions extends RequestInit {
  /** Don't toast on failure (caller handles/ignores the error). */
  silent?: boolean;
}

const request = async <T>(path: string, options: RequestOptions = {}, retry = true): Promise<T> => {
  const { silent, ...init } = options;
  const fail = (message: string): never => {
    if (!silent) notifyApiError(message);
    throw new Error(message);
  };

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: buildHeaders(init),
    });
  } catch {
    return fail('Unable to reach the server. Please check your connection and try again.');
  }

  if (response.status === 401 && retry && getToken()) {
    if (await refreshSession()) {
      return request<T>(path, options, false);
    }
    // Refresh failed: the session is really over. Tell the app so it can log the user out
    // instead of leaving a "logged in" UI where every action fails.
    clearToken();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    return fail('Your session has expired. Please sign in again.');
  }

  const body = await readJson(response);
  const envelope = body as ApiEnvelope<T> | null;

  if (!response.ok || envelope?.success === false) {
    return fail(getApiErrorMessage(body) ?? envelope?.message ?? 'Something went wrong. Please try again.');
  }

  return envelope?.data as T;
};

const courseFromDto = (dto: CourseDto, categories: Category[] = []): Course => {
  const category = categories.find((item) => item.id === dto.categoryId);

  return {
    id: dto.id,
    title: dto.name,
    category: category?.name ?? dto.categoryId,
    categoryId: dto.categoryId,
    level: levelLabels[dto.level] ?? 'All Levels',
    levelValue: dto.level,
    instructorId: dto.instructorId,
    cost: dto.price,
    totalHours: 0,
    lectures: 0,
    rate: dto.rating,
    description: dto.description,
    certification: 'Certificate of completion included.',
    image: dto.imagePath || fallbackCourseImage,
    createdAt: dto.createdAt,
    curriculum: [],
  };
};

const instructorFromDto = (dto: InstructorDto): Instructor => ({
  id: dto.id,
  name: dto.name,
  jobTitle: jobTitleLabels[String(dto.jobTitle)] ?? String(dto.jobTitle),
  jobTitleValue: String(dto.jobTitle),
  rate: 0,
  description: jobTitleLabels[String(dto.jobTitle)] ?? String(dto.jobTitle),
  reviewsCount: 0,
  studentsCount: 0,
  coursesCount: 0,
  bio: dto.bio ?? '',
  image: dto.imagePath || fallbackInstructorImage,
});

// Categories are needed to label every course list, so they used to be re-fetched by
// getCourses, getCourse, getSimilarCourses and getTopCourses on every call. Cache them
// briefly and share the in-flight request.
const CATEGORY_TTL_MS = 60_000;
let categoryCache: { at: number; promise: Promise<Category[]> } | null = null;

const invalidateCategories = () => {
  categoryCache = null;
};

export const getCategories = (): Promise<Category[]> => {
  if (categoryCache && Date.now() - categoryCache.at < CATEGORY_TTL_MS) {
    return categoryCache.promise;
  }
  const promise = request<Category[]>('/api/Category', { silent: true });
  categoryCache = { at: Date.now(), promise };
  promise.catch(invalidateCategories);
  return promise;
};

const categoriesOrEmpty = () => getCategories().catch((): Category[] => []);

export const createCategory = (payload: CategoryPayload) => request<string>('/api/Category', {
  method: 'POST',
  body: JSON.stringify(payload),
}).finally(invalidateCategories);

export const updateCategory = (id: string, payload: CategoryPayload) => request<null>(`/api/Category/${id}`, {
  method: 'PUT',
  body: JSON.stringify(payload),
}).finally(invalidateCategories);

export const deleteCategory = (id: string) => request<null>(`/api/Category/${id}`, { method: 'DELETE' })
  .finally(invalidateCategories);

export const getCourses = async (params: { pageNumber?: number; pageSize?: number; search?: string } = {}) => {
  const query = new URLSearchParams({
    pageNumber: String(params.pageNumber ?? 1),
    pageSize: String(params.pageSize ?? 50),
  });

  if (params.search) {
    query.set('search', params.search);
  }

  const [categories, page] = await Promise.all([
    categoriesOrEmpty(),
    request<PaginatedResponse<CourseDto>>(`/api/Course?${query.toString()}`),
  ]);

  return {
    ...page,
    items: page.items.map((course) => courseFromDto(course, categories)),
  };
};

export const getCourse = async (id: string) => {
  const [categories, course] = await Promise.all([
    categoriesOrEmpty(),
    request<CourseDto>(`/api/Course/${id}`),
  ]);

  return courseFromDto(course, categories);
};

export const getSimilarCourses = async (id: string) => {
  const [categories, courses] = await Promise.all([
    categoriesOrEmpty(),
    request<CourseDto[]>(`/api/GetSimilarCourses/${id}/similar`, { silent: true }),
  ]);
  return courses.map((course) => courseFromDto(course, categories));
};

export const createCourse = (payload: CoursePayload) => request<string>('/api/Course', {
  method: 'POST',
  body: JSON.stringify(payload),
});

export const updateCourse = (id: string, payload: CoursePayload) => request<null>(`/api/Course/${id}`, {
  method: 'PUT',
  body: JSON.stringify(payload),
});

export const deleteCourse = (id: string) => request<null>(`/api/Course/${id}`, { method: 'DELETE' });

export const getTopCourses = async () => {
  const [categories, courses] = await Promise.all([
    categoriesOrEmpty(),
    request<CourseDto[]>('/api/Home/top-courses', { silent: true }),
  ]);
  return courses.map((course) => courseFromDto(course, categories));
};

export const getTopCategories = () => request<Category[]>('/api/Home/top-Categories');

export const getTopInstructors = async () => {
  const instructors = await request<InstructorDto[]>('/api/Home/top-Instructor', { silent: true });
  return instructors.map(instructorFromDto);
};

export const getInstructors = async (params: { pageNumber?: number; pageSize?: number; search?: string; silent?: boolean } = {}) => {
  const query = new URLSearchParams({
    pageNumber: String(params.pageNumber ?? 1),
    pageSize: String(params.pageSize ?? 50),
  });

  if (params.search) {
    query.set('search', params.search);
  }

  const page = await request<PaginatedResponse<InstructorDto>>(`/api/Instructor?${query.toString()}`, { silent: params.silent });

  return {
    ...page,
    items: page.items.map(instructorFromDto),
  };
};

export const createInstructor = (payload: InstructorPayload) => request<string>('/api/Instructor', {
  method: 'POST',
  body: JSON.stringify(payload),
});

export const updateInstructor = (id: string, payload: InstructorPayload) => request<null>(`/api/Instructor/${id}`, {
  method: 'PUT',
  body: JSON.stringify(payload),
});

export const deleteInstructor = (id: string) => request<null>(`/api/Instructor/${id}`, { method: 'DELETE' });

export const getDashboardStats = () => request<DashboardStats>('/api/DashBoard');

export const getCart = () => request<CartDto>('/api/Cart', { silent: true });

export const addCartItem = (courseId: string) => request<null>(`/api/Cart/${courseId}`, { method: 'POST' });

export const removeCartItem = (courseId: string) => request<null>(`/api/Cart/${courseId}`, { method: 'DELETE' });

export const checkoutOrder = () => request<string>('/api/Order/checkout', { method: 'POST' });


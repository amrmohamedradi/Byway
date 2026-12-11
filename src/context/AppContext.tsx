import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearToken,
  getStoredSession,
  loginRequest,
  registerRequest,
  saveRefreshToken,
  saveToken,
} from '../services/auth';
import type { AuthSession, LoginCredentials, RegisterPayload } from '../services/auth';
import * as api from '../services/api';
import { AppContext } from './appContextValue';
import type { CartTotals, LoadStatus } from './appContextValue';
import type { Category, Course, Instructor, User } from './appTypes';

const EMPTY_TOTALS: CartTotals = { subtotal: 0, tax: 0, total: 0 };

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => getStoredSession()?.user ?? null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<LoadStatus>('loading');
  const [cartItems, setCartItems] = useState<api.CartItem[]>([]);
  const [cartTotals, setCartTotals] = useState<CartTotals>(EMPTY_TOTALS);

  // Course ids with an add/remove request in flight. Double clicks used to send two
  // POSTs; the second one failed with "already in cart" and showed an error toast.
  const pendingCart = useRef(new Set<string>());

  const cart = useMemo(() => cartItems.map((item) => item.courseId), [cartItems]);

  const applyCart = useCallback((dto: api.CartDto) => {
    setCartItems(dto.courses);
    setCartTotals({ subtotal: dto.subtotal, tax: dto.tax, total: dto.total });
  }, []);

  const resetCart = useCallback(() => {
    setCartItems([]);
    setCartTotals(EMPTY_TOTALS);
  }, []);

  const refreshCart = useCallback(async () => {
    applyCart(await api.getCart());
  }, [applyCart]);

  const refreshCatalog = useCallback(async () => {
    try {
      const [categoryData, coursePage, instructorPage] = await Promise.all([
        api.getCategories(),
        api.getCourses({ pageNumber: 1, pageSize: 100 }),
        // Instructor reads are public now, so every visitor gets real names on course cards
        // (previously only the "top 6" were loaded and the rest showed "Unknown Instructor").
        api.getInstructors({ pageNumber: 1, pageSize: 100, silent: true })
          .then((page) => page.items)
          .catch(() => api.getTopInstructors().catch(() => [])),
      ]);
      setCategories(categoryData);
      setCourses(coursePage.items);
      setInstructors(instructorPage);
      setCatalogStatus('ready');
    } catch (error) {
      setCatalogStatus((status) => (status === 'ready' ? status : 'error'));
      throw error;
    }
  }, []);

  useEffect(() => {
    refreshCatalog().catch(() => undefined);
  }, [refreshCatalog]);

  useEffect(() => {
    if (user) {
      refreshCart().catch(() => undefined);
    } else {
      resetCart();
    }
  }, [refreshCart, resetCart, user]);

  // api.ts fires this when the refresh token is rejected — drop to a logged-out state.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(api.SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(api.SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const startSession = (session: AuthSession) => {
    saveToken(session.token);
    saveRefreshToken(session.refreshToken);
    setUser(session.user);
  };

  const login = async (credentials: LoginCredentials) => {
    const session = await loginRequest(credentials);
    startSession(session);
    return session.user;
  };

  const registerUser = async (payload: RegisterPayload) => {
    const session = await registerRequest(payload);
    startSession(session);
    return session.user;
  };

  const loginWithSession = (session: AuthSession) => startSession(session);

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const addToCart = async (courseId: string) => {
    if (!user || cart.includes(courseId) || pendingCart.current.has(courseId)) {
      return;
    }
    pendingCart.current.add(courseId);
    try {
      await api.addCartItem(courseId);
      await refreshCart();
    } finally {
      pendingCart.current.delete(courseId);
    }
  };

  const removeFromCart = async (courseId: string) => {
    if (!user || pendingCart.current.has(courseId)) {
      return;
    }
    pendingCart.current.add(courseId);
    try {
      await api.removeCartItem(courseId);
      await refreshCart();
    } finally {
      pendingCart.current.delete(courseId);
    }
  };

  const clearCart = () => resetCart();

  const checkoutInFlight = useRef<Promise<string> | null>(null);
  const checkout = () => {
    // Guard against double submit: reuse the in-flight order request.
    if (!checkoutInFlight.current) {
      checkoutInFlight.current = api.checkoutOrder()
        .then((orderId) => {
          resetCart();
          return orderId;
        })
        .finally(() => {
          checkoutInFlight.current = null;
        });
    }
    return checkoutInFlight.current;
  };

  const toCoursePayload = (courseData: Partial<Course>): api.CoursePayload => ({
    name: courseData.title ?? '',
    description: courseData.description ?? '',
    price: courseData.cost ?? 0,
    rating: courseData.rate ?? 0,
    imagePath: courseData.image,
    createdAt: courseData.createdAt ?? new Date().toISOString(),
    level: courseData.levelValue ?? (
      courseData.level === 'All Level' || courseData.level === 'All Levels' ? 1 :
      courseData.level === 'Intermediate' ? 3 :
      courseData.level === 'Expert' || courseData.level === 'Advanced' ? 4 :
      2
    ),
    categoryId: courseData.categoryId ?? categories.find((item) => item.name === courseData.category)?.id ?? '',
    instructorId: courseData.instructorId ?? '',
  });

  const instructorJobTitle = (value?: string) => {
    if (value === 'Frontend' || value === 'Front-End Developer') return 'FrontEndDeveloper';
    if (value === 'Backend' || value === 'Back-End Developer') return 'BackEndDeveloper';
    if (value === 'UI/UX Designer' || value === 'UX/UI Designer') return 'UXUIDesigner';
    if (value === 'Full Stack Developer') return 'FullStackDeveloper';
    return value ?? 'FullStackDeveloper';
  };

  const toInstructorPayload = (instructorData: Partial<Instructor>): api.InstructorPayload => ({
    name: instructorData.name ?? '',
    jobTitle: instructorJobTitle(instructorData.jobTitleValue ?? instructorData.jobTitle),
    bio: instructorData.bio,
    imagePath: instructorData.image,
  });

  const addCourse = async (courseData: Omit<Course, 'id'>) => {
    await api.createCourse(toCoursePayload(courseData));
    await refreshCatalog();
  };

  const updateCourse = async (id: string, updatedFields: Partial<Course>) => {
    const current = courses.find((course) => course.id === id);
    await api.updateCourse(id, toCoursePayload({ ...current, ...updatedFields }));
    await refreshCatalog();
  };

  const deleteCourse = async (id: string) => {
    await api.deleteCourse(id);
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setCartItems((prev) => prev.filter((item) => item.courseId !== id));
  };

  const refreshAdminInstructors = async () => {
    const page = await api.getInstructors({ pageNumber: 1, pageSize: 100 });
    setInstructors(page.items);
  };

  const addInstructor = async (instData: Omit<Instructor, 'id'>) => {
    await api.createInstructor(toInstructorPayload(instData));
    await refreshAdminInstructors();
  };

  const updateInstructor = async (id: string, updatedFields: Partial<Instructor>) => {
    const current = instructors.find((instructor) => instructor.id === id);
    await api.updateInstructor(id, toInstructorPayload({ ...current, ...updatedFields }));
    await refreshAdminInstructors();
  };

  const deleteInstructor = async (id: string) => {
    await api.deleteInstructor(id);
    setInstructors((prev) => prev.filter((i) => i.id !== id));
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    await api.createCategory({ name: category.name, imagePath: category.imagePath ?? undefined });
    setCategories(await api.getCategories());
  };

  const updateCategory = async (id: string, category: Partial<Category>) => {
    const current = categories.find((item) => item.id === id);
    await api.updateCategory(id, {
      name: category.name ?? current?.name ?? '',
      imagePath: category.imagePath ?? current?.imagePath ?? undefined,
    });
    await refreshCatalog();
  };

  const deleteCategory = async (id: string) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <AppContext.Provider value={{
      user,
      courses,
      instructors,
      categories,
      catalogStatus,
      cart,
      cartItems,
      cartTotals,
      login,
      loginWithSession,
      registerUser,
      logout,
      refreshCatalog,
      addToCart,
      removeFromCart,
      clearCart,
      checkout,
      addCourse,
      updateCourse,
      deleteCourse,
      addInstructor,
      updateInstructor,
      deleteInstructor,
      addCategory,
      updateCategory,
      deleteCategory,
    }}>
      {children}
    </AppContext.Provider>
  );
};


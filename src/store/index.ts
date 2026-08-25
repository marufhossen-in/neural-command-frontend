import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ThemeMode, BillingCycle, Notification } from '@/types';

// Theme Slice
const savedTheme = typeof window !== 'undefined' ? (localStorage.getItem('nc-theme') as ThemeMode) || 'dark' : 'dark';

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: savedTheme as ThemeMode },
  reducers: {
    toggleTheme(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
      localStorage.setItem('nc-theme', state.mode);
      document.documentElement.setAttribute('data-theme', state.mode);
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      localStorage.setItem('nc-theme', action.payload);
      document.documentElement.setAttribute('data-theme', action.payload);
    },
  },
});

// UI Slice
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    commandBarOpen: false,
    activeModal: null as string | null,
  },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen(state, action: PayloadAction<boolean>) { state.sidebarOpen = action.payload; },
    toggleCommandBar(state) { state.commandBarOpen = !state.commandBarOpen; },
    setCommandBarOpen(state, action: PayloadAction<boolean>) { state.commandBarOpen = action.payload; },
    setActiveModal(state, action: PayloadAction<string | null>) { state.activeModal = action.payload; },
  },
});

// Auth Slice
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null as { id: string; name: string; email: string; avatar?: string } | null,
    isAuthenticated: false,
    loading: false,
    error: null as string | null,
  },
  reducers: {
    setUser(state, action: PayloadAction<{ id: string; name: string; email: string; avatar?: string }>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },
    clearUser(state) {
      state.user = null;
      state.isAuthenticated = false;
    },
    setAuthError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
    setAuthLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
  },
});

// Pricing Slice
const pricingSlice = createSlice({
  name: 'pricing',
  initialState: {
    selectedPlan: 'pro' as string,
    billingCycle: 'monthly' as BillingCycle,
  },
  reducers: {
    setSelectedPlan(state, action: PayloadAction<string>) { state.selectedPlan = action.payload; },
    setBillingCycle(state, action: PayloadAction<BillingCycle>) { state.billingCycle = action.payload; },
  },
});

// Notifications Slice
const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [] as Notification[],
    unreadCount: 0,
  },
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.items = action.payload;
      state.unreadCount = action.payload.filter(n => !n.read).length;
    },
    markAsRead(state, action: PayloadAction<string>) {
      const n = state.items.find(n => n.id === action.payload);
      if (n && !n.read) { n.read = true; state.unreadCount = Math.max(0, state.unreadCount - 1); }
    },
    markAllRead(state) {
      state.items.forEach(n => { n.read = true; });
      state.unreadCount = 0;
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export const { toggleSidebar, setSidebarOpen, toggleCommandBar, setCommandBarOpen, setActiveModal } = uiSlice.actions;
export const { setUser, clearUser, setAuthError, setAuthLoading } = authSlice.actions;
export const { setSelectedPlan, setBillingCycle } = pricingSlice.actions;
export const { setNotifications, markAsRead, markAllRead } = notificationSlice.actions;

export const store = configureStore({
  reducer: {
    theme: themeSlice.reducer,
    ui: uiSlice.reducer,
    auth: authSlice.reducer,
    pricing: pricingSlice.reducer,
    notifications: notificationSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

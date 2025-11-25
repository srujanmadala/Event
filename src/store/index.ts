import { configureStore } from '@reduxjs/toolkit';
import eventsSlice from './slices/eventsSlice';
import vendorsSlice from './slices/vendorsSlice';

export const store = configureStore({
  reducer: {
    events: eventsSlice,
    vendors: vendorsSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
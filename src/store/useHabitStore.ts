import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Habit } from '../types/Habit';
import {
  createHabit as apiCreateHabit,
  deleteHabit as apiDeleteHabit,
  fetchHabits,
  toggleHabit as apiToggleHabit,
} from '../utils/handle-api';

type FilterType = 'all' | 'completed' | 'pending';

interface HabitStore {
  habits: Habit[];
  loading: boolean;
  filter: FilterType;
  setFilter: (filter: FilterType) => void;
  loadHabits: () => Promise<void>;
  toggleHabit: (id: string) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  createHabit: (data: Omit<Habit, 'id' | 'completedToday' | 'streak' | 'createdAt'>) => Promise<void>;
  clearHabits: () => void;
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set) => ({
      habits: [],
      loading: true,
      filter: 'all',
      setFilter: (filter) => set({ filter }),
      loadHabits: async () => {
        set({ loading: true });
        try {
          const data = await fetchHabits();
          set({ habits: data, loading: false });
        } catch (error) {
          console.error('Failed to load habits:', error);
          set({ loading: false });
        }
      },
      toggleHabit: async (id) => {
        try {
          const updated = await apiToggleHabit(id);
          set((state) => ({
            habits: state.habits.map((habit) =>
              habit.id === id ? { ...habit, completedToday: updated.completedToday } : habit
            ),
          }));
        } catch (error) {
          console.error('Failed to toggle habit:', error);
        }
      },
      deleteHabit: async (id) => {
        try {
          await apiDeleteHabit(id);
          set((state) => ({
            habits: state.habits.filter((habit) => habit.id !== id),
          }));
        } catch (error) {
          console.error('Failed to delete habit:', error);
        }
      },
      createHabit: async (data) => {
        try {
          const created = await apiCreateHabit(data);
          set((state) => ({
            habits: [...state.habits, created],
          }));
        } catch (error) {
          console.error('Failed to create habit:', error);
        }
      },
      clearHabits: () => set({ habits: [], filter: 'all', loading: false }),
    }),
    {
      name: 'habit-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

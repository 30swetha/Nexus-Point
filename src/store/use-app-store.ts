import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  name: string;
  email: string;
  profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA' | null;
}

export interface Paper {
  id: string;
  title: string;
  authors: string;
  summary: string;
  published: string;
  url: string;
  category: string;
  journal?: string;
  aiSummary?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  type: 'Workshop' | 'Conference' | 'Hackathon' | 'Webinar' | 'Meetup' | 'Summit';
  imageUrl?: string;
  profession: 'Nursing' | 'Sports' | 'Technology' | 'MBA';
  postedBy: string;
  attendeesCount: number;
  lat?: number;
  lng?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AppState {
  // User Session
  isOnboarded: boolean;
  user: UserProfile | null;
  setOnboarding: (name: string, email: string, profession: UserProfile['profession']) => void;
  logout: () => void;

  // Bookmarks (Papers)
  bookmarks: Paper[];
  toggleBookmark: (paper: Paper) => void;
  isBookmarked: (paperId: string) => boolean;

  // Custom Events & RSVPs
  customEvents: Event[];
  rsvps: string[]; // List of event IDs the user has RSVP'd to
  addEvent: (event: Event) => void;
  toggleRSVP: (eventId: string) => void;
  isRSVPd: (eventId: string) => boolean;

  // Chat History
  chatMessages: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User Session Initial State
      isOnboarded: false,
      user: null,
      setOnboarding: (name, email, profession) =>
        set({
          isOnboarded: true,
          user: { name, email, profession },
        }),
      logout: () =>
        set({
          isOnboarded: false,
          user: null,
          bookmarks: [],
          rsvps: [],
          chatMessages: [],
        }),

      // Bookmarks Initial State
      bookmarks: [],
      toggleBookmark: (paper) => {
        const { bookmarks } = get();
        const exists = bookmarks.some((b) => b.id === paper.id);
        if (exists) {
          set({ bookmarks: bookmarks.filter((b) => b.id !== paper.id) });
        } else {
          set({ bookmarks: [...bookmarks, paper] });
        }
      },
      isBookmarked: (paperId) => {
        return get().bookmarks.some((b) => b.id === paperId);
      },

      // Events Initial State
      customEvents: [],
      rsvps: [],
      addEvent: (event) => {
        set((state) => ({
          customEvents: [event, ...state.customEvents],
        }));
      },
      toggleRSVP: (eventId) => {
        const { rsvps } = get();
        const exists = rsvps.includes(eventId);
        if (exists) {
          set({ rsvps: rsvps.filter((id) => id !== eventId) });
        } else {
          set({ rsvps: [...rsvps, eventId] });
        }
      },
      isRSVPd: (eventId) => {
        return get().rsvps.includes(eventId);
      },

      // Chat Messages Initial State
      chatMessages: [],
      addChatMessage: (msg) => {
        set((state) => ({
          chatMessages: [...state.chatMessages, msg],
        }));
      },
      clearChat: () => {
        set({ chatMessages: [] });
      },
    }),
    {
      name: 'nexus-point-storage-v3',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        bookmarks: state.bookmarks,
        customEvents: state.customEvents,
      }),
    }
  )
);

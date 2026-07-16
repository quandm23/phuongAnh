"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  Event,
  EventAttendanceStatus,
  EventDraft,
  EventRegistrationActionResult,
  Scholar,
} from "@/types/app";
import { logoutCurrentSession, updateStoredScholar } from "@/services/auth/authService";
import { getAuthSession, subscribeAuthSession } from "@/services/auth/authStore";

interface AppContextType {
  currentUser: Scholar | null;
  setCurrentUser: (user: Scholar | null) => void;
  scholars: Scholar[];
  setScholars: React.Dispatch<React.SetStateAction<Scholar[]>>;
  events: Event[];
  setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
  pendingCount: number;
  handleLogout: () => Promise<void>;
  handleUpdateUser: (updated: Scholar) => void;
  handleRegisterEvent: (eventId: string) => EventRegistrationActionResult;
  handleApproveScholar: (scholarId: string) => void;
  handleRejectScholar: (scholarId: string) => void;
  handleCreateEvent: (draft: EventDraft) => string;
  handleUpdateEvent: (eventId: string, draft: EventDraft) => void;
  handleDeleteEvent: (eventId: string) => void;
  handleUpdateEventAttendance: (
    eventId: string,
    registrationId: string,
    status: EventAttendanceStatus,
  ) => void;
  handleAddScholar: (newScholar: Scholar) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function unsupportedEventMutation(): EventRegistrationActionResult {
  return {
    status: "REGISTRATION_CLOSED",
    message: "Chức năng này hiện dùng API backend thật. Vui lòng thao tác tại trang sự kiện đã tích hợp API.",
  };
}

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<Scholar | null>(
    () => getAuthSession()?.scholar ?? null,
  );
  const [scholars, setScholars] = useState<Scholar[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    return subscribeAuthSession((session) => {
      setCurrentUser(session?.scholar ?? null);
    });
  }, []);

  const handleUpdateUser = useCallback((updated: Scholar) => {
    setCurrentUser(updated);
    updateStoredScholar(updated);
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutCurrentSession();
    setCurrentUser(null);
  }, []);

  const noop = useCallback(() => undefined, []);
  const emptyEventId = useCallback(() => "", []);

  const value = useMemo<AppContextType>(
    () => ({
      currentUser,
      setCurrentUser,
      scholars,
      setScholars,
      events,
      setEvents,
      pendingCount: 0,
      handleLogout,
      handleUpdateUser,
      handleRegisterEvent: unsupportedEventMutation,
      handleApproveScholar: noop,
      handleRejectScholar: noop,
      handleCreateEvent: emptyEventId,
      handleUpdateEvent: noop,
      handleDeleteEvent: noop,
      handleUpdateEventAttendance: noop,
      handleAddScholar: noop,
    }),
    [currentUser, emptyEventId, events, handleLogout, handleUpdateUser, noop, scholars],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppContextProvider");
  }
  return context;
}

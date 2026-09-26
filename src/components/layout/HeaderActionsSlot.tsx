"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";

type HeaderActionsContextValue = {
  slot: HTMLDivElement | null;
  registerSlot: (el: HTMLDivElement | null) => void;
  titleSlot: HTMLDivElement | null;
  registerTitleSlot: (el: HTMLDivElement | null) => void;
};

const HeaderActionsContext = createContext<HeaderActionsContextValue>({
  slot: null,
  registerSlot: () => {},
  titleSlot: null,
  registerTitleSlot: () => {},
});

export function HeaderActionsProvider({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [titleSlot, setTitleSlot] = useState<HTMLDivElement | null>(null);

  const value = useMemo(
    () => ({
      slot,
      registerSlot: setSlot,
      titleSlot,
      registerTitleSlot: setTitleSlot,
    }),
    [slot, titleSlot],
  );

  return (
    <HeaderActionsContext.Provider value={value}>
      {children}
    </HeaderActionsContext.Provider>
  );
}

export function useHeaderActionsSlot() {
  return useContext(HeaderActionsContext);
}

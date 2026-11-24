"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  LiveViewer,
  type SocketLike,
  type ViewerState,
} from "@/lib/live-screens-viewer";
import {
  completeLiveLink,
  getLiveEmployees,
  getLiveSession,
  getLiveStatus,
  issueLiveTicket,
  requestLiveLink,
  revokeLiveLink,
  startLiveAuthorization,
  startLiveSession,
  stopLiveSession,
} from "@/services/workzen-live-screens.service";
import { LiveScreensRequestError } from "@/types/workzen-live-screens";

// UNTESTED against a running backend. The backend's status route decides whether any of this appears: there is no
// build-time flag. Nothing is written to localStorage or sessionStorage, and tickets and approval URLs live only in
// memory for as long as they are needed.

const STATUS_KEY = ["workzen-live-status"];
const EMPLOYEES_KEY = ["workzen-live-employees"];

function noRetry(failureCount: number, error: unknown) {
  if (error instanceof LiveScreensRequestError && error.code !== "NETWORK") return false;
  return failureCount < 1;
}

export function useLiveStatus() {
  return useQuery({
    queryKey: STATUS_KEY,
    queryFn: getLiveStatus,
    staleTime: 10_000,
    retry: noRetry,
    // While a withdrawal is being delivered, keep watching until it finishes.
    refetchInterval: (query) => (query.state.data?.link.state === "REVOKING" ? 5_000 : false),
  });
}

export function useLiveEmployees(enabled: boolean) {
  return useQuery({
    queryKey: EMPLOYEES_KEY,
    queryFn: getLiveEmployees,
    enabled,
    refetchInterval: enabled ? 15_000 : false,
    staleTime: 10_000,
    retry: noRetry,
  });
}

export function useLiveActions() {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: STATUS_KEY });
    void queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
  };
  return {
    authorize: useMutation({ mutationFn: startLiveAuthorization }),
    requestLink: useMutation({ mutationFn: requestLiveLink, onSuccess: refresh }),
    completeLink: useMutation({ mutationFn: completeLiveLink, onSuccess: refresh }),
    revokeLink: useMutation({ mutationFn: revokeLiveLink, onSuccess: refresh }),
  };
}

/** One live viewer for the component. Closes the socket, timers and frame URLs when the component goes away. */
export function useLiveViewer() {
  const viewerRef = useRef<LiveViewer | null>(null);
  const [state, setState] = useState<ViewerState | null>(null);

  if (viewerRef.current === null && typeof window !== "undefined") {
    viewerRef.current = new LiveViewer({
      api: {
        startSession: startLiveSession,
        getSession: getLiveSession,
        issueTicket: issueLiveTicket,
        stopSession: stopLiveSession,
      },
      createSocket: (url) => new WebSocket(url) as unknown as SocketLike,
      createObjectUrl: (blob) => URL.createObjectURL(blob),
      revokeObjectUrl: (url) => URL.revokeObjectURL(url),
      timers: {
        setTimeout: (fn, ms) => window.setTimeout(fn, ms),
        clearTimeout: (handle) => window.clearTimeout(handle as number),
        setInterval: (fn, ms) => window.setInterval(fn, ms),
        clearInterval: (handle) => window.clearInterval(handle as number),
      },
      now: () => Date.now(),
    });
  }

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    setState(viewer.getState());
    const unsubscribe = viewer.subscribe(setState);
    return () => {
      unsubscribe();
      viewer.dispose();
    };
  }, []);

  return {
    state,
    start: (employeeId: number) => void viewerRef.current?.start(employeeId),
    stop: () => void viewerRef.current?.stop(),
  };
}

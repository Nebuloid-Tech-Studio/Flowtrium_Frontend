"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  connectGoogleChat,
  disconnectGoogleChat,
  getGoogleChatMembers,
  getGoogleChatMessages,
  getGoogleChatStatus,
  initializeGoogleChat,
  sendGoogleChatMessage,
} from "@/services/google-chat.service";

const GOOGLE_CHAT_STATUS_KEY = ["google-chat-status"];
const GOOGLE_CHAT_MESSAGES_KEY = ["google-chat-messages"];
const GOOGLE_CHAT_SPACE_KEY = ["google-chat-space"];
const GOOGLE_CHAT_MEMBERS_KEY = ["google-chat-members"];

export function useGoogleChatStatus() {
  return useQuery({
    queryKey: GOOGLE_CHAT_STATUS_KEY,
    queryFn: getGoogleChatStatus,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useConnectGoogleChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: connectGoogleChat,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CHAT_STATUS_KEY });
    },
  });
}

export function useDisconnectGoogleChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: disconnectGoogleChat,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CHAT_STATUS_KEY });
      qc.invalidateQueries({ queryKey: GOOGLE_CHAT_SPACE_KEY });
    },
  });
}

export function useInitializeGoogleChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: initializeGoogleChat,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CHAT_SPACE_KEY });
    },
  });
}

export function useGoogleChatMessages(enabled: boolean) {
  return useQuery({
    queryKey: GOOGLE_CHAT_MESSAGES_KEY,
    queryFn: () => getGoogleChatMessages(50),
    enabled,
    staleTime: 10_000,
    refetchInterval: enabled ? 15_000 : false,
  });
}

export function useSendGoogleChatMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: sendGoogleChatMessage,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_CHAT_MESSAGES_KEY });
    },
  });
}

export function useGoogleChatMembers(enabled: boolean) {
  return useQuery({
    queryKey: GOOGLE_CHAT_MEMBERS_KEY,
    queryFn: getGoogleChatMembers,
    enabled,
    staleTime: 60_000,
  });
}

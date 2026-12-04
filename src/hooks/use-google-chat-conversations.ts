"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type Conversation,
  type ConversationList,
  createSpace,
  getColleagues,
  getConversationMessages,
  getConversationMembers,
  getConversations,
  openDirectMessage,
  sendConversationFile,
  sendConversationMessage,
} from "@/services/google-chat-conversations.service";
import type { GoogleChatDraft, GoogleChatMessagesResponse } from "@/types/google-chat";

const CONVERSATIONS_KEY = ["google-chat-conversations"];
const messagesKey = (spaceId: string | null) => [
  "google-chat-conversation-messages",
  spaceId,
];

export const PENDING_PREFIX = "pending-";

export function useConversations(enabled: boolean) {
  return useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: getConversations,
    enabled,
    staleTime: 30_000,
    refetchInterval: enabled ? 60_000 : false,
  });
}

export function useColleagues(enabled: boolean) {
  return useQuery({
    queryKey: ["google-chat-colleagues"],
    queryFn: getColleagues,
    enabled,
    staleTime: 5 * 60_000,
  });
}

// A conversation that was just opened or created is added to the list straight away,
// instead of waiting for the next reload of the list.
function useAddToList() {
  const qc = useQueryClient();
  return (conversation: Conversation) => {
    qc.setQueryData<ConversationList>(CONVERSATIONS_KEY, (current) => {
      if (!current) return current;
      if (current.conversations.some((c) => c.spaceId === conversation.spaceId)) {
        return current;
      }
      return {
        ...current,
        conversations: [...current.conversations, conversation].sort((a, b) =>
          a.displayName.localeCompare(b.displayName),
        ),
      };
    });
    qc.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
  };
}

export function useOpenDirectMessage() {
  const addToList = useAddToList();
  return useMutation({
    mutationFn: (userId: number) => openDirectMessage(userId),
    onSuccess: addToList,
  });
}

export function useCreateSpace() {
  const addToList = useAddToList();
  return useMutation({
    mutationFn: ({ name, memberIds }: { name: string; memberIds: number[] }) =>
      createSpace(name, memberIds),
    onSuccess: addToList,
  });
}

export function useConversationMessages(spaceId: string | null) {
  return useQuery({
    queryKey: messagesKey(spaceId),
    queryFn: () => getConversationMessages(spaceId as string),
    enabled: !!spaceId,
    staleTime: 3_000,
    // Google gives us no push updates here, so an open conversation is re-read every few seconds.
    refetchInterval: spaceId ? 5_000 : false,
  });
}

export function useConversationMembers(spaceId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["google-chat-conversation-members", spaceId],
    queryFn: () => getConversationMembers(spaceId),
    enabled,
    staleTime: 30_000,
    retry: false,
  });
}

/** Sends a file (and optional text); the conversation reloads once Google has it. */
export function useSendConversationFile(spaceId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ text, file, mentions }: GoogleChatDraft & { file: File }) =>
      sendConversationFile(spaceId as string, text, file, mentions),
    onSuccess: () => qc.invalidateQueries({ queryKey: messagesKey(spaceId) }),
  });
}

export function useSendConversationMessage(
  spaceId: string | null,
  selfId: string | null,
) {
  const qc = useQueryClient();
  const key = messagesKey(spaceId);

  return useMutation({
    mutationFn: (draft: GoogleChatDraft) =>
      sendConversationMessage(spaceId as string, draft),
    // The message is shown immediately and replaced by Google's copy once it is saved.
    onMutate: async ({ text, mentions }: GoogleChatDraft) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<GoogleChatMessagesResponse>(key);
      const pendingName = `${PENDING_PREFIX}${Date.now()}`;
      qc.setQueryData<GoogleChatMessagesResponse>(key, (current) => ({
        ...current,
        messages: [
          ...(current?.messages ?? []),
          {
            name: pendingName,
            sender: { name: selfId ?? "", displayName: "You" },
            text,
            mentions,
            createTime: new Date().toISOString(),
          },
        ],
      }));
      return { previous, pendingName };
    },
    onSuccess: (sent, _text, context) => {
      qc.setQueryData<GoogleChatMessagesResponse>(key, (current) => ({
        ...current,
        messages: (current?.messages ?? []).map((m) =>
          m.name === context?.pendingName ? sent : m,
        ),
      }));
    },
    onError: (_err, _text, context) => {
      qc.setQueryData(key, context?.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}

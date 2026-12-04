export interface GoogleChatStatus {
  connected: boolean;
  status: string | null;
}

export interface GoogleChatConnectResponse {
  authorizationUrl: string;
}

export interface GoogleChatSpace {
  spaceId: string;
  displayName: string | null;
  spaceType: string | null;
}

/** A file on a Google Chat message: uploaded to Chat (resourceName) or shared from Drive (driveFileId). */
export interface GoogleChatAttachment {
  name: string;
  contentName: string;
  contentType: string;
  resourceName?: string;
  driveFileId?: string;
}

export interface GoogleChatMessage {
  name: string;
  sender: {
    name: string;
    displayName: string;
  };
  text: string;
  createTime: string;
  lastUpdateTime?: string;
  thread?: {
    name: string;
  };
  attachments?: GoogleChatAttachment[];
  mentions?: GoogleChatMention[];
}

export interface GoogleChatMember {
  memberName: string;
  displayName: string;
}

export interface GoogleChatMention {
  startIndex: number;
  length: number;
  memberName: string;
  displayName?: string;
}

export interface GoogleChatDraft {
  text: string;
  mentions?: GoogleChatMention[];
}

export interface GoogleChatMessagesResponse {
  messages: GoogleChatMessage[];
  nextPageToken?: string;
}

export interface GoogleChatMembership {
  name: string;
  memberName: string;
  displayName: string;
  role: string;
  state: string;
}

export interface GoogleChatMembersResponse {
  members: GoogleChatMembership[];
}

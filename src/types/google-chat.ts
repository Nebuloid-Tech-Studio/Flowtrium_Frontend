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

export type FileCategory = 'image' | 'document' | 'spreadsheet' | 'other';

export interface FileUploader {
  id: number;
  name: string | null;
  email: string | null;
  avatar: string | null;
}

export interface FileAssetItem {
  id: string;
  source: 'attachment' | 'deliverable_version';
  originalName: string;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  driveFileId: string | null;
  downloadUrl: string | null;
  category: FileCategory;
  taskId: string;
  taskTitle: string;
  projectId: string;
  projectName: string;
  organizationName: string;
  uploadedBy: number;
  uploader: FileUploader;
  deliverableId?: string;
  deliverableName?: string;
  versionNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FilesAssetsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FilesAssetsSummary {
  total: number;
  images: number;
  documents: number;
  spreadsheets: number;
  other: number;
}

export interface FilesAssetsProject {
  id: string;
  name: string;
  fileCount: number;
}

export interface FilesAssetsResponse {
  data: FileAssetItem[];
  pagination: FilesAssetsPagination;
  summary: FilesAssetsSummary;
  projects: FilesAssetsProject[];
  organizationName: string;
}

export interface FilesAssetsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: FileCategory | 'all';
  projectId?: string;
  sortBy?: 'createdAt' | 'originalName' | 'fileSize';
  sortOrder?: 'ASC' | 'DESC';
  status?: string;
}

export interface AssetProject {
  id: string;
  name: string;
  status: string | null;
  updatedAt: string;
  fileCount: number;
  imageCount: number;
  documentCount: number;
  taskCount: number;
}

export interface AssetProjectsResponse {
  projects: AssetProject[];
  organizationName: string;
}

export interface AssetTask {
  id: string;
  title: string;
  taskType: string;
  parentTaskId: string | null;
  status: string | null;
  statusColor: string | null;
  deadline: string | null;
  updatedAt: string;
  fileCount: number;
  imageCount: number;
  documentCount: number;
  subtaskCount: number;
}

export interface AssetTasksResponse {
  tasks: AssetTask[];
  projectName: string;
}

export interface AssetFile {
  id: string;
  source: 'attachment' | 'deliverable_version';
  originalName: string;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  driveFileId: string | null;
  downloadUrl: string | null;
  category: FileCategory;
  uploadedBy: number;
  uploader: FileUploader;
  deliverableId?: string;
  deliverableName?: string;
  versionNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AssetFilesResponse {
  files: AssetFile[];
  taskTitle: string;
  projectName: string;
}

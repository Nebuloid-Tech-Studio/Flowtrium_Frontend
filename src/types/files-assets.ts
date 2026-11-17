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
  source: 'attachment' | 'deliverable_version' | 'project_file';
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

/** A file kept on the project itself (not on a task), newest version. */
export interface ProjectFile {
  id: string;
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  folderId: string | null;
  versionNumber: number;
  versionCount: number;
  uploadedBy: number;
  uploader: FileUploader | null;
  createdAt: string;
  downloadUrl: string;
  canChange: boolean;
}

export interface ProjectFolder {
  id: string;
  name: string;
  createdBy: number;
  creatorName: string | null;
  fileCount: number;
  createdAt: string;
  canChange: boolean;
}

export interface ProjectFilesResponse {
  projectName: string;
  canManage: boolean;
  folders: ProjectFolder[];
  files: ProjectFile[];
}

export interface ProjectFileVersion {
  id: string;
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  versionNumber: number;
  uploader: FileUploader | null;
  createdAt: string;
  downloadUrl: string;
}

export interface FileSearchResult {
  id: string;
  source: 'attachment' | 'deliverable_version' | 'project_file';
  originalName: string;
  mimeType: string | null;
  fileSize: number | null;
  category: FileCategory;
  downloadUrl: string | null;
  projectId: string;
  projectName: string;
  taskId: string | null;
  taskTitle: string | null;
  folderName: string | null;
  versionNumber: number | null;
  uploaderName: string | null;
  createdAt: string;
}

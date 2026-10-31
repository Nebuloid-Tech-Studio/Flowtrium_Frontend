"use client";

import { useCallback, useEffect, useState } from "react";
import { useRefreshOnReturn } from "@/hooks/use-refresh-on-return";
import { getFilesAssets } from "@/services/files-assets.service";
import type {
  FileAssetItem,
  FilesAssetsQueryParams,
} from "@/types/files-assets";

export function useFilesAssets(initialParams?: FilesAssetsQueryParams) {
  const [data, setData] = useState<FileAssetItem[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });
  const [summary, setSummary] = useState({
    total: 0,
    images: 0,
    documents: 0,
    spreadsheets: 0,
    other: 0,
  });
  const [projects, setProjects] = useState<
    { id: string; name: string; fileCount: number }[]
  >([]);
  const [organizationName, setOrganizationName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<FilesAssetsQueryParams>(
    initialParams || {},
  );

  const fetchData = useCallback(async (queryParams: FilesAssetsQueryParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getFilesAssets(queryParams);
      if (res.success && res.data) {
        setData(res.data.data);
        setPagination(res.data.pagination);
        setSummary(res.data.summary);
        setProjects(res.data.projects);
        setOrganizationName(res.data.organizationName || "");
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Failed to load files";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(params);
  }, [params, fetchData]);

  // Show changes made meanwhile when the person comes back to the page.
  useRefreshOnReturn(() => fetchData(params));

  const updateParams = useCallback((newParams: FilesAssetsQueryParams) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  }, []);

  const setPage = useCallback(
    (page: number) => {
      updateParams({ page });
    },
    [updateParams],
  );

  const setSearch = useCallback(
    (search: string) => {
      updateParams({ search: search || undefined, page: 1 });
    },
    [updateParams],
  );

  const setTypeFilter = useCallback(
    (type: FilesAssetsQueryParams["type"]) => {
      updateParams({ type: type || "all", page: 1 });
    },
    [updateParams],
  );

  const setProjectFilter = useCallback(
    (projectId: string | undefined) => {
      updateParams({ projectId, page: 1 });
    },
    [updateParams],
  );

  const setSort = useCallback(
    (
      sortBy: FilesAssetsQueryParams["sortBy"],
      sortOrder: FilesAssetsQueryParams["sortOrder"],
    ) => {
      updateParams({ sortBy, sortOrder });
    },
    [updateParams],
  );

  const setStatusFilter = useCallback(
    (status: string | undefined) => {
      updateParams({ status, page: 1 });
    },
    [updateParams],
  );

  const refresh = useCallback(() => {
    fetchData(params);
  }, [params, fetchData]);

  return {
    data,
    pagination,
    summary,
    projects,
    organizationName,
    isLoading,
    error,
    params,
    setPage,
    setSearch,
    setTypeFilter,
    setProjectFilter,
    setSort,
    setStatusFilter,
    refresh,
  };
}

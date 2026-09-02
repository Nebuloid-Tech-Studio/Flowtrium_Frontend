"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  connectGoogleDrive,
  disconnectGoogleDrive,
  getGoogleDriveStatus,
} from "@/services/google-drive.service";

const GOOGLE_DRIVE_KEY = ["google-drive-status"];

export function useGoogleDriveStatus() {
  return useQuery({
    queryKey: GOOGLE_DRIVE_KEY,
    queryFn: getGoogleDriveStatus,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useConnectGoogleDrive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: connectGoogleDrive,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_DRIVE_KEY });
    },
  });
}

export function useDisconnectGoogleDrive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: disconnectGoogleDrive,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: GOOGLE_DRIVE_KEY });
    },
  });
}

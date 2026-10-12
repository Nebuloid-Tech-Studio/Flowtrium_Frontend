import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createHoliday,
  deleteHoliday,
  getHolidays,
  updateHoliday,
} from "../api/holidays";
import type { HolidayInput } from "../types/holiday.types";

const KEY = ["organization", "holidays"];

export function useHolidays() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: KEY });

  const query = useQuery({ queryKey: KEY, queryFn: getHolidays });

  const saveMutation = useMutation({
    mutationFn: ({ id, data }: { id?: string; data: HolidayInput }) =>
      id ? updateHoliday(id, data) : createHoliday(data),
    onSuccess: refresh,
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => deleteHoliday(id),
    onSuccess: refresh,
  });

  return {
    holidays: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    save: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    remove: removeMutation.mutateAsync,
    isRemoving: removeMutation.isPending,
  };
}

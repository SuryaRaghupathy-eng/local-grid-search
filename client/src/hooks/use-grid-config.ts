import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { GridConfig, InsertGridConfig } from "@shared/schema";

export function useGridConfigs() {
  return useQuery<GridConfig[]>({
    queryKey: ["/api/grids"],
  });
}

export function useGridConfig(id: string | null) {
  return useQuery<GridConfig>({
    queryKey: ["/api/grids", id],
    enabled: !!id,
  });
}

export function useCreateGridConfig() {
  return useMutation({
    mutationFn: async (config: InsertGridConfig) => {
      return await apiRequest<GridConfig>("POST", "/api/grids", config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grids"] });
    },
  });
}

export function useUpdateGridConfig() {
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<InsertGridConfig>;
    }) => {
      return await apiRequest<GridConfig>("PATCH", `/api/grids/${id}`, updates);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/grids"] });
      queryClient.invalidateQueries({ queryKey: ["/api/grids", variables.id] });
    },
  });
}

export function useDeleteGridConfig() {
  return useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/grids/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grids"] });
    },
  });
}

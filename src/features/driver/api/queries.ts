import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  driverClient,
  generateIdempotencyKey,
  idempotencyHeaders,
} from './driverClient';
import type {
  DeliverParcelPayload,
  DriverCashSummary,
  DriverRemittanceParcel,
  DriverParcelDetail,
  DriverParcelListItem,
  FailDeliveryPayload,
  PartialDeliverPayload,
  PickupFailPayload,
  PodPayload,
} from './types';

export const driverQueryKeys = {
  all: ['driver'] as const,
  parcels: () => [...driverQueryKeys.all, 'parcels'] as const,
  parcel: (id: string) => [...driverQueryKeys.all, 'parcel', id] as const,
  cashSummary: () => [...driverQueryKeys.all, 'cash-summary'] as const,
  remittance: () => [...driverQueryKeys.all, 'remittance'] as const,
  lookup: (ref: string) => [...driverQueryKeys.all, 'lookup', ref] as const,
};

export function useAssignedParcels() {
  return useQuery({
    queryKey: driverQueryKeys.parcels(),
    queryFn: async () => {
      const { data } = await driverClient.get<DriverParcelListItem[]>('/v10/parcels');
      return data;
    },
  });
}

export function useParcelDetail(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: driverQueryKeys.parcel(id),
    queryFn: async () => {
      const { data } = await driverClient.get<DriverParcelDetail>(`/v10/parcels/${id}`);
      return data;
    },
    enabled: options?.enabled !== false && Boolean(id),
  });
}

export function useParcelLookup(ref: string, enabled: boolean) {
  return useQuery({
    queryKey: driverQueryKeys.lookup(ref),
    queryFn: async () => {
      const { data } = await driverClient.get<DriverParcelDetail>('/v10/parcels/lookup', {
        params: { ref },
      });
      return data;
    },
    enabled: enabled && ref.trim().length >= 3,
    retry: false,
  });
}

export function useCashSummary() {
  return useQuery({
    queryKey: driverQueryKeys.cashSummary(),
    queryFn: async () => {
      const { data } = await driverClient.get<DriverCashSummary>('/v10/cash/summary');
      return data;
    },
  });
}

export function useTodayRemittance() {
  return useQuery({
    queryKey: driverQueryKeys.remittance(),
    queryFn: async () => {
      const { data } = await driverClient.get<DriverRemittanceParcel[]>('/v10/cash/remittance');
      return data;
    },
  });
}

function invalidateParcels(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: driverQueryKeys.parcels() });
  void qc.invalidateQueries({ queryKey: driverQueryKeys.cashSummary() });
}

export function useConfirmPickup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (parcelId: string) => {
      const key = generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(
        `/v10/parcels/${parcelId}/pickup`,
        { idempotencyKey: key },
        { headers: idempotencyHeaders(key) },
      );
      return data;
    },
    onSuccess: () => invalidateParcels(qc),
  });
}

export function usePickupFail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ parcelId, ...body }: PickupFailPayload & { parcelId: string }) => {
      const key = body.idempotencyKey || generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(
        `/v10/parcels/${parcelId}/pickup/fail`,
        { reasonCode: body.reasonCode, idempotencyKey: key },
        { headers: idempotencyHeaders(key) },
      );
      return data;
    },
    onSuccess: () => invalidateParcels(qc),
  });
}

export function useDeliverParcel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      parcelId,
      ...body
    }: DeliverParcelPayload & { parcelId: string }) => {
      const key = body.idempotencyKey || generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(
        `/v10/parcels/${parcelId}/deliver`,
        {
          otp: body.otp,
          cashCollected: body.cashCollected,
          idempotencyKey: key,
        },
        { headers: idempotencyHeaders(key) },
      );
      return data;
    },
    onSuccess: (_d, vars) => {
      invalidateParcels(qc);
      void qc.invalidateQueries({ queryKey: driverQueryKeys.parcel(vars.parcelId) });
    },
  });
}

export function usePartialDeliver() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      parcelId,
      ...body
    }: PartialDeliverPayload & { parcelId: string }) => {
      const key = body.idempotencyKey || generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(
        `/v10/parcels/${parcelId}/deliver/partial`,
        body,
        { headers: idempotencyHeaders(key) },
      );
      return data;
    },
    onSuccess: () => invalidateParcels(qc),
  });
}

export function useResendDeliveryOtp() {
  return useMutation({
    mutationFn: async (parcelId: string) => {
      const { data } = await driverClient.post<unknown>(`/v10/parcels/${parcelId}/delivery-otp/resend`);
      return data;
    },
  });
}

export function useFailDelivery() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      parcelId,
      ...body
    }: FailDeliveryPayload & { parcelId: string }) => {
      const key = body.idempotencyKey || generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(
        `/v10/parcels/${parcelId}/fail`,
        { reasonCode: body.reasonCode, idempotencyKey: key },
        { headers: idempotencyHeaders(key) },
      );
      return data;
    },
    onSuccess: () => invalidateParcels(qc),
  });
}

export function useUploadPod() {
  return useMutation({
    mutationFn: async ({ parcelId, ...body }: PodPayload & { parcelId: string }) => {
      const key = body.idempotencyKey || generateIdempotencyKey();
      const { data } = await driverClient.post<unknown>(`/v10/parcels/${parcelId}/pod`, body, {
        headers: idempotencyHeaders(key),
      });
      return data;
    },
  });
}

export function useRegisterPushToken() {
  return useMutation({
    mutationFn: async (payload: { token: string; platform: string }) => {
      const { data } = await driverClient.post<unknown>('/v10/devices/push-token', payload);
      return data;
    },
  });
}

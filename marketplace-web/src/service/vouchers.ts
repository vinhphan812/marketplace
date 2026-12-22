import { FetchAPI, Method } from "./fetchAPI";
export type VoucherRecord = {
    _id: string; code: string; title: string; description: string; discountType: "FIXED" | "PERCENTAGE";
    discountValue: number; minimumOrder: number; maximumDiscount: number | null; startsAt: string; endsAt: string;
    globalQuota: number | null; perUserQuota: number; claimedCount: number; active: boolean; claimed?: boolean;
};
export type VoucherClaim = { _id: string; claimed_at: string; voucher: VoucherRecord };
export type UserVoucherList = { available: VoucherRecord[]; claimed: VoucherClaim[] };
export const VoucherAPI = {
    list: () => FetchAPI<UserVoucherList>(Method.GET, "/vouchers"),
    claim: (id: string) => FetchAPI<VoucherRecord>(Method.POST, `/vouchers/${id}/claim`, {}),
    adminList: () => FetchAPI<VoucherRecord[]>(Method.GET, "/admin/vouchers"),
    create: (data: Partial<VoucherRecord>) => FetchAPI<VoucherRecord>(Method.POST, "/admin/vouchers", data),
    update: (id: string, data: Partial<VoucherRecord>) => FetchAPI<VoucherRecord>(Method.PUT, `/admin/vouchers/${id}`, data),
    deactivate: (id: string) => FetchAPI<VoucherRecord>(Method.DELETE, `/admin/vouchers/${id}`),
};

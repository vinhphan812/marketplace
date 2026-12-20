import { calculateListingCredits, ListingRates } from "src/models/listingCredits";
import { FetchAPI, Method } from "src/service/fetchAPI";

export interface CreditEntry {
 _id: string;
 amount: number;
 type: string;
 reason: string;
 created_at: string;
}

export class ListingCreditService {
 static async rates() { return FetchAPI<ListingRates>(Method.GET, "/admin/credits/pricing"); }
 static async wallet() { return FetchAPI<{ credits: number; history: CreditEntry[] }>(Method.GET, "/admin/credits/wallet"); }
 static async updateRates(rates: ListingRates) { return FetchAPI(Method.PUT, "/admin/credits/pricing", rates); }
static async adjust(userId: string, amount: number, reason: string) { return FetchAPI(Method.POST, `/admin/credits/users/${encodeURIComponent(userId)}/credits`, { amount, reason }); }
 static estimate(days: number, topDays: number, rates: ListingRates) { return calculateListingCredits(days, topDays, rates.daily, rates.topDaily); }
}

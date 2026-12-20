export interface ListingRates {
 daily: number;
 topDaily: number;
}

export function calculateListingCredits(days: number, topDays: number, dailyRate: number, topDailyRate = 2): number {
 if (!Number.isSafeInteger(days) || days < 1) throw new Error("DAYS_INVALID");
 if (!Number.isSafeInteger(topDays) || topDays < 0 || topDays > days) throw new Error("TOP_DAYS_INVALID");
 if (!Number.isSafeInteger(dailyRate) || dailyRate < 1) throw new Error("DAILY_RATE_INVALID");
 if (!Number.isSafeInteger(topDailyRate) || topDailyRate < 0) throw new Error("TOP_DAILY_RATE_INVALID");
 return days * dailyRate + topDays * topDailyRate;
}

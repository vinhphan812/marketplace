import { Alert, Card, CardContent, CircularProgress, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { ListingCreditService } from "src/service/listingCredits";

export function ProfileSummary() {
    const [credits, setCredits] = useState<number>();
    const [error, setError] = useState(false);
    useEffect(() => {
        let active = true;
        ListingCreditService.wallet().then(([err, data]) => {
            if (!active) return;
            if (err || !data) setError(true);
            else setCredits(data.credits);
        }).catch(() => { if (active) setError(true); });
        return () => { active = false; };
    }, []);
    return <Card sx={{ mt: 2 }}><CardContent>
        <Typography variant="h6" component="h2">Account summary</Typography>
        <Typography component="h3" variant="subtitle1">Credit balance</Typography>
        {credits !== undefined ? <Typography>{credits} credits</Typography> : error ? <Typography>Balance unavailable</Typography> : <CircularProgress size={20} aria-label="Loading credit balance" />}
        <Alert severity="info" sx={{ mt: 2 }}>Voucher total unavailable: voucher data is not provided by a marketplace API.</Alert>
    </CardContent></Card>;
}

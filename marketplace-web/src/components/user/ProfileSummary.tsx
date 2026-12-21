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
        <Typography variant="h6" component="h2">Tóm tắt tài khoản</Typography>
        <Typography component="h3" variant="subtitle1">Số dư tín dụng</Typography>
        {credits !== undefined ? <Typography>{credits} tín dụng</Typography> : error ? <Typography>Không thể tải số dư</Typography> : <CircularProgress size={20} aria-label="Đang tải số dư tín dụng" />}
        <Alert severity="info" sx={{ mt: 2 }}>Không thể hiển thị tổng số voucher: API marketplace hiện chưa cung cấp dữ liệu voucher.</Alert>
    </CardContent></Card>;
}

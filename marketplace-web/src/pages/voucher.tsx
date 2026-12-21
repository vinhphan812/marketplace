import React from "react";
import { Alert, Box, Typography } from "@mui/material";
import { BasicLayout } from "src/layouts/common";

export function Voucher() {
    return (
        <BasicLayout>
            <Box sx={{ maxWidth: 800, mx: "auto", p: { xs: 2, sm: 4 } }}>
                <Typography variant="h4" gutterBottom>Vouchers</Typography>
                <Alert severity="info">
                    Voucher management is not currently available. No voucher service is configured for this marketplace.
                </Alert>
            </Box>
        </BasicLayout>
    );
}

import { ChangeEvent, FC, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { Autocomplete, FormControl, Grid, InputLabel, OutlinedInput, TextField } from "@mui/material";
import { TRANSLATE_TERMS } from "src/utils";
import { useStore } from "src/stores";
import { LabelRequired } from "src/components/Post/RequiredTextField";
import { useDebounce } from "src/utils/useBounce";

export const AddressSelect: FC<{ set_address: (address: string) => void; address: string; isView: boolean }> = observer(({ set_address, address, isView }) => {
    const { sCountries } = useStore();
    const cities = sCountries.isLoaded && !sCountries.loadError ? Object.keys(sCountries.countries) : [];
    const [city, setCity] = useState("");
    const communeKeys = Object.keys(sCountries.communes).filter((key) => !city || sCountries.communes[key].province === city);
    const communes = sCountries.isLoaded && !sCountries.loadError ? Array.from(new Set(communeKeys.map((key) => key.split("|").slice(1).join("|")))) : [];
    const [ward, setWard] = useState("");
    const [detail, setDetail] = useState("");
    const debounceValue = useDebounce(detail, 500);

    useEffect(() => {
        const pieces = address.split(", ");
        if (pieces.length >= 3) {
            setCity(pieces[pieces.length - 1]);
            setWard(pieces[pieces.length - 2]);
            setDetail(pieces.slice(0, -2).join(", "));
        } else {
            setCity(""); setWard(""); setDetail(address || "");
        }
    }, [address]);

    useEffect(() => {
        if (city && ward) set_address([detail, ward, city].filter(Boolean).join(", "));
    }, [city, ward, debounceValue, detail, set_address]);

    const changeDetail = (event: ChangeEvent<HTMLInputElement>) => setDetail(event.target.value || "");
    const updateCity = (_: unknown, value: string | null) => {
        const nextCity = value || "";
        setCity(nextCity);
        setWard("");
        if (nextCity) set_address([detail, nextCity].filter(Boolean).join(", "));
    };
    const updateWard = (_: unknown, value: string | null) => {
        const nextWard = value || "";
        setWard(nextWard);
        if (nextWard && city) set_address([detail, nextWard, city].filter(Boolean).join(", "));
    };

    return <Grid container spacing={2} justifyContent="space-between">
        <Grid item xs={6}>
            <Autocomplete disablePortal id="city_address" options={cities} value={city} onChange={updateCity} disabled={isView}
                renderInput={(params) => <TextField {...params} label={<LabelRequired label={TRANSLATE_TERMS.CITY_ADDRESS_TEXT} />} />} />
        </Grid>
        <Grid item xs={6}>
            <Autocomplete disablePortal id="wards_address" options={communes} value={ward} onChange={updateWard} disabled={isView}
                renderInput={(params) => <TextField {...params} label={<LabelRequired label={TRANSLATE_TERMS.ADDRESS_WARDS_TEXT} />} />} />
        </Grid>
        <Grid item xs={12}>
            <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel htmlFor="detail_address"><LabelRequired label={TRANSLATE_TERMS.ADDRESS_DETAIL_TEXT} /></InputLabel>
                <OutlinedInput disabled={isView} id="detail_address" value={detail} onChange={changeDetail} label={TRANSLATE_TERMS.ADDRESS_DETAIL_TEXT} name="detail_address" required />
            </FormControl>
        </Grid>
    </Grid>;
});

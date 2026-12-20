import { observer } from "mobx-react-lite";
import { FC, SyntheticEvent, useEffect, useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { AdvanceField, AdvanceInfoValue, Reference } from "src/models";
import { RequiredTextField } from "src/components/Post/RequiredTextField";
import { TRANSLATE_TERMS } from "src/utils";

export function getDropdownReferences(reference: unknown): Reference[] {
    if (Array.isArray(reference)) return reference as Reference[];
    if (reference && typeof reference === "object") {
        return Object.entries(reference).flatMap(([name, options]) => {
            if (Array.isArray(options)) return [{ name, option: options as string[] }];
            if (options && typeof options === "object") {
                return Object.entries(options).map(([nestedName, nestedOptions]) => ({
                    name: nestedName,
                    option: Array.isArray(nestedOptions) ? nestedOptions as string[] : [],
                }));
            }
            return [];
        });
    }
    return [];
}

export const RenderDropdownField: FC<{data: AdvanceField, values: AdvanceInfoValue}> = observer(({ data, values }) => {
    const [option, setOption] = useState<string[]>([]);

    const onChange = (e: SyntheticEvent, value: string | null) => {
        values[data.fieldName] = !value ? "" : value;
    }

    useEffect(() => {
        if (data.option.isReference) {
            if (values[data.option.referenceName]) {
                const value: string = (values[data.option.referenceName] as string) || "";

                const references = getDropdownReferences(data.option.reference).find(e => e.name == value);

                if (references) {
                    if (!references.option.includes(values[data.fieldName] + ""))
                        values[data.fieldName] = "";
                    setOption(references.option || []);
                }


            }
        } else {
            setOption(data.option.Enum);
        }
    }, [values[data.option.referenceName]])

    return <Autocomplete
        disablePortal
        id={data.fieldName}
        options={option}
        value={values[data.fieldName] as string || ""}
        onChange={onChange}
        slotProps={{ paper: { sx: { padding: 1 } } }}
        noOptionsText={TRANSLATE_TERMS.NO_OPTION_TEXT}
        renderInput={(params) =>
            <TextField {...params} label={<>{data.labelName} <RequiredTextField data={data} values={values} /> </>}
                       fullWidth />}
    />
});
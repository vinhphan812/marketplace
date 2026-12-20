import { FC, MouseEvent, useEffect } from "react";
import { AdvanceField, FieldType } from "src/models";
import { observer } from "mobx-react-lite";
import {
	buttonClasses,
	Card,
	cardClasses,
	CardHeader,
	Divider,
	FormControl,
	Grid,
	styled,
	gridClasses,
	IconButton,
	InputLabel,
	MenuItem,
	OutlinedInput,
	paperClasses,
	Select,
	SelectChangeEvent,
	Typography,
} from "@mui/material";
import { HighlightOff } from "@mui/icons-material";
import { TRANSLATE_TERMS } from "src/utils";
import {
	SelectOptionFieldEditor,
	TextOptionFieldEditor,
} from "./FieldTypeEditor";
import { AdvanceFieldOption } from "src/components/AdvanceOption/AdvanceFieldOption";

const Root = styled(Grid)(({ theme }) => ({
	"&": { marginBottom: "2rem" },
	[`& .${gridClasses.container}, .${paperClasses.root}`]: {
		marginTop: theme.spacing(2),
	},
	[`&>.${cardClasses.root}>.${gridClasses.root}`]: {
		padding: theme.spacing(2),
	},
	[`& .${buttonClasses.root}`]: {
		marginTop: theme.spacing(2),
		marginBottom: theme.spacing(2),
	},
}));

export const FieldItemEditor: FC<{
	data: AdvanceField;
	index: number;
	removeHandle: (event: MouseEvent<HTMLButtonElement>) => void;
	fields: AdvanceField[];
}> = observer(({ data, index, removeHandle, fields }) => {
	const handleChange = (event: SelectChangeEvent) => {
		const fieldType = event.target.value;
		if (Object.prototype.hasOwnProperty.call(FieldType, fieldType)) {
			data.set_fieldType(FieldType[fieldType as keyof typeof FieldType]);
		}
	};

	useEffect(() => {});

	return (
		<Root>
			<Card elevation={2} sx={{ padding: 0 }}>
				<CardHeader
					action={
						<IconButton
							aria-label="remove"
							onClick={removeHandle}
						>
							<HighlightOff color={"error"} />
						</IconButton>
					}
					title={
						<Typography
							variant={"subtitle1"}
							fontWeight={"bold"}
						>
							{TRANSLATE_TERMS.ADD_FIELD_TEXT}{" "}
							{data.labelName
								? `"${data.labelName}"`
								: index + 1}
						</Typography>
					}
				/>
				<Divider />
				<Grid
					container
					direction={"column"}
					spacing={2}
					alignItems={"top"}
				>
					<Grid item md={6} xs={10}>
						<FormControl fullWidth disabled={false}>
							<InputLabel htmlFor="category_label_name">
								{TRANSLATE_TERMS.LABEL_NAME_LABEL}
							</InputLabel>
							<OutlinedInput
								id="category_label_name"
								value={data.labelName}
								onChange={(event) => {
									data.set_labelName(
										event.target.value
									);
								}}
								label={TRANSLATE_TERMS.LABEL_NAME_LABEL}
								name="first_name"
								required
							/>
						</FormControl>
					</Grid>
					<Grid item md={6} xs={10}>
						<FormControl fullWidth disabled={false}>
							<InputLabel htmlFor="category_name">
								{TRANSLATE_TERMS.FIELD_NAME_LABEL}
							</InputLabel>
							<OutlinedInput
								id="category_name"
								value={data.fieldName}
								onChange={(event) => {
									data.set_fieldName(
										event.target.value
									);
								}}
								label={TRANSLATE_TERMS.FIELD_NAME_LABEL}
								name="first_name"
								required
							/>
						</FormControl>
					</Grid>
					<Grid item xs={6}>
						<FormControl fullWidth>
							<InputLabel>
								{TRANSLATE_TERMS.FIELD_TYPE_LABEL}
							</InputLabel>
							<Select
								value={data.fieldType}
								label={TRANSLATE_TERMS.FIELD_TYPE_LABEL}
								onChange={handleChange}
							>
								{Object.keys(FieldType).map((e) => {
									const translation =
										TRANSLATE_TERMS[
											e as keyof typeof TRANSLATE_TERMS
										];
									return (
										<MenuItem key={e} value={e}>
											{typeof translation === "string"
												? translation
												: e}
										</MenuItem>
									);
								})}
							</Select>
						</FormControl>
					</Grid>
					{(data.fieldType == FieldType.OPTION ||
						data.fieldType == FieldType.DROPDOWN) && (
						<Grid item xs={6}>
							<SelectOptionFieldEditor data={data} />
						</Grid>
					)}
					{data.fieldType == FieldType.TEXT && (
						<Grid item xs={6}>
							<TextOptionFieldEditor data={data} />
						</Grid>
					)}
				</Grid>
				<AdvanceFieldOption data={data} fields={fields} />
			</Card>
		</Root>
	);
});

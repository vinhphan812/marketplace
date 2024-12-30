import { FC, useCallback, useEffect } from "react";

import { BasicLayout } from "src/layouts/common";
import { observer } from "mobx-react-lite";
import { useStore } from "src/stores";
import { setTitle, TRANSLATE_TERMS } from "src/utils";
import { treeViewClasses } from "@mui/x-tree-view";
import { TreeCategory } from "src/components/TreeView";
import {
	Divider,
	Grid,
	IconButton,
	Paper,
	Typography,
	styled,
} from "@mui/material";

import { Category } from "src/models";
import { Add } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

const Root = styled(Paper)(({ theme }) => ({
	"&": {
		padding: theme.spacing(5),
	},
	[`& .${treeViewClasses.root}`]: {
		flexGrow: 1,
		maxWidth: "400px",
		overflowY: "auto",
	},
}));

export const Categories: FC = observer(() => {
	const { sCategories } = useStore();
	const navigator = useNavigate();

	useEffect(() => {
		setTitle("Quản lý thể loại");
	}, []);

	const load = useCallback(() => {
		sCategories.init();
	}, [sCategories]);

	const selectedCategory = (category: Category) => {};

	useEffect(() => {
		load();
	}, [load]);

	return (
		<BasicLayout>
			<Root elevation={2}>
				<Grid container justifyContent={"space-between"}>
					<Typography variant={"h4"}>
						{TRANSLATE_TERMS.CATEGORY_MANAGEMENT_TEXT}
					</Typography>
					<IconButton
						onClick={() => {
							navigator("/categories/new");
						}}
					>
						<Add color={"primary"} />
					</IconButton>
				</Grid>
				<Divider />
				<TreeCategory
					root={sCategories.treeViewData}
					isView={false}
					onClickLeaf={selectedCategory}
				/>
			</Root>
		</BasicLayout>
	);
});

import { action, makeObservable, observable } from "mobx";
import { enqueueSnackbar } from "notistack";
import { MESSAGE_TERMS } from "src/utils";

export enum DialogType {
    confirm = "confirm",
}

interface DialogController {
    isOpen: boolean;
    questionText: string;
    descriptionText: string;
    agreeButtonText: string;
    disagreeButtonText: string;
    confirmHandle: Function;
    [key: string]: unknown;
}

export class DialogStore {
    confirmDialogBase: DialogController = {
        isOpen: false,
        questionText: "",
        descriptionText: "",
        agreeButtonText: "",
        disagreeButtonText: "",
        confirmHandle: () => {}
    }

    @observable
    controller: Record<DialogType, DialogController> = {
        [DialogType.confirm]: {
            isOpen: false,
            questionText: "",
            descriptionText: "",
            agreeButtonText: "",
            disagreeButtonText: "",
            confirmHandle: () => {}
        }
    }

    constructor() {
        makeObservable(this);
    }

    @action
    getIsOpenByName(name: DialogType): boolean {
        return this.controller[name].isOpen || false;
    }

    @action
    closeHandleByName(name: DialogType): VoidFunction {
        return () => {
            this.controller[name] = Object.assign(this.confirmDialogBase);
        }
    }

    @action actionHandleByName(name: DialogType) {
        return async () => {
            const handle = this.controller[name].confirmHandle;
            if (handle)
                await handle();
            this.closeHandleByName(name)();
        }
    }

    @action
    openDialog(name: DialogType, question: string, description: string, confirmHandle: Function, options?: Record<string, unknown>) {
        const current = this.controller[name];
        if (!current) {
            enqueueSnackbar(MESSAGE_TERMS.NO_DIALOG_EXISTED, { variant: "error" });
        }

        current.questionText = question;
        current.descriptionText = description;
        current.isOpen = true;
        current.confirmHandle = confirmHandle;

        for (const key in options) {
            current[key] = options[key];
        }
    }

}
import { ButtonHTMLAttributes } from "react";
import DragAndDrop from "./DragAndDrop";

class DNDButton extends DragAndDrop {
    protected buttonText: string = "Tlačítko";
    protected buttonType: ButtonHTMLAttributes<HTMLButtonElement>["type"] = "button";

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.backgroundColor = "#000000";
        this.color = "#ffffff";
    }

    setButtonText(text: string) {
        this.buttonText = text;
    }

    getButtonText() {
        return this.buttonText;
    }

    setButtonType(type: ButtonHTMLAttributes<HTMLButtonElement>["type"]) {
        this.buttonType = type;
    }

    getButtonType() {
        return this.buttonType;
    }

    getElementName() {
        return "button";
    }

}

export default DNDButton;
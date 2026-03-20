import DragAndDrop from "./DragAndDrop";

class DNDLabel extends DragAndDrop {
    protected labelText: string = "Label";

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.backgroundColor = "transparent";
        this.color = "#000000";
    }

    setLabelText(text: string) {
        this.labelText = text;
    }

    getLabelText() {
        return this.labelText;
    }

    getElementName() {
        return "label";
    }
}

export default DNDLabel;

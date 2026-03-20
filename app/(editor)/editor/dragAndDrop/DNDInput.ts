import DragAndDrop from "./DragAndDrop";

class DNDInput extends DragAndDrop {
    protected placeHolder: string = "Input";

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.backgroundColor = "#ffffff";
        this.color = "#000000";
    }

    setPlaceHolder(text: string) {
        this.placeHolder = text;
    }

    getPlaceHolder() {
        return this.placeHolder;
    }

    getElementName() {
        return "input";
    }
}

export default DNDInput;
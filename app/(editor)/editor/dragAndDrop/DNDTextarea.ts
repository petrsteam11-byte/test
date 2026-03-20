import DragAndDrop from "./DragAndDrop";

class DNDTextarea extends DragAndDrop {
    protected placeHolder: string = "Textarea";

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.width = "200px";
        this.height = "100px";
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
        return "textarea";
    }
}

export default DNDTextarea;

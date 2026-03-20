import DragAndDrop from "./DragAndDrop";

class DNDRadio extends DragAndDrop {
    protected checked: boolean = false;

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.width = "20px";
        this.height = "20px";
        this.backgroundColor = "transparent";
        this.color = "#000000";
    }

    setChecked(checked: boolean) {
        this.checked = checked;
    }

    getChecked() {
        return this.checked;
    }

    getElementName() {
        return "radio";
    }
}

export default DNDRadio;

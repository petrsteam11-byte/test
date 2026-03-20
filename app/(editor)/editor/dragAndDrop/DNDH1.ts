import DragAndDrop from "./DragAndDrop";

class DNDH1 extends DragAndDrop {
    protected h1Text: string = "Nadpis";

    constructor(clientX: number, clientY: number) {
        super(clientX, clientY);
        this.backgroundColor = "transparent";
        this.color = "#000000";
    }

    setH1Text(text: string) {
        this.h1Text = text;
    }

    getH1Text() {
        return this.h1Text;
    }

    getElementName() {
        return "h1";
    }
}

export default DNDH1;
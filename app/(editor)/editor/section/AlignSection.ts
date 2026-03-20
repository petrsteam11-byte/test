import DragAndDrop from "../dragAndDrop/DragAndDrop";

class AlignSection {
    private id: string;
    private dndElements: DragAndDrop[] = [];
    private justifyContent: string = "center";

    constructor() {
        this.id = crypto.randomUUID();
    }

    getId(): string {
        return this.id;
    }

    getDndElements(): DragAndDrop[] {
        return this.dndElements;
    }

    setDndElements(elements: DragAndDrop[]) {
        this.dndElements = elements;
    }

    addElement(element: DragAndDrop) {
        this.dndElements.push(element);
    }

    getJustifyContent(): string {
        return this.justifyContent;
    }

    setJustifyContent(justify: string) {
        this.justifyContent = justify;
    }
}

export default AlignSection;

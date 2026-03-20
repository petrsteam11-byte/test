import DragAndDrop from "../dragAndDrop/DragAndDrop";
import DNDButton from "../dragAndDrop/DNDButton";
import DNDInput from "../dragAndDrop/DNDInput";
import DNDH1 from "@/app/(editor)/editor/dragAndDrop/DNDH1";
import DNDLabel from "../dragAndDrop/DNDLabel";
import DNDCheckbox from "../dragAndDrop/DNDCheckbox";
import DNDRadio from "../dragAndDrop/DNDRadio";
import DNDTextarea from "../dragAndDrop/DNDTextarea";
import AlignSection from "./AlignSection";

class Section {
    private id: string;
    private width: number;
    private name: string;
    private dndAlignSections: AlignSection[] = [];

    constructor(width: number, name: string) {
        this.width = width;
        this.name = name;
        this.id = crypto.randomUUID();
    }

    getId() {
        return this.id;
    }

    setName(name: string) {
        this.name = name;
    }

    getName() {
        return this.name;
    }

    setWidth(width: number) {
        this.width = width;
    }

    getWidth() {
        return this.width;
    }

    getDndElementById(elementId: string) {
        for (const alignSection of this.dndAlignSections) {
            const found = alignSection.getDndElements().find(element => element.getId() === elementId);
            if (found) return found;
        }
        return undefined;
    }

    private createNewAlignSectionWithElement(element: DragAndDrop) {
        const newAlignSection = new AlignSection();
        newAlignSection.addElement(element);
        this.dndAlignSections.push(newAlignSection);
    }

    createDndButton() {
        this.createNewAlignSectionWithElement(new DNDButton(10, 10));
    }

    getDndButtonArray() {
        const buttons: DNDButton[] = [];
        for (const alignSection of this.dndAlignSections) {
            buttons.push(...(alignSection.getDndElements().filter(e => e instanceof DNDButton) as DNDButton[]));
        }
        return buttons;
    }

    createDndInput() {
        this.createNewAlignSectionWithElement(new DNDInput(10, 10));
    }

    getDndInputArray() {
        const inputs: DNDInput[] = [];
        for (const alignSection of this.dndAlignSections) {
            inputs.push(...(alignSection.getDndElements().filter(e => e instanceof DNDInput) as DNDInput[]));
        }
        return inputs;
    }

    createDndH1() {
        this.createNewAlignSectionWithElement(new DNDH1(10, 10));
    }

    createDndLabel() {
        this.createNewAlignSectionWithElement(new DNDLabel(10, 10));
    }

    createDndCheckbox() {
        this.createNewAlignSectionWithElement(new DNDCheckbox(10, 10));
    }

    createDndRadio() {
        this.createNewAlignSectionWithElement(new DNDRadio(10, 10));
    }

    createDndTextarea() {
        this.createNewAlignSectionWithElement(new DNDTextarea(10, 10));
    }

    getDndH1Array() {
        const h1s: DNDH1[] = [];
        for (const alignSection of this.dndAlignSections) {
            h1s.push(...(alignSection.getDndElements().filter(e => e instanceof DNDH1) as DNDH1[]));
        }
        return h1s;
    }

    getDndElements() {
        // Navracíme pole polí pro zachování kompatibility, pokud je to potřeba, 
        // ale v dragMenu.tsx to budeme muset pravděpodobně stejně upravit.
        return this.dndAlignSections.map(as => as.getDndElements());
    }

    getDndAlignSections() {
        return this.dndAlignSections;
    }

    setDndAlignSections(alignSections: AlignSection[]) {
        this.dndAlignSections = alignSections;
    }

    removeDndElementById(elementId: string) {
        for (const alignSection of this.dndAlignSections) {
            const elements = alignSection.getDndElements();
            const index = elements.findIndex(element => element.getId() === elementId);

            if (index !== -1) {
                elements.splice(index, 1);
                // Pokud by AlignSection zůstala prázdná, můžeme ji volitelně odstranit
                if (elements.length === 0) {
                    const asIndex = this.dndAlignSections.indexOf(alignSection);
                    if (asIndex !== -1) {
                        this.dndAlignSections.splice(asIndex, 1);
                    }
                }
                break;
            }
        }
    }
}

export default Section;
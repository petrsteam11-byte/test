import Section from "./Section";

class ParentSection {
    private id: string;
    private height: number;
    private section: Section[] = [];

    constructor() {
        this.id = crypto.randomUUID();
        this.height = 100; // default height in px
    }

    addSection(fillToFull: boolean = false) {
        // If filling to full, consume the entire remaining space to reach 100%.
        // Otherwise, default width is 20, but never overflow beyond 100% total.
        const currentTotal = this.getTotalSectionWidth();
        const remaining = Math.max(0, 100 - currentTotal);
        const widthToAdd = fillToFull ? remaining : Math.min(20, remaining);
        if (widthToAdd <= 0) return; // no space left
        this.section.push(new Section(widthToAdd, ""));
    }

    getSectionArray() {
        return this.section;
    }

    getSectionById(sectionId: string) {
        return this.section.find(section => section.getId() === sectionId);
    }

    getSectionIndexById(sectionId: string) {
        return this.section.findIndex(section => section.getId() === sectionId);
    }

    getSectionByIndex(sectionIndex: number) {
        return this.section[sectionIndex];
    }

    removeSectionById(sectionId: string) {
        const sectionIndex = this.section.findIndex(section => section.getId() === sectionId);
        this.section.splice(sectionIndex, 1);
    }

    getTotalSectionWidth() {
        let totalWidth = 0;
        for(let i = 0; i < this.section.length; i++) {
            totalWidth += this.section[i].getWidth();
        }
        return totalWidth;
    }

    getId() {
        return this.id;
    }

    setHeight(height: number) {
        this.height = height;
    }

    getHeight() {
        return this.height;
    }
}

export default ParentSection;
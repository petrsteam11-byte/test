class DragAndDrop {
    protected id: string;
    protected clientX: number;
    protected clientY: number;
    protected position: string = "absolute";
    protected width: string = "150px";
    protected height: string = "40px";
    protected margin: string = "0px";
    protected padding: string = "0px";
    protected backgroundColor: string = "#4a90e2";
    protected color: string = "#ffffff";
    protected fontSize: string = "16px";
    protected borderRadius: string = "8px";

    constructor(clientX: number, clientY: number) {
        this.clientX = clientX;
        this.clientY = clientY;
        this.id = crypto.randomUUID();
    }
    
    public setClientX(clientX: number) {
        this.clientX = clientX;
    }

    public getClientX() {
        return this.clientX;
    }

    public setClientY(clientY: number) {
        this.clientY = clientY;
    }

    public getClientY() {
        return this.clientY;
    }

    public getId() {
        return this.id;
    }

    public getPosition() {
        return this.position;
    }

    public setPosition(position: string) {
        this.position = position;
    }

    public setWidth(width: string) {
        this.width = width;
    }

    public getWidth() {
        return this.width;
    }

    public setHeight(height: string) {
        this.height = height;
    }

    public getHeight() {
        return this.height;
    }

    public setMargin(margin: string) {
        this.margin = margin;
    }

    public getMargin() {
        return this.margin;
    }

    public setPadding(padding: string) {
        this.padding = padding;
    }

    public getPadding() {
        return this.padding;
    }

    public setBackgroundColor(backgroundColor: string) {
        this.backgroundColor = backgroundColor;
    }

    public getBackgroundColor() {
        return this.backgroundColor;
    }

    public setColor(color: string) {
        this.color = color;
    }

    public getColor() {
        return this.color;
    }

    public setFontSize(fontSize: string) {
        this.fontSize = fontSize;
    }

    public getFontSize() {
        return this.fontSize;
    }

    public setBorderRadius(borderRadius: string) {
        this.borderRadius = borderRadius;
    }

    public getBorderRadius() {
        return this.borderRadius;
    }
}

export default DragAndDrop;
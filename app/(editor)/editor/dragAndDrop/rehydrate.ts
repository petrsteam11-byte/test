import ParentSection from "../section/ParentSection";
import Section from "../section/Section";
import AlignSection from "../section/AlignSection";
import DragAndDrop from "./DragAndDrop";
import DNDButton from "./DNDButton";
import DNDInput from "./DNDInput";
import DNDH1 from "./DNDH1";
import DNDLabel from "./DNDLabel";
import DNDCheckbox from "./DNDCheckbox";
import DNDRadio from "./DNDRadio";
import DNDTextarea from "./DNDTextarea";

export function rehydrateEditorData(data: any[]): ParentSection[] {
  if (!Array.isArray(data)) return [];

  return data.map((psData: any) => {
    const ps = new ParentSection();
    // Přepsat ID, pokud existuje
    if (psData.id) (ps as any).id = psData.id;
    if (psData.height) ps.setHeight(psData.height);

    const sections = (psData.section || []).map((sData: any) => {
      const s = new Section(sData.width || 20, sData.name || "");
      if (sData.id) (s as any).id = sData.id;

      const alignSections = (sData.dndAlignSections || []).map((asData: any) => {
        const as = new AlignSection();
        if (asData.id) (as as any).id = asData.id;
        if (asData.justifyContent) as.setJustifyContent(asData.justifyContent);

        const elements = (asData.dndElements || []).map((eData: any) => {
          let el: DragAndDrop;
          
          // Detekce typu elementu
          const type = eData.buttonText !== undefined ? "button" :
                       eData.h1Text !== undefined ? "h1" :
                       eData.labelText !== undefined ? "label" :
                       eData.placeHolder !== undefined && eData.width === "200px" ? "textarea" : // heuristika pro textarea
                       eData.placeHolder !== undefined ? "input" :
                       eData.checked !== undefined && (eData.width === "20px" || eData.height === "20px") ? (eData.borderRadius === "50%" ? "radio" : "checkbox") : // rádio má obvykle border-radius
                       "base";

          // Některé třídy mohou mít metodu getElementName(), ale v JSONu není. 
          // Pokud známe strukturu, můžeme ji použít.
          
          switch (type) {
            case "button":
              el = new DNDButton(eData.clientX, eData.clientY);
              (el as DNDButton).setButtonText(eData.buttonText);
              (el as DNDButton).setButtonType(eData.buttonType);
              break;
            case "h1":
              el = new DNDH1(eData.clientX, eData.clientY);
              (el as DNDH1).setH1Text(eData.h1Text);
              break;
            case "label":
              el = new DNDLabel(eData.clientX, eData.clientY);
              (el as DNDLabel).setLabelText(eData.labelText);
              break;
            case "input":
              el = new DNDInput(eData.clientX, eData.clientY);
              (el as DNDInput).setPlaceHolder(eData.placeHolder);
              break;
            case "textarea":
              el = new DNDTextarea(eData.clientX, eData.clientY);
              (el as DNDTextarea).setPlaceHolder(eData.placeHolder);
              break;
            case "checkbox":
              el = new DNDCheckbox(eData.clientX, eData.clientY);
              (el as DNDCheckbox).setChecked(eData.checked);
              break;
            case "radio":
              el = new DNDRadio(eData.clientX, eData.clientY);
              (el as DNDRadio).setChecked(eData.checked);
              break;
            default:
              el = new DragAndDrop(eData.clientX, eData.clientY);
          }

          // Společné vlastnosti DragAndDrop
          if (eData.id) (el as any).id = eData.id;
          if (eData.width) el.setWidth(eData.width);
          if (eData.height) el.setHeight(eData.height);
          if (eData.position) el.setPosition(eData.position);
          if (eData.margin) el.setMargin(eData.margin);
          if (eData.padding) el.setPadding(eData.padding);
          if (eData.backgroundColor) el.setBackgroundColor(eData.backgroundColor);
          if (eData.color) el.setColor(eData.color);
          if (eData.fontSize) el.setFontSize(eData.fontSize);
          if (eData.borderRadius) el.setBorderRadius(eData.borderRadius);

          return el;
        });

        as.setDndElements(elements);
        return as;
      });

      s.setDndAlignSections(alignSections);
      return s;
    });

    (ps as any).section = sections;
    return ps;
  });
}

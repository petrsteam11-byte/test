"use client"

import React, {ButtonHTMLAttributes, useEffect, useRef, useState} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DNDInput from "./dragAndDrop/DNDInput";
import DNDButton from "./dragAndDrop/DNDButton";
import DNDH1 from "./dragAndDrop/DNDH1";
import DNDLabel from "./dragAndDrop/DNDLabel";
import DNDCheckbox from "./dragAndDrop/DNDCheckbox";
import DNDRadio from "./dragAndDrop/DNDRadio";
import DNDTextarea from "./dragAndDrop/DNDTextarea";
import DragAndDrop from "./dragAndDrop/DragAndDrop";
import ParentSection from "./section/ParentSection";
import AlignSection from "./section/AlignSection";
import { rehydrateEditorData } from "./dragAndDrop/rehydrate";
import "./css/resize.css";
import {NativeSelect, NativeSelectOption} from "@/components/ui/native-select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {spi} from "@/lib/api/sdk";
import { useRouter } from "next/navigation";

export default function DragMenu() {

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const router = useRouter();


    const checkLoginStatus = async () => {
    try {
        const response = await spi.users.isLoggedIn();
        setIsLoggedIn(response);
        
        // Pokud response je false, přesměrujeme hned zde
        if (!response) {
            router.push("/");
        }
    } catch (error) {
        console.log("Login check failed", error);
        setIsLoggedIn(false);
        router.push("/");
        }
    };

    useEffect(() => {
        checkLoginStatus();

        // Volitelně: Naslouchání na event, který jsi vytvořil v LoginRegister
        const handleAuthChange = () => checkLoginStatus();
        window.addEventListener('authStateChanged', handleAuthChange);
        
        return () => window.removeEventListener('authStateChanged', handleAuthChange);
    }, []);

    const [windowWidth, setWindowWidth] = useState(0);

    const [rerender, setRerender] = useState(false);

    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
    const [alertModal, setAlertModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        onConfirm?: () => void;
        isConfirm: boolean;
    }>({
        isOpen: false,
        title: "",
        message: "",
        isConfirm: false
    });
    const [projectName, setProjectName] = useState("");

    const showAlert = (message: string, title: string = "Oznámení") => {
        setAlertModal({
            isOpen: true,
            title,
            message,
            isConfirm: false
        });
    };

    const showConfirm = (message: string, onConfirm: () => void, title: string = "Potvrzení") => {
        setAlertModal({
            isOpen: true,
            title,
            message,
            onConfirm,
            isConfirm: true
        });
    };

    const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
    const [savedLayouts, setSavedLayouts] = useState<any[]>([]);
    const [isLoadingLayouts, setIsLoadingLayouts] = useState(false);

    const dragContainerRef = useRef<HTMLDivElement | null>(null);
    
    // Cache pro resize, abychom nečetli DOM při každém pohybu myši
    const resizeCache = useRef({
        rowLeft: 0,
        rowWidth: 0,
        active: false
    });

    // Ref pro requestAnimationFrame
    const rafRef = useRef<number | null>(null);

    const [mouseDown, setMouseDown] = useState({
        moveElement: false,
        colHorizontalResize: false,
        colVerticalResize: false,
        pendingMove: false,
        startX: 0,
        startY: 0
    });

    useEffect(() => {
        setWindowWidth(document.documentElement.clientWidth);
        const handleResize = () => setWindowWidth(document.documentElement.clientWidth);
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const [parentSectionArray, setParentSectionArray] = useState<ParentSection[]>([]);

    const saveLayout = async (name?: string) => {
        const nameToSave = name || projectName || 'Moje Rozvržení';
        console.log('Attempting to save layout:', nameToSave, currentProjectId ? `(updating ${currentProjectId})` : '(new)');
        try {
            // Explicitly convert to plain object to catch any serialization issues early
            const serializedData = JSON.parse(JSON.stringify(parentSectionArray));
            
            const response = await fetch('/api/editor/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: currentProjectId,
                    name: nameToSave,
                    data: serializedData,
                }),
            });

            if (response.ok) {
                const result = await response.json();
                if (result.id) {
                    setCurrentProjectId(result.id);
                }
                setProjectName(nameToSave);
                setIsSaveModalOpen(false);
                showAlert('Rozvržení uloženo!');
            } else {
                const contentType = response.headers.get("content-type");
                let errorMessage = response.statusText;
                if (contentType && contentType.includes("application/json")) {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } else {
                    const textError = await response.text();
                    console.error('Non-JSON error response:', textError);
                }
                console.error('Save failed:', errorMessage);
                showAlert(`Chyba při ukládání: ${errorMessage}`, "Chyba");
            }
        } catch (error) {
            console.error('Error saving layout:', error);
            showAlert('Chyba při ukládání', "Chyba");
        }
    };

    const fetchLayouts = async () => {
        setIsLoadingLayouts(true);
        try {
            const response = await fetch('/api/editor/load');
            if (response.ok) {
                const layouts = await response.json();
                setSavedLayouts(layouts);
            }
        } catch (error) {
            console.error('Error fetching layouts:', error);
        } finally {
            setIsLoadingLayouts(false);
        }
    };

    const openLoadModal = () => {
        fetchLayouts();
        setIsLoadModalOpen(true);
    };

    const loadLayout = async (id: string) => {
        try {
            const response = await fetch(`/api/editor/load?id=${id}`);
            if (response.ok) {
                const layout = await response.json();
                const rehydratedData = rehydrateEditorData(layout.data);
                setParentSectionArray(rehydratedData);
                setCurrentProjectId(layout._id);
                setProjectName(layout.name || "");
                setRerender(!rerender);
                setIsLoadModalOpen(false);
                showAlert('Rozvržení načteno!');
            } else {
                const contentType = response.headers.get("content-type");
                let errorMessage = response.statusText;
                if (contentType && contentType.includes("application/json")) {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                }
                showAlert(`Rozvržení nenalezeno: ${errorMessage}`, "Chyba");
            }
        } catch (error) {
            console.error('Error loading layout:', error);
            showAlert('Chyba při načítání', "Chyba");
        }
    };

    const deleteLayout = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Zabránit načtení projektu při kliknutí na smazat
        
        showConfirm('Opravdu chcete tento projekt smazat?', async () => {
            try {
                const response = await fetch(`/api/editor/delete?id=${id}`, {
                    method: 'DELETE',
                });

                if (response.ok) {
                    showAlert('Projekt smazán!');
                    fetchLayouts(); // Znovu načíst seznam
                    if (currentProjectId === id) {
                        setCurrentProjectId(null);
                        setProjectName("");
                    }
                } else {
                    const errorData = await response.json();
                    showAlert(`Chyba při mazání: ${errorData.error}`, "Chyba");
                }
            } catch (error) {
                console.error('Error deleting layout:', error);
                showAlert('Chyba při mazání', "Chyba");
            }
        });
    };

    const newElement = (elementNameId: string) => {
        if(selectedSection.parentSection !== -1 || selectedSection.section !== "") {
            if (dragContainerRef.current) {
                switch (elementNameId) {
                    case "button": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndButton();
                        setRerender(!rerender);
                        break;
                    }
                    case "input": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndInput();
                        setRerender(!rerender);
                        break;
                    }
                    case "h1": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndH1();
                        setRerender(!rerender);
                        break;
                    }
                    case "label": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndLabel();
                        setRerender(!rerender);
                        break;
                    }
                    case "checkbox": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndCheckbox();
                        setRerender(!rerender);
                        break;
                    }
                    case "radio": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndRadio();
                        setRerender(!rerender);
                        break;
                    }
                    case "textarea": {
                        parentSectionArray[selectedSection.parentSection].getSectionById(selectedSection.section)?.createDndTextarea();
                        setRerender(!rerender);
                        break;
                    }
                }
            }
        } else {
            showAlert("Pro vytvoření elementu musíte nejdříve vybrat sekci, ve které se má vytvořit!!!", "Upozornění");
        }
    };

    const [pos, setPos] = useState({ x: 0, y: 0 });


    const trackCursor = (e: React.PointerEvent) => {
        if (mouseDown.pendingMove && !mouseDown.moveElement) {
            const dist = Math.sqrt(Math.pow(e.clientX - mouseDown.startX, 2) + Math.pow(e.clientY - mouseDown.startY, 2));
            if (dist > 5) {
                // Aktivace pohybu - nastavení absolutní pozice až nyní
                const currentSection = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex);
                const elementInstance = currentSection.getDndElementById(selectedElement.id);

                if (elementInstance) {
                    const domElement = document.getElementById(selectedElement.id);
                    if (domElement) {
                        const rect = domElement.getBoundingClientRect();
                        const sectionDiv = domElement.closest(".div-parent");
                        const sectionRect = sectionDiv?.getBoundingClientRect() || { top: 0, left: 0 };

                        setSectionOffset({ top: sectionRect.top, left: sectionRect.left });
                        setSelectedElement(prev => ({
                            ...prev,
                            width: rect.width,
                            height: rect.height
                        }));

                        elementInstance.setPosition("absolute");
                        elementInstance.setClientY(rect.top - sectionRect.top);
                        elementInstance.setClientX(rect.left - sectionRect.left);
                    }
                }

                setMouseDown(prev => ({ ...prev, moveElement: true }));
            }
        }

        if (mouseDown.moveElement) {
            const currentSection = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex);
            const selectedElementInstance = currentSection?.getDndAlignSections()[selectedElement.rowIndex]?.getDndElements()[selectedElement.index];

            if (selectedElementInstance && dragContainerRef.current) {
                // Používáme buď aktuální šířku z instance nebo tu, co jsme uložili při startu (pokud by se změnila během renderu)
                const width = selectedElement.width || 0;
                const height = selectedElement.height || 0;
                selectedElementInstance.setClientY(e.clientY - sectionOffset.top - (height / 2));
                selectedElementInstance.setClientX(e.clientX - sectionOffset.left - (width / 2));
            }
            setRerender(!rerender);
        }
        setPos({ x: e.clientX, y: e.clientY });
    };

    const [selectedElement, setSelectedElement] = useState({ id: "", index: -1, rowIndex: -1, element: "", parentSectionIndex: 0, sectionIndex: 0, width: 0, height: 0 });
    const [units, setUnits] = useState({ width: "px", height: "px", margin: "px", padding: "px" });

    const getUnitValue = (value: string) => {
        if (value === "auto") return "auto";
        if (value.endsWith("px")) return "px";
        if (value.endsWith("%")) return "%";
        return "px";
    }

    const getNumericValue = (value: string) => {
        if (value === "auto") return "";
        return value.replace(/[^0-9.]/g, '');
    }

    const [sectionOffset, setSectionOffset] = useState({ top: 0, left: 0 });
    const [selectedSection, setSelectedSection] = useState({parentSection: -1, section: ""});
    const [selectedAlignSection, setSelectedAlignSection] = useState({ parentSection: -1, section: "", alignSection: "" });
    const moveElement = (id: string, index: number, rowIndex: number, element: string, parentSectionIndex: number, sectionIndex: number, e: React.PointerEvent) => {
        try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {}

        setSelectedElement({
            id: id,
            index: index,
            rowIndex: rowIndex,
            element: element,
            parentSectionIndex: parentSectionIndex,
            sectionIndex: sectionIndex,
            width: 0, // Bude nastaveno při začátku pohybu
            height: 0 // Bude nastaveno při začátku pohybu
        });

        const currentSection = parentSectionArray[parentSectionIndex].getSectionByIndex(sectionIndex);
        const elementInstance = currentSection.getDndElementById(id);
        
        if (elementInstance) {
            setUnits({
                width: getUnitValue(elementInstance.getWidth()),
                height: getUnitValue(elementInstance.getHeight()),
                margin: getUnitValue(elementInstance.getMargin()),
                padding: getUnitValue(elementInstance.getPadding())
            });
        }

        setMouseDown((prev) => ({
            ...prev,
            pendingMove: true,
            startX: e.clientX,
            startY: e.clientY
        }));
        setRerender(!rerender);
    };

    const stopMoveElement = (e: React.PointerEvent) => {
        try {
            (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {}

        const currentSection = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex);
        const draggedElement = currentSection.getDndElementById(selectedElement.id);

        if (draggedElement) {
            draggedElement.setPosition("static");

            const currentRows = currentSection.getDndElements();
            const filteredRows = currentRows.map(row => row.filter(el => el.getId() !== selectedElement.id))
                                           .filter(row => row.length > 0);
            
            const sectionDiv = (e.currentTarget as HTMLElement).closest(".div-parent");
            if (sectionDiv) {
                const rowDivs = Array.from(sectionDiv.querySelectorAll(".alignSection"));
                
                let bestRowIndex = filteredRows.length;
                let bestInRowIndex = 0;
                let minDistance = Infinity;

                if (rowDivs.length === 0) {
                    bestRowIndex = 0;
                    bestInRowIndex = 0;
                } else {
                    for (let rIdx = 0; rIdx < rowDivs.length; rIdx++) {
                        const rowRect = rowDivs[rIdx].getBoundingClientRect();
                        
                        if (e.clientY >= rowRect.top && e.clientY <= rowRect.bottom) {
                            bestRowIndex = rIdx;
                            
                            const children = Array.from(rowDivs[rIdx].children).filter(child => {
                                return child.getAttribute("id") !== selectedElement.id;
                            });

                            let foundPos = children.length;
                            for (let cIdx = 0; cIdx < children.length; cIdx++) {
                                const childRect = children[cIdx].getBoundingClientRect();
                                const childCenterX = childRect.left + childRect.width / 2;
                                if (e.clientX < childCenterX) {
                                    foundPos = cIdx;
                                    break;
                                }
                            }
                            bestInRowIndex = foundPos;
                            minDistance = 0;
                            break;
                        }

                        if (rIdx === 0 && e.clientY < rowRect.top) {
                            bestRowIndex = -1;
                            minDistance = 0;
                            break;
                        }

                        const nextRowRect = rowDivs[rIdx+1]?.getBoundingClientRect();
                        if (nextRowRect) {
                            if (e.clientY > rowRect.bottom && e.clientY < nextRowRect.top) {
                                bestRowIndex = rIdx + 0.5;
                                minDistance = 0;
                                break;
                            }
                        } else {
                            if (e.clientY > rowRect.bottom) {
                                bestRowIndex = rowDivs.length;
                                minDistance = 0;
                                break;
                            }
                        }
                    }
                }

                const dataRowMap: number[] = [];
                let currentDataIdx = 0;
                for (let rIdx = 0; rIdx < rowDivs.length; rIdx++) {
                    const isElementInThisRow = Array.from(rowDivs[rIdx].children).some(child => child.getAttribute("id") === selectedElement.id);
                    const rowChildrenCount = rowDivs[rIdx].children.length;
                    
                    if (isElementInThisRow) {
                        if (rowChildrenCount > 1) {
                            dataRowMap[rIdx] = currentDataIdx++;
                        } else {
                            dataRowMap[rIdx] = -1;
                        }
                    } else {
                        dataRowMap[rIdx] = currentDataIdx++;
                    }
                }

                const newRows = [...filteredRows];

                if (bestRowIndex === -1) {
                    newRows.unshift([draggedElement]);
                } else if (bestRowIndex === rowDivs.length) {
                    newRows.push([draggedElement]);
                } else if (Number.isInteger(bestRowIndex)) {
                    const domRowIdx = bestRowIndex as number;
                    const dataRowIdx = dataRowMap[domRowIdx];

                    if (dataRowIdx !== -1 && newRows[dataRowIdx]) {
                        const targetRow = [...newRows[dataRowIdx]];
                        targetRow.splice(bestInRowIndex, 0, draggedElement);
                        newRows[dataRowIdx] = targetRow;
                    } else {
                        let insertAt = 0;
                        for(let i = 0; i < domRowIdx; i++) {
                            if (dataRowMap[i] !== -1) insertAt++;
                        }
                        newRows.splice(insertAt, 0, [draggedElement]);
                    }
                } else {
                    const domRowIdxBefore = Math.floor(bestRowIndex as number);
                    let insertAt = 0;
                    for(let i = 0; i <= domRowIdxBefore; i++) {
                        if (dataRowMap[i] !== -1) insertAt++;
                    }
                    newRows.splice(insertAt, 0, [draggedElement]);
                }

                // Map back to AlignSection structure
                const existingAlignSections = currentSection.getDndAlignSections();
                const newAlignSections = newRows.map((row) => {
                    const as = new AlignSection();
                    
                    // Priority for preserving alignment:
                    // 1. AlignSection that contains most of the elements in the new row (excluding the dragged one)
                    // 2. AlignSection that contained any of the elements
                    
                    const otherElements = row.filter(el => el.getId() !== selectedElement.id);
                    
                    let originalAS;
                    if (otherElements.length > 0) {
                        // Find AS that contains most of the other elements
                        originalAS = existingAlignSections.find(oldAS => 
                            oldAS.getDndElements().some(oldEl => 
                                otherElements.some(newEl => newEl.getId() === oldEl.getId())
                            )
                        );
                    } else if (row.length > 0) {
                        // If it's only the dragged element, find where it came from
                        originalAS = existingAlignSections.find(oldAS => 
                            oldAS.getDndElements().some(oldEl => 
                                row.some(newEl => newEl.getId() === oldEl.getId())
                            )
                        );
                    }

                    if (originalAS) {
                        as.setJustifyContent(originalAS.getJustifyContent());
                    }
                    
                    as.setDndElements(row);
                    return as;
                });
                currentSection.setDndAlignSections(newAlignSections);
            }
        }

        setMouseDown((prev) => ({
            ...prev,
            moveElement: false,
            pendingMove: false
        }));
        setRerender(!rerender);
    };

    const newSection = () => {
        if (parentSectionArray.length === 0) {
            const newParentSection = new ParentSection();
            newParentSection.addSection(true);
            setParentSectionArray([newParentSection]);
            return;
        }

        for (let i = parentSectionArray.length - 1; i >= 0; i--) {
            if (parentSectionArray[i].getTotalSectionWidth() < 100) {
                parentSectionArray[i].addSection(true);
                setRerender(!rerender);
                return;
            }
        }

        const newParentSection = new ParentSection();
        newParentSection.addSection(true);
        setParentSectionArray((prev) => [...prev, newParentSection]);
    };

    const [resizing, setResizing] = useState(false);

    const startColHorizontalResize = (e: React.PointerEvent<HTMLDivElement>) => {
        try {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {}
        
        // CACHING: Načteme rozměry řádku jen jednou na začátku
        const currentTarget = e.currentTarget as HTMLDivElement;
        const sectionDiv = currentTarget.parentElement as HTMLDivElement | null;
        const rowDiv = sectionDiv?.parentElement as HTMLDivElement | null;

        if (rowDiv) {
            const rowRect = rowDiv.getBoundingClientRect();
            resizeCache.current = {
                rowLeft: rowRect.left,
                rowWidth: rowRect.width,
                active: true
            };
        }

        setMouseDown((prev) => ({
            ...prev,
            colHorizontalResize: true,
        }));
        setResizing(true);
    };

    const stopColHorizontalResize = (e?: React.PointerEvent<HTMLDivElement>) => {
        if (e) {
            try {
                (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
            } catch {}
        }
        
        resizeCache.current.active = false;
        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }

        setMouseDown((prev) => ({
            ...prev,
            colHorizontalResize: false,
        }));
        setResizing(false);
    };

    const startColVerticalResize = (e: React.PointerEvent<HTMLDivElement>) => {
        try {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {}
        setMouseDown((prev) => ({
            ...prev,
            colVerticalResize: true,
        }));
        setResizing(true);
    };

    const stopColVerticalResize = (e?: React.PointerEvent<HTMLDivElement>) => {
        if (e) {
            try {
                (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
            } catch {}
        }
        setMouseDown((prev) => ({
            ...prev,
            colVerticalResize: false,
        }));
        setResizing(false);
    };

    const colHorizontalResize = (
        e: React.PointerEvent,
        sectionId: string,
        parentSectionIndex: number,
        sectionIndex: number
    ) => {
        if (!mouseDown.colHorizontalResize || !resizeCache.current.active) return;

        // Uložíme si aktuální pozici myši, protože event v RAF může být neplatný
        const clientX = e.clientX;

        // Pokud už je naplánovaný frame, přeskočíme (throttling)
        if (rafRef.current) return;

        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;

            // Použijeme cachované hodnoty místo getBoundingClientRect()
            const { rowLeft, rowWidth } = resizeCache.current;
            
            // 1. Získáme absolutní pozici myši v rámci ŘÁDKU v pixelech
            const mouseXInRowPx = clientX - rowLeft;

            // 2. SPOČÍTÁME OFFSET: Součet šířek všech PŘEDCHOZÍCH sekcí
            const siblings = parentSectionArray[parentSectionIndex].getSectionArray();
            let startOffset = 0;
            for (let i = 0; i < sectionIndex; i++) {
                startOffset += siblings[i].getWidth();
            }
            const isLast = sectionIndex === siblings.length - 1;

            // 3. Nová šířka v pixelech
            const startOffsetPx = (startOffset / 100) * rowWidth;
            const newWidthPx = mouseXInRowPx - startOffsetPx;
            // Převedeme na %
            const newWidth = (newWidthPx / rowWidth) * 100;
            const maxWidthForThis = Math.max(0, 100 - startOffset);

            if (newWidthPx > 0) {
                const currentSection = parentSectionArray[parentSectionIndex].getSectionById(sectionId);
                const proposedWidth = Math.max(0, Math.min(newWidth, maxWidthForThis));
                currentSection?.setWidth(proposedWidth);

                // Magnetické přichytávání (Snapping)
                const SNAP_TOLERANCE_PX = 12;
                const target50Px = rowWidth * 0.5;
                const target100Px = rowWidth;
                const rightEdgePx = mouseXInRowPx;

                if (Math.abs(rightEdgePx - target100Px) <= SNAP_TOLERANCE_PX && 100 - startOffset > 0) {
                    const w = Math.min(100 - startOffset, maxWidthForThis);
                    currentSection?.setWidth(w);
                } else if (Math.abs(rightEdgePx - target50Px) <= SNAP_TOLERANCE_PX && 50 - startOffset > 0) {
                    const w = Math.min(50 - startOffset, maxWidthForThis);
                    currentSection?.setWidth(Math.max(0, w));
                }

                // 4. Zajistit, aby součet šířek nikdy nepřesáhl 100 %
                const reduceOverflowFromRight = (pIndex: number, excludeIdx: number, overflow: number) => {
                    if (overflow <= 0) return;
                    const siblings = parentSectionArray[pIndex].getSectionArray();
                    for (let idx = siblings.length - 1; idx >= 0 && overflow > 0; idx--) {
                        if (idx === excludeIdx) continue;
                        const w = siblings[idx].getWidth();
                        if (w <= 0) continue;
                        const reduce = Math.min(w, overflow);
                        siblings[idx].setWidth(w - reduce);
                        overflow -= reduce;
                    }
                    if (overflow > 0) {
                        const self = siblings[excludeIdx];
                        if (self) {
                            const w = self.getWidth();
                            const reduce = Math.min(w, overflow);
                            self.setWidth(w - reduce);
                            overflow -= reduce;
                        }
                    }
                };

                const total = parentSectionArray[parentSectionIndex].getTotalSectionWidth();
                if (isLast) {
                    if (total > 100) {
                        const overflow = total - 100;
                        const self = siblings[sectionIndex];
                        if (self) {
                            const w = self.getWidth();
                            self.setWidth(Math.max(0, w - overflow));
                        }
                    }
                } else {
                    if (total > 100) {
                        reduceOverflowFromRight(parentSectionIndex, sectionIndex, total - 100);
                    }
                }

                setRerender(prev => !prev);
            }
        });
    };

    const colVerticalResize = (e: React.PointerEvent, parentSectionIndex: number) => {
        if (!mouseDown.colVerticalResize) return;

        const currentTarget = e.currentTarget as HTMLDivElement;
        const sectionDiv = currentTarget.parentElement as HTMLDivElement | null;
        const rowDiv = sectionDiv?.parentElement as HTMLDivElement | null;

        if (!rowDiv) return;

        const rowRect = rowDiv.getBoundingClientRect();
        const mouseY = e.clientY;
        let newHeight = mouseY - rowRect.top;

        const MIN_HEIGHT = 40;
        if (newHeight < MIN_HEIGHT) newHeight = MIN_HEIGHT;

        if (dragContainerRef.current) {
            const containerRect = dragContainerRef.current.getBoundingClientRect();
            const maxHeight = containerRect.bottom - rowRect.top;
            if (newHeight > maxHeight) newHeight = maxHeight;
        }

        parentSectionArray[parentSectionIndex].setHeight(newHeight);
        setRerender(!rerender);
    };

    const deleteSection = () => {
        if(selectedSection.section !== "" || selectedSection.parentSection !== -1) {
            parentSectionArray[selectedSection.parentSection].removeSectionById(selectedSection.section);
            setSelectedSection({parentSection: -1, section: ""});
            setSelectedAlignSection({ parentSection: -1, section: "", alignSection: "" });
            setSelectedElement({ id: "", index: -1, rowIndex: -1, element: "", parentSectionIndex: 0, sectionIndex: 0, width: 0, height: 0 });
            if(parentSectionArray[selectedSection.parentSection].getTotalSectionWidth() <= 0) {
                parentSectionArray.splice(selectedSection.parentSection, 1);
            }
            setRerender(!rerender);
        }
    }

    const deleteElement = () => {
        if(selectedElement.id !== "") {
            parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).removeDndElementById(selectedElement.id);
            setSelectedElement({ id: "", index: -1, rowIndex: -1, element: "", parentSectionIndex: 0, sectionIndex: 0, width: 0, height: 0 });
            setRerender(!rerender);
        }
    }

    // Pomocná funkce pro vykreslení inputu a selectu
    const renderDimensionInput = (
        label: string, 
        unitKey: 'width' | 'height' | 'margin' | 'padding', 
        getValue: () => string, 
        setValue: (val: string) => void
    ) => {
        const currentUnit = units[unitKey];
        const isAuto = currentUnit === "auto";

        return (
            <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">{label}</label>
                <div className="flex">
                    {!isAuto && (
                        <Input 
                            type="number" 
                            className="h-8 text-xs rounded-r-none border-r-0 text-center" 
                            onChange={(e) => {
                                const val = (e.target as HTMLInputElement).value; 
                                const finalVal = val + currentUnit; 
                                setValue(finalVal); 
                                setRerender(!rerender)
                            }} 
                            value={getNumericValue(getValue() ?? "0")}
                        />
                    )}
                    <NativeSelect 
                        className={`h-8 text-xs ${isAuto ? "w-full rounded-md" : "w-14 rounded-l-none bg-slate-50 border-l-0"}`} 
                        value={currentUnit} 
                        onChange={(e) => {
                            const newUnit = e.target.value;
                            setUnits({...units, [unitKey]: newUnit});
                            
                            // Okamžitá aktualizace modelu při změně jednotky
                            if (newUnit === "auto") {
                                setValue("auto");
                            } else {
                                const currentNumericValue = getNumericValue(getValue() ?? "0");
                                setValue(currentNumericValue + newUnit);
                            }
                            setRerender(!rerender);
                        }}
                    >
                        <NativeSelectOption value="px">px</NativeSelectOption>
                        <NativeSelectOption value="%">%</NativeSelectOption>
                        <NativeSelectOption value="auto">auto</NativeSelectOption>
                    </NativeSelect>
                </div>
            </div>
        );
    };

    return (
        <div className="flex justify-center items-stretch min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* LEVÝ PANEL - KOMPONENTY */}
            <div className="min-h-screen h-auto w-[240px] flex flex-col border-r border-slate-200 bg-white shadow-sm z-10">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-slate-800">Komponenty</h2>
                        <p className="text-xs text-slate-500 mt-1">Přetáhněte prvky do plátna</p>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={() => {
                            if (currentProjectId) {
                                saveLayout(projectName);
                            } else {
                                setIsSaveModalOpen(true);
                            }
                        }} size="sm" className="h-8 px-2">Uložit</Button>
                        <Button onClick={openLoadModal} size="sm" variant="outline" className="h-8 px-2">Načíst</Button>
                    </div>
                </div>
                
                <div className="p-4 grid grid-cols-2 gap-3 overflow-y-auto content-start">
                    <div onClick={() => newElement("button")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">BTN</div>
                        <span className="text-xs font-medium text-slate-600">Button</span>
                    </div>

                    <div onClick={() => newElement("input")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">INP</div>
                        <span className="text-xs font-medium text-slate-600">Input</span>
                    </div>

                    <div onClick={() => newElement("h1")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">H1</div>
                        <span className="text-xs font-medium text-slate-600">Nadpis</span>
                    </div>

                    <div onClick={() => newElement("label")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-yellow-100 flex items-center justify-center text-yellow-600 group-hover:bg-yellow-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">LBL</div>
                        <span className="text-xs font-medium text-slate-600">Label</span>
                    </div>

                    <div onClick={() => newElement("checkbox")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-orange-100 flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">CHK</div>
                        <span className="text-xs font-medium text-slate-600">Checkbox</span>
                    </div>

                    <div onClick={() => newElement("radio")} className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group aspect-square">
                        <div className="w-8 h-8 rounded bg-red-100 flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors mb-2 font-bold text-xs">RAD</div>
                        <span className="text-xs font-medium text-slate-600">Radio</span>
                    </div>

                    <div onClick={() => newElement("textarea")} className="col-span-2 flex flex-row items-center gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group">
                        <div className="w-8 h-8 rounded bg-gray-200 flex items-center justify-center text-gray-600 group-hover:bg-gray-600 group-hover:text-white transition-colors font-bold text-xs">TXT</div>
                        <span className="text-xs font-medium text-slate-600">Textarea</span>
                    </div>
                </div>
            </div>

            {/* STŘEDNÍ PANEL - CANVAS */}
            <div
                ref={dragContainerRef}
                className={`min-h-screen h-auto grow flex flex-col bg-slate-100/50 p-8 overflow-y-auto ${resizing ? "select-none cursor-col-resize" : ""}`}
                onPointerMove={(e) => trackCursor(e)}
            >
                <div className="bg-white shadow-lg border border-slate-200 min-h-full rounded-sm relative">
                    {parentSectionArray.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 pointer-events-none">
                            <p className="font-medium">Plátno je prázdné</p>
                            <p className="text-sm">Přidejte sekci v pravém panelu</p>
                        </div>
                    )}

                    {parentSectionArray.map((parentSection, parentSectionIndex) => (
                        <div key={parentSection.getId()} className="flex justify-start relative group/row" style={{ height: parentSection.getHeight() }}>
                            {parentSectionArray[parentSectionIndex].getSectionArray().map((section, sectionIndex) => (
                                <div
                                    key={parentSectionArray[parentSectionIndex].getSectionArray()[sectionIndex].getId()}
                                    className={`div-parent relative transition-all ${selectedSection.section === section.getId() ? "ring-2 ring-blue-500 ring-inset bg-blue-50/10" : "hover:ring-1 hover:ring-slate-300 hover:ring-inset"}`}
                                    onPointerDown={() => {
                                        setSelectedSection({parentSection: parentSectionIndex, section: section.getId()});
                                        setSelectedAlignSection({ parentSection: -1, section: "", alignSection: "" });
                                        setRerender(!rerender);
                                    }}
                                    style={{
                                        width: section.getWidth() + "%",
                                    }}
                                >
                                    <div
                                        className="div-horizontal-resize"
                                        onPointerDown={startColHorizontalResize}
                                        onPointerUp={(e) => stopColHorizontalResize(e)}
                                        onPointerCancel={(e) => stopColHorizontalResize(e)}
                                        onPointerMove={(e) => colHorizontalResize(e, section.getId(), parentSectionIndex, sectionIndex)}
                                    ></div>

                                    <div
                                        className="div-vertical-resize"
                                        onPointerDown={startColVerticalResize}
                                        onPointerUp={(e) => stopColVerticalResize(e)}
                                        onPointerCancel={(e) => stopColVerticalResize(e)}
                                        onPointerMove={(e) => colVerticalResize(e, parentSectionIndex)}
                                    ></div>

                                    {parentSectionArray[parentSectionIndex].getSectionByIndex(sectionIndex).getDndAlignSections().map((alignSection, alignSectionIndex: number) => {
                                        const isAlignSectionSelected = selectedAlignSection.alignSection === alignSection.getId();
                                        return (
                                            <div 
                                                key={alignSection.getId()} 
                                                className={`alignSection flex w-full gap-2 min-h-[10px] items-center px-2 py-1 transition-all ${isAlignSectionSelected ? "ring-2 ring-green-500 ring-inset bg-green-50/10" : "hover:ring-1 hover:ring-slate-300 hover:ring-inset"}`}
                                                style={{ justifyContent: alignSection.getJustifyContent() }}
                                                onPointerDown={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedAlignSection({
                                                        parentSection: parentSectionIndex,
                                                        section: section.getId(),
                                                        alignSection: alignSection.getId()
                                                    });
                                                    setSelectedElement({ id: "", index: -1, rowIndex: -1, element: "", parentSectionIndex: 0, sectionIndex: 0, width: 0, height: 0 });
                                                }}
                                            >
                                                {alignSection.getDndElements().map((element: DragAndDrop, index: number) => {
                                                    const isAbsolute = element.getPosition() === "absolute";
                                                    const isSelected = selectedElement.id === element.getId();
                                                    
                                                    const elementProps = {
                                                        id: element.getId(),
                                                        onPointerDown: (e: React.PointerEvent) => {
                                                            e.stopPropagation();
                                                            let type = "";
                                                            if (element instanceof DNDButton) type = "button";
                                                            else if (element instanceof DNDInput) type = "input";
                                                            else if (element instanceof DNDH1) type = "h1";
                                                            else if (element instanceof DNDLabel) type = "label";
                                                            else if (element instanceof DNDCheckbox) type = "checkbox";
                                                            else if (element instanceof DNDRadio) type = "radio";
                                                            else if (element instanceof DNDTextarea) type = "textarea";
                                                            
                                                            setSelectedAlignSection({ parentSection: -1, section: "", alignSection: "" });
                                                            moveElement(element.getId(), index, alignSectionIndex, type, parentSectionIndex, sectionIndex, e);
                                                            setRerender(!rerender);
                                                        },
                                                        onPointerUp: stopMoveElement,
                                                        className: `cursor-pointer select-none touch-none transition-shadow ${isSelected ? "ring-2 ring-blue-500 shadow-lg" : "hover:ring-1 hover:ring-slate-300"}`,
                                                        style: {
                                                            position: element.getPosition() as any,
                                                            top: isAbsolute ? element.getClientY() : undefined,
                                                            left: isAbsolute ? element.getClientX() : undefined,
                                                            zIndex: isAbsolute ? 100 : undefined,
                                                            height: element.getHeight(),
                                                            width: element.getWidth(),
                                                            margin: element.getMargin(),
                                                            padding: element.getPadding(),
                                                            backgroundColor: element.getBackgroundColor(),
                                                            color: element.getColor(),
                                                            fontSize: element.getFontSize(),
                                                            borderRadius: element.getBorderRadius(),
                                                            display: (element instanceof DNDCheckbox || element instanceof DNDRadio || element instanceof DNDInput || element instanceof DNDTextarea) ? undefined : "flex",
                                                            alignItems: (element instanceof DNDCheckbox || element instanceof DNDRadio || element instanceof DNDInput || element instanceof DNDTextarea) ? undefined : "center",
                                                            justifyContent: (element instanceof DNDCheckbox || element instanceof DNDRadio || element instanceof DNDInput || element instanceof DNDTextarea) ? undefined : (element instanceof DNDLabel ? "flex-start" : "center")
                                                        }
                                                    };

                                                    if (element instanceof DNDButton) {
                                                        return <Button type={element.getButtonType()} key={element.getId()} {...elementProps} className={elementProps.className + " m-0"}>{element.getButtonText()}</Button>;
                                                    } else if (element instanceof DNDInput) {
                                                        return <Input key={element.getId()} {...elementProps} placeholder={element.getPlaceHolder()} className={elementProps.className + " m-0"} />;
                                                    } else if (element instanceof DNDH1) {
                                                        return <h1 key={element.getId()} {...elementProps} className={elementProps.className + " text-center m-0"}>{element.getH1Text()}</h1>;
                                                    } else if (element instanceof DNDLabel) {
                                                        return <label key={element.getId()} {...elementProps} className={elementProps.className + " m-0"}>{element.getLabelText()}</label>;
                                                    } else if (element instanceof DNDCheckbox) {
                                                        return <input type="checkbox" key={element.getId()} {...elementProps} checked={element.getChecked()} readOnly className={elementProps.className + " m-0"} />;
                                                    } else if (element instanceof DNDRadio) {
                                                        return <input type="radio" key={element.getId()} {...elementProps} checked={element.getChecked()} readOnly className={elementProps.className + " m-0"} />;
                                                    } else if (element instanceof DNDTextarea) {
                                                        return <textarea key={element.getId()} {...elementProps} placeholder={element.getPlaceHolder()} className={elementProps.className + " m-0"} readOnly />;
                                                    }
                                                    return null;
                                                })}
                                            </div>
                                        );
                                    })}
                                                    
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* PRAVÝ PANEL - VLASTNOSTI */}
            <div className="min-h-screen h-auto w-[280px] flex flex-col border-l border-slate-200 bg-white shadow-sm z-10 overflow-y-auto">
                <div className="p-4 border-b border-slate-100">
                    <h2 className="font-semibold text-slate-800">Vlastnosti</h2>
                    <p className="text-xs text-slate-500 mt-1">Nastavení vybraného prvku</p>
                </div>

                <div className="p-4 flex flex-col gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Struktura</label>
                        <Button onClick={newSection} className="w-full justify-start gap-2 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-blue-600 shadow-sm" variant="ghost">
                            <span className="text-lg font-bold text-blue-500">+</span> Přidat novou sekci
                        </Button>
                        <Button onClick={() => {setSelectedSection({parentSection: -1, section: ""}); setSelectedElement({ id: "", index: -1, rowIndex: -1, element: "", parentSectionIndex: 0, sectionIndex: 0, width: 0, height: 0 })}} className="w-full justify-start gap-2 text-slate-500 hover:text-slate-800" variant="ghost">
                            Zrušit výběr
                        </Button>
                    </div>

                    {selectedSection.section !== "" && (
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-sm font-semibold text-slate-700">Sekce</h3>
                                <Button onClick={deleteSection} size="sm" variant="destructive" className="h-7 text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 shadow-none">Odstranit</Button>
                            </div>
                            <div className="text-xs text-slate-400 font-mono truncate">{selectedSection.section}</div>
                        </div>
                    )}

                    {selectedAlignSection.alignSection !== "" && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-100 space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-sm font-semibold text-green-700">Align Section</h3>
                                <Button 
                                    onClick={() => {
                                        const section = parentSectionArray[selectedAlignSection.parentSection].getSectionById(selectedAlignSection.section);
                                        if (section) {
                                            const alignSections = section.getDndAlignSections();
                                            const index = alignSections.findIndex(as => as.getId() === selectedAlignSection.alignSection);
                                            if (index !== -1) {
                                                alignSections.splice(index, 1);
                                                setSelectedAlignSection({ parentSection: -1, section: "", alignSection: "" });
                                                setRerender(!rerender);
                                            }
                                        }
                                    }} 
                                    size="sm" 
                                    variant="destructive" 
                                    className="h-7 text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 shadow-none"
                                >
                                    Odstranit
                                </Button>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-slate-600">Zarovnání</label>
                                <NativeSelect 
                                    className="h-8 text-xs" 
                                    value={parentSectionArray[selectedAlignSection.parentSection]?.getSectionById(selectedAlignSection.section)?.getDndAlignSections().find(as => as.getId() === selectedAlignSection.alignSection)?.getJustifyContent()} 
                                    onChange={(e) => {
                                        const as = parentSectionArray[selectedAlignSection.parentSection]?.getSectionById(selectedAlignSection.section)?.getDndAlignSections().find(as => as.getId() === selectedAlignSection.alignSection);
                                        if (as) {
                                            as.setJustifyContent(e.target.value);
                                            setRerender(!rerender);
                                        }
                                    }}
                                >
                                    <NativeSelectOption value="flex-start">Vlevo</NativeSelectOption>
                                    <NativeSelectOption value="center">Uprostřed</NativeSelectOption>
                                    <NativeSelectOption value="flex-end">Vpravo</NativeSelectOption>
                                    <NativeSelectOption value="space-between">Do stran (space-between)</NativeSelectOption>
                                    <NativeSelectOption value="space-around">Rovnoměrně (space-around)</NativeSelectOption>
                                    <NativeSelectOption value="space-evenly">Stejnoměrně (space-evenly)</NativeSelectOption>
                                </NativeSelect>
                            </div>
                        </div>
                    )}

                    {selectedElement.id !== "" && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                                <h3 className="font-semibold text-slate-800">Element</h3>
                                <Button onClick={deleteElement} size="sm" variant="ghost" className="h-7 text-xs text-red-500 hover:text-red-700 hover:bg-red-50">Odstranit</Button>
                            </div>

                            {/* Rozměry */}
                            <div className="grid grid-cols-2 gap-3">
                                {renderDimensionInput(
                                    "Šířka", 
                                    "width", 
                                    () => parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getWidth() ?? "0",
                                    (val) => parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setWidth(val)
                                )}
                                {renderDimensionInput(
                                    "Výška", 
                                    "height", 
                                    () => parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getHeight() ?? "0",
                                    (val) => parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setHeight(val)
                                )}
                            </div>

                            {/* Okraje */}
                            <div className="grid grid-cols-2 gap-3">
                                {renderDimensionInput(
                                    "Margin", 
                                    "margin", 
                                    () => parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getMargin() ?? "0",
                                    (val) => parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setMargin(val)
                                )}
                                {renderDimensionInput(
                                    "Padding", 
                                    "padding", 
                                    () => parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getPadding() ?? "0",
                                    (val) => parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setPadding(val)
                                )}
                            </div>

                            {/* Barvy */}
                            <div className="space-y-3 pt-2 border-t border-slate-100">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs text-slate-600">Barva pozadí</label>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded border border-slate-200 overflow-hidden">
                                            <Input type="color" className="p-0 h-full w-full border-none cursor-pointer scale-150" value={parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getBackgroundColor()} onChange={(e) => {parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setBackgroundColor(e.target.value); setRerender(!rerender)}}/>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <label className="text-xs text-slate-600">Barva textu</label>
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded border border-slate-200 overflow-hidden">
                                            <Input type="color" className="p-0 h-full w-full border-none cursor-pointer scale-150" value={parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getColor()} onChange={(e) => {parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setColor(e.target.value); setRerender(!rerender)}}/>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Typografie */}
                            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Font Size</label>
                                    <Input type="number" className="h-8 text-xs" onChange={(e) => { parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setFontSize((e.target as HTMLInputElement).value + "px"); setRerender(!rerender)}} value={getNumericValue(parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getFontSize() ?? "16")}/>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase">Radius</label>
                                    <Input type="number" className="h-8 text-xs" onChange={(e) => { parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id)?.setBorderRadius((e.target as HTMLInputElement).value + "px"); setRerender(!rerender)}} value={getNumericValue(parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id)?.getBorderRadius() ?? "0")}/>
                                </div>
                            </div>

                            {/* Specifické vlastnosti */}
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                                {selectedElement.element === "button" && (
                                    <>
                                        <div className="space-y-1">
                                            <label className="text-xs text-slate-600">Text tlačítka</label>
                                            <Input className="h-8 text-xs" onChange={(e) => {(parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id) as DNDButton)?.setButtonText((e.target as HTMLInputElement).value); setRerender(!rerender)}} value={((parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id) as DNDButton)?.getButtonText() ?? "")}/>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs text-slate-600">Typ akce</label>
                                            <NativeSelect className="h-8 text-xs" value={(parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id) as DNDButton)?.getButtonType()} onChange={(e) => {(parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id) as DNDButton)?.setButtonType(e.target.value as any); setRerender(!rerender)}}>
                                                <NativeSelectOption value="button">Button</NativeSelectOption>
                                                <NativeSelectOption value="submit">Submit</NativeSelectOption>
                                                <NativeSelectOption value="reset">Reset</NativeSelectOption>
                                            </NativeSelect>
                                        </div>
                                    </>
                                )}

                                {(selectedElement.element === "input" || selectedElement.element === "textarea") && (
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-600">Placeholder</label>
                                        <Input className="h-8 text-xs" onChange={(e) => {
                                            const el = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id);
                                            if (el instanceof DNDInput) el.setPlaceHolder((e.target as HTMLInputElement).value);
                                            if (el instanceof DNDTextarea) el.setPlaceHolder((e.target as HTMLInputElement).value);
                                            setRerender(!rerender)
                                        }} value={(() => {
                                            const el = parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id);
                                            if (el instanceof DNDInput) return el.getPlaceHolder();
                                            if (el instanceof DNDTextarea) return el.getPlaceHolder();
                                            return "";
                                        })()}/>
                                    </div>
                                )}

                                {(selectedElement.element === "h1" || selectedElement.element === "label") && (
                                    <div className="space-y-1">
                                        <label className="text-xs text-slate-600">Text obsahu</label>
                                        <Input className="h-8 text-xs" onChange={(e) => {
                                            const el = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id);
                                            if (el instanceof DNDH1) el.setH1Text((e.target as HTMLInputElement).value);
                                            if (el instanceof DNDLabel) el.setLabelText((e.target as HTMLInputElement).value);
                                            setRerender(!rerender)
                                        }} value={(() => {
                                            const el = parentSectionArray[selectedElement.parentSectionIndex]?.getSectionByIndex(selectedElement.sectionIndex)?.getDndElementById(selectedElement.id);
                                            if (el instanceof DNDH1) return el.getH1Text();
                                            if (el instanceof DNDLabel) return el.getLabelText();
                                            return "";
                                        })()}/>
                                    </div>
                                )}

                                {(selectedElement.element === "checkbox" || selectedElement.element === "radio") && (
                                    <div className="flex items-center gap-2 pt-2">
                                        <Input type="checkbox" className="w-4 h-4" checked={(parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id) as any)?.getChecked()} onChange={(e) => {
                                            const el = parentSectionArray[selectedElement.parentSectionIndex].getSectionByIndex(selectedElement.sectionIndex).getDndElementById(selectedElement.id);
                                            if (el instanceof DNDCheckbox || el instanceof DNDRadio) el.setChecked(e.target.checked);
                                            setRerender(!rerender)
                                        }}/>
                                        <label className="text-xs text-slate-600">Výchozí stav zaškrtnuto</label>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODÁLNÍ OKNA */}
            <Dialog open={isSaveModalOpen} onOpenChange={setIsSaveModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Uložit projekt</DialogTitle>
                        <DialogDescription>Zadejte název pro vaše rozvržení.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="projectName" className="text-right">Název projektu</Label>
                        <Input 
                            id="projectName" 
                            value={projectName} 
                            onChange={(e) => setProjectName(e.target.value)} 
                            className="mt-2"
                            placeholder="Např. Moje nové rozvržení"
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsSaveModalOpen(false)}>Zrušit</Button>
                        <Button onClick={() => saveLayout()}>Uložit</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isLoadModalOpen} onOpenChange={setIsLoadModalOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Načíst projekt</DialogTitle>
                        <DialogDescription>Vyberte jedno z uložených rozvržení.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 max-h-[400px] overflow-y-auto">
                        {isLoadingLayouts ? (
                            <div className="text-center py-4">Načítání...</div>
                        ) : savedLayouts.length > 0 ? (
                            <div className="space-y-2">
                                {savedLayouts.map((layout) => (
                                    <div 
                                        key={layout._id} 
                                        className="p-3 border rounded-lg hover:bg-slate-50 cursor-pointer flex justify-between items-center transition-colors"
                                        onClick={() => loadLayout(layout._id)}
                                    >
                                        <div>
                                            <div className="font-medium text-slate-800">{layout.name}</div>
                                            <div className="text-[10px] text-slate-500">
                                                {new Date(layout.updatedAt || layout.createdAt).toLocaleString('cs-CZ')}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="sm" className="h-8 px-2">Načíst</Button>
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-8 px-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                onClick={(e) => deleteLayout(e, layout._id)}
                                            >
                                                Smazat
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-4 text-slate-500">Žádná uložená rozvržení nebyla nalezena.</div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsLoadModalOpen(false)}>Zavřít</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODÁLNÍ OKNO PRO ALERT / CONFIRM */}
            <Dialog open={alertModal.isOpen} onOpenChange={(open) => setAlertModal(prev => ({ ...prev, isOpen: open }))}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>{alertModal.title}</DialogTitle>
                        <DialogDescription>{alertModal.message}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex gap-2 justify-end">
                        {alertModal.isConfirm && (
                            <Button variant="outline" onClick={() => setAlertModal(prev => ({ ...prev, isOpen: false }))}>
                                Zrušit
                            </Button>
                        )}
                        <Button onClick={() => {
                            if (alertModal.isConfirm && alertModal.onConfirm) {
                                alertModal.onConfirm();
                            }
                            setAlertModal(prev => ({ ...prev, isOpen: false }));
                        }}>
                            {alertModal.isConfirm ? "Potvrdit" : "Zavřít"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
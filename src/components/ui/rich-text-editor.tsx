"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  Check,
  ChevronDown,
  CircleDot,
  Italic,
  List,
  ListOrdered,
  Minus,
  Redo2,
  Underline,
  Undo2,
} from "lucide-react";
import { BulletIcon } from "@/components/ui/figma-icon";
import { cn } from "@/lib/utils";
import { richTextHasContent } from "@/lib/rich-text";

type BlockStyle = "p" | "h1" | "h2" | "h3" | "h4";
type ListStyle = "none" | "bullet" | "numbered" | "circle" | "dash";

const blockOptions: Array<{ value: BlockStyle; label: string }> = [
  { value: "p", label: "Normal text" },
  { value: "h1", label: "Heading 1" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
  { value: "h4", label: "Heading 4" },
];

const listOptions: Array<{ value: Exclude<ListStyle, "none">; label: string; icon: typeof List }> = [
  { value: "bullet", label: "Bullet list", icon: List },
  { value: "numbered", label: "Numbered list", icon: ListOrdered },
  { value: "circle", label: "Circle bullet", icon: CircleDot },
  { value: "dash", label: "Dashed list", icon: Minus },
];

function findClosestElement(node: Node | null, root: HTMLElement) {
  let current: Node | null = node;

  while (current && current !== root) {
    if (current instanceof HTMLElement) {
      return current;
    }
    current = current.parentNode;
  }

  return root;
}

function isSelectionInside(root: HTMLElement) {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0) {
    return false;
  }

  const anchorNode = selection.anchorNode;
  return Boolean(anchorNode && root.contains(anchorNode));
}

function detectBlockStyle(root: HTMLElement): BlockStyle {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0 || !selection.anchorNode) {
    return "p";
  }

  const element = findClosestElement(selection.anchorNode, root);
  const block = element.closest("h1,h2,h3,h4,p,div");

  if (!block) {
    return "p";
  }

  const tagName = block.tagName.toLowerCase();
  return ["h1", "h2", "h3", "h4"].includes(tagName) ? (tagName as BlockStyle) : "p";
}

function detectListStyle(root: HTMLElement): ListStyle {
  const selection = window.getSelection();

  if (!selection || selection.rangeCount === 0 || !selection.anchorNode) {
    return "none";
  }

  const element = findClosestElement(selection.anchorNode, root);
  const list = element.closest("ul,ol");

  if (!list) {
    return "none";
  }

  if (list.tagName.toLowerCase() === "ol") {
    return "numbered";
  }

  const dataStyle = list.getAttribute("data-list-style");
  if (dataStyle === "circle" || dataStyle === "dash") {
    return dataStyle;
  }

  return "bullet";
}

function clearListAttributes(list: HTMLElement) {
  list.removeAttribute("data-list-style");
  list.style.listStyleType = "";
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "",
  minHeight = 92,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [activeBlock, setActiveBlock] = useState<BlockStyle>("p");
  const [activeList, setActiveList] = useState<ListStyle>("none");
  const [toolbarState, setToolbarState] = useState({
    bold: false,
    italic: false,
    underline: false,
  });

  useEffect(() => {
    const node = editorRef.current;

    if (!node) {
      return;
    }

    if (node.innerHTML !== value) {
      node.innerHTML = value;
    }
  }, [value]);

  const activeBlockLabel = useMemo(
    () => blockOptions.find((item) => item.value === activeBlock)?.label ?? "Normal text",
    [activeBlock],
  );

  const syncToolbarState = () => {
    const node = editorRef.current;

    if (!node || typeof window === "undefined" || !isSelectionInside(node)) {
      return;
    }

    setActiveBlock(detectBlockStyle(node));
    setActiveList(detectListStyle(node));
    setToolbarState({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    });

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      selectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      syncToolbarState();
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  });

  useEffect(() => {
    const handlePointerDown = () => {
      setBlockMenuOpen(false);
      setListMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const syncValue = () => {
    onChange(editorRef.current?.innerHTML ?? "");
    syncToolbarState();
  };

  const restoreSelection = () => {
    const node = editorRef.current;

    if (!node || typeof window === "undefined") {
      return;
    }

    node.focus();

    const selection = window.getSelection();
    if (!selection) {
      return;
    }

    if (selectionRef.current) {
      selection.removeAllRanges();
      selection.addRange(selectionRef.current);
    }
  };

  const runCommand = (command: string, commandValue?: string) => {
    restoreSelection();
    document.execCommand(command, false, commandValue);
    syncValue();
  };

  const applyBlockStyle = (style: BlockStyle) => {
    runCommand("formatBlock", style === "p" ? "p" : style);
    setBlockMenuOpen(false);
  };

  const getCurrentListElement = () => {
    const node = editorRef.current;
    const selection = window.getSelection();

    if (!node || !selection || selection.rangeCount === 0 || !selection.anchorNode) {
      return null;
    }

    return findClosestElement(selection.anchorNode, node).closest("ul,ol") as HTMLElement | null;
  };

  const ensureUnorderedList = () => {
    const currentList = getCurrentListElement();

    if (!currentList || currentList.tagName.toLowerCase() !== "ul") {
      document.execCommand("insertUnorderedList");
    }

    return getCurrentListElement();
  };

  const ensureOrderedList = () => {
    const currentList = getCurrentListElement();

    if (!currentList || currentList.tagName.toLowerCase() !== "ol") {
      document.execCommand("insertOrderedList");
    }

    return getCurrentListElement();
  };

  const clearCurrentList = () => {
    const currentList = getCurrentListElement();
    if (!currentList) {
      return;
    }

    if (currentList.tagName.toLowerCase() === "ol") {
      document.execCommand("insertOrderedList");
      return;
    }

    document.execCommand("insertUnorderedList");
  };

  const applyListStyle = (style: ListStyle) => {
    restoreSelection();

    if (style === "none") {
      clearCurrentList();
      syncValue();
      setListMenuOpen(false);
      return;
    }

    if (style === "numbered") {
      const list = ensureOrderedList();
      if (list) {
        clearListAttributes(list);
      }
      syncValue();
      setListMenuOpen(false);
      return;
    }

    const list = ensureUnorderedList();
    if (list) {
      clearListAttributes(list);

      if (style === "circle") {
        list.setAttribute("data-list-style", "circle");
        list.style.listStyleType = "circle";
      } else if (style === "dash") {
        list.setAttribute("data-list-style", "dash");
        list.style.listStyleType = "none";
      } else {
        list.setAttribute("data-list-style", "bullet");
        list.style.listStyleType = "disc";
      }
    }

    syncValue();
    setListMenuOpen(false);
  };

  const baseButtonClass =
    "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-[6px] px-1.5 text-[#66748e] transition hover:bg-[#f1f4fa] hover:text-[#384862]";
  const activeButtonClass = "bg-[#efe9ff] text-[#694af7]";
  const menuClass =
    "absolute left-0 top-[calc(100%+6px)] z-20 min-w-[168px] rounded-[10px] border border-[#e5e9f2] bg-white p-1 shadow-[0_20px_40px_-28px_rgba(31,41,64,0.35)]";

  return (
    <div
      className={cn("overflow-hidden rounded-[10px] border border-[#ececf5] bg-white", className)}
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-[#f1f2f7] px-4 py-2 text-[#838ba0]">
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("undo")}
          className={baseButtonClass}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("redo")}
          className={baseButtonClass}
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <div className="relative">
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              setListMenuOpen(false);
              setBlockMenuOpen((open) => !open);
            }}
            className={cn(
              `${baseButtonClass} gap-1.5 px-2 text-[11px]`,
              activeBlock !== "p" && activeButtonClass,
            )}
          >
            <span>{activeBlockLabel}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {blockMenuOpen ? (
            <div
              className={menuClass}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => event.stopPropagation()}
            >
              {blockOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => applyBlockStyle(option.value)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left text-[12px] text-[#40506a] hover:bg-[#f6f8fc]",
                    activeBlock === option.value && "bg-[#f3efff] text-[#694af7]",
                  )}
                >
                  <span>{option.label}</span>
                  {activeBlock === option.value ? <Check className="h-3.5 w-3.5" /> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              setBlockMenuOpen(false);
              setListMenuOpen((open) => !open);
            }}
            className={cn(baseButtonClass, "gap-1 px-2", activeList !== "none" && activeButtonClass)}
          >
            <BulletIcon size={14} className="h-3.5 w-3.5" />
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {listMenuOpen ? (
            <div
              className={menuClass}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => event.stopPropagation()}
            >
              {listOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => applyListStyle(option.value)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left text-[12px] text-[#40506a] hover:bg-[#f6f8fc]",
                      activeList === option.value && "bg-[#f3efff] text-[#694af7]",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" />
                      <span>{option.label}</span>
                    </span>
                    {activeList === option.value ? <Check className="h-3.5 w-3.5" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("bold")}
          className={cn(baseButtonClass, toolbarState.bold && activeButtonClass)}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("italic")}
          className={cn(baseButtonClass, toolbarState.italic && activeButtonClass)}
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => runCommand("underline")}
          className={cn(baseButtonClass, toolbarState.underline && activeButtonClass)}
        >
          <Underline className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative">
        {!richTextHasContent(value) ? (
          <span className="pointer-events-none absolute left-4 top-4 text-sm text-[#9aa7bf]">
            {placeholder}
          </span>
        ) : null}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncValue}
          onMouseUp={syncToolbarState}
          onKeyUp={syncToolbarState}
          className="px-4 py-3 text-sm leading-6 text-[#2c3550] outline-none"
          style={{ minHeight }}
        />
      </div>

      <style jsx>{`
        div[contenteditable='true'] :global(h1) {
          font-size: 1.5rem;
          line-height: 2rem;
          font-weight: 700;
        }
        div[contenteditable='true'] :global(h2) {
          font-size: 1.25rem;
          line-height: 1.75rem;
          font-weight: 700;
        }
        div[contenteditable='true'] :global(h3) {
          font-size: 1.125rem;
          line-height: 1.625rem;
          font-weight: 700;
        }
        div[contenteditable='true'] :global(h4) {
          font-size: 1rem;
          line-height: 1.5rem;
          font-weight: 700;
        }
        div[contenteditable='true'] :global(ul),
        div[contenteditable='true'] :global(ol) {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }
        div[contenteditable='true'] :global(ul[data-list-style='dash']) {
          list-style: none;
          padding-left: 1.5rem;
        }
        div[contenteditable='true'] :global(ul[data-list-style='dash'] > li) {
          position: relative;
        }
        div[contenteditable='true'] :global(ul[data-list-style='dash'] > li::before) {
          content: '-';
          position: absolute;
          left: -1rem;
          color: #46536a;
        }
      `}</style>
    </div>
  );
}

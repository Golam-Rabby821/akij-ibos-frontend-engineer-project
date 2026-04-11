"use client";

import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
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
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { BulletIcon } from "@/components/ui/figma-icon";
import { cn } from "@/lib/utils";
import { richTextHasContent } from "@/lib/rich-text";

type BlockStyle = "p" | "h1" | "h2" | "h3" | "h4";
type ListStyle = "none" | "bullet" | "numbered" | "circle" | "dash";
type BulletListStyle = Exclude<ListStyle, "none" | "numbered">;

const blockOptions: Array<{ value: BlockStyle; label: string }> = [
  { value: "p", label: "Normal text" },
  { value: "h1", label: "Heading 1" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
  { value: "h4", label: "Heading 4" },
];

const listOptions: Array<{ value: BulletListStyle | "numbered"; label: string; icon: typeof List }> = [
  { value: "bullet", label: "Bullet list", icon: List },
  { value: "numbered", label: "Numbered list", icon: ListOrdered },
  { value: "circle", label: "Circle bullet", icon: CircleDot },
  { value: "dash", label: "Dashed list", icon: Minus },
];

function getBlockStyleFromValue(value: string): BlockStyle {
  const match = value.match(/<(h1|h2|h3|h4)\b/i);
  if (!match) {
    return "p";
  }

  return match[1].toLowerCase() as BlockStyle;
}

function getListStyleFromValue(value: string): ListStyle {
  if (/<ol\b/i.test(value)) {
    return "numbered";
  }

  const listStyleMatch = value.match(/data-list-style=["'](bullet|circle|dash)["']/i);
  if (listStyleMatch) {
    return listStyleMatch[1].toLowerCase() as BulletListStyle;
  }

  return /<ul\b/i.test(value) ? "bullet" : "none";
}

function decorateBulletListHtml(html: string, style: BulletListStyle) {
  return html.replace(
    /<ul(?:\s[^>]*)?>/g,
    `<ul data-list-style="${style}" style="list-style-type: ${style === "circle" ? "circle" : style === "dash" ? "none" : "disc"};">`,
  );
}

function preserveEditorSelection(event: MouseEvent<HTMLElement>) {
  event.preventDefault();
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "",
  minHeight = 92,
  className,
  showUnderline = true,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
  showUnderline?: boolean;
  compact?: boolean;
}) {
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [bulletStyle, setBulletStyle] = useState<BulletListStyle>("bullet");
  const [, setRenderTick] = useState(0);
  const valueListStyle = getListStyleFromValue(value);
  const persistedBulletStyle: BulletListStyle =
    valueListStyle === "circle" || valueListStyle === "dash" ? valueListStyle : "bullet";

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Underline,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: richTextHasContent(value) ? value : "<p></p>",
    editorProps: {
      attributes: {
        class: cn(
          "tiptap px-4 py-3 text-[#2c3550] outline-none",
          compact ? "text-[14px] leading-6" : "text-sm leading-6",
        ),
        style: `min-height:${minHeight}px`,
      },
    },
    onUpdate: ({ editor: instance }) => {
      let html = instance.getHTML();
      if (instance.isActive("bulletList")) {
        html = decorateBulletListHtml(html, bulletStyle);
      }
      onChange(html);
      setRenderTick((count) => count + 1);
    },
    onSelectionUpdate: () => {
      setRenderTick((count) => count + 1);
    },
    onFocus: () => {
      setIsFocused(true);
      setBulletStyle((current) => (current === persistedBulletStyle ? current : persistedBulletStyle));
      setRenderTick((count) => count + 1);
    },
    onBlur: () => {
      setIsFocused(false);
      setBlockMenuOpen(false);
      setListMenuOpen(false);
      setRenderTick((count) => count + 1);
    },
  });

  useEffect(() => {
    const handlePointerDown = () => {
      setBlockMenuOpen(false);
      setListMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (!editor) {
      return;
    }

    const currentHtml = editor.getHTML();
    const normalizedValue = richTextHasContent(value) ? value : "<p></p>";
    if (currentHtml !== normalizedValue) {
      editor.commands.setContent(normalizedValue, { emitUpdate: false });
    }
  }, [editor, value]);

  const displayedBlock: BlockStyle = (() => {
    if (!editor) {
      return getBlockStyleFromValue(value);
    }

    if (editor.isActive("heading", { level: 1 })) return "h1";
    if (editor.isActive("heading", { level: 2 })) return "h2";
    if (editor.isActive("heading", { level: 3 })) return "h3";
    if (editor.isActive("heading", { level: 4 })) return "h4";
    return "p";
  })();

  const displayedList: ListStyle = (() => {
    if (!editor) {
      return valueListStyle;
    }

    if (editor.isActive("orderedList")) return "numbered";
    if (editor.isActive("bulletList")) return bulletStyle;
    if (!isFocused) return valueListStyle;
    return "none";
  })();

  const displayedToolbarState = {
    bold: Boolean(editor?.isActive("bold")),
    italic: Boolean(editor?.isActive("italic")),
    underline: Boolean(editor?.isActive("underline")),
  };

  const activeBlockLabel = blockOptions.find((item) => item.value === displayedBlock)?.label ?? "Normal text";

  const runEditorCommand = (command: () => void) => {
    if (!editor) {
      return;
    }

    command();
    editor.commands.focus();
    setRenderTick((count) => count + 1);
  };

  const applyBlockStyle = (style: BlockStyle) => {
    if (!editor) {
      return;
    }

    runEditorCommand(() => {
      const chain = editor.chain().focus();
      if (style === "p") {
        chain.setParagraph().run();
        return;
      }

      const level = Number(style.replace("h", ""));
      if (editor.isActive("heading", { level })) {
        chain.setParagraph().run();
        return;
      }

      chain.toggleHeading({ level: level as 1 | 2 | 3 | 4 }).run();
    });

    setBlockMenuOpen(false);
  };

  const applyListStyle = (style: ListStyle) => {
    if (!editor) {
      return;
    }

    runEditorCommand(() => {
      const chain = editor.chain().focus();

      if (style === "numbered") {
        if (editor.isActive("orderedList")) {
          chain.toggleOrderedList().run();
        } else {
          if (editor.isActive("bulletList")) {
            chain.toggleBulletList().run();
          }
          editor.chain().focus().toggleOrderedList().run();
        }
        return;
      }

      const nextBulletStyle: BulletListStyle = style === "none" ? bulletStyle : style;

      if (style === "none") {
        if (editor.isActive("orderedList")) {
          chain.toggleOrderedList().run();
        } else if (editor.isActive("bulletList")) {
          chain.toggleBulletList().run();
        }
        return;
      }

      setBulletStyle(nextBulletStyle);
      if (editor.isActive("orderedList")) {
        chain.toggleOrderedList().run();
      }
      if (!editor.isActive("bulletList")) {
        editor.chain().focus().toggleBulletList().run();
      } else {
        setRenderTick((count) => count + 1);
      }
    });

    setListMenuOpen(false);
  };

  const activeListOption =
    displayedList === "none" ? null : listOptions.find((item) => item.value === displayedList) ?? null;
  const ActiveListIcon = activeListOption?.icon ?? List;

  const baseButtonClass = compact
    ? "inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[6px] px-1.5 text-[#3d485e] transition hover:bg-[#f6f8fc]"
    : "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-[6px] px-1.5 text-[#66748e] transition hover:bg-[#f1f4fa] hover:text-[#384862]";
  const activeButtonClass = compact ? "bg-transparent text-[#1f2a44]" : "bg-[#efe9ff] text-[#694af7]";
  const menuClass = compact
    ? "absolute left-0 top-[calc(100%+6px)] z-20 min-w-[168px] rounded-[10px] border border-[#e5e9f2] bg-white p-1.5 shadow-[0_20px_40px_-28px_rgba(31,41,64,0.35)]"
    : "absolute left-0 top-[calc(100%+6px)] z-20 min-w-[168px] rounded-[10px] border border-[#e5e9f2] bg-white p-1 shadow-[0_20px_40px_-28px_rgba(31,41,64,0.35)]";

  return (
    <div className={cn("overflow-hidden rounded-[10px] border border-[#ececf5] bg-white", className)}>
      <div
        className={cn(
          "flex flex-wrap items-center gap-1 border-b border-[#f1f2f7] text-[#838ba0]",
          compact ? "px-7 py-3" : "px-4 py-2",
        )}
      >
        <button
          type="button"
          onMouseDown={preserveEditorSelection}
          onClick={() => runEditorCommand(() => editor?.chain().focus().undo().run())}
          className={baseButtonClass}
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={preserveEditorSelection}
          onClick={() => runEditorCommand(() => editor?.chain().focus().redo().run())}
          className={baseButtonClass}
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <div className="relative">
          <button
            type="button"
            onMouseDown={preserveEditorSelection}
            onClick={(event) => {
              event.stopPropagation();
              setListMenuOpen(false);
              setBlockMenuOpen((open) => !open);
            }}
            className={cn(
              `${baseButtonClass} gap-1.5 ${compact ? "px-2 text-[14px] font-normal" : "px-2 text-[11px]"}`,
              displayedBlock !== "p" && activeButtonClass,
            )}
          >
            <span>{activeBlockLabel}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {blockMenuOpen ? (
            <div className={menuClass} onMouseDown={preserveEditorSelection} onClick={(event) => event.stopPropagation()}>
              {blockOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onMouseDown={preserveEditorSelection}
                  onClick={() => applyBlockStyle(option.value)}
                  className={cn(
                    `flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left ${compact ? "text-[13px]" : "text-[12px]"} text-[#40506a] hover:bg-[#f6f8fc]`,
                    displayedBlock === option.value && (compact ? "bg-[#f6f8fc] text-[#1f2a44]" : "bg-[#f3efff] text-[#694af7]"),
                  )}
                >
                  <span>{option.label}</span>
                  {displayedBlock === option.value ? <Check className="h-3.5 w-3.5" /> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            onMouseDown={preserveEditorSelection}
            onClick={(event) => {
              event.stopPropagation();
              setBlockMenuOpen(false);
              setListMenuOpen((open) => !open);
            }}
            className={cn(baseButtonClass, compact ? "gap-1.5 px-2" : "gap-1 px-2", displayedList !== "none" && activeButtonClass)}
          >
            {displayedList === "none" ? <BulletIcon className="h-6 w-6" /> : <ActiveListIcon className="h-4 w-4" />}
            <ChevronDown className="h-3.5 w-3.5" />
          </button>

          {listMenuOpen ? (
            <div className={menuClass} onMouseDown={preserveEditorSelection} onClick={(event) => event.stopPropagation()}>
              {listOptions.map((option) => {
                const Icon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onMouseDown={preserveEditorSelection}
                    onClick={() => applyListStyle(option.value)}
                    className={cn(
                      `flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left ${compact ? "text-[13px]" : "text-[12px]"} text-[#40506a] hover:bg-[#f6f8fc]`,
                      displayedList === option.value && (compact ? "bg-[#f6f8fc] text-[#1f2a44]" : "bg-[#f3efff] text-[#694af7]"),
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5" />
                      <span>{option.label}</span>
                    </span>
                    {displayedList === option.value ? <Check className="h-3.5 w-3.5" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onMouseDown={preserveEditorSelection}
          onClick={() => runEditorCommand(() => editor?.chain().focus().toggleBold().run())}
          className={cn(baseButtonClass, displayedToolbarState.bold && activeButtonClass)}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={preserveEditorSelection}
          onClick={() => runEditorCommand(() => editor?.chain().focus().toggleItalic().run())}
          className={cn(baseButtonClass, displayedToolbarState.italic && activeButtonClass)}
        >
          <Italic className="h-3.5 w-3.5" />
        </button>
        {showUnderline ? (
          <button
            type="button"
            onMouseDown={preserveEditorSelection}
            onClick={() => runEditorCommand(() => editor?.chain().focus().toggleUnderline().run())}
            className={cn(baseButtonClass, displayedToolbarState.underline && activeButtonClass)}
          >
            <UnderlineIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      <div className="relative">
        <EditorContent editor={editor} />
      </div>

      <style jsx>{`
        :global(.tiptap p.is-editor-empty:first-child::before) {
          content: attr(data-placeholder);
          float: left;
          color: #9aa7bf;
          pointer-events: none;
          height: 0;
        }
        :global(.tiptap h1) {
          font-size: 1.5rem;
          line-height: 2rem;
          font-weight: 700;
        }
        :global(.tiptap h2) {
          font-size: 1.25rem;
          line-height: 1.75rem;
          font-weight: 700;
        }
        :global(.tiptap h3) {
          font-size: 1.125rem;
          line-height: 1.625rem;
          font-weight: 700;
        }
        :global(.tiptap h4) {
          font-size: 1rem;
          line-height: 1.5rem;
          font-weight: 700;
        }
        :global(.tiptap ul),
        :global(.tiptap ol) {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }
        :global(.tiptap ul[data-list-style='circle']) {
          list-style-type: circle;
        }
        :global(.tiptap ul[data-list-style='dash']) {
          list-style: none;
          padding-left: 1.5rem;
        }
        :global(.tiptap ul[data-list-style='dash'] > li) {
          position: relative;
        }
        :global(.tiptap ul[data-list-style='dash'] > li::before) {
          content: '-';
          position: absolute;
          left: -1rem;
          color: #46536a;
        }
      `}</style>
    </div>
  );
}

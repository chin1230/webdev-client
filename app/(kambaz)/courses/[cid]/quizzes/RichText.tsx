"use client";

import { useEffect, useRef } from "react";

const tags = new Set(["P", "BR", "DIV", "B", "STRONG", "I", "EM", "U", "UL", "OL", "LI"]);
const style =
  "whitespace-pre-wrap [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6";

function cleaned(html: string) {
  const input = document.createElement("template");
  input.innerHTML = html;
  const output = document.createElement("div");
  function copy(source: Node, parent: Node) {
    if (source.nodeType === Node.TEXT_NODE) {
      parent.appendChild(document.createTextNode(source.textContent ?? ""));
      return;
    }
    if (
      !(source instanceof Element) ||
      ["SCRIPT", "STYLE", "TEMPLATE"].includes(source.tagName)
    )
      return;
    const child = tags.has(source.tagName)
      ? parent.appendChild(document.createElement(source.tagName.toLowerCase()))
      : parent;
    source.childNodes.forEach((node) => copy(node, child));
  }
  input.content.childNodes.forEach((node) => copy(node, output));
  return output.innerHTML;
}

export function RichText({ value }: { value: string }) {
  if (!value.startsWith("rich:") || typeof document === "undefined") {
    return <div className={style}>{value}</div>;
  }
  return (
    <div className={style} dangerouslySetInnerHTML={{ __html: cleaned(value.slice(5)) }} />
  );
}

export function RichEditor({
  label,
  initial,
  onChange,
}: {
  label: string;
  initial: string;
  onChange: (value: string) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = editor.current;
    if (!node) return;
    if (initial.startsWith("rich:")) node.innerHTML = cleaned(initial.slice(5));
    else node.textContent = initial;
  }, [initial]);

  function changed() {
    const node = editor.current;
    if (node) onChange(node.textContent?.trim() ? "rich:" + cleaned(node.innerHTML) : "");
  }

  const tools = [
    ["Bold", "bold"],
    ["Italic", "italic"],
    ["Underline", "underline"],
    ["Bullets", "insertUnorderedList"],
    ["Numbered list", "insertOrderedList"],
  ];

  return (
    <div className="my-3">
      <p className="font-medium">{label}</p>
      <div
        className="flex flex-wrap gap-1"
        role="toolbar"
        aria-label={label + " formatting"}
      >
        {tools.map(([title, command]) => (
          <button
            key={command}
            type="button"
            className="rounded border px-2"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              editor.current?.focus();
              document.execCommand(command);
              changed();
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div
        ref={editor}
        role="textbox"
        aria-label={label}
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        className={style + " min-h-20 rounded border p-2"}
        onInput={changed}
        onDrop={(e) => e.preventDefault()}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
        }}
      />
    </div>
  );
}

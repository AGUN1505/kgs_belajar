"use client";

import { useEffect, useRef } from "react";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { css as cssLanguage } from "@codemirror/lang-css";
import { html as htmlLanguage } from "@codemirror/lang-html";
import {
  HighlightStyle,
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";

export type PlaygroundEditorLanguage = "html" | "css";

export interface CodeMirrorEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  language: PlaygroundEditorLanguage;
  ariaLabel: string;
  placeholderText?: string;
}

const PLAYGROUND_EDITOR_THEME = EditorView.theme(
  {
    "&": {
      backgroundColor: "#111827",
      color: "#F9FAFB",
      fontFamily: "var(--font-ui-mono), ui-monospace, monospace",
      fontSize: "0.875rem",
      lineHeight: "1.6",
      height: "100%",
    },
    "&.cm-focused": {
      outline: "2px solid #78BCEB",
      outlineOffset: "-2px",
    },
    ".cm-scroller": {
      overflow: "auto",
      minHeight: "230px",
      maxHeight: "340px",
      fontFamily: "var(--font-ui-mono), ui-monospace, monospace",
    },
    ".cm-content": {
      padding: "12px 0",
      caretColor: "#69D391",
    },
    ".cm-gutters": {
      backgroundColor: "#1F2937",
      color: "#A1AAB8",
      borderRight: "1px solid #374151",
      minWidth: "40px",
    },
    ".cm-lineNumbers .cm-gutterElement": {
      padding: "0 10px 0 8px",
      fontSize: "0.75rem",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(40, 52, 73, 0.45)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "#283449",
      color: "#F9FAFB",
    },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(120, 188, 235, 0.25)",
    },
    ".cm-matchingBracket": {
      backgroundColor: "rgba(105, 211, 145, 0.2)",
      outline: "1px solid rgba(105, 211, 145, 0.65)",
      color: "#69D391",
    },
    ".cm-cursor": {
      borderLeftColor: "#69D391",
      borderLeftWidth: "2px",
    },
    ".cm-placeholder": {
      color: "#9CA3AF",
      fontStyle: "italic",
    },
  },
  { dark: true },
);

const PLAYGROUND_SYNTAX_HIGHLIGHT = HighlightStyle.define([
  { tag: tags.tagName, color: "#69D391", fontWeight: "600" },
  { tag: tags.angleBracket, color: "#9CA3AF" },
  { tag: tags.attributeName, color: "#78BCEB" },
  { tag: tags.attributeValue, color: "#F4C96B" },
  { tag: tags.string, color: "#F4C96B" },
  { tag: tags.propertyName, color: "#78BCEB" },
  { tag: tags.className, color: "#69D391" },
  { tag: tags.keyword, color: "#A78BFA" },
  { tag: tags.number, color: "#F4C96B" },
  { tag: tags.color, color: "#F4C96B" },
  { tag: tags.unit, color: "#A78BFA" },
  { tag: tags.comment, color: "#9CA3AF", fontStyle: "italic" },
  { tag: tags.punctuation, color: "#D1D5DB" },
]);

function getLanguageExtension(language: PlaygroundEditorLanguage) {
  return language === "html" ? htmlLanguage() : cssLanguage();
}

export default function CodeMirrorEditor({
  value,
  onChange,
  language,
  ariaLabel,
  placeholderText = "",
}: CodeMirrorEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const initialValueRef = useRef(value);
  const initialLangRef = useRef(language);
  const initialAriaLabelRef = useRef(ariaLabel);
  const initialPlaceholderRef = useRef(placeholderText);
  const languageCompartmentRef = useRef(new Compartment());
  const attributesCompartmentRef = useRef(new Compartment());
  const placeholderCompartmentRef = useRef(new Compartment());

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const hostElement = hostRef.current;
    if (!hostElement) {
      return;
    }

    const languageCompartment = languageCompartmentRef.current;
    const attributesCompartment = attributesCompartmentRef.current;
    const placeholderCompartment = placeholderCompartmentRef.current;

    const state = EditorState.create({
      doc: initialValueRef.current,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        highlightActiveLine(),
        EditorView.lineWrapping,
        PLAYGROUND_EDITOR_THEME,
        syntaxHighlighting(PLAYGROUND_SYNTAX_HIGHLIGHT),
        languageCompartment.of(getLanguageExtension(initialLangRef.current)),
        attributesCompartment.of(
          EditorView.contentAttributes.of({
            "aria-label": initialAriaLabelRef.current,
            "data-editor-lang": initialLangRef.current,
            spellcheck: "false",
          }),
        ),
        placeholderCompartment.of(
          initialPlaceholderRef.current
            ? placeholder(initialPlaceholderRef.current)
            : [],
        ),
        // Sengaja tidak menyertakan indentWithTab agar pengguna keyboard selalu bisa Tab keluar dari editor.
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: hostElement,
    });

    viewRef.current = view;

    return () => {
      viewRef.current = null;
      view.destroy();
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) {
      return;
    }
    view.dispatch({
      effects: [
        languageCompartmentRef.current.reconfigure(
          getLanguageExtension(language),
        ),
        attributesCompartmentRef.current.reconfigure(
          EditorView.contentAttributes.of({
            "aria-label": ariaLabel,
            "data-editor-lang": language,
            spellcheck: "false",
          }),
        ),
        placeholderCompartmentRef.current.reconfigure(
          placeholderText ? placeholder(placeholderText) : [],
        ),
      ],
    });
  }, [ariaLabel, language, placeholderText]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) {
      return;
    }
    const currentValue = view.state.doc.toString();
    if (currentValue !== value) {
      view.dispatch({
        changes: {
          from: 0,
          to: currentValue.length,
          insert: value,
        },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      className="min-w-0 w-full overflow-hidden rounded-b-[var(--radius-md)] bg-[#111827]"
      data-testid={`codemirror-${language}`}
    />
  );
}

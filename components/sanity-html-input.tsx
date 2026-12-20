"use client";

import { useCallback, useRef, useState } from "react";
import DOMPurify from "isomorphic-dompurify";
import { PatchEvent, set, useClient, useFormValue, type StringInputProps } from "sanity";

const API_VERSION = "2026-02-01";

function cleanHtml(html: string) {
  return DOMPurify.sanitize(html);
}

export default function SanityHtmlInput({ onChange, value }: StringInputProps) {
  const client = useClient({ apiVersion: API_VERSION });
  const slugValue = useFormValue(["slug"]);
  const slug = typeof slugValue === "string" ? slugValue : "";
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardImageInputRef = useRef<HTMLInputElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const selectedCardGridRef = useRef<Element | null>(null);
  const selectedCardRef = useRef<Element | null>(null);
  const selectedImageRef = useRef<HTMLImageElement | null>(null);
  const valueRef = useRef(value ?? "");
  const onChangeRef = useRef(onChange);
  const [loadingOriginal, setLoadingOriginal] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [addingCard, setAddingCard] = useState(false);
  const [showAddCardForm, setShowAddCardForm] = useState(false);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDescription, setCardDescription] = useState("");
  const [selectedImageWidth, setSelectedImageWidth] = useState("");
  const [hasSelectedImage, setHasSelectedImage] = useState(false);
  const [hasSelectedCard, setHasSelectedCard] = useState(false);
  const [error, setError] = useState("");

  valueRef.current = value ?? "";
  onChangeRef.current = onChange;

  const syncEditor = useCallback(() => {
    const body = iframeRef.current?.contentDocument?.body;
    if (!body) return;

    const sanitized = cleanHtml(body.innerHTML);
    if (sanitized !== body.innerHTML) {
      body.innerHTML = sanitized;
    }

    onChangeRef.current(PatchEvent.from(set(body.innerHTML)));
  }, []);

  const loadOriginal = useCallback(async () => {
    if (!slug) {
      setError("Choose a page before loading its current design.");
      return;
    }

    setLoadingOriginal(true);
    setError("");

    try {
      const response = await fetch(`/api/site-page-source/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not load this page's current design.");
      }

      const result: unknown = await response.json();
      if (
        typeof result !== "object"
        || result === null
        || !("markup" in result)
        || typeof result.markup !== "string"
      ) {
        throw new Error("The page source response was invalid.");
      }

      const html = cleanHtml(result.markup);
      const body = iframeRef.current?.contentDocument?.body;
      if (!body) {
        throw new Error("The visual editor is not ready yet. Try again.");
      }

      body.innerHTML = html;
      onChangeRef.current(PatchEvent.from(set(html)));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load page content.");
    } finally {
      setLoadingOriginal(false);
    }
  }, [slug]);

  const onFrameLoad = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    const html = cleanHtml(valueRef.current);
    doc.body.innerHTML = html;
    doc.body.contentEditable = "true";
    doc.body.spellcheck = true;
    doc.body.addEventListener("input", syncEditor);
    doc.addEventListener("click", preventPageNavigation, true);
    doc.addEventListener("click", rememberCardTarget);

    function preventPageNavigation(event: MouseEvent) {
      const target = event.target as Node | null;
      if (target && target.nodeType === 1 && (target as Element).closest("a, button")) {
        event.preventDefault();
      }
    }

    function rememberCardTarget(event: MouseEvent) {
      const target = event.target as Element | null;
      if (!target || target.nodeType !== 1) return;

      selectedCardGridRef.current = target.closest(".academic-tutor-learner-grid");
      selectedCardRef.current = target.closest(".academic-tutor-learner-grid > article");
      selectedImageRef.current = target.closest("img") as HTMLImageElement | null;
      setHasSelectedCard(Boolean(selectedCardRef.current));
      setHasSelectedImage(Boolean(selectedImageRef.current));
      setSelectedImageWidth(
        selectedImageRef.current
          ? String(Math.round(selectedImageRef.current.getBoundingClientRect().width))
          : "",
      );
    }
  }, [syncEditor]);

  const runCommand = useCallback((command: string, commandValue?: string) => {
    const doc = iframeRef.current?.contentDocument;
    const selection = doc?.getSelection();
    if (!doc || !selection) return;

    if (savedSelectionRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedSelectionRef.current);
    }

    doc.execCommand(command, false, commandValue);
    syncEditor();
  }, [syncEditor]);

  const addLink = useCallback(() => {
    const url = window.prompt("Link address (https://, mailto:, tel:, /page, or #section):");
    if (!url) return;
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url)) {
      setError("Use a website link, email, phone number, or page anchor.");
      return;
    }

    setError("");
    runCommand("createLink", url);
  }, [runCommand]);

  const uploadImage = useCallback(async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Images must be smaller than 10 MB.");
      return;
    }

    setUploadingImage(true);
    setError("");

    try {
      const asset = await client.assets.upload("image", file, { filename: file.name });
      if (!asset.url || !asset.url.startsWith("https://cdn.sanity.io/")) {
        throw new Error("Sanity returned an invalid image URL.");
      }

      const doc = iframeRef.current?.contentDocument;
      const selection = doc?.getSelection();
      if (!doc || !selection) {
        throw new Error("The visual editor is not ready yet. Try again.");
      }

      if (savedSelectionRef.current) {
        selection.removeAllRanges();
        selection.addRange(savedSelectionRef.current);
      }

      doc.execCommand("insertImage", false, asset.url);
      syncEditor();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [client, syncEditor]);

  const saveSelection = useCallback(() => {
    const selection = iframeRef.current?.contentDocument?.getSelection();
    savedSelectionRef.current =
      selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null;
  }, []);

  const openAddCardForm = useCallback(() => {
    const grid = selectedCardGridRef.current;
    if (!grid?.isConnected) {
      setError("Click a card in the 'Who Can Benefit' section before adding a card.");
      return;
    }

    setError("");
    setShowAddCardForm(true);
  }, []);

  const addCard = useCallback(async () => {
    const grid = selectedCardGridRef.current;
    const selectedCard = selectedCardRef.current;
    const file = cardImageInputRef.current?.files?.[0];
    const title = cardTitle.trim();
    const description = cardDescription.trim();
    const doc = iframeRef.current?.contentDocument;

    if (!grid?.isConnected || !doc?.body) {
      setError("The selected card section is no longer available. Select a card and try again.");
      setShowAddCardForm(false);
      return;
    }
    if (!title || !description || !file) {
      setError("Enter a title and description, and choose an image.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Images must be smaller than 10 MB.");
      return;
    }

    setAddingCard(true);
    setError("");

    try {
      const asset = await client.assets.upload("image", file, { filename: file.name });
      if (!asset.url || !asset.url.startsWith("https://cdn.sanity.io/")) {
        throw new Error("Sanity returned an invalid image URL.");
      }

      const card = doc.createElement("article");
      const image = doc.createElement("img");
      image.src = asset.url;
      image.alt = title;
      image.loading = "lazy";

      const content = doc.createElement("div");
      const heading = doc.createElement("h3");
      heading.textContent = title;
      const paragraph = doc.createElement("p");
      paragraph.textContent = description;
      content.append(heading, paragraph);
      card.append(image, content);

      if (selectedCard?.parentElement === grid) {
        selectedCard.after(card);
      } else {
        grid.append(card);
      }

      selectedCardGridRef.current = grid;
      selectedCardRef.current = card;
      syncEditor();
      setCardTitle("");
      setCardDescription("");
      if (cardImageInputRef.current) cardImageInputRef.current.value = "";
      setShowAddCardForm(false);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Card image upload failed.");
    } finally {
      setAddingCard(false);
    }
  }, [cardDescription, cardTitle, client, syncEditor]);

  const applyImageSize = useCallback(() => {
    const image = selectedImageRef.current;
    const width = Number(selectedImageWidth);
    if (!image?.isConnected) {
      setError("Click an image in the preview before changing its size.");
      return;
    }
    if (!Number.isInteger(width) || width < 20 || width > 2000) {
      setError("Enter an image width between 20 and 2000 pixels.");
      return;
    }

    image.style.width = `${width}px`;
    image.style.height = "auto";
    image.style.maxWidth = "100%";
    setError("");
    syncEditor();
  }, [selectedImageWidth, syncEditor]);

  const removeSelectedImage = useCallback(() => {
    const image = selectedImageRef.current;
    if (!image?.isConnected) {
      setError("Click an image in the preview before removing it.");
      return;
    }
    if (!window.confirm("Remove the selected image from this page?")) return;

    image.remove();
    selectedImageRef.current = null;
    setHasSelectedImage(false);
    setSelectedImageWidth("");
    setError("");
    syncEditor();
  }, [syncEditor]);

  const removeSelectedCard = useCallback(() => {
    const card = selectedCardRef.current;
    if (!card?.isConnected) {
      setError("Click a card in the preview before removing it.");
      return;
    }
    if (!window.confirm("Remove the selected card from this page?")) return;

    if (selectedImageRef.current && card.contains(selectedImageRef.current)) {
      selectedImageRef.current = null;
      setHasSelectedImage(false);
      setSelectedImageWidth("");
    }
    card.remove();
    selectedCardRef.current = null;
    setHasSelectedCard(false);
    setError("");
    syncEditor();
  }, [syncEditor]);

  const editorDocument = `<!doctype html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link rel="stylesheet" href="/style.css?v=122">
        <style>
          html, body { min-height: 100%; }
          body { min-height: 100vh; padding: 18px; outline: none; }
          body:focus { outline: 2px solid #2368d1; outline-offset: -2px; }
          a { cursor: text; }
          img { cursor: pointer; }
        </style>
      </head>
      <body></body>
    </html>`;

  return (
    <div>
      <div aria-label="Page content editing tools" role="toolbar">
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => runCommand("bold")}
        >
          Bold
        </button>
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => runCommand("italic")}
        >
          Italic
        </button>
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => runCommand("formatBlock", "h2")}
        >
          Heading
        </button>
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={addLink}
        >
          Add link
        </button>
        <button
          type="button"
          disabled={uploadingImage}
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploadingImage ? "Uploading..." : "Insert image"}
        </button>
        <button
          type="button"
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={openAddCardForm}
        >
          Add image card
        </button>
        <button type="button" disabled={loadingOriginal || !slug} onClick={loadOriginal}>
          {loadingOriginal ? "Loading..." : "Load current design"}
        </button>
        {hasSelectedImage ? (
          <>
            <label>
              Image width (px)
              <input
                type="number"
                min={20}
                max={2000}
                step={10}
                value={selectedImageWidth}
                onChange={(event) => setSelectedImageWidth(event.currentTarget.value)}
                aria-label="Image width in pixels"
              />
            </label>
            <button type="button" onClick={applyImageSize}>
              Apply size
            </button>
            <button type="button" onClick={removeSelectedImage}>
              Delete image
            </button>
          </>
        ) : null}
        {hasSelectedCard ? (
          <button type="button" onClick={removeSelectedCard}>
            Delete card
          </button>
        ) : null}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => void uploadImage(event.currentTarget.files?.[0])}
        />
      </div>
      {showAddCardForm ? (
        <div role="group" aria-label="Add image card">
          <label>
            Card title
            <input
              type="text"
              value={cardTitle}
              onChange={(event) => setCardTitle(event.currentTarget.value)}
              maxLength={120}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={cardDescription}
              onChange={(event) => setCardDescription(event.currentTarget.value)}
              maxLength={600}
              rows={3}
              required
            />
          </label>
          <label>
            Card image (max 10 MB)
            <input ref={cardImageInputRef} type="file" accept="image/*" required />
          </label>
          <button type="button" disabled={addingCard} onClick={() => void addCard()}>
            {addingCard ? "Adding card..." : "Add card"}
          </button>
          <button
            type="button"
            disabled={addingCard}
            onClick={() => {
              setShowAddCardForm(false);
              setCardTitle("");
              setCardDescription("");
              setError("");
              if (cardImageInputRef.current) cardImageInputRef.current.value = "";
            }}
          >
            Cancel
          </button>
        </div>
      ) : null}
      <p>
        Click text in the preview to edit. To add an image card, click a card in the
        Academic Tutoring "Who Can Benefit" section, then choose Add image card. Click
        an image to view its width in pixels or delete it.
      </p>
      <iframe
        ref={iframeRef}
        title="Visual page content editor"
        sandbox="allow-same-origin"
        srcDoc={editorDocument}
        onLoad={onFrameLoad}
        style={{ width: "100%", height: "70vh", minHeight: 480, border: "1px solid #b8b8b8" }}
      />
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

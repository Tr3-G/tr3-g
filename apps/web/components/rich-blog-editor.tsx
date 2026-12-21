"use client"

import * as React from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import { Node, mergeAttributes } from "@tiptap/core"
import StarterKit from "@tiptap/starter-kit"
import ImageExtension from "@tiptap/extension-image"
import LinkExtension from "@tiptap/extension-link"
import YoutubeExtension from "@tiptap/extension-youtube"
import UnderlineExtension from "@tiptap/extension-underline"
import TextAlignExtension from "@tiptap/extension-text-align"
import PlaceholderExtension from "@tiptap/extension-placeholder"
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  FileCode,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  Link2,
  Unlink,
  Image as ImageIcon,
  Video,
  Music,
  Upload,
  Loader2,
  X,
} from "lucide-react"

// Custom Tiptap Node for HTML5 Audio embeds
const AudioNode = Node.create({
  name: "audioBlock",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      title: { default: "Audio Track" },
    }
  },

  parseHTML() {
    return [
      {
        tag: "div[data-audio-block]",
        getAttrs: (el) => {
          const element = el as HTMLElement
          const audio = element.querySelector("audio")
          return {
            src: audio?.getAttribute("src") || element.getAttribute("data-src"),
            title: element.getAttribute("data-title") || "Audio Track",
          }
        },
      },
      {
        tag: "audio[src]",
        getAttrs: (el) => ({
          src: (el as HTMLElement).getAttribute("src"),
          title: (el as HTMLElement).getAttribute("title") || "Audio Track",
        }),
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const src = HTMLAttributes.src || ""
    const title = HTMLAttributes.title || "Audio Track"
    return [
      "div",
      mergeAttributes({
        "data-audio-block": "true",
        "data-src": src,
        "data-title": title,
        class: "blog-audio-block my-4 rounded-lg border border-zinc-700/60 bg-zinc-900/60 p-4",
      }),
      ["p", { class: "text-xs font-mono uppercase tracking-wider text-amber-400 mb-2" }, `Audio: ${title}`],
      ["audio", { controls: "true", preload: "metadata", src, class: "w-full" }],
    ]
  },
})

// Custom Tiptap Node for HTML5 Video embeds
const VideoNode = Node.create({
  name: "videoBlock",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      title: { default: "Video" },
    }
  },

  parseHTML() {
    return [
      {
        tag: "div[data-video-block]",
        getAttrs: (el) => {
          const element = el as HTMLElement
          const video = element.querySelector("video")
          return {
            src: video?.getAttribute("src") || element.getAttribute("data-src"),
            title: element.getAttribute("data-title") || "Video",
          }
        },
      },
      {
        tag: "video[src]",
        getAttrs: (el) => ({
          src: (el as HTMLElement).getAttribute("src"),
          title: (el as HTMLElement).getAttribute("title") || "Video",
        }),
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const src = HTMLAttributes.src || ""
    const title = HTMLAttributes.title || "Video"
    return [
      "div",
      mergeAttributes({
        "data-video-block": "true",
        "data-src": src,
        "data-title": title,
        class: "blog-video-block my-5 overflow-hidden rounded-xl border border-zinc-700/60 bg-black",
      }),
      ["video", { controls: "true", preload: "metadata", src, class: "w-full max-h-[520px]" }],
    ]
  },
})

interface RichBlogEditorProps {
  value: string
  onChange: (html: string) => void
  uploadEndpoint?: string
  placeholder?: string
  readOnly?: boolean
}

type InsertPanel = null | "link" | "image" | "video" | "audio"

async function readUploadResponse(response: Response): Promise<any> {
  const body = await response.text()
  if (!body) return {}
  try {
    return JSON.parse(body)
  } catch {
    throw new Error(body.slice(0, 300) || `Upload failed with status ${response.status}`)
  }
}

export function RichBlogEditor({
  value,
  onChange,
  uploadEndpoint = "/api/admin/upload",
  placeholder = "Write your article using rich formatting or Markdown shortcuts (# Heading, **bold**, > quote, - list)...",
  readOnly = false,
}: RichBlogEditorProps) {
  const [panel, setPanel] = React.useState<InsertPanel>(null)
  const [urlInput, setUrlInput] = React.useState("")
  const [labelInput, setLabelInput] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState("")

  const editor = useEditor({
    immediatelyRender: false,
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      UnderlineExtension,
      TextAlignExtension.configure({
        types: ["heading", "paragraph"],
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[var(--brass)] underline underline-offset-4 hover:opacity-80",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "my-5 max-h-[540px] w-auto rounded-lg border border-zinc-700/50 object-contain mx-auto",
        },
      }),
      YoutubeExtension.configure({
        controls: true,
        nocookie: true,
        HTMLAttributes: {
          class: "my-5 w-full aspect-video rounded-xl overflow-hidden border border-zinc-700/50",
        },
      }),
      PlaceholderExtension.configure({
        placeholder,
      }),
      AudioNode,
      VideoNode,
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML())
    },
    editorProps: {
      attributes: {
        class:
          "blog-prose min-h-[380px] w-full p-5 text-sm leading-relaxed text-[var(--ink)] outline-none focus:outline-none",
      },
    },
  })

  // Sync external value changes (e.g. when edit page loads existing content)
  React.useEffect(() => {
    if (!editor) return
    if (value !== editor.getHTML() && (!editor.isFocused || value === "")) {
      editor.commands.setContent(value || "", { emitUpdate: false })
    }
  }, [value, editor])

  const openPanel = (next: InsertPanel) => {
    setUploadError("")
    setUrlInput("")
    setLabelInput("")
    if (next === "link" && editor) {
      const existingHref = editor.getAttributes("link").href || ""
      setUrlInput(existingHref)
    }
    setPanel((prev) => (prev === next ? null : next))
  }

  const handleUploadAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "image" | "video" | "audio"
  ) => {
    const file = e.target.files?.[0]
    if (!file || !editor) return

    setUploading(true)
    setUploadError("")

    try {
      let data: any

      if (kind === "video") {
        const signatureResponse = await fetch(`${uploadEndpoint}/signature`, { method: "POST" })
        const uploadConfig = await readUploadResponse(signatureResponse)

        if (signatureResponse.ok) {
          const cloudinaryForm = new FormData()
          cloudinaryForm.append("file", file)
          cloudinaryForm.append("folder", uploadConfig.folder)
          if (uploadConfig.upload_preset) {
            cloudinaryForm.append("upload_preset", uploadConfig.upload_preset)
          } else {
            cloudinaryForm.append("api_key", uploadConfig.api_key)
            cloudinaryForm.append("timestamp", String(uploadConfig.timestamp))
            cloudinaryForm.append("signature", uploadConfig.signature)
          }

          const cloudinaryResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(uploadConfig.cloud_name)}/${uploadConfig.resource_type}/upload`,
            { method: "POST", body: cloudinaryForm }
          )
          data = await readUploadResponse(cloudinaryResponse)
          if (!cloudinaryResponse.ok) {
            throw new Error(data.error?.message || data.error || `Cloudinary upload failed (${cloudinaryResponse.status})`)
          }
        } else if (signatureResponse.status === 503 && file.size <= 3 * 1024 * 1024) {
          // Keep small local-development uploads working when Cloudinary is not configured.
          const fallbackForm = new FormData()
          fallbackForm.append("file", file)
          fallbackForm.append("folder", "tr3g/blogs/video")
          const fallbackResponse = await fetch(uploadEndpoint, { method: "POST", body: fallbackForm })
          data = await readUploadResponse(fallbackResponse)
          if (!fallbackResponse.ok) throw new Error(data.error || `Upload failed (${fallbackResponse.status})`)
        } else {
          throw new Error(uploadConfig.error || `Video upload setup failed (${signatureResponse.status})`)
        }
      } else {
        const fd = new FormData()
        fd.append("file", file)
        fd.append("folder", `tr3g/blogs/${kind}`)
        const res = await fetch(uploadEndpoint, { method: "POST", body: fd })
        data = await readUploadResponse(res)
        if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`)
      }

      const assetUrl = data.secure_url || data.url
      if (!assetUrl) throw new Error("No media URL returned from upload")

      if (kind === "image") {
        editor.chain().focus().setImage({ src: assetUrl, alt: labelInput || file.name }).run()
      } else if (kind === "video") {
        editor
          .chain()
          .focus()
          .insertContent({
            type: "videoBlock",
            attrs: { src: assetUrl, title: labelInput || file.name },
          })
          .run()
      } else if (kind === "audio") {
        editor
          .chain()
          .focus()
          .insertContent({
            type: "audioBlock",
            attrs: { src: assetUrl, title: labelInput || file.name },
          })
          .run()
      }

      setPanel(null)
      setUrlInput("")
      setLabelInput("")
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload media")
    } finally {
      setUploading(false)
      e.target.value = ""
    }
  }

  const handleInsertUrl = () => {
    if (!editor || !urlInput.trim()) return
    const cleanUrl = urlInput.trim()

    if (panel === "link") {
      const href = cleanUrl.startsWith("http") || cleanUrl.startsWith("/") || cleanUrl.startsWith("mailto:")
        ? cleanUrl
        : `https://${cleanUrl}`
      if (labelInput.trim() && editor.state.selection.empty) {
        editor
          .chain()
          .focus()
          .insertContent(`<a href="${href}" target="_blank" rel="noopener noreferrer">${labelInput.trim()}</a>`)
          .run()
      } else {
        editor.chain().focus().extendMarkRange("link").setLink({ href }).run()
      }
    } else if (panel === "image") {
      editor.chain().focus().setImage({ src: cleanUrl, alt: labelInput.trim() || "Blog image" }).run()
    } else if (panel === "video") {
      const isYoutube = /youtube\.com|youtu\.be/i.test(cleanUrl)
      if (isYoutube) {
        editor.commands.setYoutubeVideo({ src: cleanUrl, width: 640, height: 360 })
      } else {
        editor
          .chain()
          .focus()
          .insertContent({
            type: "videoBlock",
            attrs: { src: cleanUrl, title: labelInput.trim() || "Embedded Video" },
          })
          .run()
      }
    } else if (panel === "audio") {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "audioBlock",
          attrs: { src: cleanUrl, title: labelInput.trim() || "Audio Clip" },
        })
        .run()
    }

    setPanel(null)
    setUrlInput("")
    setLabelInput("")
  }

  if (!editor) {
    return (
      <div className="min-h-[420px] rounded-xl border rule bg-[var(--bg)] p-6 flex items-center justify-center font-mono text-xs text-[var(--muted-custom)]">
        <Loader2 className="h-4 w-4 animate-spin mr-2 text-[var(--brass)]" />
        Initializing rich editorial workspace...
      </div>
    )
  }

  const btnClass = (active = false) =>
    `inline-flex h-8 min-w-8 items-center justify-center rounded px-2 text-xs transition-colors ${
      active
        ? "bg-[var(--brass)] text-black font-bold"
        : "text-[var(--ink)] hover:bg-[var(--surface-2)] hover:text-[var(--brass)]"
    }`

  return (
    <div className="overflow-hidden rounded-xl border rule bg-[var(--bg)]">
      {!readOnly && (
        <div className="border-b rule bg-[var(--surface)] px-3 py-2 space-y-2">
          <div className="flex flex-wrap items-center gap-1">
            {/* History */}
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className={`${btnClass()} disabled:opacity-35`}
              title="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className={`${btnClass()} disabled:opacity-35`}
              title="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>

            <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

            {/* Headings */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className={btnClass(editor.isActive("heading", { level: 1 }))}
              title="Heading 1 (# )"
            >
              <Heading1 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={btnClass(editor.isActive("heading", { level: 2 }))}
              title="Heading 2 (## )"
            >
              <Heading2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={btnClass(editor.isActive("heading", { level: 3 }))}
              title="Heading 3 (### )"
            >
              <Heading3 className="h-4 w-4" />
            </button>

            <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

            {/* Formatting */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={btnClass(editor.isActive("bold"))}
              title="Bold"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={btnClass(editor.isActive("italic"))}
              title="Italic"
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={btnClass(editor.isActive("underline"))}
              title="Underline"
            >
              <UnderlineIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={btnClass(editor.isActive("strike"))}
              title="Strikethrough"
            >
              <Strikethrough className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              className={btnClass(editor.isActive("code"))}
              title="Inline Code"
            >
              <Code className="h-3.5 w-3.5" />
            </button>

            <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

            {/* Alignment */}
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
              className={btnClass(editor.isActive({ textAlign: "left" }))}
              title="Align Left"
            >
              <AlignLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("center").run()}
              className={btnClass(editor.isActive({ textAlign: "center" }))}
              title="Align Center"
            >
              <AlignCenter className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
              className={btnClass(editor.isActive({ textAlign: "right" }))}
              title="Align Right"
            >
              <AlignRight className="h-3.5 w-3.5" />
            </button>

            <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

            {/* Lists & Blocks */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={btnClass(editor.isActive("bulletList"))}
              title="Bullet List"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={btnClass(editor.isActive("orderedList"))}
              title="Numbered List"
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={btnClass(editor.isActive("blockquote"))}
              title="Blockquote"
            >
              <Quote className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              className={btnClass(editor.isActive("codeBlock"))}
              title="Code Block"
            >
              <FileCode className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              className={btnClass()}
              title="Divider"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

            {/* Rich Media & Links */}
            <button
              type="button"
              onClick={() => openPanel("link")}
              className={`${btnClass(panel === "link" || editor.isActive("link"))} gap-1 font-mono`}
              title="Insert Link"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px]">Link</span>
            </button>
            {editor.isActive("link") && (
              <button
                type="button"
                onClick={() => editor.chain().focus().unsetLink().run()}
                className={btnClass()}
                title="Remove Link"
              >
                <Unlink className="h-3.5 w-3.5 text-red-400" />
              </button>
            )}
            <button
              type="button"
              onClick={() => openPanel("image")}
              className={`${btnClass(panel === "image")} gap-1 font-mono`}
              title="Insert Image (Upload or URL)"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px]">Image</span>
            </button>
            <button
              type="button"
              onClick={() => openPanel("video")}
              className={`${btnClass(panel === "video")} gap-1 font-mono`}
              title="Insert Video (Upload MP4 or YouTube URL)"
            >
              <Video className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px]">Video</span>
            </button>
            <button
              type="button"
              onClick={() => openPanel("audio")}
              className={`${btnClass(panel === "audio")} gap-1 font-mono`}
              title="Insert Audio (Upload MP3/WAV or URL)"
            >
              <Music className="h-3.5 w-3.5" />
              <span className="hidden sm:inline text-[11px]">Audio</span>
            </button>
          </div>

          {/* Interactive Media / Link Insertion Drawer */}
          {panel && (
            <div className="rounded-lg border border-[var(--brass)]/35 bg-[var(--bg)] p-3 font-mono text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-[var(--brass)] flex items-center gap-1.5">
                  {panel === "link" && <Link2 className="h-3.5 w-3.5" />}
                  {panel === "image" && <ImageIcon className="h-3.5 w-3.5" />}
                  {panel === "video" && <Video className="h-3.5 w-3.5" />}
                  {panel === "audio" && <Music className="h-3.5 w-3.5" />}
                  <span>
                    {panel === "link"
                      ? "Insert Hyperlink"
                      : panel === "image"
                      ? "Insert Image (Upload or URL)"
                      : panel === "video"
                      ? "Insert Video (Upload File or YouTube / MP4 URL)"
                      : "Insert Audio Track (Upload MP3/WAV or URL)"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setPanel(null)}
                  className="text-[var(--muted-custom)] hover:text-[var(--ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {uploadError && (
                <p className="rounded bg-red-500/10 border border-red-500/30 px-2.5 py-1.5 text-red-400">
                  {uploadError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={
                    panel === "link"
                      ? "https://example.com"
                      : panel === "image"
                      ? "Paste image URL (https://...)"
                      : panel === "video"
                      ? "Paste YouTube URL or direct .mp4 URL"
                      : "Paste direct .mp3 / .wav / .ogg URL"
                  }
                  className="rounded border rule bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                />
                <input
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder={
                    panel === "link"
                      ? "Optional link text"
                      : panel === "image"
                      ? "Optional image alt caption"
                      : panel === "video"
                      ? "Optional video title"
                      : "Audio track title (e.g. Episode 1)"
                  }
                  className="rounded border rule bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--brass)] outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleInsertUrl}
                  disabled={!urlInput.trim() || uploading}
                  className="rounded bg-[var(--brass)] px-3.5 py-1.5 text-xs font-bold text-black hover:opacity-90 disabled:opacity-50"
                >
                  Insert from URL
                </button>

                {panel !== "link" && (
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--brass)]/40 bg-[var(--brass)]/10 px-3.5 py-1.5 text-xs font-semibold text-[var(--brass)] hover:bg-[var(--brass)]/20">
                    {uploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Uploading {panel}...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload {panel} file</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept={
                        panel === "image"
                          ? "image/*"
                          : panel === "video"
                          ? "video/*"
                          : "audio/*"
                      }
                      disabled={uploading}
                      onChange={(e) => handleUploadAsset(e, panel)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <EditorContent editor={editor} />

      <style jsx global>{`
        .blog-prose h1 {
          font-size: 1.875rem;
          font-weight: 800;
          line-height: 1.2;
          margin: 1.25rem 0 0.75rem;
        }
        .blog-prose h2 {
          font-size: 1.45rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 1.15rem 0 0.6rem;
        }
        .blog-prose h3 {
          font-size: 1.18rem;
          font-weight: 700;
          margin: 1rem 0 0.5rem;
        }
        .blog-prose p {
          margin: 0.65rem 0;
        }
        .blog-prose ul {
          list-style-type: disc;
          padding-left: 1.5rem;
          margin: 0.65rem 0;
        }
        .blog-prose ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
          margin: 0.65rem 0;
        }
        .blog-prose blockquote {
          border-left: 3px solid var(--brass);
          padding-left: 1rem;
          margin: 1rem 0;
          color: var(--muted-custom);
          font-style: italic;
        }
        .blog-prose pre {
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid var(--rule);
          border-radius: 0.5rem;
          padding: 0.85rem 1rem;
          overflow-x: auto;
          font-family: monospace;
          font-size: 0.85rem;
          margin: 1rem 0;
        }
        .blog-prose code {
          background: rgba(180, 140, 60, 0.14);
          padding: 0.1rem 0.35rem;
          border-radius: 0.25rem;
          font-family: monospace;
          font-size: 0.85em;
        }
        .blog-prose pre code {
          background: transparent;
          padding: 0;
        }
        .blog-prose hr {
          border-color: var(--rule);
          margin: 1.5rem 0;
        }
        .blog-prose a {
          color: var(--brass);
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .blog-prose img {
          max-width: 100%;
          border-radius: 0.5rem;
          margin: 1.25rem auto;
          display: block;
        }
        .blog-prose iframe {
          width: 100%;
          aspect-ratio: 16 / 9;
          border-radius: 0.75rem;
          margin: 1.25rem 0;
        }
        .blog-prose .is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: var(--muted-custom);
          opacity: 0.6;
          pointer-events: none;
          height: 0;
        }
      `}</style>
    </div>
  )
}

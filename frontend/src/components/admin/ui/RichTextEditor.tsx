import { useEffect, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { mediaService } from '../../../services/content.service'

/**
 * Formatted text with only what a church notice needs: bold, italic, a small heading,
 * lists, links and photos. The server keeps the same set (backend/app/core/html.py).
 */
export default function RichTextEditor({ value, onChange, label, id }: {
  value: string; onChange: (html: string) => void; label: string; id?: string
}) {
  const { t } = useTranslation('admin')
  const fileInputId = useId()
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false,
        link: { openOnClick: false, autolink: true, protocols: ['http', 'https', 'mailto'] },
      }),
      Image,
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    editorProps: { attributes: { class: 'a-rich-content prose-church', 'aria-label': label, ...(id ? { id } : {}) } },
  })

  // Text filled in from outside (e.g. the other language) replaces what is shown.
  useEffect(() => {
    if (editor && value !== (editor.isEmpty ? '' : editor.getHTML())) editor.commands.setContent(value || '', { emitUpdate: false })
  }, [editor, value])

  async function addPhoto(file: File | undefined) {
    if (!file || !editor) return
    try {
      const res = await mediaService.upload(file)
      editor.chain().focus().setImage({ src: res.url }).run()
    } catch {
      window.alert(t('ui.rich.uploadError'))
    }
  }

  function addLink() {
    if (!editor) return
    const url = window.prompt(t('ui.rich.linkPrompt'), editor.getAttributes('link').href ?? 'https://')
    if (url === null) return
    if (url === '' || url === 'https://') editor.chain().focus().unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const tools: { key: string; label: string; active?: boolean; run: () => void }[] = [
    { key: 'bold', label: t('ui.rich.bold'), active: editor?.isActive('bold'), run: () => editor?.chain().focus().toggleBold().run() },
    { key: 'italic', label: t('ui.rich.italic'), active: editor?.isActive('italic'), run: () => editor?.chain().focus().toggleItalic().run() },
    { key: 'heading', label: t('ui.rich.heading'), active: editor?.isActive('heading', { level: 2 }), run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { key: 'list', label: t('ui.rich.list'), active: editor?.isActive('bulletList'), run: () => editor?.chain().focus().toggleBulletList().run() },
    { key: 'numbered', label: t('ui.rich.numbered'), active: editor?.isActive('orderedList'), run: () => editor?.chain().focus().toggleOrderedList().run() },
    { key: 'link', label: t('ui.rich.link'), active: editor?.isActive('link'), run: addLink },
    { key: 'photo', label: t('ui.rich.photo'), run: () => document.getElementById(fileInputId)?.click() },
  ]

  return (
    <div className="a-rich">
      <div className="a-rich-toolbar" role="toolbar" aria-label={label}>
        {tools.map((x) => (
          <button key={x.key} type="button" aria-label={x.label} aria-pressed={x.active ?? undefined}
            className={x.active ? 'on' : ''} onClick={x.run}>{x.label}</button>
        ))}
      </div>
      <input id={fileInputId} type="file" accept="image/jpeg,image/png,image/webp" className="a-hidden"
        onChange={(e) => { void addPhoto(e.target.files?.[0]); e.target.value = '' }} />
      <EditorContent editor={editor} />
    </div>
  )
}

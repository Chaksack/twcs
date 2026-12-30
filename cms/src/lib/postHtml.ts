import { convertLexicalToHTML, type HTMLConvertersFunction } from '@payloadcms/richtext-lexical/html'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { SerializedBlockNode } from '@payloadcms/richtext-lexical'

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const converters: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    pullQuote: ({ node }: { node: SerializedBlockNode<{ quote?: string; attribution?: string; blockType: string }> }) =>
      `<blockquote class="pull"><p>${esc(node.fields.quote)}</p>${
        node.fields.attribution ? `<cite>${esc(node.fields.attribution)}</cite>` : ''
      }</blockquote>`,
    stats: ({ node }: { node: SerializedBlockNode<{ items?: { value?: string; label?: string }[]; blockType: string }> }) =>
      `<div class="stats">${(node.fields.items ?? [])
        .map((i) => `<div><strong>${esc(i.value)}</strong><span>${esc(i.label)}</span></div>`)
        .join('')}</div>`,
  },
})

/** A post's Lexical body as HTML: text escaped, links sanitised, our two blocks rendered. */
export function postHtml(body: SerializedEditorState | null | undefined): string {
  if (!body?.root) return ''
  return convertLexicalToHTML({ data: body, converters, disableContainer: true })
}


type LexNode = { type?: string; relationTo?: string; value?: unknown; children?: LexNode[] }

/**
 * Field hooks see pictures in the body as bare media ids, which render as nothing.
 * Returns a copy of the body with those ids replaced by their media documents.
 */
export async function withMedia(
  body: SerializedEditorState | null | undefined,
  find: (ids: (number | string)[]) => Promise<{ id: number | string }[]>,
): Promise<SerializedEditorState | null | undefined> {
  if (!body?.root) return body
  const copy = structuredClone(body)
  const nodes: LexNode[] = []
  const walk = (n: LexNode) => {
    if (n.type === 'upload' && n.relationTo === 'media' && (typeof n.value === 'number' || typeof n.value === 'string')) nodes.push(n)
    n.children?.forEach(walk)
  }
  walk(copy.root as LexNode)
  if (!nodes.length) return copy
  const docs = await find([...new Set(nodes.map((n) => n.value as number | string))])
  const byId = new Map(docs.map((d) => [String(d.id), d]))
  for (const n of nodes) n.value = byId.get(String(n.value)) ?? n.value
  return copy
}

import PostalMime from 'postal-mime'
import type { Attachment } from '@maile/shared'

export interface ParseResult {
  htmlUrl: string | null
  textUrl: string | null
  attachments: Attachment[]
}

export async function parseAndStore(
  raw: ReadableStream,
  id: string,
  inbox: string,
  bucket: R2Bucket,
  r2PublicUrl: string,
): Promise<ParseResult> {
  const buffer = await new Response(raw).arrayBuffer()
  const parser = new PostalMime()
  const parsed = await parser.parse(buffer)

  await bucket.put(`emails/${inbox}/${id}.eml`, buffer, {
    httpMetadata: { contentType: 'message/rfc822' },
  })

  let htmlUrl: string | null = null
  let textUrl: string | null = null

  if (parsed.html) {
    await bucket.put(`emails/${inbox}/${id}.html`, parsed.html, {
      httpMetadata: { contentType: 'text/html; charset=utf-8' },
    })
    htmlUrl = `${r2PublicUrl}/emails/${inbox}/${id}.html`
  }

  if (parsed.text) {
    await bucket.put(`emails/${inbox}/${id}.txt`, parsed.text, {
      httpMetadata: { contentType: 'text/plain; charset=utf-8' },
    })
    textUrl = `${r2PublicUrl}/emails/${inbox}/${id}.txt`
  }

  return {
    htmlUrl,
    textUrl,
    attachments: (parsed.attachments ?? []).map((a) => ({
      filename: a.filename ?? 'attachment',
      mimeType: a.mimeType,
      size: typeof a.content === 'string' ? a.content.length : (a.content as ArrayBuffer).byteLength,
    })),
  }
}

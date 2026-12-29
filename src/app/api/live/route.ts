import { draftMode } from 'next/headers'
import { client } from '@/sanity/lib/client'
import { readToken } from '@/sanity/lib/token'

// Relays "content changed" to editors in Draft Mode. The token never leaves the server.
export async function GET(request: Request) {
  const { isEnabled } = await draftMode()
  if (!isEnabled || !readToken) {
    return new Response('Draft Mode is not enabled', { status: 401 })
  }
  const live = client.withConfig({ token: readToken })
  const encoder = new TextEncoder()
  let closed = false

  const stream = new ReadableStream({
    start(controller) {
      const subscription = live.live.events({ includeDrafts: true }).subscribe({
        next: (event) => {
          if (event.type === 'message' || event.type === 'restart' || event.type === 'reconnect') {
            controller.enqueue(encoder.encode('data: change\n\n'))
          }
        },
        error: (error) => {
          console.error(error)
          close()
        },
      })
      function close() {
        if (closed) return
        closed = true
        subscription.unsubscribe()
        controller.close()
      }
      request.signal.addEventListener('abort', close)
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive' },
  })
}

// Scripting on iPhone. No listener, printer discovery or cloud print service.
// The only native request is ESC/POS raster output from our main app window.
import { Script, Dialog, WebViewController } from "scripting"
import { createConnection } from "node:net"
import { Buffer } from "node:buffer"

const app = "https://dellviktoriapro.github.io/qr-menu/app/"
type PrintPage = { width: number, data: string }
type PrintRequest = { host: string, port: number, pages: PrintPage[] }
type State = "sent" | "failed" | "uncertain"

function allowed(url?: string | null) {
  return typeof url === "string" && url.split(/[?#]/)[0] === app
}

function localPrinter(host: string) {
  if (typeof host !== "string" || !/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false
  const octets = host.split(".").map(Number)
  const [a, b, , d] = octets
  return octets.join(".") === host && octets.every(v => v <= 255) && d > 0 && d < 255 &&
    (a === 10 || a === 192 && b === 168 || a === 172 && b >= 16 && b <= 31)
}

// The web page can supply pixels only. Initialize, feed and cut locally.
function raster(pages: PrintPage[]) {
  if (!Array.isArray(pages) || !pages.length || pages.length > 100) throw Error("INVALID_PAGES")
  const parts: Uint8Array[] = []
  let total = 0
  for (const {width, data} of pages) {
    if ((width !== 48 && width !== 72) || typeof data !== "string" || data.length > 2800000)
      throw Error("INVALID_RASTER")
    const bits = Buffer.from(data, "base64")
    const h = bits.length / width
    total += bits.length
    if (!Number.isInteger(h) || h < 1 || h > 16000 || total > 2097152 || bits.toString("base64") !== data)
      throw Error("INVALID_BITMAP")
    parts.push(Uint8Array.of(27,64,29,118,48,0,width,0,h & 255,h >> 8), bits, Uint8Array.of(10,10,10,29,86,0))
  }
  return Buffer.concat(parts)
}

function transmit({host, port, pages}: PrintRequest): Promise<State> {
  if (!localPrinter(host) || port !== 9100) return Promise.resolve("failed")
  const data = raster(pages)
  return new Promise(resolve => {
    const socket = createConnection({host, port, noDelay:true})
    let writing = false, finished = false, offset = 0
    const deadline = setTimeout(() => finish(false), 20000)
    function finish(ok: boolean) {
      if (finished) return
      finished = true
      clearTimeout(deadline)
      socket.destroy()
      resolve(ok ? "sent" : writing ? "uncertain" : "failed")
    }
    // Stay below the runtime's 1 MiB socket queue, including long split bills.
    function next(error?: Error | null) {
      if (finished) return
      if (error) return finish(false)
      try {
        if (offset === data.length) {
          socket.end()
          return
        }
        const chunk = data.subarray(offset, offset + 32768)
        offset += chunk.length
        writing = true
        socket.write(chunk, next)
      } catch { finish(false) }
    }
    socket.once("error", () => finish(false))
    socket.once("close", () => finish(false))
    socket.once("finish", () => finish(true))
    socket.once("connect", () => next())
  })
}

async function run() {
  const view = new WebViewController({ephemeral:true})
  const busy = new Set<string>()
  try {
    view.shouldAllowRequest = async request => allowed(request.url)
    await view.addScriptMessageHandler<PrintRequest>("cafeThermalV1", async (job, info) => {
      const frame = info?.frame
      if (!frame?.isMainFrame || !allowed(frame.url) || !allowed(view.url) ||
          !job || !localPrinter(job.host) || job.port !== 9100 || busy.has(job.host))
        return {state:"failed"}
      busy.add(job.host)
      try {
        return {state:await transmit(job)}
      } catch {
        return {state:"failed"}
      } finally {
        busy.delete(job.host)
      }
    }, {includeFrameInfo:true})
    if (await view.loadURL(app) === false) throw Error("LOAD_FAILED")
    await view.present({fullscreen:true, navigationTitle:"Заказы"})
  } catch {
    await Dialog.alert({title:"Печать с iPhone",message:"Не удалось открыть кабинет. Проверьте интернет и обновите Scripting в App Store."})
  } finally {
    view.dispose()
    Script.exit()
  }
}

run()

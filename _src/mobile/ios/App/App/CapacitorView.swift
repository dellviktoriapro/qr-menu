import SwiftUI
import Capacitor
import Network

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        PrinterController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

final class PrinterController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(CafePrinter())
    }
}

@objc(CafePrinter)
public final class CafePrinter: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CafePrinter"
    public let jsName = "CafePrinter"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "send", returnType: CAPPluginReturnPromise)]
    private let queue = DispatchQueue(label: "restaurant.receipts")

    private func lanAddress(_ string: String) -> IPv4Address? {
        let octets = string.split(separator: ".", omittingEmptySubsequences: false)
        let parts = octets.compactMap { UInt8($0) }
        guard octets.count == 4, parts.count == 4,
              parts.map({ String($0) }).joined(separator: ".") == string,
              parts[0] == 10 || (parts[0] == 192 && parts[1] == 168) ||
              (parts[0] == 172 && (16...31).contains(parts[1])) else { return nil }
        return IPv4Address(string)
    }

    // Build all commands here. The web layer can supply only raster pixels.
    private func packet(_ pages: [JSObject]) -> Data? {
        guard (1...100).contains(pages.count) else { return nil }
        var result = Data()
        for page in pages {
            guard let width = page["width"] as? Int, width == 48 || width == 72,
                  let data = page["data"] as? String, data.utf8.count <= 2800000,
                  let bits = Data(base64Encoded: data), bits.count % width == 0,
                  (1...16000).contains(bits.count/width), result.count + bits.count <= 2100000 else { return nil }
            let height = bits.count/width
            result.append(contentsOf: [27,64,29,118,48,0,UInt8(width),0,UInt8(height & 255),UInt8(height >> 8)])
            result.append(bits)
            result.append(contentsOf: [10,10,10,29,86,0])
        }
        return result
    }

    @objc func send(_ call: CAPPluginCall) {
        guard let host = call.getString("host"), let address = lanAddress(host),
              let port = call.getInt("port"), let raw = UInt16(exactly: port), raw >= 1024,
              let target = NWEndpoint.Port(rawValue: raw),
              let pages = call.getArray("pages", JSObject.self), let bytes = packet(pages) else {
            call.resolve(["state":"failed"])
            return
        }
        let connection = NWConnection(host: .ipv4(address), port: target, using: .tcp)
        var started = false
        var finished = false
        func finish(_ state: String) {
            guard !finished else { return }
            finished = true
            connection.stateUpdateHandler = nil
            connection.cancel()
            call.resolve(["state":state])
        }
        connection.stateUpdateHandler = { state in
            switch state {
            case .ready:
                guard !started, !finished else { return }
                started = true
                connection.send(content: bytes, completion: .contentProcessed { error in
                    finish(error == nil ? "sent" : "uncertain")
                })
            case .failed, .cancelled:
                finish(started ? "uncertain" : "failed")
            default: break
            }
        }
        connection.start(queue: queue)
        queue.asyncAfter(deadline: .now() + 20) { finish(started ? "uncertain" : "failed") }
    }
}

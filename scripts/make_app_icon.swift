import AppKit
import Foundation

guard CommandLine.arguments.count >= 3 else {
    fputs("usage: make_app_icon.swift <source.svg> <output.iconset>\n", stderr)
    exit(2)
}

let sourcePath = CommandLine.arguments[1]
let outputPath = CommandLine.arguments[2]

guard let image = NSImage(contentsOfFile: sourcePath) else {
    fputs("cannot load \(sourcePath)\n", stderr)
    exit(1)
}

let fileManager = FileManager.default
try? fileManager.createDirectory(
    atPath: outputPath,
    withIntermediateDirectories: true
)

let variants: [(name: String, pixels: Int)] = [
    ("icon_16x16.png", 16),
    ("icon_16x16@2x.png", 32),
    ("icon_32x32.png", 32),
    ("icon_32x32@2x.png", 64),
    ("icon_128x128.png", 128),
    ("icon_128x128@2x.png", 256),
    ("icon_256x256.png", 256),
    ("icon_256x256@2x.png", 512),
    ("icon_512x512.png", 512),
    ("icon_512x512@2x.png", 1024),
]

for variant in variants {
    guard let representation = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: variant.pixels,
        pixelsHigh: variant.pixels,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else {
        fputs("cannot create bitmap for \(variant.name)\n", stderr)
        exit(1)
    }

    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: representation)
    NSColor.clear.setFill()
    NSRect(
        x: 0,
        y: 0,
        width: variant.pixels,
        height: variant.pixels
    ).fill()
    image.draw(
        in: NSRect(
            x: 0,
            y: 0,
            width: variant.pixels,
            height: variant.pixels
        ),
        from: .zero,
        operation: .sourceOver,
        fraction: 1.0
    )
    NSGraphicsContext.restoreGraphicsState()

    guard let png = representation.representation(
        using: .png,
        properties: [:]
    ) else {
        fputs("cannot encode \(variant.name)\n", stderr)
        exit(1)
    }
    try png.write(to: URL(fileURLWithPath: outputPath).appendingPathComponent(variant.name))
}

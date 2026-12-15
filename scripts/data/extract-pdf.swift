import Foundation
import PDFKit

for path in CommandLine.arguments.dropFirst() {
    let url = URL(fileURLWithPath: path)

    guard let document = PDFDocument(url: url) else {
        print("Failed to open: \(path)")
        exit(1)
    }

    var pages: [String] = []

    for index in 0..<document.pageCount {
        let content = document.page(at: index)?.string ?? ""
        pages.append(
            "--- PDF PAGE \(index + 1) ---\n\(content)"
        )
    }

    let output = url
        .deletingPathExtension()
        .appendingPathExtension("txt")

    try pages.joined(separator: "\n\n")
        .write(to: output, atomically: true, encoding: .utf8)

    print("Extracted \(document.pageCount) pages: \(output.lastPathComponent)")
}

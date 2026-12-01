// Usage: segment <video> <outDir> <startSec> <durSec> [width=720]
// Writes base_%04d.jpg (frames), cut_%04d.png (person cutout with alpha) and meta.json (faces + hands) using Apple Vision.
import Foundation
import AVFoundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins

let a = CommandLine.arguments
guard a.count >= 5 else { print("usage: segment video outDir start dur [width]"); exit(1) }
let url = URL(fileURLWithPath: a[1]); let out = URL(fileURLWithPath: a[2])
let start = Double(a[3])!, dur = Double(a[4])!
let outW = a.count > 5 ? Double(a[5])! : 720
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

let asset = AVURLAsset(url: url)
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
let fps = 30.0
let n = Int(dur * fps)
let ctx = CIContext()
let cs = CGColorSpace(name: CGColorSpace.sRGB)!
var faces: [Any] = []; var hands: [Any] = []; var tops: [Any] = []
var W = 0.0, H = 0.0

for i in 0..<n {
  let t = CMTime(seconds: start + Double(i) / fps, preferredTimescale: 600)
  guard let cg = try? gen.copyCGImage(at: t, actualTime: nil) else { print("frame \(i) failed"); faces.append(NSNull()); hands.append([]); continue }
  let scale = outW / Double(cg.width)
  var ci = CIImage(cgImage: cg).transformed(by: CGAffineTransform(scaleX: scale, y: scale))
  ci = ci.cropped(to: ci.extent)
  W = ci.extent.width; H = ci.extent.height
  let small = ctx.createCGImage(ci, from: ci.extent)!
  let seg = VNGeneratePersonSegmentationRequest()
  seg.qualityLevel = .accurate; seg.outputPixelFormat = kCVPixelFormatType_OneComponent8
  let face = VNDetectFaceRectanglesRequest()
  let hand = VNDetectHumanHandPoseRequest(); hand.maximumHandCount = 2
  try VNImageRequestHandler(cgImage: small, options: [:]).perform([seg, face, hand])
  // matte -> cutout
  var topY: Any = NSNull()
  if let m = seg.results?.first?.pixelBuffer {
    // head top = first row (central columns) where the person matte is solid
    CVPixelBufferLockBaseAddress(m, .readOnly)
    let mw = CVPixelBufferGetWidth(m), mh = CVPixelBufferGetHeight(m), bpr = CVPixelBufferGetBytesPerRow(m)
    if let base = CVPixelBufferGetBaseAddress(m)?.assumingMemoryBound(to: UInt8.self) {
      outer: for y in 0..<mh { for x in Int(Double(mw) * 0.3)..<Int(Double(mw) * 0.7) where base[y * bpr + x] > 128 { topY = Double(y) / Double(mh) * H; break outer } }
    }
    CVPixelBufferUnlockBaseAddress(m, .readOnly)
    var mask = CIImage(cvPixelBuffer: m)
    mask = mask.transformed(by: CGAffineTransform(scaleX: W / mask.extent.width, y: H / mask.extent.height))
    let f = CIFilter.blendWithMask()
    f.inputImage = CIImage(cgImage: small); f.backgroundImage = CIImage(color: .clear).cropped(to: ci.extent); f.maskImage = mask
    let name = String(format: "cut_%04d.png", i + 1)
    try ctx.writePNGRepresentation(of: f.outputImage!, to: out.appendingPathComponent(name), format: .RGBA8, colorSpace: cs)
  }
  let jn = String(format: "base_%04d.jpg", i + 1)
  try ctx.writeJPEGRepresentation(of: CIImage(cgImage: small), to: out.appendingPathComponent(jn), colorSpace: cs, options: [CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String): 0.9])
  if let fr = face.results?.max(by: { $0.boundingBox.width < $1.boundingBox.width }) {
    let b = fr.boundingBox
    faces.append(["x": b.minX * W, "y": (1 - b.maxY) * H, "w": b.width * W, "h": b.height * H])
  } else { faces.append(NSNull()) }
  tops.append(topY)
  var hs: [[String: Any]] = []
  for h in hand.results ?? [] {
    var pts: [String: Any] = [:]
    for (k, p) in (try? h.recognizedPoints(.all)) ?? [:] where p.confidence > 0.3 {
      pts[k.rawValue.rawValue] = [p.location.x * W, (1 - p.location.y) * H]
    }
    hs.append(pts)
  }
  hands.append(hs)
  if i % 30 == 0 { print("\(i)/\(n)") }
}
let meta: [String: Any] = ["w": W, "h": H, "fps": fps, "frames": n, "start": start, "faces": faces, "tops": tops, "hands": hands]
try JSONSerialization.data(withJSONObject: meta).write(to: out.appendingPathComponent("meta.json"))
print("done")

// ย่อวิดีโอสำหรับเว็บ: swift shrink.swift <in> <out.mp4> [width=640] [videoKbps=900] [fps=30]
import AVFoundation

let args = CommandLine.arguments
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let targetW = args.count > 3 ? Double(args[3])! : 640
let kbps = args.count > 4 ? Int(args[4])! : 900
let fps = args.count > 5 ? Double(args[5])! : 30
try? FileManager.default.removeItem(at: outURL)

let sem = DispatchSemaphore(value: 0)
Task {
  do {
    let asset = AVURLAsset(url: inURL)
    let vTrack = try await asset.loadTracks(withMediaType: .video).first!
    let aTrack = try await asset.loadTracks(withMediaType: .audio).first
    let (natural, transform) = try await vTrack.load(.naturalSize, .preferredTransform)
    let rect = CGRect(origin: .zero, size: natural).applying(transform)
    let srcW = abs(rect.width), srcH = abs(rect.height)
    let w = Int(targetW) / 2 * 2
    let h = Int((targetW * srcH / srcW).rounded()) / 2 * 2

    let reader = try AVAssetReader(asset: asset)
    let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
    writer.shouldOptimizeForNetworkUse = true // faststart

    let vOut = AVAssetReaderTrackOutput(track: vTrack, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
    reader.add(vOut)
    let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
      AVVideoCodecKey: AVVideoCodecType.h264,
      AVVideoWidthKey: w, AVVideoHeightKey: h,
      AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
      AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: kbps * 1000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoExpectedSourceFrameRateKey: fps,
        AVVideoMaxKeyFrameIntervalKey: Int(fps * 2),
      ],
    ])
    vIn.transform = transform
    vIn.expectsMediaDataInRealTime = false
    writer.add(vIn)

    var aOut: AVAssetReaderTrackOutput?
    var aIn: AVAssetWriterInput?
    if let aTrack {
      let o = AVAssetReaderTrackOutput(track: aTrack, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
      reader.add(o)
      let i = AVAssetWriterInput(mediaType: .audio, outputSettings: [
        AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2, AVSampleRateKey: 44100, AVEncoderBitRateKey: 96000,
      ])
      writer.add(i)
      aOut = o; aIn = i
    }

    reader.startReading()
    writer.startWriting()
    writer.startSession(atSourceTime: .zero)

    let group = DispatchGroup()
    let q1 = DispatchQueue(label: "v"), q2 = DispatchQueue(label: "a")
    group.enter()
    var nextT = -1.0
    vIn.requestMediaDataWhenReady(on: q1) {
      while vIn.isReadyForMoreMediaData {
        guard let sb = vOut.copyNextSampleBuffer() else { vIn.markAsFinished(); group.leave(); return }
        let t = CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sb))
        if t + 0.001 >= nextT { // ลดเฟรมเหลือ fps ที่กำหนด
          vIn.append(sb)
          nextT = (nextT < 0 ? t : nextT) + 1 / fps
        }
      }
    }
    if let aOut, let aIn {
      group.enter()
      aIn.requestMediaDataWhenReady(on: q2) {
        while aIn.isReadyForMoreMediaData {
          guard let sb = aOut.copyNextSampleBuffer() else { aIn.markAsFinished(); group.leave(); return }
          aIn.append(sb)
        }
      }
    }
    group.wait()
    await writer.finishWriting()
    if writer.status != .completed { print("failed", writer.error ?? "", reader.error ?? "") }
    else { print("ok \(w)x\(h)") }
  } catch { print("error", error) }
  sem.signal()
}
sem.wait()

// แยกเฉพาะเสียงจากคลิปเป็น .m4a (AAC) สำหรับเว็บ
// swift scripts/extract-audio.swift <in.mov|mp4> <out.m4a> [kbps=96]
import AVFoundation

let args = CommandLine.arguments
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let kbps = args.count > 3 ? Int(args[3])! : 96
try? FileManager.default.removeItem(at: outURL)

let sem = DispatchSemaphore(value: 0)
Task {
  do {
    let asset = AVURLAsset(url: inURL)
    guard let track = try await asset.loadTracks(withMediaType: .audio).first else {
      print("no audio track"); sem.signal(); return
    }
    let reader = try AVAssetReader(asset: asset)
    let out = AVAssetReaderTrackOutput(track: track, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
    reader.add(out)

    let writer = try AVAssetWriter(outputURL: outURL, fileType: .m4a)
    writer.shouldOptimizeForNetworkUse = true // ข้อมูลหัวไฟล์อยู่ด้านหน้า เล่นได้ทันที
    let input = AVAssetWriterInput(mediaType: .audio, outputSettings: [
      AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2, AVSampleRateKey: 44100, AVEncoderBitRateKey: kbps * 1000,
    ])
    input.expectsMediaDataInRealTime = false
    writer.add(input)

    reader.startReading()
    writer.startWriting()
    writer.startSession(atSourceTime: .zero)
    let done = DispatchSemaphore(value: 0)
    input.requestMediaDataWhenReady(on: DispatchQueue(label: "a")) {
      while input.isReadyForMoreMediaData {
        guard let sb = out.copyNextSampleBuffer() else { input.markAsFinished(); done.signal(); return }
        input.append(sb)
      }
    }
    done.wait()
    await writer.finishWriting()
    print(writer.status == .completed ? "ok" : "failed \(String(describing: writer.error))")
  } catch { print("error", error) }
  sem.signal()
}
sem.wait()

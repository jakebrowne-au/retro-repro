import VideoToolbox
import CoreMedia
import CoreVideo
import CoreImage
import AppKit
@available(macOS 26.0, *)
func run() async throws {
 let a = CommandLine.arguments
 let ctx = CIContext(options:[.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!, .outputColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])
 let img = CIImage(contentsOf: URL(fileURLWithPath:a[1]))!
 let w = Int(img.extent.width), h = Int(img.extent.height)
 let cfg = VTLowLatencySuperResolutionScalerConfiguration(frameWidth:w,frameHeight:h,scaleFactor:2)
 func buf(_ attrs:[String:any Sendable],_ w:Int,_ h:Int)->CVPixelBuffer { var d = attrs as [String:Any]; d[kCVPixelBufferWidthKey as String]=w; d[kCVPixelBufferHeightKey as String]=h
  if let f = d[kCVPixelBufferPixelFormatTypeKey as String] as? [OSType] { d[kCVPixelBufferPixelFormatTypeKey as String]=f[0] }
  let fmt = (d[kCVPixelBufferPixelFormatTypeKey as String] as? NSNumber)?.uint32Value ?? kCVPixelFormatType_420YpCbCr8BiPlanarFullRange
  var b:CVPixelBuffer?; CVPixelBufferCreate(nil,w,h,fmt,d as CFDictionary,&b)
  for (k,v) in [(kCVImageBufferYCbCrMatrixKey,kCVImageBufferYCbCrMatrix_ITU_R_709_2),(kCVImageBufferColorPrimariesKey,kCVImageBufferColorPrimaries_ITU_R_709_2),(kCVImageBufferTransferFunctionKey,kCVImageBufferTransferFunction_sRGB)] { CVBufferSetAttachment(b!,k,v,.shouldPropagate) }
  return b! }
 let s = buf(cfg.sourcePixelBufferAttributes,w,h), d = buf(cfg.destinationPixelBufferAttributes,w*2,h*2)
 ctx.render(img,to:s)
 let p = VTFrameProcessor(); try p.startSession(configuration:cfg)
 let par = VTLowLatencySuperResolutionScalerParameters(sourceFrame:VTFrameProcessorFrame(buffer:s,presentationTimeStamp:.zero)!,destinationFrame:VTFrameProcessorFrame(buffer:d,presentationTimeStamp:.zero)!)
 try await p.process(parameters:par); p.endSession()
 for (k,v) in [(kCVImageBufferYCbCrMatrixKey,kCVImageBufferYCbCrMatrix_ITU_R_709_2),(kCVImageBufferColorPrimariesKey,kCVImageBufferColorPrimaries_ITU_R_709_2),(kCVImageBufferTransferFunctionKey,kCVImageBufferTransferFunction_sRGB)] { CVBufferSetAttachment(d,k,v,.shouldPropagate) }
 try ctx.writePNGRepresentation(of:CIImage(cvPixelBuffer:d),to:URL(fileURLWithPath:a[2]),format:.RGBA8,colorSpace:CGColorSpace(name: CGColorSpace.sRGB)!)
 print("ok",w*2,h*2)
}
if #available(macOS 26.0, *) { try await run() }

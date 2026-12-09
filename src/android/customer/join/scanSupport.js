// Can this browser scan a QR code with the camera? 'ok' | 'unsupported' | 'frame'
export function scannerSupport() {
  if (typeof window === 'undefined') return 'unsupported'
  const hasCamera = !!navigator.mediaDevices?.getUserMedia
  if (!hasCamera || !('BarcodeDetector' in window)) return 'unsupported'
  try {
    // Inside an iframe that wasn't allowed the camera (permissions policy), getUserMedia can't work.
    const policy = document.permissionsPolicy ?? document.featurePolicy
    if (window.self !== window.top && policy?.allowsFeature && !policy.allowsFeature('camera')) return 'frame'
  } catch {
    /* cross-origin parent — just try */
  }
  return 'ok'
}

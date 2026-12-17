import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

// Dark on white in both themes, so every phone camera can read it
export default function Qr({ url, label, className }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'L', color: { dark: '#16363d', light: '#ffffff' } }).then((s) => live && setSvg(s))
    return () => {
      live = false
    }
  }, [url])
  return <div role="img" aria-label={label} className={`shrink-0 bg-white ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />
}

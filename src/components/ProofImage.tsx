import { useEffect, useState } from 'react'
import { readImage } from '../store/images'

export function ProofImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState<{ ref: string; url?: string }>()
  useEffect(() => {
    if (!src.startsWith('idb:')) return
    let live = true
    readImage(src).then(url => {
      if (live) setLoaded({ ref: src, url })
    }, () => { if (live) setLoaded({ ref: src }) })
    return () => { live = false }
  }, [src])
  if (src.startsWith('idb:') && loaded?.ref !== src) return <span role="status">Loading image…</span>
  const url = src.startsWith('idb:') ? loaded?.url : src
  return url ? <img className={className} src={url} alt={alt} /> : <span>{alt} · Image unavailable</span>
}

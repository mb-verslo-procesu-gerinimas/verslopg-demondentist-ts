import createImageUrlBuilder from '@sanity/image-url'
import type { Image } from 'sanity'

import { dataset, projectId } from '@/sanity/env'

const imageBuilder = createImageUrlBuilder({ projectId, dataset })

export function urlFor(source: Image) {
  return imageBuilder.image(source)
}

// Keeps an image's own shape (after any crop set in Studio) instead of forcing one.
// Sanity asset ids carry the original size, e.g. "image-abc123-650x433-jpg".
export function fitImage(source: Image, maxWidth: number) {
  const [, w, h] = /-(\d+)x(\d+)-\w+$/.exec(source.asset?._ref ?? '') ?? []
  const crop = source.crop
  const naturalWidth =
    Number(w || maxWidth) * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))
  const naturalHeight =
    Number(h || maxWidth) * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))
  const width = Math.round(Math.min(maxWidth, naturalWidth))
  const height = Math.round((width * naturalHeight) / naturalWidth)

  return { src: urlFor(source).width(width).url(), width, height }
}

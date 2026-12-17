// Static 2026 archive: urlFor() builds the same URL as before, then points it at
// the copy served from this site (see sanity-local.mjs). No Sanity client here,
// so the browser never talks to Sanity.
import imageUrlBuilder from '@sanity/image-url'
import { localizeSanityUrl } from './sanity-local.mjs'

const builder = imageUrlBuilder({ projectId: 'o2y1bt2g', dataset: 'summit' })

// Wrap the builder so every chain (.width(600).height(600)...) still works and
// .url() / toString() return the local URL.
function localize(imageBuilder) {
  return new Proxy(imageBuilder, {
    get(target, prop) {
      if (prop === 'url' || prop === 'toString') {
        return () => localizeSanityUrl(target.url())
      }
      const value = target[prop]
      if (typeof value !== 'function') return value
      return (...args) => {
        const result = value.apply(target, args)
        return result && typeof result.url === 'function' ? localize(result) : result
      }
    },
  })
}

export function urlFor(source) {
  return localize(builder.image(source))
}

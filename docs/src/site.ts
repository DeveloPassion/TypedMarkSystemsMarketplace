// The address of the site. GitHub Pages serves a project site under the name
// of its repository; a custom domain changes these two values only.
export const ORIGIN = 'https://developassion.github.io'
export const BASE = '/TypedMarkSystemsMarketplace'
export const REPOSITORY = 'https://github.com/DeveloPassion/TypedMarkSystemsMarketplace'

/**
 * `false` until the official launch: every page asks search engines to stay away
 * (https://github.com/DeveloPassion/TypedMarkSystemsMarketplace/issues/6).
 */
export const INDEXABLE: boolean = false

/** The address of a page or a file of the site: `to('/combine/')`. */
export const to = (path: string): string => `${BASE}${path}`

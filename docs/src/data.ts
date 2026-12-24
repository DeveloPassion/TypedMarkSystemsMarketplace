import raw from '../.generated/systems.json'
import together from '../.generated/combine.json'
import type { SystemPage } from './lib/systems.ts'

export const SYSTEMS = raw as unknown as readonly SystemPage[]
/** The systems that the Combine page starts with: the build composed them. */
export const TOGETHER: readonly SystemPage[] = SYSTEMS.filter(({ slug }) => (together as readonly string[]).includes(slug))
export const systemPath = (slug: string): string => `/systems/${slug}/`

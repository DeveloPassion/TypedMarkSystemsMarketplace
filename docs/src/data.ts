import raw from '../.generated/systems.json'
import type { SystemPage } from './lib/systems.ts'

export const SYSTEMS = raw as unknown as readonly SystemPage[]
export const systemPath = (slug: string): string => `/systems/${slug}/`

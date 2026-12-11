// Vietnamese strings, keyed by the English text in the code. One file per area, so each can be edited on its own.
import shell from './shell'
import launch from './launch'
import projects from './projects'
import settings from './settings'

export const VI: Record<string, string> = { ...shell, ...launch, ...projects, ...settings }

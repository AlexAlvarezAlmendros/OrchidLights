import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** The tutorials: task by task, written for the site. */
const tutoriales = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/tutoriales' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
    duration: z.string(),
    level: z.enum(['Básico', 'Intermedio', 'Avanzado']),
    /** Chapters of the manual the tutorial relies on, by file name. */
    manual: z.array(z.string()).default([]),
    cover: z.string().optional(),
  }),
})

/** The user manual, read where it lives: docs/manual in the repository. The
 *  site renders the very files GitHub shows, so the two never drift. */
const manual = defineCollection({
  loader: glob({ pattern: '[0-9][0-9]-*.md', base: '../docs/manual' }),
})

/** The legal pages: who runs the site, what it does with data, and the
 *  licences and credits of the software and of the site itself. */
const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
    /** The day the page last changed in substance, as YYYY-MM-DD. */
    updated: z.string(),
  }),
})

export const collections = { tutoriales, manual, legal }

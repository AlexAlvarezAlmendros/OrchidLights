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
    /** The title a search result shows, when it should say more than the
     *  heading (without « · OrchidLights», which the page adds). */
    seoTitle: z.string().optional(),
  }),
})

/** The tutorials in English: each one translates a Spanish tutorial and
 *  names it in `es`, which is how the two pages find each other. */
const tutorials = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/tutorials' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    order: z.number(),
    duration: z.string(),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    manual: z.array(z.string()).default([]),
    cover: z.string().optional(),
    /** The Spanish tutorial this one translates, by its slug. */
    es: z.string(),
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

export const collections = { tutoriales, tutorials, manual, legal }

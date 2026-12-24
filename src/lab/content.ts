// Loads the same content the real pages show, so a study can only change how it looks.
import { getCollection, getEntry, render } from 'astro:content';
import readingTime from 'reading-time';
import { projects } from '../data/projects';
import { pickBackdrop } from '../utils/backdrops';
import { studyOf } from '../utils/lab';

const newest = <T extends { data: { date: Date; draft?: boolean } }>(items: T[]) =>
  items.filter((i) => !i.data.draft).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');
export const monthYear = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Drops the script from "Sangam (संगम)", as ProjectCard does. */
export const plainTitle = (p: { title: string; script?: string }) =>
  p.script ? p.title.replace(/\s*\([^)]*\)\s*/g, ' ').trim() : p.title;

export function platformOf(url: string): string {
  if (url.includes('huggingface.co')) return 'HF';
  if (url.includes('devpost.com')) return 'Devpost';
  return '';
}

export async function homeContent() {
  const posts = newest(await getCollection('blog'));
  const reads = newest(await getCollection('reads'));
  return {
    latest: { ...posts[0], minutes: readingTime(posts[0].body ?? '').text },
    writing: posts.slice(1, 5),
    totalPosts: posts.length,
    reads: reads.slice(0, 3),
    totalReads: reads.length,
    projects: projects.slice(0, 4),
    totalProjects: projects.length,
  };
}

export async function postContent() {
  const posts = newest(await getCollection('blog'));
  const id = studyOf('/lab/post/')!.split('/')[2];
  const i = posts.findIndex((p) => p.id === id);
  const post = posts[i];
  const { Content, headings } = await render(post);
  return {
    post,
    Content,
    sections: headings.filter((h) => h.depth === 2),
    minutes: readingTime(post.body ?? '').text,
    newer: posts[i - 1],
    older: posts[i + 1],
  };
}

export async function readContent() {
  const entry = (await getEntry('reads', studyOf('/lab/reads/')!.replace(/^\/reads\/|\/$/g, '')))!;
  const { Content } = await render(entry);
  return { entry, Content, domain: domainOf(entry.data.url), print: pickBackdrop(entry.data.title) };
}

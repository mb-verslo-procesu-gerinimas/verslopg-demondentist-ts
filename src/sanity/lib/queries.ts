import { type PortableTextBlock } from '@portabletext/react'
import { type Image } from 'sanity'
import { groq } from 'next-sanity'

import { client } from '@/sanity/lib/client'
import { isValidSlug } from '@/sanity/lib/slug'

export type Post = {
  _id: string
  title: string
  slug: string
  excerpt?: string
  mainImage?: Image
  publishedAt: string
  body?: PortableTextBlock[]
}

const postsQuery = groq`*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
  _id, title, "slug": slug.current, excerpt, mainImage, publishedAt
}`

const postBySlugQuery = groq`*[_type == "post" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, excerpt, mainImage, publishedAt, body
}`

export type Reel = {
  _id: string
  url: string
  publishedAt: string
}

const reelsQuery = groq`*[_type == "reel" && defined(url)] | order(publishedAt desc){
  _id, url, publishedAt
}`

export async function getAllReels(): Promise<Reel[]> {
  try {
    return await client.fetch(reelsQuery)
  } catch {
    return []
  }
}

export async function getAllPosts(): Promise<Post[]> {
  try {
    const posts: Post[] = await client.fetch(postsQuery)
    // Articles are looked up by slug only, so a malformed one is skipped rather than breaking the build.
    return posts.filter((post) => isValidSlug(post.slug))
  } catch {
    // Sanity project isn't configured yet, or the request failed; show an empty list instead of crashing.
    return []
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    return await client.fetch(postBySlugQuery, { slug })
  } catch {
    return null
  }
}

export type Veikla = {
  _id: string
  title: string
  slug: string
  description?: string
  mainImage?: Image
  publishedAt: string
  body?: PortableTextBlock[]
  link?: string
}

export type AboutMeContent = {
  title?: string
  role?: string
  body?: PortableTextBlock[]
  image?: Image
}

// Items created before subpages existed have no slug, so they use their _id in the URL.
const veiklaQuery = groq`*[_type == "veikla"] | order(coalesce(publishedAt, _createdAt) desc){
  _id, title, "slug": coalesce(slug.current, _id), description,
  "mainImage": icon, "publishedAt": coalesce(publishedAt, _createdAt)
}`

const veiklaBySlugQuery = groq`*[_type == "veikla" && (slug.current == $slug || _id == $slug)][0]{
  _id, title, "slug": coalesce(slug.current, _id), description,
  "mainImage": icon, "publishedAt": coalesce(publishedAt, _createdAt), body, link
}`

// The pre-singleton document has a random _id, so match on type: it keeps
// showing until the "aboutMe" singleton is published, which is then the newest.
const aboutMeContentQuery = groq`*[_type == "aboutMe"] | order(_updatedAt desc)[0]{
  title, role, body, image
}`

export async function getAllVeikla(): Promise<Veikla[]> {
  try {
    const items: Veikla[] = await client.fetch(veiklaQuery)
    // A malformed slug (e.g. a pasted URL) would break the build; fall back to the _id.
    return items.map((item) =>
      isValidSlug(item.slug) ? item : { ...item, slug: item._id },
    )
  } catch {
    return []
  }
}

export async function getVeiklaBySlug(slug: string): Promise<Veikla | null> {
  try {
    return await client.fetch(veiklaBySlugQuery, { slug })
  } catch {
    return null
  }
}

export async function getAboutMeContent(): Promise<AboutMeContent | null> {
  try {
    return await client.fetch(aboutMeContentQuery)
  } catch {
    return null
  }
}

const paletteQuery = groq`*[_id == "siteSettings"][0].palette`

export async function getPalette(): Promise<string | undefined> {
  try {
    return (await client.fetch(paletteQuery)) ?? undefined
  } catch {
    return undefined
  }
}

export type PageIntros = {
  avatar?: Image
  veiklaIntro?: string
  articlesIntro?: string
  reelsIntro?: string
}

const pageIntrosQuery = groq`*[_id == "pageIntros"][0]{
  avatar, veiklaIntro, articlesIntro, reelsIntro
}`

export async function getPageIntros(): Promise<PageIntros | null> {
  try {
    return await client.fetch(pageIntrosQuery)
  } catch {
    return null
  }
}

export type HomePage = {
  title?: string
  body?: PortableTextBlock[]
  image?: Image
}

const homePageQuery = groq`*[_id == "homePage"][0]{
  title, body, image
}`

export async function getHomePage(): Promise<HomePage | null> {
  try {
    return await client.fetch(homePageQuery)
  } catch {
    return null
  }
}

export type ContactPage = {
  title: string
  instagramUrl: string
  instagramLabel: string
  facebookUrl: string
  facebookLabel: string
  email: string
  image?: Image
}

const contactPageQuery = groq`*[_id == "contactPage"][0]{
  title, instagramUrl, instagramLabel, facebookUrl, facebookLabel, email, image
}`

export async function getContactPage(): Promise<ContactPage> {
  let page: Partial<ContactPage> | null = null
  try {
    page = await client.fetch(contactPageQuery)
  } catch {
    // Fall through to the defaults below; the footer renders on every page.
  }

  return {
    title: page?.title ?? 'Kontaktai',
    instagramUrl:
      page?.instagramUrl ?? 'https://www.instagram.com/demone.dantiste',
    instagramLabel: page?.instagramLabel ?? 'demone.dantiste',
    facebookUrl:
      page?.facebookUrl ?? 'https://www.facebook.com/demonedantiste/',
    facebookLabel: page?.facebookLabel ?? 'demonedantiste',
    email: page?.email ?? 'demonedantiste@gmail.com',
    image: page?.image ?? undefined,
  }
}

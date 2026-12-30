<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data, error } = await useFetch<PostData>(() => `/api/cms/posts/${slug.value}`, { key: `post-${slug.value}` })
if (error.value || !data.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: 'Page not found', fatal: true })
}
const { data: site } = await useSite()
const { siteUrl } = useRuntimeConfig().public

const post = computed(() => data.value!.post)
const related = computed(() => data.value?.related ?? [])
const tz = computed(() => site.value?.timezone || 'Europe/London')
const article = computed(() => withHeadingIds(post.value.bodyHtml || ''))
const published = computed(() => eventDate(post.value.publishedAt, tz.value).short)
const share = computed(() => shareLinks(`${siteUrl}/blog/${post.value.slug}`, post.value.title))
const tagColour = (c: PostCategory) => POST_COLOURS[c] ?? '#0E7C7B'
const cardMeta = (p: Post) => `${eventDate(p.publishedAt, tz.value).short} · ${readMinutes(p)} min read`

const hours = computed(() =>
  site.value?.weekdayOpen && site.value?.weekdayClose ? `${site.value.weekdayOpen}–${site.value.weekdayClose}` : '[10:00–16:00]',
)
const phone = computed(() => site.value?.phone || '[phone number]')

useSeoMeta({
  title: () => post.value.title,
  description: () => post.value.excerpt,
  ogType: 'article',
  ogImage: () => post.value.image?.url,
})

const copied = ref(false)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(`${siteUrl}/blog/${post.value.slug}`)
    copied.value = true
  } catch {
    copied.value = false
  }
}

const tocOpen = ref(false)
</script>

<template>
  <div>
    <section class="hero on-dark">
      <div class="hero__inner">
        <nav aria-label="Breadcrumb">
          <ol class="crumbs">
            <li><NuxtLink to="/">Home</NuxtLink></li>
            <li aria-hidden="true">/</li>
            <li><NuxtLink to="/blog">Blog</NuxtLink></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{{ post.category }}</li>
          </ol>
        </nav>
        <div class="hero__tags">
          <span class="tag" :style="{ background: tagColour(post.category) }">{{ post.category }}</span>
          <span class="hero__mins">{{ readMinutes(post) }} min read</span>
        </div>
        <h1 class="hero__title">{{ post.title }}</h1>
        <p class="hero__excerpt">{{ post.excerpt }}</p>
        <div class="hero__by">
          <span class="hero__avatar" aria-hidden="true" />
          <div>
            <p class="hero__author">{{ post.author || 'TWCShub' }}</p>
            <p class="hero__role">
              <template v-if="post.authorRole">{{ post.authorRole }} · </template>Published {{ published }}
            </p>
          </div>
        </div>
      </div>
      <StripeBar :height="6" />
    </section>

    <div v-if="post.image" class="container lead-img">
      <figure>
        <img :src="post.image.url" :alt="post.image.alt" />
        <figcaption v-if="post.imageCaption">{{ post.imageCaption }}</figcaption>
      </figure>
    </div>

    <section class="container body">
      <div v-if="article.toc.length" class="toc-m">
        <button type="button" class="toc-m__btn" :aria-expanded="tocOpen" aria-controls="toc-m" @click="tocOpen = !tocOpen">
          In this article<span aria-hidden="true">{{ tocOpen ? '−' : '+' }}</span>
        </button>
        <nav v-show="tocOpen" id="toc-m" aria-label="In this article (contents)" class="toc toc--m">
          <ol>
            <li v-for="h in article.toc" :key="h.id"><a :href="`#${h.id}`">{{ h.text }}</a></li>
          </ol>
        </nav>
      </div>

      <article class="article">
        <!-- bodyHtml is rendered by the CMS from rich text with every text value escaped. -->
        <div class="prose" v-html="article.html" />

        <div v-if="post.callout?.title || post.callout?.text" class="callout">
          <div class="callout__text">
            <h3 v-if="post.callout.title" class="callout__title">{{ post.callout.title }}</h3>
            <p v-if="post.callout.text">{{ post.callout.text }}</p>
          </div>
          <NuxtLink v-if="post.callout.linkUrl" :to="post.callout.linkUrl" class="btn btn--teal callout__btn">
            {{ post.callout.linkLabel || 'Find out more' }}
          </NuxtLink>
        </div>

        <div class="share share--m">
          <p class="label">Share this story</p>
          <button type="button" class="share__copy" :class="{ 'is-done': copied }" @click="copyLink">
            <span aria-live="polite">{{ copied ? 'Link copied ✓' : 'Copy link' }}</span>
          </button>
          <div class="share__row">
            <a :href="share.email" class="share__btn">Email</a>
            <a :href="share.linkedin" class="share__btn" target="_blank" rel="noopener">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
            <a :href="share.facebook" class="share__btn" target="_blank" rel="noopener">Facebook<span class="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>

        <div class="topics">
          <span class="topics__label">Topics:</span>
          <NuxtLink :to="{ path: '/blog', query: { topic: post.category } }" class="topics__link">{{ post.category }}</NuxtLink>
        </div>

        <div v-if="post.author" class="author">
          <span class="author__avatar" aria-hidden="true" />
          <div class="author__text">
            <p class="label">About the author</p>
            <h3 class="author__name">{{ post.author }}</h3>
            <p v-if="post.authorBio" class="author__bio">{{ post.authorBio }}</p>
            <NuxtLink to="/team" class="author__link">Meet the team →</NuxtLink>
          </div>
        </div>

        <div class="help help--m">
          <p class="help__eyebrow">Need support?</p>
          <p class="help__title">Talk to someone at the hub, in confidence.</p>
          <p class="help__text">Drop in Mon–Fri {{ hours }} or call {{ phone }}.</p>
          <NuxtLink to="/#programmes" class="btn btn--teal help__btn">Get support</NuxtLink>
        </div>
      </article>

      <aside class="side">
        <nav v-if="article.toc.length" aria-label="In this article" class="toc">
          <p class="label">In this article</p>
          <ol>
            <li v-for="h in article.toc" :key="h.id"><a :href="`#${h.id}`">{{ h.text }}</a></li>
          </ol>
        </nav>
        <div class="share">
          <p class="label">Share</p>
          <div class="share__row">
            <button type="button" class="share__btn share__copy" :class="{ 'is-done': copied }" @click="copyLink">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
                <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
              </svg>
              <span aria-live="polite">{{ copied ? 'Link copied' : 'Copy link' }}</span>
            </button>
            <a :href="share.email" class="share__btn">Email</a>
            <a :href="share.linkedin" class="share__btn" target="_blank" rel="noopener">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
            <a :href="share.facebook" class="share__btn" target="_blank" rel="noopener">Facebook<span class="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
        <div class="help">
          <p class="help__eyebrow">Need support?</p>
          <p class="help__title">Talk to someone at the hub, in confidence.</p>
          <p class="help__text">Drop in Mon–Fri {{ hours }} or call {{ phone }}.</p>
          <NuxtLink to="/#programmes" class="btn btn--teal help__btn">Get support</NuxtLink>
        </div>
      </aside>
    </section>

    <section v-if="related.length" class="section section--grey">
      <div class="container rel">
        <div class="rel__head">
          <div class="rel__heading">
            <p class="eyebrow">Keep reading</p>
            <h2 class="h2">Related stories</h2>
          </div>
          <NuxtLink to="/blog" class="rel__all rel__all--wide">All stories →</NuxtLink>
        </div>
        <div class="rel__grid">
          <NuxtLink v-for="p in related" :key="p.id" :to="`/blog/${p.slug}`" class="card rel-card">
            <img v-if="p.image" :src="p.image.url" :alt="p.image.alt" class="rel-card__img" loading="lazy" />
            <div class="rel-card__body">
              <span class="tag" :style="{ background: tagColour(p.category) }">{{ p.category }}</span>
              <h3 class="rel-card__title">{{ p.title }}</h3>
              <p class="rel-card__meta">{{ cardMeta(p) }}</p>
            </div>
          </NuxtLink>
        </div>
        <NuxtLink to="/blog" class="btn btn--navy-outline rel__all--narrow">All stories</NuxtLink>
      </div>
    </section>

    <NewsletterBand />
  </div>
</template>

<style scoped>
.hero {
  background: var(--navy);
  color: #fff;
}
.hero__inner {
  max-width: 880px;
  margin: 0 auto;
  padding: 64px var(--gutter) 72px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.crumbs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--on-navy);
}
.crumbs a {
  color: #fff;
}
.hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.hero__mins,
.hero__role {
  font-size: 14px;
  font-weight: 600;
  color: var(--on-navy);
}
.hero__role {
  font-weight: 500;
}
.hero__title {
  color: #fff;
  font-size: clamp(2.2rem, 4vw, 3.1rem);
  line-height: 1.12;
  font-weight: 800;
  letter-spacing: -0.025em;
}
.hero__excerpt {
  font-size: 20px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--on-navy);
}
.hero__by {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
}
.hero__avatar {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #2a3b55;
}
.hero__author {
  font-size: 16px;
  font-weight: 700;
}

.lead-img {
  padding-top: 56px;
}
.lead-img figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.lead-img img {
  display: block;
  width: 100%;
  aspect-ratio: 21 / 9;
  object-fit: cover;
  border-radius: 8px;
}
.lead-img figcaption {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}

.body {
  padding-top: 56px;
  padding-bottom: 96px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 64px;
}
.article {
  flex: 1 1 640px;
  max-width: 760px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.label {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

/* Rich text from the CMS. */
.prose {
  display: flex;
  flex-direction: column;
  gap: 24px;
  font-size: 18px;
  line-height: 1.8;
  font-weight: 500;
  color: #2d3748;
}
.prose :deep(p),
.prose :deep(ul),
.prose :deep(ol),
.prose :deep(figure) {
  margin: 0;
}
.prose :deep(h2) {
  margin: 16px 0 0;
  font-size: 28px;
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -0.015em;
  scroll-margin-top: 24px;
}
.prose :deep(h3) {
  margin: 8px 0 0;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 800;
}
.prose :deep(strong) {
  font-weight: 700;
  color: var(--navy);
}
.prose :deep(ul),
.prose :deep(ol) {
  padding-left: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.prose :deep(img) {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  border-radius: 8px;
}
.prose :deep(picture + p > em:only-child),
.prose :deep(p:first-child > em:only-child) {
  display: block;
  font-size: 13px;
  line-height: 1.5;
  font-style: normal;
  font-weight: 500;
  color: var(--muted);
}
.prose :deep(picture + p) {
  margin-top: -14px;
}
.prose :deep(blockquote.pull) {
  margin: 8px 0;
  padding: 8px 0 8px 28px;
  border-left: 4px solid var(--amber);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.prose :deep(blockquote.pull p) {
  font-size: 24px;
  line-height: 1.45;
  font-weight: 700;
  color: var(--navy);
}
.prose :deep(blockquote.pull p)::before {
  content: '“';
}
.prose :deep(blockquote.pull p)::after {
  content: '”';
}
.prose :deep(blockquote.pull cite) {
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  color: var(--muted);
}
.prose :deep(.stats) {
  margin: 8px 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
.prose :deep(.stats > div) {
  padding: 22px;
  border-radius: 8px;
  background: var(--grey);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.prose :deep(.stats strong) {
  font-size: 32px;
  line-height: 1;
  font-weight: 800;
  color: var(--teal);
}
.prose :deep(.stats > div:nth-child(3n + 2) strong) {
  color: var(--purple);
}
.prose :deep(.stats > div:nth-child(3n) strong) {
  color: var(--green);
}
.prose :deep(.stats span) {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 600;
  color: var(--text);
}

.callout {
  margin-top: 8px;
  padding: 28px;
  border-radius: 8px;
  background: #eaf5f4;
  border: 1px solid #c5e3e1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.callout__text {
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 15px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--text);
}
.callout__title {
  font-size: 20px;
  font-weight: 800;
  color: var(--navy);
}

.topics {
  margin-top: 16px;
  padding-top: 24px;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.topics__label {
  margin-right: 4px;
  font-size: 14px;
  font-weight: 700;
  color: var(--muted);
}
.topics__link {
  padding: 6px 12px;
  border-radius: 6px;
  background: var(--grey);
  color: var(--navy);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}
.topics__link:hover {
  background: var(--rule);
}

.author {
  padding: 28px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: #fff;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px;
}
.author__avatar {
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #e9edf2;
}
.author__text {
  flex: 1 1 300px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.author__name {
  font-size: 20px;
  font-weight: 800;
}
.author__bio {
  font-size: 15px;
  line-height: 1.65;
  font-weight: 500;
  color: var(--text);
}
.author__link {
  margin-top: 4px;
  font-size: 14px;
  font-weight: 700;
}

.side {
  flex: 0 1 300px;
  position: sticky;
  top: 24px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.toc {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.toc ol {
  list-style: none;
  margin: 0;
  padding: 0;
}
.toc a {
  display: block;
  padding: 8px 0 8px 14px;
  border-left: 2px solid var(--rule);
  color: var(--navy);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}
.toc a:hover {
  border-left-color: var(--teal);
  color: var(--teal);
}
.share {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.share__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.share__btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1.5px solid var(--field);
  background: #fff;
  color: var(--navy);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.share__btn:hover {
  border-color: var(--navy);
}
.share__copy.is-done {
  border-color: var(--green);
  background: var(--ok-bg);
  color: var(--ok-ink);
}
.help {
  padding: 24px;
  border-radius: 8px;
  background: var(--navy);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.help__eyebrow {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--amber);
}
.help__title {
  font-size: 17px;
  line-height: 1.45;
  font-weight: 700;
}
.help__text {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--on-navy);
}
.help__btn {
  align-self: flex-start;
  margin-top: 4px;
}
.toc-m,
.share--m,
.help--m,
.rel__all--narrow {
  display: none;
}

.rel {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.rel__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.rel__heading {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.rel__all {
  font-size: 15px;
  font-weight: 700;
}
.rel__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}
.rel-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--navy);
  text-decoration: none;
}
.rel-card__img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}
.rel-card__body {
  flex: 1;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tag {
  align-self: flex-start;
}
.rel-card__title {
  font-size: 19px;
  line-height: 1.35;
  font-weight: 800;
}
.rel-card__meta {
  margin-top: auto;
  padding-top: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

@media (max-width: 760px) {
  .hero__inner {
    padding: 28px var(--gutter) 32px;
    gap: 14px;
  }
  .crumbs,
  .hero__mins,
  .hero__role {
    font-size: 13px;
  }
  .hero__title {
    font-size: 30px;
    line-height: 1.15;
    letter-spacing: -0.02em;
  }
  .hero__excerpt {
    font-size: 17px;
  }
  .hero__by {
    gap: 12px;
    margin-top: 4px;
  }
  .hero__avatar {
    width: 44px;
    height: 44px;
  }
  .hero__author {
    font-size: 15px;
  }

  .lead-img {
    padding: 0;
  }
  .lead-img img {
    aspect-ratio: 4 / 3;
    border-radius: 0;
  }
  .lead-img figcaption {
    padding: 0 var(--gutter);
    font-size: 12px;
  }

  .body {
    padding-top: 20px;
    padding-bottom: 40px;
    flex-direction: column;
    align-items: stretch;
    gap: 24px;
  }
  .article {
    flex: none;
    gap: 20px;
  }
  .side {
    display: none;
  }
  .toc-m,
  .share--m,
  .help--m {
    display: flex;
  }
  .toc-m {
    flex-direction: column;
  }
  .toc-m__btn {
    width: 100%;
    min-height: 52px;
    padding: 0 16px;
    border-radius: 6px;
    border: 1px solid var(--rule);
    background: var(--grey);
    color: var(--navy);
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }
  .toc-m__btn span {
    font-size: 18px;
  }
  .toc--m {
    padding: 10px 4px 0;
  }
  .toc--m a {
    padding: 10px 0 10px 14px;
    border-left-color: var(--field);
    font-size: 15px;
  }

  .prose {
    gap: 20px;
    font-size: 17px;
    line-height: 1.75;
  }
  .prose :deep(h2) {
    margin-top: 12px;
    font-size: 23px;
    scroll-margin-top: 16px;
  }
  .prose :deep(ul),
  .prose :deep(ol) {
    padding-left: 20px;
    gap: 8px;
  }
  .prose :deep(blockquote.pull) {
    margin: 4px 0;
    padding: 4px 0 4px 18px;
    gap: 8px;
  }
  .prose :deep(blockquote.pull p) {
    font-size: 20px;
  }
  .prose :deep(blockquote.pull cite) {
    font-size: 13px;
  }
  .prose :deep(.stats) {
    margin: 0;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .prose :deep(.stats > div) {
    padding: 16px;
    gap: 2px;
  }
  .prose :deep(.stats strong) {
    font-size: 26px;
  }
  .prose :deep(.stats span) {
    font-size: 13px;
  }

  .callout {
    margin-top: 0;
    padding: 20px;
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .callout__text {
    flex: none;
    font-size: 14px;
  }
  .callout__title {
    font-size: 18px;
  }
  .callout__btn {
    min-height: 50px;
    font-size: 16px;
  }

  .share--m {
    padding-top: 20px;
    border-top: 1px solid var(--rule);
    gap: 10px;
  }
  .share--m .label,
  .author .label {
    font-size: 12px;
  }
  .share--m .share__copy {
    min-height: 46px;
    border-radius: 6px;
    border: 1.5px solid var(--navy);
    background: #fff;
    color: var(--navy);
    font: inherit;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
  }
  .share--m .share__copy.is-done {
    border-color: var(--green);
    background: var(--ok-bg);
    color: var(--ok-ink);
  }
  .share--m .share__row {
    flex-wrap: nowrap;
  }
  .share--m .share__btn {
    flex: 1;
    justify-content: center;
  }

  .topics {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }
  .author {
    padding: 20px;
    flex-wrap: nowrap;
    gap: 14px;
  }
  .author__avatar {
    width: 56px;
    height: 56px;
  }
  .author__text {
    flex: 1;
    gap: 4px;
  }
  .author .label {
    font-size: 11px;
  }
  .author__name {
    font-size: 17px;
  }
  .author__bio {
    font-size: 14px;
    line-height: 1.55;
  }
  .help--m {
    padding: 20px;
  }
  .help--m .help__eyebrow {
    font-size: 12px;
  }
  .help--m .help__btn {
    align-self: stretch;
    min-height: 50px;
    font-size: 16px;
  }

  .rel {
    gap: 20px;
  }
  .rel__heading .eyebrow {
    font-size: 12px;
  }
  .rel__heading .h2 {
    font-size: 27px;
  }
  .rel__all--wide {
    display: none;
  }
  .rel__all--narrow {
    display: flex;
    min-height: 50px;
    font-size: 16px;
  }
  .rel__grid {
    display: flex;
    gap: 14px;
    margin: 0 calc(-1 * var(--gutter));
    padding: 2px var(--gutter) 6px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
  }
  .rel__grid::-webkit-scrollbar {
    display: none;
  }
  .rel-card {
    flex: 0 0 80%;
    scroll-snap-align: start;
  }
  .rel-card__body {
    padding: 16px 18px 18px;
    gap: 8px;
  }
  .rel-card__title {
    font-size: 17px;
  }
  .rel-card__meta {
    padding-top: 0;
  }
}
</style>

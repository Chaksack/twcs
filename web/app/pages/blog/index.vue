<script setup lang="ts">
const { data: blog } = await useFetch<BlogData>('/api/cms/blog', { key: 'blog' })
const { data: site } = await useSite()

const intro = 'Stories, insights and updates from our programmes, volunteers and partners.'
useSeoMeta({ title: 'Blog', description: intro })

const tz = computed(() => site.value?.timezone || 'Europe/London')
const PAGE = 6
const route = useRoute()
const fromLink = String(route.query.topic ?? '')
const topic = ref<string>((BLOG_TOPICS as readonly string[]).includes(fromLink) ? fromLink : 'All')
const query = ref('')
const limit = ref(PAGE)
watch([topic, query], () => (limit.value = PAGE))

const matches = computed(() => filterPosts(blog.value?.posts ?? [], topic.value, query.value))
const shown = computed(() => matches.value.slice(0, limit.value))

const tagColour = (c: PostCategory) => POST_COLOURS[c] ?? '#0E7C7B'
const meta = (p: Post) => `${eventDate(p.publishedAt, tz.value).short} · ${readMinutes(p)} min read`
</script>

<template>
  <div v-if="blog">
    <PageHero title="Blog" :intro="intro" />

    <section class="container blog">
      <NuxtLink v-if="blog.featured" :to="`/blog/${blog.featured.slug}`" class="card feat">
        <div class="feat__img">
          <img v-if="blog.featured.image" :src="blog.featured.image.url" :alt="blog.featured.image.alt" />
        </div>
        <div class="feat__body">
          <p class="eyebrow">Featured story</p>
          <span class="tag" :style="{ background: tagColour(blog.featured.category) }">{{ blog.featured.category }}</span>
          <h2 class="feat__title">{{ blog.featured.title }}</h2>
          <p class="feat__excerpt">{{ blog.featured.excerpt }}</p>
          <div class="feat__by">
            <span class="feat__avatar" aria-hidden="true" />
            <p class="feat__meta">
              <strong v-if="blog.featured.author">{{ blog.featured.author }}</strong>
              <template v-if="blog.featured.author"> · </template>{{ meta(blog.featured) }}
            </p>
          </div>
        </div>
      </NuxtLink>

      <div class="list">
        <div class="list__tools">
          <label class="search">
            <span class="sr-only">Search articles</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6474" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input v-model="query" type="search" placeholder="Search articles" />
          </label>
          <div class="chips list__chips hs" role="group" aria-label="Filter by topic">
            <button
              v-for="t in BLOG_TOPICS"
              :key="t"
              type="button"
              class="chip"
              :aria-pressed="topic === t"
              @click="topic = t"
            >
              {{ t }}
            </button>
          </div>
        </div>

        <p class="list__count" aria-live="polite">{{ articleCountText(shown.length, matches.length) }}</p>

        <div v-if="shown.length" class="posts">
          <NuxtLink v-for="p in shown" :key="p.id" :to="`/blog/${p.slug}`" class="card post">
            <img v-if="p.image" :src="p.image.url" :alt="p.image.alt" class="post__img" loading="lazy" />
            <div v-else class="post__img post__img--empty" />
            <div class="post__body">
              <span class="tag" :style="{ background: tagColour(p.category) }">{{ p.category }}</span>
              <h3 class="post__title">{{ p.title }}</h3>
              <p class="post__excerpt">{{ p.excerpt }}</p>
              <p class="post__meta">{{ meta(p) }}</p>
            </div>
          </NuxtLink>
        </div>
        <div v-else class="none">
          <p class="none__title">No articles match</p>
          <p class="none__text">Try another topic or search term.</p>
        </div>

        <button v-if="shown.length < matches.length" type="button" class="btn btn--navy-outline more" @click="limit += 3">
          Load more articles
        </button>
      </div>
    </section>

    <NewsletterBand />
  </div>
</template>

<style scoped>
.blog {
  padding-top: 64px;
  padding-bottom: 96px;
  display: flex;
  flex-direction: column;
  gap: 48px;
}

.feat {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  color: var(--navy);
  text-decoration: none;
}
.feat__img {
  flex: 1.2 1 520px;
  min-height: 380px;
  position: relative;
  overflow: hidden;
  background: #e9edf2;
}
.feat__img img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.feat__body {
  flex: 1 1 420px;
  padding: 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 16px;
}
.tag {
  align-self: flex-start;
}
.feat__title {
  font-size: 32px;
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.feat__excerpt {
  font-size: 16px;
  line-height: 1.7;
  font-weight: 500;
  color: var(--text);
}
.feat__by {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
}
.feat__avatar {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #e9edf2;
}
.feat__meta,
.post__meta,
.list__count {
  font-size: 14px;
  font-weight: 600;
  color: var(--muted);
}
.feat__meta strong {
  color: var(--navy);
  font-weight: 700;
}

.list {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.list__tools {
  min-width: 0;
  display: flex;
  flex-direction: row-reverse;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--rule);
}
.list__chips {
  flex-wrap: wrap;
  gap: 8px;
}
.search {
  position: relative;
  flex: 0 1 300px;
  display: block;
}
.search svg {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
}
.search input {
  width: 100%;
  height: 44px;
  padding: 0 14px 0 42px;
  border-radius: 6px;
  border: 1.5px solid var(--field);
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  color: var(--navy);
}
.search input:focus-visible {
  border-color: var(--navy);
}

.posts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 28px;
}
.post {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--navy);
  text-decoration: none;
}
.post__img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}
.post__img--empty {
  background: #e9edf2;
}
.post__body {
  flex: 1;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.post__title {
  font-size: 19px;
  line-height: 1.35;
  font-weight: 800;
}
.post__excerpt {
  font-size: 15px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--text);
}
.post__meta {
  margin-top: auto;
  padding-top: 6px;
  font-size: 13px;
}

.none {
  padding: 40px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: #fff;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.none__title {
  font-size: 18px;
  font-weight: 800;
  color: var(--navy);
}
.none__text {
  font-size: 15px;
  font-weight: 500;
  color: var(--text);
}
.more {
  align-self: center;
  min-height: 48px;
}

@media (max-width: 760px) {
  .blog {
    padding-top: 28px;
    padding-bottom: 48px;
    gap: 32px;
  }
  .feat {
    flex-direction: column;
    flex-wrap: nowrap;
  }
  .feat__img {
    flex: none;
    min-height: 0;
    aspect-ratio: 16 / 10;
  }
  .feat__body {
    flex: none;
    padding: 20px;
    gap: 10px;
  }
  .feat .eyebrow {
    font-size: 12px;
  }
  .feat__title {
    font-size: 22px;
    line-height: 1.25;
    letter-spacing: 0;
  }
  .feat__excerpt {
    font-size: 15px;
    line-height: 1.6;
  }
  .feat__avatar {
    display: none;
  }
  .feat__by {
    margin-top: 0;
  }
  .feat__meta {
    font-size: 13px;
  }

  .list {
    gap: 18px;
  }
  .list__tools {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
    gap: 18px;
    padding-bottom: 0;
    border-bottom: 0;
  }
  .search {
    flex: none;
  }
  .search input {
    height: 48px;
    font-size: 16px;
  }
  .list__chips {
    min-width: 0;
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--gutter));
    padding: 0 var(--gutter);
    scroll-padding-inline: var(--gutter);
  }
  .list__chips .chip {
    min-height: 44px;
  }
  .list__count {
    font-size: 13px;
  }

  .posts {
    display: block;
  }
  .post {
    flex-direction: row;
    align-items: flex-start;
    gap: 14px;
    padding: 16px 0;
    border: 0;
    border-top: 1px solid var(--rule);
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
  .post__img {
    flex: 0 0 108px;
    width: 108px;
    height: 96px;
    aspect-ratio: auto;
    border-radius: 6px;
  }
  .post__body {
    padding: 0;
    gap: 6px;
    min-width: 0;
  }
  .post__title {
    font-size: 16px;
  }
  .post__excerpt {
    display: none;
  }
  .post__meta {
    margin-top: 0;
    padding-top: 0;
    font-size: 12px;
  }

  .none {
    padding: 28px;
    gap: 4px;
  }
  .none__title {
    font-size: 17px;
  }
  .none__text {
    font-size: 14px;
  }
  .more {
    align-self: stretch;
    min-height: 50px;
    font-size: 16px;
  }
}
</style>

<script setup lang="ts">
const { data: site } = await useSite()
const year = new Date().getFullYear()
const organisation = [
  { label: 'About us', to: '/about' },
  { label: 'Our team and board', to: '/team' },
  { label: 'Reports and governance', to: '/about#governance' },
  { label: 'Events', to: '/events' },
  { label: 'Blog', to: '/blog' },
  { label: 'Media centre', to: '/media' },
]
const involved = [
  { label: 'Get support', to: '/#programmes' },
  { label: 'Volunteer', to: '/#volunteer' },
  { label: 'Partner with us', to: '/#partners' },
]
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`
</script>

<template>
  <footer id="contact" class="site-footer">
    <div class="container site-footer__inner">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <div class="site-footer__logo">
            <img src="/images/twcshub-mark-light.png" alt="" width="46" height="52" class="site-footer__mark" />
            <img src="/images/twcshub-wordmark-light.svg" alt="TWCShub, Together We Can Support" width="180" height="50" class="site-footer__word" />
          </div>
          <p class="site-footer__summary">
            {{ site?.summary || 'A Community Interest Company bringing people, volunteers and partners together so no one faces life’s challenges alone.' }}
          </p>
        </div>
        <div class="site-footer__lists">
          <nav aria-label="Organisation" class="site-footer__col">
            <p class="site-footer__head">Organisation</p>
            <NuxtLink v-for="l in organisation" :key="l.label" :to="l.to">{{ l.label }}</NuxtLink>
          </nav>
          <nav aria-label="Get involved" class="site-footer__col">
            <p class="site-footer__head">Get involved</p>
            <NuxtLink v-for="l in involved" :key="l.label" :to="l.to">{{ l.label }}</NuxtLink>
          </nav>
        </div>
        <div class="site-footer__col">
          <p class="site-footer__head">Contact</p>
          <address class="site-footer__address">
            {{ site?.streetAddress || '[Street address]' }}<br />
            {{ site?.townPostcode || '[Town, postcode]' }}<br />
            <a v-if="site?.phone" :href="tel(site.phone)">{{ site.phone }}</a><template v-else>[Phone number]</template><br />
            <a v-if="site?.email" :href="`mailto:${site.email}`">{{ site.email }}</a><template v-else>[Email address]</template>
          </address>
        </div>
      </div>
      <StripeBar :height="4" rounded />
      <div class="site-footer__legal">
        <p>© {{ year }} TWCShub · Together We Can Support CIC · Company no. {{ site?.companyNumber || '[number]' }}</p>
        <p class="site-footer__small-links">
          <a :href="site?.privacyPolicyUrl || '#contact'">Privacy policy</a>
          <a href="#contact">Accessibility</a>
          <span v-if="site?.photoCredit">{{ site.photoCredit }}</span>
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--navy-deep);
  color: var(--on-navy);
}
.site-footer__inner {
  display: flex;
  flex-direction: column;
  gap: 48px;
  padding-top: 72px;
  padding-bottom: 32px;
}
.site-footer__grid {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) minmax(0, 2fr) minmax(220px, 1fr);
  gap: 40px;
}
.site-footer__lists {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px;
}
.site-footer__brand {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.site-footer__logo {
  display: flex;
  align-items: center;
  gap: 8px;
}
.site-footer__mark {
  height: 52px;
  width: auto;
}
.site-footer__word {
  height: 50px;
  width: auto;
}
.site-footer__summary {
  font-size: 14px;
  line-height: 1.65;
}
.site-footer__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.site-footer__head {
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #fff;
}
.site-footer__col a {
  color: var(--on-navy);
  font-size: 15px;
  text-decoration: none;
}
.site-footer a:hover {
  color: #fff;
  text-decoration: underline;
}
.site-footer__address {
  font-style: normal;
  font-size: 15px;
  line-height: 1.7;
}
.site-footer__legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}
.site-footer__small-links {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.site-footer__small-links a {
  color: var(--on-navy);
}
@media (max-width: 960px) {
  .site-footer__grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
@media (max-width: 600px) {
  .site-footer__inner {
    gap: 28px;
    padding-top: 44px;
    padding-bottom: 28px;
  }
  .site-footer__lists {
    gap: 24px;
  }
  .site-footer__col {
    gap: 6px;
  }
  .site-footer__col a {
    padding: 4px 0;
  }
  .site-footer__head {
    font-size: 12px;
  }
  .site-footer__logo {
    gap: 6px;
  }
  .site-footer__mark {
    height: 40px;
  }
  .site-footer__word {
    height: 38px;
  }
  .site-footer__legal {
    flex-direction: column;
    gap: 8px;
    font-size: 12px;
  }
  .site-footer__small-links {
    gap: 16px;
  }
}
</style>

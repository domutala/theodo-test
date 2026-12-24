<script setup>
useHead({
  meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
  link: [{ rel: 'icon', href: '/favicon.png' }],
  htmlAttrs: {
    lang: 'fr'
  }
});

const title = computed(() => $t('seo.title'));
const description = computed(() => $t('seo.description'));

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'website',
  ogImage: '/theodo_logo.jpeg',
  twitterCard: 'summary_large_image'
});
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>

    <AppTaskModal />
  </UApp>
</template>

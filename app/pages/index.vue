<template>
  <UDashboardPanel>
    <UContainer class="my-10 max-w-5xl space-y-10">
      <section class="space-y-4">
        <p class="text-sm font-semibold uppercase tracking-widest text-primary">
          Theodo
        </p>

        <h1 class="text-4xl font-semibold tracking-tight text-highlighted">
          {{ $t('home.title') }}
        </h1>

        <p class="max-w-3xl text-lg leading-8 text-muted">
          {{ $t('home.description') }}
        </p>

        <p class="max-w-3xl leading-7 text-muted">
          {{ $t('home.introduction') }}
        </p>
      </section>

      <section class="grid gap-4 md:grid-cols-3">
        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ $t('home.workflow.title') }}
            </h2>
          </template>

          <p class="text-sm leading-6 text-muted">
            {{ $t('home.workflow.description') }}
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ $t('home.kanban.title') }}
            </h2>
          </template>

          <p class="text-sm leading-6 text-muted">
            {{ $t('home.kanban.description') }}
          </p>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold text-highlighted">
              {{ $t('home.editor.title') }}
            </h2>
          </template>

          <p class="text-sm leading-6 text-muted">
            {{ $t('home.editor.description') }}
          </p>
        </UCard>
      </section>

      <section>
        <div class="flex flex-wrap gap-3 pt-2">
          <UButton
            icon="i-simple-icons-github"
            :label="$t('home.links.repository')"
            to="https://github.com/domutala/theodo-test"
            target="_blank"
            color="neutral"
          />

          <UButton
            :avatar="{
              src: '/domutala.jpeg',
              loading: 'lazy'
            }"
            :label="$t('home.links.profile')"
            to="https://github.com/domutala"
            target="_blank"
            color="neutral"
            variant="outline"
          />
        </div>
      </section>
    </UContainer>
  </UDashboardPanel>
</template>

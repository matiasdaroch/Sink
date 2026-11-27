<!-- MIK: the shared MIK apps bar (Permits, Posting, Triggers, Links), replacing the upstream
     sidebar. Logo, app switcher, the dashboard sections as a segmented switch, the page's own
     actions (teleported into #dashboard-header-actions), then the account menu. -->
<script setup lang="ts">
import { Calendar, ChevronDown, Clock, FolderSync, Languages, Laptop, Link as LinkIcon, LogOut, Map as MapIcon, Moon, Send, Sun, Zap } from '@lucide/vue'

const { t, setLocale, locales } = useI18n()
const colorMode = useColorMode()
const { isActive } = useDashboardRoute()
const { userEmail } = useAuthSession()
const logoutOpen = shallowRef(false)

const sections = computed(() => [
  { key: 'links', title: 'nav.links', url: '/dashboard/links', active: isActive('links') || isActive('link') },
  { key: 'analysis', title: 'nav.analysis', url: '/dashboard/analysis', active: isActive('analysis') },
  { key: 'realtime', title: 'nav.realtime', url: '/dashboard/realtime', active: isActive('realtime') },
  { key: 'check', title: 'nav.check', url: '/dashboard/check', active: isActive('check') },
] as const)

const apps = [
  { name: 'Permits', desc: 'New building permits on a map', host: 'permits.mik.archi', href: 'https://permits.mik.archi/', icon: MapIcon },
  { name: 'Posting', desc: 'Plan and schedule LinkedIn posts', host: 'posting.mik.archi', href: 'https://posting.mik.archi/', icon: Calendar },
  { name: 'Triggers', desc: 'Gmail labels that start n8n workflows', host: 'triggers.mik.archi', href: 'https://triggers.mik.archi/', icon: Zap },
  { name: 'Links', desc: 'Short links and click counts', host: 'links.mik.archi', href: '/dashboard/links', icon: LinkIcon, current: true },
  { name: 'Meet', desc: 'Booking pages and meetings', host: 'meet.mikarch.com', href: 'https://meet.mikarch.com/dashboard', icon: Clock },
  { name: 'Sender', desc: 'Contacts and email campaigns', host: 'sender.mik.archi', href: 'https://sender.mik.archi/admin/', icon: Send },
]

const initial = computed(() => (userEmail.value || 'R').charAt(0).toUpperCase())
</script>

<template>
  <header
    class="
      z-30 flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3 border-b
      bg-background px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))]
      sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0
    "
  >
    <div class="flex items-center gap-4">
      <NuxtLink to="/dashboard/links" class="text-foreground" aria-label="MIK Architecture Links">
        <MikLogo
          class="
            hidden h-[15px] w-auto
            sm:block
          "
        />
        <MikLogo
          short class="
            h-[15px] w-auto
            sm:hidden
          "
        />
      </NuxtLink>
      <span class="h-6 w-px bg-border" aria-hidden="true" />
      <DropdownMenu>
        <DropdownMenuTrigger
          class="
            -ml-2 flex h-8 items-center gap-1.5 rounded-sm px-2
            font-['Catamaran'] text-xs font-semibold tracking-[.24em]
            text-primary uppercase
            hover:bg-accent
            data-[state=open]:bg-accent
            dark:text-[#a9d9d0]
          "
        >
          Links
          <ChevronDown class="size-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start" :side-offset="10" class="
            w-[360px] border-t-2 border-t-primary p-1.5
          "
        >
          <DropdownMenuItem
            v-for="app in apps"
            :key="app.name"
            as-child
            class="items-start gap-3 p-2.5"
            :class="app.current ? 'bg-accent' : ''"
          >
            <a
              :href="app.href" :aria-current="app.current ? 'page' : undefined" class="
                grid grid-cols-[20px_1fr_auto]
              "
            >
              <component
                :is="app.icon" class="
                  mt-0.5 size-4 text-primary
                  dark:text-[#a9d9d0]
                " aria-hidden="true"
              />
              <span class="min-w-0">
                <span
                  class="
                    block font-['Catamaran'] text-[15px] leading-tight
                    font-semibold text-foreground
                  "
                >{{ app.name }}</span>
                <span
                  class="block text-[13px] leading-snug text-muted-foreground"
                >{{ app.desc }}</span>
              </span>
              <span class="pt-0.5 text-xs text-muted-foreground">{{ app.host }}</span>
            </a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>

    <nav
      :aria-label="t('dashboard.title')"
      class="
        order-3 flex w-full gap-0.5 overflow-x-auto rounded-sm border bg-white
        p-0.5
        sm:order-0 sm:w-auto
        dark:bg-card
      "
    >
      <NuxtLink
        v-for="s in sections"
        :key="s.key"
        :to="s.url"
        :aria-current="s.active ? 'page' : undefined"
        class="
          shrink-0 rounded-[1px] px-3 py-[7px] text-[13px] leading-none
          font-bold text-muted-foreground
          hover:bg-background
        "
        :class="s.active ? `
          bg-primary text-primary-foreground
          hover:bg-primary
        ` : ''"
      >
        {{ t(s.title) }}
      </NuxtLink>
    </nav>

    <div
      id="dashboard-header-actions"
      class="
        order-4 flex w-full flex-wrap items-center gap-2
        sm:order-0 sm:ml-auto sm:w-auto sm:flex-1 sm:flex-nowrap sm:justify-end
      "
    />

    <DropdownMenu>
      <DropdownMenuTrigger
        class="
          ml-auto flex size-8 shrink-0 items-center justify-center rounded-sm
          bg-accent text-xs font-bold text-primary
          sm:ml-0
          dark:text-[#a9d9d0]
        "
        :aria-label="userEmail || t('logout.action')"
      >
        {{ initial }}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" :side-offset="10" class="min-w-60">
        <DropdownMenuLabel class="text-xs font-normal text-muted-foreground">
          {{ userEmail }}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem as-child>
          <NuxtLink to="/dashboard/migrate">
            <FolderSync aria-hidden="true" />
            {{ t('nav.migrate') }}
          </NuxtLink>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Languages aria-hidden="true" class="mr-2 size-4" />
            {{ t('layouts.header.select_language') }}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem v-for="locale in locales" :key="locale.code" @click="setLocale(locale.code)">
              <span>{{ locale.emoji }}</span>
              {{ locale.name }}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Sun
              aria-hidden="true" class="
                mr-2 size-4
                dark:hidden
              "
            />
            <Moon
              aria-hidden="true" class="
                mr-2 hidden size-4
                dark:block
              "
            />
            {{ t('theme.toggle') }}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem @click="colorMode.preference = 'light'">
              <Sun aria-hidden="true" />
              {{ t('theme.light') }}
            </DropdownMenuItem>
            <DropdownMenuItem @click="colorMode.preference = 'dark'">
              <Moon aria-hidden="true" />
              {{ t('theme.dark') }}
            </DropdownMenuItem>
            <DropdownMenuItem @click="colorMode.preference = 'system'">
              <Laptop aria-hidden="true" />
              {{ t('theme.system') }}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" @select.prevent="logoutOpen = true">
          <LogOut aria-hidden="true" />
          {{ t('logout.action') }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <DashboardLogout v-model:open="logoutOpen" :show-trigger="false" />
  </header>
</template>

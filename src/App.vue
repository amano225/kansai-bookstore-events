<script setup lang="ts">
import { computed, ref } from 'vue'
import events from './data/events.json'
import site from './data/site.json'

interface BookstoreEvent {
  id: string
  title: string
  subtitle: string
  date: string
  startTime: string
  endTime: string
  area: string
  venue: string
  category: string
  fee: string
  application: string
  sourceName: string
  sourceUrl: string
  checkedAt: string
}

const allEvents = events as BookstoreEvent[]
const query = ref('')
const area = ref('すべて')
const category = ref('すべて')
const upcomingOnly = ref(true)

const areas = computed(() => ['すべて', ...new Set(allEvents.map((event) => event.area))])
const categories = computed(() => ['すべて', ...new Set(allEvents.map((event) => event.category))])
const today = new Date()
today.setHours(0, 0, 0, 0)

const visibleEvents = computed(() =>
  allEvents
    .filter((event) => !upcomingOnly.value || new Date(`${event.date}T23:59:59+09:00`) >= today)
    .filter((event) => area.value === 'すべて' || event.area === area.value)
    .filter((event) => category.value === 'すべて' || event.category === category.value)
    .filter((event) => {
      const text = `${event.title} ${event.subtitle} ${event.venue} ${event.area} ${event.category}`.toLowerCase()
      return text.includes(query.value.trim().toLowerCase())
    })
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
)

const lastCheckedAt = computed(() =>
  allEvents.map((event) => event.checkedAt).sort().at(-1) ?? '',
)
const updatedAt = computed(() =>
  new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Tokyo',
  }).format(new Date(`${site.updatedAt}T12:00:00+09:00`)),
)

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('ja-JP', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Tokyo',
  }).format(new Date(`${date}T12:00:00+09:00`))
}

function formatTime(event: BookstoreEvent): string {
  return event.endTime ? `${event.startTime}〜${event.endTime}` : `${event.startTime}〜`
}
</script>

<template>
  <main>
    <header class="hero">
      <p class="eyebrow">KANSAI BOOKSTORE EVENTS</p>
      <h1>関西書店イベント</h1>
      <p class="lead">大阪から日帰りできる書店イベント・読書イベントを、公式情報へのリンクと一緒にまとめています。</p>
      <p class="updated">最終更新日：{{ updatedAt }} ／ 情報確認日：{{ lastCheckedAt }} ／ 掲載 {{ visibleEvents.length }} 件</p>
    </header>

    <section class="filters" aria-label="イベントの絞り込み">
      <label>
        <span>キーワード</span>
        <input v-model="query" type="search" placeholder="書店名・著者名・イベント名" />
      </label>
      <label>
        <span>エリア</span>
        <select v-model="area">
          <option v-for="item in areas" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label>
        <span>種類</span>
        <select v-model="category">
          <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
      <label class="check">
        <input v-model="upcomingOnly" type="checkbox" />
        <span>今後のイベントだけ</span>
      </label>
    </section>

    <section v-if="visibleEvents.length" class="event-list" aria-label="イベント一覧">
      <article v-for="event in visibleEvents" :key="event.id" class="event-card">
        <div class="date-block">
          <strong>{{ formatDate(event.date) }}</strong>
          <span>{{ formatTime(event) }}</span>
        </div>
        <div class="event-body">
          <p class="tags"><span>{{ event.area }}</span><span>{{ event.category }}</span></p>
          <h2>{{ event.title }}</h2>
          <p v-if="event.subtitle" class="subtitle">{{ event.subtitle }}</p>
          <dl>
            <div><dt>会場</dt><dd>{{ event.venue }}</dd></div>
            <div><dt>参加費</dt><dd>{{ event.fee }}</dd></div>
            <div><dt>申込</dt><dd>{{ event.application }}</dd></div>
          </dl>
          <a :href="event.sourceUrl" target="_blank" rel="noreferrer">{{ event.sourceName }}で詳細を見る</a>
        </div>
      </article>
    </section>

    <section v-else class="empty">
      <h2>条件に合うイベントがありません</h2>
      <p>キーワードや絞り込み条件を変えてみてください。</p>
    </section>

    <footer>
      <p>日時・参加費・申込方法は変更される場合があります。参加前にリンク先の公式情報を確認してください。</p>
      <p>イベント情報は定期的に確認し、GitHub上のデータファイルを更新して公開しています。</p>
    </footer>
  </main>
</template>

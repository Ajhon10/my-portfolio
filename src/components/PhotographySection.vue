<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { usePhotographyProvider, type Photograph } from '@/composables/provider/photography.provider'
import { useSiteBranding } from '@/composables/useSiteBranding'

const props = defineProps<{ preview?: boolean }>()
const previewLimit = 4
const galleryPageSize = 100
const provider = usePhotographyProvider()
const { resolveAssetUrl } = useSiteBranding()
const photos = ref<Photograph[]>([])
const loading = ref(true)
const failed = ref(false)
const category = ref<string | null>(null)
const selected = ref<Photograph | null>(null)
const dialog = ref<HTMLDialogElement>()
const categories = computed(() => [...new Set(photos.value.map((photo) => photo.category))])
const visiblePhotos = computed(() =>
	props.preview
		? photos.value.slice(0, previewLimit)
		: photos.value.filter((photo) => category.value === null || photo.category === category.value),
)

async function load() {
	loading.value = true
	failed.value = false
	const pageSize = props.preview ? previewLimit + 1 : galleryPageSize
	const collection: Photograph[] = []

	while (true) {
		const response = await provider.listPublished(pageSize, collection.length)
		if (!response.success || !response.data) {
			failed.value = true
			break
		}
		collection.push(...response.data)
		if (props.preview || response.data.length < pageSize) break
	}

	photos.value = collection
	loading.value = false
}

async function open(photo: Photograph) {
	selected.value = photo
	await nextTick()
	dialog.value?.showModal()
}
onMounted(load)
</script>
<template>
	<section id="photography" class="section" aria-labelledby="photography-title">
		<div class="max-w-6xl mx-auto">
			<template v-if="preview">
				<p class="eyebrow">A DIFFERENT WAY OF SEEING</p>
				<h2 id="photography-title" class="heading-2">Life, through <span class="text-gradient-blue">my lens.</span></h2>
			</template>
			<h1 v-else id="photography-title" class="heading-2">Photography</h1>
			<p class="photo-intro">
				A collection of moments, places, and the details in between. Away from the code, this is where my curiosity
				goes.
			</p>
			<div v-if="!preview && categories.length > 1 && !failed" class="photo-filters">
				<button type="button" :aria-pressed="category === null" @click="category = null">All</button>
				<button v-for="c in categories" :key="c" type="button" :aria-pressed="category === c" @click="category = c">
					{{ c }}
				</button>
			</div>
			<p v-if="loading" role="status" class="py-20">Loading photographs...</p>
			<div v-else-if="failed" role="alert" class="py-20">
				The gallery could not be loaded. <button class="folio-text-link" @click="load">Try again</button>
			</div>
			<div v-else-if="!visiblePhotos.length" class="gallery-empty">
				<span>&#8599;</span>
				<h2>A little space for new perspectives.</h2>
				<p>Photographs will appear here as the collection grows.</p>
			</div>
			<div v-else class="photo-grid" :class="{ 'photo-pairs': visiblePhotos.length <= 4 }">
				<button v-for="photo in visiblePhotos" :key="photo.id" type="button" class="photo-item" @click="open(photo)">
					<img :src="resolveAssetUrl(photo.imageUrl)" :alt="photo.altText" loading="lazy" /><span class="photo-label"
						><strong>{{ photo.title }}</strong
						><span>{{ photo.location || photo.category }} &#8599;</span></span
					>
				</button>
			</div>
			<router-link
				v-if="preview && !loading && !failed && photos.length > previewLimit"
				:to="{ name: 'photography' }"
				class="folio-text-link photo-more"
			>
				View more photos <span aria-hidden="true">&#8599;</span>
			</router-link>
			<dialog
				ref="dialog"
				class="photo-dialog"
				aria-labelledby="photograph-title"
				@click="$event.target === dialog && dialog?.close()"
				@close="selected = null"
			>
				<div v-if="selected">
					<button class="photo-close" aria-label="Close photograph" @click="dialog?.close()">Close ×</button
					><img :src="resolveAssetUrl(selected.imageUrl)" :alt="selected.altText" />
					<h2 id="photograph-title">{{ selected.title }}</h2>
					<p>{{ selected.caption }}</p>
					<p>{{ selected.location }}</p>
				</div>
			</dialog>
		</div>
	</section>
</template>
<style scoped>
.photo-intro {
	max-width: 580px;
	color: var(--folio-muted);
	line-height: 1.9;
	margin: 25px 0 50px;
}
.photo-filters {
	display: flex;
	gap: 12px;
	flex-wrap: wrap;
	margin-bottom: 35px;
}
.photo-filters button {
	border: 1px solid var(--folio-line);
	padding: 8px 16px;
	border-radius: 30px;
	font-size: 13px;
}
.photo-filters button[aria-pressed='true'] {
	color: var(--folio-surface);
	background: var(--folio-accent);
}
.photo-grid {
	columns: 3;
	column-gap: 25px;
}
.photo-pairs {
	columns: 2;
}
.photo-item {
	display: block;
	width: 100%;
	break-inside: avoid;
	margin-bottom: 35px;
	text-align: left;
}
.photo-item img {
	width: 100%;
	border-radius: 4px;
	transition: filter 0.3s;
}
.photo-item:hover img {
	filter: brightness(1.1);
}
.photo-label {
	display: flex;
	justify-content: space-between;
	gap: 12px;
	margin-top: 14px;
	font-size: 12px;
}
.photo-label > span {
	color: var(--folio-muted);
}
.photo-more {
	min-height: 44px;
}
.gallery-empty {
	border-top: 1px solid var(--folio-line);
	padding: 70px 0;
}
.gallery-empty > span {
	color: var(--folio-accent);
	font-size: 40px;
}
.gallery-empty h2 {
	font-size: 25px;
	margin: 18px 0 10px;
}
.gallery-empty p {
	color: var(--folio-muted);
}
.photo-dialog {
	max-width: 95vw;
	width: 1000px;
	max-height: 95vh;
	padding: 28px;
	background: var(--folio-surface);
	color: var(--folio-ink);
	border: 1px solid var(--folio-line);
}
.photo-dialog::backdrop {
	background: var(--folio-overlay);
}
.photo-dialog img {
	max-height: 70vh;
	max-width: 100%;
	margin: auto;
}
.photo-dialog h2 {
	margin-top: 18px;
	font-size: 22px;
}
.photo-dialog p {
	color: var(--folio-muted);
	margin-top: 8px;
}
.photo-close {
	display: block;
	margin: 0 0 16px auto;
}
@media (max-width: 800px) {
	.photo-grid {
		columns: 2;
	}
}
@media (max-width: 500px) {
	.photo-grid {
		columns: 1;
	}
}
</style>

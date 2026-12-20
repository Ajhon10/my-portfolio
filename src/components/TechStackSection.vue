<script setup lang="ts">
import { useTechStackProvider } from '@/composables/provider/tech-stack.provider'
import { techDescriptions } from '@/content/tech-descriptions'
import type { TechStack } from '@/types'
import { computed, nextTick, onMounted, ref } from 'vue'

const provider = useTechStackProvider()
const items = ref<TechStack[]>([])
const loading = ref(true)
const failedIcons = ref(new Set<string>())
const selected = ref<TechStack | null>(null)
const dialog = ref<HTMLDialogElement>()
const description = computed(() => {
	const tech = selected.value
	if (!tech) return ''

	const category = tech.category?.trim()
	return (
		techDescriptions.get(tech.name.trim().toLowerCase()) ??
		(category ? `Listed under ${category} in my tech stack.` : 'A description has yet to be added for this tool.')
	)
})

async function openDetails(tech: TechStack) {
	selected.value = tech
	await nextTick()
	dialog.value?.showModal()
}

onMounted(async () => {
	const res = await provider.list()
	if (res.success && res.data)
		items.value = res.data.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
	loading.value = false
})
</script>

<template>
	<section id="tech" class="section bg-gradient-to-b from-brand-black to-brand-gray-950 overflow-hidden">
		<div class="max-w-6xl mx-auto">
			<div class="text-center mb-14">
				<div class="text-brand-blueLight font-mono text-sm uppercase tracking-widest mb-3">Tech Stack</div>
				<h2 class="heading-2">Tools <span class="text-gradient-blue">I love working with</span></h2>
			</div>

			<div v-if="loading" class="text-center text-brand-gray-500">Loading stack&hellip;</div>
			<div v-else-if="items.length === 0" class="text-center text-brand-gray-500">No tech stack listed yet.</div>
			<ul v-else class="tech-collection" role="list" aria-label="Technology stack">
				<li v-for="tech in items" :key="tech.id">
					<button
						type="button"
						class="tech-pill group"
						aria-haspopup="dialog"
						aria-controls="tech-details"
						@click="openDetails(tech)"
					>
						<span v-if="tech.iconUrl && !failedIcons.has(tech.id)" class="tech-icon">
							<img :src="tech.iconUrl" alt="" class="w-7 h-7 object-contain" @error="failedIcons.add(tech.id)" />
						</span>
						<span v-else class="tech-fallback" aria-hidden="true">{{ tech.name.charAt(0) }}</span>
						<span class="text-sm font-semibold text-brand-gray-200 group-hover:text-white transition-colors">
							{{ tech.name }}
						</span>
					</button>
				</li>
			</ul>
		</div>
		<dialog
			id="tech-details"
			ref="dialog"
			class="tech-drawer"
			aria-labelledby="tech-details-title"
			aria-describedby="tech-details-description"
			@click.self="dialog?.close()"
			@close="selected = null"
		>
			<div v-if="selected" class="tech-drawer-content">
				<button type="button" autofocus class="tech-drawer-close" @click="dialog?.close()">Close</button>
				<h3 id="tech-details-title">{{ selected.name }}</h3>
				<p id="tech-details-description">{{ description }}</p>
			</div>
		</dialog>
	</section>
</template>

<style scoped>
.tech-collection {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 12px;
}
.tech-pill {
	display: flex;
	align-items: center;
	gap: 12px;
	width: 100%;
	min-width: 150px;
	padding: 12px 16px;
	border: 1px solid rgb(255 255 255 / 0.1);
	border-radius: 12px;
	background: rgb(255 255 255 / 0.05);
	text-align: left;
	overflow-wrap: anywhere;
	transition:
		border-color 160ms ease,
		background-color 160ms ease;
}
.tech-pill:hover,
.tech-pill:focus-visible {
	border-color: rgb(0 102 255 / 0.5);
	background: rgb(0 102 255 / 0.1);
}
.tech-icon,
.tech-fallback {
	width: 32px;
	height: 32px;
	flex: 0 0 auto;
	display: grid;
	place-items: center;
}
.tech-fallback {
	border-radius: 8px;
	background: rgb(0 102 255 / 0.2);
	font:
		700 14px 'JetBrains Mono',
		monospace;
	color: var(--folio-accent);
}
.tech-drawer {
	position: fixed;
	inset: 0 0 0 auto;
	margin: 0;
	width: min(28rem, calc(100% - 2rem));
	height: 100%;
	max-width: none;
	max-height: none;
	border-inline-start: 1px solid var(--folio-line);
	background: var(--folio-bg);
	color: var(--folio-ink);
	box-shadow: -12px 0 48px rgb(9 15 27 / 0.16);
	overscroll-behavior: contain;
}
.tech-drawer[open] {
	animation: tech-drawer-enter 260ms ease-out;
}
.tech-drawer::backdrop {
	background: rgb(9 15 27 / 0.5);
}
:global(html:has(.tech-drawer[open])) {
	overflow: hidden;
}
.tech-drawer-content {
	min-height: 100%;
	padding: clamp(20px, 5vw, 36px);
	overflow-wrap: anywhere;
}
.tech-drawer-close {
	display: block;
	min-height: 44px;
	margin: 0 0 28px auto;
	padding: 0 16px;
	border: 1px solid var(--folio-line);
	border-radius: 10px;
	font-size: 0.875rem;
	font-weight: 600;
}
.tech-drawer-close:hover {
	background: var(--folio-surface);
}
.tech-drawer h3 {
	font-size: clamp(1.75rem, 5vw, 2.25rem);
	font-weight: 700;
	line-height: 1.2;
}
.tech-drawer p {
	margin-top: 16px;
	color: var(--folio-muted);
	line-height: 1.7;
}
@keyframes tech-drawer-enter {
	from {
		transform: translateX(100%);
	}
	to {
		transform: translateX(0);
	}
}
@media (prefers-reduced-motion: reduce) {
	.tech-drawer[open] {
		animation: none;
	}
}
@media (max-width: 520px) {
	.tech-collection {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.tech-pill {
		min-width: 0;
		padding: 11px 12px;
	}
}
</style>

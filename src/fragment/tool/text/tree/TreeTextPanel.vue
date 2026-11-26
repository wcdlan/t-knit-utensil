<script lang="ts" setup>
	import { computed } from 'vue';
	import { NButton, NInput } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';

	const props = defineProps<{
		value: string;
		warning: string;
	}>();

	const emit = defineEmits<{
		'update:value': [value: string];
		copy: [];
		blur: [];
	}>();

	const lineCount = computed(() => (props.value ? props.value.split('\n').length : 0));
</script>

<template>
	<div class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
		<div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-3 py-2">
			<h3 class="text-xs font-semibold text-slate-600">tree 文本</h3>
			<div class="flex items-center gap-2">
				<span class="text-[10px] text-slate-400">{{ lineCount }} 行 · {{ props.value.length }} 字符</span>
				<n-button :disabled="!props.value.trim()" secondary size="tiny" @click="emit('copy')">
					<template #icon>
						<TkuIcon :name="icons.copy" :size="14" />
					</template>
					复制
				</n-button>
			</div>
		</div>
		<div class="relative flex-1 p-2">
			<n-input
				:autosize="{ minRows: 16, maxRows: 32 }"
				:input-props="{ spellcheck: 'false', wrap: 'off' }"
				:value="props.value"
				class="font-mono"
				type="textarea"
				@blur="emit('blur')"
				@update:value="(value: string) => emit('update:value', value)"
			/>
			<!-- 空态占位层 -->
			<div
				v-if="!props.value.trim()"
				class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
			>
				<span class="text-xs text-slate-300">输入或粘贴 tree 文本，左侧结构将自动同步</span>
			</div>
		</div>
		<div class="border-t border-slate-100 px-3 py-1.5">
			<p v-if="props.warning" class="text-[11px] text-amber-600">{{ props.warning }}</p>
			<p v-else class="text-[11px] text-slate-400">修改后约 0.4 秒同步到左侧；空目录以结尾 / 标记。</p>
		</div>
	</div>
</template>

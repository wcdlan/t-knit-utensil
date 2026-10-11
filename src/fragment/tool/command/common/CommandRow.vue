<script lang="ts" setup>
	import { NButton, NTag } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import type { CommandItem } from '@/types/command';

	const props = defineProps<{
		/** 单条命令条目 */
		item: CommandItem;
	}>();

	const emit = defineEmits<{
		copy: [value: string, successText?: string];
	}>();
</script>

<template>
	<!-- CommandRow：单条命令卡片（命令本体点击即复制，附说明、示例与坑点提示） -->
	<div
		:class="props.item.danger ? 'border-red-200 hover:border-red-300' : 'border-slate-200 hover:border-blue-200'"
		class="rounded-lg border bg-white px-3 py-2.5 transition hover:shadow-sm"
	>
		<!-- 命令本体 + 标记 + 复制按钮 -->
		<div class="flex items-start gap-2">
			<code
				:title="props.item.command"
				class="min-w-0 flex-1 cursor-pointer break-all rounded-md bg-slate-800 px-2 py-1 font-mono text-xs leading-relaxed text-slate-50 transition hover:bg-slate-700"
				@click="emit('copy', props.item.command)"
			>
				{{ props.item.command }}
			</code>
			<div class="flex shrink-0 items-center gap-1">
				<n-tag v-if="props.item.hot" :bordered="false" round size="tiny" type="info">常用</n-tag>
				<n-tag v-if="props.item.danger" :bordered="false" round size="tiny" type="error">谨慎</n-tag>
				<n-button quaternary size="tiny" @click="emit('copy', props.item.command)">
					<TkuIcon :name="icons.copy" :size="14" />
				</n-button>
			</div>
		</div>

		<!-- 中文说明 -->
		<p class="mt-1.5 text-xs leading-relaxed text-slate-600">{{ props.item.description }}</p>

		<!-- 完整示例：点击示例文本同样复制 -->
		<div v-if="props.item.example" class="mt-1.5 flex items-start gap-2 rounded-md bg-slate-50 px-2 py-1.5">
			<span class="shrink-0 pt-0.5 text-[11px] text-slate-400">示例</span>
			<code
				class="min-w-0 flex-1 cursor-pointer break-all font-mono text-[11px] leading-relaxed text-slate-700 hover:text-blue-600"
				@click="emit('copy', String(props.item.example), '已复制示例命令')"
			>
				{{ props.item.example }}
			</code>
		</div>

		<!-- 备注 / 坑点提示 -->
		<p
			v-if="props.item.note"
			class="mt-1.5 flex items-start gap-1.5 rounded-md bg-amber-50 px-2 py-1.5 text-[11px] leading-relaxed text-amber-700"
		>
			<TkuIcon :name="icons.alert" :size="13" class="mt-0.5 shrink-0" />
			<span>{{ props.item.note }}</span>
		</p>
	</div>
</template>

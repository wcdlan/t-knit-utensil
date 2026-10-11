<script lang="ts" setup>
	import { NTag } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';

	const props = defineProps<{
		/** 命令类别名（Git / Maven / JDK / npm） */
		name: string;
		/** 数据集简介 */
		summary: string;
		/** 使用要点 / 注意事项 */
		tips: string[];
		/** 命令总条数 */
		total: number;
		/** 常用命令条数 */
		hotTotal: number;
	}>();
</script>

<template>
	<!-- CommandAboutPanel：命令速查覆盖范围、条数统计与使用要点（提示逐条双栏排列） -->
	<div class="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-3">
		<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
			<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/70 text-blue-600">
				<TkuIcon :name="icons.terminal" :size="18" />
			</span>
			<h3 class="text-sm font-semibold text-blue-800">{{ props.name }} 命令速查</h3>
			<n-tag :bordered="false" round size="tiny" type="info">{{ props.total }} 条</n-tag>
			<n-tag :bordered="false" round size="tiny">常用 {{ props.hotTotal }} 条</n-tag>
			<span class="text-xs text-slate-400">点击命令即可复制</span>
		</div>
		<p class="mt-1.5 text-[13px] leading-relaxed text-slate-600">{{ props.summary }}</p>
		<div class="mt-2 grid gap-x-6 gap-y-1.5 text-[13px] leading-relaxed text-slate-600 xl:grid-cols-2">
			<p v-for="tip in props.tips" :key="tip" class="flex items-start gap-1.5">
				<TkuIcon :name="icons.lightbulb" :size="14" class="mt-1 shrink-0 text-blue-500" />
				<span>{{ tip }}</span>
			</p>
		</div>
		<!-- 徽标说明：常用 / 谨慎两种标记的含义 -->
		<div
			class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-blue-100/70 pt-2 text-[11px] text-slate-500"
		>
			<span class="flex items-center gap-1.5">
				<n-tag :bordered="false" round size="tiny" type="info">常用</n-tag>
				高频命令，日常高频使用
			</span>
			<span class="flex items-center gap-1.5">
				<n-tag :bordered="false" round size="tiny" type="error">谨慎</n-tag>
				破坏性或不可逆操作，执行前请确认参数与目标
			</span>
		</div>
	</div>
</template>

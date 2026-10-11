<script lang="ts" setup>
	import { computed } from 'vue';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import type { Tool, ToolCardSize } from '@/types/tools';

	const props = defineProps<{
		tool: Tool;
		/** 卡片版式：md 默认紧凑卡片，lg 放大卡片（图标更大、字号更大并展示工具简介） */
		size?: ToolCardSize;
	}>();

	/** 是否放大版式 */
	const large = computed(() => props.size === 'lg');
</script>

<template>
	<!-- 工具卡片：跳转到对应工具页面（lg 版式用于条目较少的分组，如常用命令） -->
	<router-link
		:class="[
			'relative flex flex-col items-center rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md hover:shadow-blue-100/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group/card',
			large ? 'gap-2.5 p-5' : 'gap-2 p-4'
		]"
		:title="tool.description"
		:to="`/tool/${tool.id}`"
	>
		<!-- 最全徽标：功能最完整的工具（如 Base64 全能转换）右上角提示 -->
		<span
			v-if="tool.featured"
			:class="large ? 'top-2.5 right-2.5 text-[11px]' : 'top-2 right-2 text-[10px]'"
			class="absolute rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 px-2 py-0.5 font-semibold text-white shadow-sm"
		>
			最全
		</span>
		<span class="text-slate-500 transition-transform duration-200 group-hover/card:scale-110">
			<TkuIcon :name="tool.icon" :size="large ? 36 : 24" />
		</span>
		<span
			:class="
				large
					? 'text-base font-semibold text-slate-700 text-center leading-snug'
					: 'text-sm font-medium text-slate-700 text-center leading-tight'
			"
		>
			{{ tool.name }}
		</span>
		<!-- 简介：仅在放大版式中展示，最多 3 行 -->
		<span v-if="large" class="line-clamp-3 text-center text-xs leading-relaxed text-slate-500">
			{{ tool.description }}
		</span>
	</router-link>
</template>

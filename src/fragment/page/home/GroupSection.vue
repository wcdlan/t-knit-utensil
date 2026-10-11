<script lang="ts" setup>
	import { computed } from 'vue';
	import GroupHeader from './GroupHeader.vue';
	import ToolCard from './ToolCard.vue';
	import type { ToolGroup } from '@/types/tools';

	const props = defineProps<{
		group: ToolGroup;
		collapsed: boolean;
	}>();

	const emit = defineEmits<{
		toggle: [id: string];
	}>();

	/** 放大版式分组一行最多 3 个（lg 以下自动降为 2 个），其余分组沿用紧凑网格 */
	const gridClass = computed(() =>
		props.group.spacious
			? 'grid grid-cols-2 lg:grid-cols-3 gap-3.5'
			: 'grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3'
	);
</script>

<template>
	<!-- 分组区块：分组标题 + 工具卡片网格 -->
	<div class="mb-6">
		<!-- GroupHeader：分组标题行（点击折叠 / 展开） -->
		<GroupHeader :collapsed="collapsed" :group="group" @toggle="(id: string) => emit('toggle', id)" />

		<!-- 工具卡片网格：spacious 分组（常用命令）一行 3 个并放大卡片，其余分组保持紧凑 -->
		<div v-show="!collapsed" :class="gridClass">
			<!-- ToolCard：单个工具入口卡片 -->
			<ToolCard v-for="tool in group.tools" :key="tool.id" :size="group.spacious ? 'lg' : 'md'" :tool="tool" />
		</div>
	</div>
</template>

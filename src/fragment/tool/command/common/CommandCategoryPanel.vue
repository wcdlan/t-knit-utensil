<script lang="ts" setup>
	import { NButton, NCollapse, NCollapseItem, NTag } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import { joinCommandText } from '@/utils/command';
	import CommandRow from '@/fragment/tool/command/common/CommandRow.vue';
	import type { CommandCategory } from '@/types/command';

	const props = defineProps<{
		/** 过滤后的命令分类数据 */
		categories: CommandCategory[];
		/** 已展开的分类键 */
		expandedNames: string[];
		/** 是否处于筛选状态（无命中时展示对应文案） */
		filtering: boolean;
	}>();

	const emit = defineEmits<{
		'update:expandedNames': [value: string[]];
		copy: [value: string, successText?: string];
	}>();
</script>

<template>
	<!-- CommandCategoryPanel：按分类折叠展示命令卡片，支持一键复制整类命令 -->
	<div v-if="!props.categories.length" class="rounded-xl border border-dashed border-slate-200 py-10 text-center">
		<p class="text-sm text-slate-400">
			{{ props.filtering ? '没有匹配的命令，换个关键词或分类试试' : '暂无命令数据' }}
		</p>
	</div>

	<n-collapse
		v-else
		:expanded-names="props.expandedNames"
		@update:expanded-names="(value: string[]) => emit('update:expandedNames', value)"
	>
		<n-collapse-item v-for="category in props.categories" :key="category.key" :name="category.key">
			<template #header>
				<div class="flex flex-wrap items-center gap-2">
					<span class="text-sm font-semibold text-slate-700">{{ category.label }}</span>
					<n-tag :bordered="false" round size="tiny">{{ category.commands.length }}</n-tag>
					<span class="hidden text-xs text-slate-400 sm:inline">{{ category.description }}</span>
				</div>
			</template>
			<template #header-extra>
				<n-button
					quaternary
					size="tiny"
					@click.stop="
						emit('copy', joinCommandText(category), `已复制「${category.label}」${category.commands.length} 条命令`)
					"
				>
					<TkuIcon :name="icons.copy" :size="14" class="mr-1" />
					复制本类
				</n-button>
			</template>
			<div class="grid gap-2 xl:grid-cols-2">
				<!-- CommandRow：单条命令卡片（点击命令即复制） -->
				<CommandRow
					v-for="item in category.commands"
					:key="item.command"
					:item="item"
					@copy="(value: string, successText?: string) => emit('copy', value, successText)"
				/>
			</div>
		</n-collapse-item>
	</n-collapse>
</template>

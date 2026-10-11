<script lang="ts" setup>
	import { NButton, NInput, NSwitch, NTag } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import type { CommandCategoryOption } from '@/types/command';

	const props = defineProps<{
		/** 搜索关键词 */
		keyword: string;
		/** 当前分类筛选键 */
		categoryKey: string;
		/** 分类筛选选项（首项为全部分类） */
		options: CommandCategoryOption[];
		/** 是否只看常用命令 */
		hotOnly: boolean;
		/** 命令总条数 */
		total: number;
		/** 当前筛选命中的命令条数 */
		matched: number;
		/** 是否处于筛选状态（控制「重置筛选」按钮显示） */
		filtering: boolean;
		/** 命中分类是否已全部展开（控制展开/收起文案） */
		allExpanded: boolean;
		/** 搜索框占位文案（各命令工具自定义） */
		placeholder: string;
	}>();

	const emit = defineEmits<{
		'update:keyword': [value: string];
		'update:hotOnly': [value: boolean];
		'select-category': [value: string];
		'toggle-all': [];
		reset: [];
	}>();
</script>

<template>
	<!-- CommandToolbar：关键词搜索 + 只看常用开关 + 分类快捷筛选 + 命中统计与展开控制 -->
	<div class="rounded-xl border border-slate-200 bg-white px-4 py-3">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
			<n-input
				:placeholder="props.placeholder"
				:value="props.keyword"
				class="min-w-[220px] flex-1"
				clearable
				size="small"
				@update:value="(v: string) => emit('update:keyword', v)"
			>
				<template #prefix>
					<TkuIcon :name="icons.magnify" :size="16" class="text-slate-400" />
				</template>
			</n-input>
			<label class="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
				<n-switch :value="props.hotOnly" size="small" @update:value="(v: boolean) => emit('update:hotOnly', v)" />
				只看常用
			</label>
			<span class="text-xs text-slate-400">
				命中 <strong class="font-semibold text-slate-600">{{ props.matched }}</strong> / {{ props.total }} 条
			</span>
			<n-button v-if="props.filtering" quaternary size="tiny" @click="emit('reset')">重置筛选</n-button>
			<n-button class="ml-auto" quaternary size="tiny" @click="emit('toggle-all')">
				{{ props.allExpanded ? '收起全部分组' : '展开全部分组' }}
			</n-button>
		</div>

		<!-- 分类快捷筛选：点击标签切换分类，再次点击当前分类不会取消选中 -->
		<div class="mt-3 flex flex-wrap gap-1.5">
			<n-tag
				v-for="option in props.options"
				:key="option.key"
				:bordered="false"
				:checked="option.key === props.categoryKey"
				checkable
				size="small"
				@update:checked="() => emit('select-category', option.key)"
			>
				{{ option.label }}
				<span class="ml-1 text-[11px] opacity-70">{{ option.count }}</span>
			</n-tag>
		</div>
	</div>
</template>

<script lang="ts" setup>
	import { NButton, NPopconfirm, NSwitch } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import type { TreeNodeKind, TreeStats } from '@/types/tree';

	const props = defineProps<{
		stats: TreeStats;
		alignComments: boolean;
		importing: boolean;
	}>();

	const emit = defineEmits<{
		add: [kind: TreeNodeKind];
		'expand-all': [];
		'collapse-all': [];
		'update:align-comments': [value: boolean];
		'load-example': [];
		'import-folder': [];
	}>();
</script>

<template>
	<div class="flex flex-wrap items-center gap-2">
		<n-button size="small" type="primary" @click="emit('add', 'dir')">
			<template #icon>
				<TkuIcon :name="icons.folderPlus" :size="16" />
			</template>
			新增目录
		</n-button>
		<n-button secondary size="small" @click="emit('add', 'file')">
			<template #icon>
				<TkuIcon :name="icons.filePlus" :size="16" />
			</template>
			新增文件
		</n-button>
		<n-popconfirm @positive-click="emit('import-folder')">
			<template #trigger>
				<n-button :loading="props.importing" secondary size="small">
					<template #icon>
						<TkuIcon :name="icons.folderOpen" :size="16" />
					</template>
					导入文件夹
				</n-button>
			</template>
			导入本地文件夹将覆盖当前目录树，确定继续吗？
		</n-popconfirm>
		<span class="mx-1 h-5 w-px bg-slate-200"></span>
		<n-button quaternary size="small" @click="emit('expand-all')">
			<template #icon>
				<TkuIcon :name="icons.chevronDown" :size="16" />
			</template>
			全部展开
		</n-button>
		<n-button quaternary size="small" @click="emit('collapse-all')">
			<template #icon>
				<TkuIcon :name="icons.chevronRight" :size="16" />
			</template>
			全部折叠
		</n-button>
		<div class="ml-1 flex items-center gap-1.5">
			<span class="text-xs text-slate-500">注释对齐</span>
			<n-switch
				:value="props.alignComments"
				size="small"
				@update:value="(value: boolean) => emit('update:align-comments', value)"
			/>
		</div>
		<n-popconfirm @positive-click="emit('load-example')">
			<template #trigger>
				<n-button quaternary size="small">
					<template #icon>
						<TkuIcon :name="icons.refresh" :size="16" />
					</template>
					载入示例
				</n-button>
			</template>
			载入示例将覆盖当前目录树，确定继续吗？
		</n-popconfirm>
		<span class="ml-auto text-xs text-slate-500">
			共 {{ props.stats.total }} 个节点 · {{ props.stats.dirs }} 目录 / {{ props.stats.files }} 文件 ·
			{{ props.stats.maxDepth }} 层
		</span>
	</div>
</template>

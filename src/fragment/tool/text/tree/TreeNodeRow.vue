<script lang="ts" setup>
	import { computed } from 'vue';
	import { NButton, NInput, NPopconfirm } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import type { TreeAction, TreeNode } from '@/types/tree';

	defineOptions({ name: 'TreeNodeRow' });

	const props = defineProps<{
		node: TreeNode;
		isFirst: boolean;
		isLast: boolean;
	}>();

	const emit = defineEmits<{
		action: [action: TreeAction];
	}>();

	const hasChildren = computed(() => props.node.kind === 'dir' && props.node.children.length > 0);

	const removeConfirmText = computed(() =>
		props.node.kind === 'dir' && hasChildren.value
			? `确定删除目录「${props.node.name}」及其全部子项？`
			: `确定删除「${props.node.name}」？`
	);

	function forward(action: TreeAction) {
		emit('action', action);
	}

	/** 回车结束编辑，触发失焦规范化 */
	function blurOnEnter(event: KeyboardEvent) {
		(event.target as HTMLElement).blur();
	}
</script>

<template>
	<div>
		<div class="group flex flex-wrap items-center gap-x-1 gap-y-0.5 rounded-md px-1 py-0.5 hover:bg-blue-50/60">
			<!-- 展开 / 折叠；文件与空目录留同宽占位保持对齐 -->
			<button
				v-if="hasChildren"
				:title="props.node.expanded ? '折叠' : '展开'"
				class="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
				type="button"
				@click="forward({ type: 'toggle', id: props.node.id })"
			>
				<TkuIcon :name="props.node.expanded ? icons.chevronDown : icons.chevronRight" :size="14" />
			</button>
			<span v-else class="h-5 w-5 shrink-0"></span>

			<!-- 类型图标 -->
			<TkuIcon
				:class="props.node.kind === 'dir' ? 'shrink-0 text-blue-500' : 'shrink-0 text-slate-400'"
				:name="
					props.node.kind === 'dir'
						? props.node.expanded && hasChildren
							? icons.folderOpen
							: icons.folder
						: icons.file
				"
				:size="15"
			/>

			<!-- 名称：实时编辑，失焦时规范化 -->
			<n-input
				:bordered="false"
				:input-props="{ spellcheck: 'false' }"
				:value="props.node.name"
				class="min-w-0 flex-1 basis-40 font-mono"
				placeholder="名称"
				size="tiny"
				@blur="forward({ type: 'commit', id: props.node.id })"
				@keydown.enter="blurOnEnter"
				@update:value="(value: string) => forward({ type: 'rename', id: props.node.id, name: value })"
			/>

			<!-- 注释：可选，行尾同步到 tree 文本 -->
			<n-input
				:bordered="false"
				:value="props.node.comment"
				class="min-w-0 flex-1 basis-32"
				placeholder="注释"
				size="tiny"
				@blur="forward({ type: 'commit', id: props.node.id })"
				@keydown.enter="blurOnEnter"
				@update:value="(value: string) => forward({ type: 'comment', id: props.node.id, comment: value })"
			>
				<template #prefix>
					<span class="text-[11px] text-slate-300">#</span>
				</template>
			</n-input>

			<!-- 操作按钮：始终占位，避免 hover 时布局抖动 -->
			<div class="flex shrink-0 items-center gap-0.5 opacity-70 transition-opacity group-hover:opacity-100">
				<template v-if="props.node.kind === 'dir'">
					<n-button
						quaternary
						size="tiny"
						title="新增子目录"
						@click="forward({ type: 'add', parentId: props.node.id, kind: 'dir' })"
					>
						<template #icon>
							<TkuIcon :name="icons.folderPlus" :size="14" />
						</template>
					</n-button>
					<n-button
						quaternary
						size="tiny"
						title="新增子文件"
						@click="forward({ type: 'add', parentId: props.node.id, kind: 'file' })"
					>
						<template #icon>
							<TkuIcon :name="icons.filePlus" :size="14" />
						</template>
					</n-button>
				</template>
				<n-button
					:disabled="props.isFirst"
					quaternary
					size="tiny"
					title="上移"
					@click="forward({ type: 'move', id: props.node.id, direction: 'up' })"
				>
					<template #icon>
						<TkuIcon :name="icons.chevronUp" :size="14" />
					</template>
				</n-button>
				<n-button
					:disabled="props.isLast"
					quaternary
					size="tiny"
					title="下移"
					@click="forward({ type: 'move', id: props.node.id, direction: 'down' })"
				>
					<template #icon>
						<TkuIcon :name="icons.chevronDown" :size="14" />
					</template>
				</n-button>
				<n-popconfirm @positive-click="forward({ type: 'remove', id: props.node.id })">
					<template #trigger>
						<n-button quaternary size="tiny" title="删除">
							<template #icon>
								<TkuIcon :name="icons.delete" :size="14" />
							</template>
						</n-button>
					</template>
					{{ removeConfirmText }}
				</n-popconfirm>
			</div>
		</div>

		<!-- 子节点：递归渲染 -->
		<div v-if="hasChildren && props.node.expanded" class="ml-3 border-l border-slate-200/70 pl-1.5">
			<TreeNodeRow
				v-for="(child, index) in props.node.children"
				:key="child.id"
				:is-first="index === 0"
				:is-last="index === props.node.children.length - 1"
				:node="child"
				@action="forward"
			/>
		</div>
	</div>
</template>

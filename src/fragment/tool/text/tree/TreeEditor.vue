<script lang="ts" setup>
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import TreeNodeRow from './TreeNodeRow.vue';
	import type { TreeAction, TreeNode } from '@/types/tree';

	const props = defineProps<{
		nodes: TreeNode[];
	}>();

	const emit = defineEmits<{
		action: [action: TreeAction];
	}>();
</script>

<template>
	<div class="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
		<div class="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-3 py-2">
			<h3 class="text-xs font-semibold text-slate-600">结构编辑</h3>
			<span class="text-[10px] text-slate-400">修改后右侧立即更新</span>
		</div>
		<div class="max-h-[40rem] min-h-[26rem] overflow-y-auto p-2">
			<!-- 空态：无节点时提示添加入口 -->
			<div
				v-if="!props.nodes.length"
				class="flex h-full min-h-[24rem] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 text-center"
			>
				<TkuIcon :name="icons.fileTree" :size="36" class="text-slate-300" />
				<p class="text-xs text-slate-400">目录树为空，可在上方新增目录或文件，或直接编辑右侧文本</p>
			</div>
			<!-- TreeNodeRow：单个节点行（子节点在组件内部递归渲染） -->
			<TreeNodeRow
				v-for="(node, index) in props.nodes"
				:key="node.id"
				:is-first="index === 0"
				:is-last="index === props.nodes.length - 1"
				:node="node"
				@action="(action: TreeAction) => emit('action', action)"
			/>
		</div>
	</div>
</template>

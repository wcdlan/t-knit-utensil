<script lang="ts" setup>
	import { computed, ref } from 'vue';
	import { useMessage } from 'naive-ui';
	import { copyToClipboard } from '@/utils/clipboard';
	import { useDebounceFn } from '@/utils/debounce';
	import {
		createTreeNode,
		findTreeLocation,
		generateTreeText,
		getTreeStats,
		insertTreeNode,
		isSameTree,
		moveTreeNode,
		normalizeTreeNodeComment,
		normalizeTreeNodeName,
		parseTreeText,
		removeTreeNode,
		walkTree
	} from '@/utils/tree';
	import { pickFolderTree } from '@/utils/treeFolder';
	import { TREE_EXAMPLE_TEXT } from '@/data/tree';
	import AboutPanel from '@/fragment/tool/text/tree/AboutPanel.vue';
	import TreeToolbar from '@/fragment/tool/text/tree/TreeToolbar.vue';
	import TreeEditor from '@/fragment/tool/text/tree/TreeEditor.vue';
	import TreeTextPanel from '@/fragment/tool/text/tree/TreeTextPanel.vue';
	import type { TreeAction, TreeNode, TreeNodeKind } from '@/types/tree';

	/** 右侧注释是否按显示宽度对齐 */
	const alignComments = ref(true);
	/** 解析提示（仅展示第一条） */
	const warning = ref('');
	/** 右侧是否存在尚未解析的输入 */
	const hasPendingParse = ref(false);
	/** 是否正在导入本地文件夹 */
	const importing = ref(false);

	const message = useMessage();

	const initial = parseTreeText(TREE_EXAMPLE_TEXT);
	const tree = ref<TreeNode[]>(initial.nodes);
	const treeText = ref(generateTreeText(tree.value, { alignComments: alignComments.value }));

	const stats = computed(() => getTreeStats(tree.value));

	const debouncedParse = useDebounceFn((value: string) => applyParsedText(value), 400);

	/** 左侧改动后按当前树重新生成文本（程序化写入，不触发解析） */
	function refreshText() {
		treeText.value = generateTreeText(tree.value, { alignComments: alignComments.value });
		warning.value = '';
	}

	/** 右侧文本解析回树；只替换 tree，绝不回写 treeText，避免光标丢失 */
	function applyParsedText(value: string) {
		hasPendingParse.value = false;
		const result = parseTreeText(value, tree.value);
		warning.value = result.warnings[0] ?? '';
		if (!isSameTree(result.nodes, tree.value)) tree.value = result.nodes;
	}

	/** 左侧操作前先吃掉右侧未解析的输入，避免刚输入的内容被覆盖 */
	function flushPendingParse() {
		debouncedParse.cancel();
		if (hasPendingParse.value) applyParsedText(treeText.value);
	}

	function onTextInput(value: string) {
		treeText.value = value;
		hasPendingParse.value = true;
		debouncedParse(value);
	}

	function onTextBlur() {
		flushPendingParse();
	}

	/** 统一处理左树冒泡上来的操作 */
	function handleAction(action: TreeAction) {
		flushPendingParse();
		switch (action.type) {
			case 'toggle': {
				const location = findTreeLocation(tree.value, action.id);
				if (location) location.node.expanded = !location.node.expanded;
				return;
			}
			case 'rename': {
				const location = findTreeLocation(tree.value, action.id);
				if (!location) return;
				location.node.name = action.name;
				break;
			}
			case 'comment': {
				const location = findTreeLocation(tree.value, action.id);
				if (!location) return;
				location.node.comment = action.comment;
				break;
			}
			case 'commit': {
				const location = findTreeLocation(tree.value, action.id);
				if (!location) return;
				const name = normalizeTreeNodeName(location.node.name);
				const comment = normalizeTreeNodeComment(location.node.comment);
				if (name === location.node.name && comment === location.node.comment) return;
				location.node.name = name;
				location.node.comment = comment;
				break;
			}
			case 'add': {
				const name = action.kind === 'dir' ? '新建目录' : '新建文件';
				if (!insertTreeNode(tree.value, action.parentId, createTreeNode(name, action.kind))) return;
				break;
			}
			case 'remove': {
				if (!removeTreeNode(tree.value, action.id)) return;
				break;
			}
			case 'move': {
				if (!moveTreeNode(tree.value, action.id, action.direction)) return;
				break;
			}
		}
		refreshText();
	}

	/** 根级新增 */
	function addRoot(kind: TreeNodeKind) {
		flushPendingParse();
		tree.value.push(createTreeNode(kind === 'dir' ? '新建目录' : '新建文件', kind));
		refreshText();
	}

	/** 全部展开 / 折叠（不写入文本） */
	function toggleAll(expanded: boolean) {
		flushPendingParse();
		walkTree(tree.value, (node) => {
			if (node.kind === 'dir') node.expanded = expanded;
		});
	}

	function onAlignChange(value: boolean) {
		flushPendingParse();
		alignComments.value = value;
		refreshText();
	}

	function loadExample() {
		debouncedParse.cancel();
		hasPendingParse.value = false;
		const result = parseTreeText(TREE_EXAMPLE_TEXT);
		tree.value = result.nodes;
		refreshText();
	}

	/** 选择本地文件夹并覆盖当前目录树 */
	async function importFolder() {
		flushPendingParse();
		importing.value = true;
		try {
			const result = await pickFolderTree();
			if (!result) return;
			tree.value = [result.root];
			refreshText();
			warning.value = result.warnings.join('；');
			message.success(`已导入 ${getTreeStats(tree.value).total} 个节点`);
		} catch (error) {
			message.error(error instanceof Error ? error.message : '导入文件夹失败');
		} finally {
			importing.value = false;
		}
	}

	function copy() {
		if (!treeText.value.trim()) return;
		copyToClipboard(treeText.value);
	}
</script>

<template>
	<div class="space-y-4">
		<!-- AboutPanel：工具简介与 tree 文本格式说明 -->
		<AboutPanel />
		<!-- TreeToolbar：根级新增、导入文件夹、展开折叠、注释对齐、载入示例与节点统计 -->
		<TreeToolbar
			:align-comments="alignComments"
			:importing="importing"
			:stats="stats"
			@add="addRoot"
			@collapse-all="toggleAll(false)"
			@expand-all="toggleAll(true)"
			@import-folder="importFolder"
			@load-example="loadExample"
			@update:align-comments="onAlignChange"
		/>
		<div class="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
			<!-- TreeEditor：左侧可视化目录结构编辑区 -->
			<TreeEditor :nodes="tree" @action="handleAction" />
			<!-- TreeTextPanel：右侧可编辑 tree 文本与复制 -->
			<TreeTextPanel :value="treeText" :warning="warning" @blur="onTextBlur" @copy="copy" @update:value="onTextInput" />
		</div>
	</div>
</template>

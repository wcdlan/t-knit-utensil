<script lang="ts" setup>
	import { copyToClipboard } from '@/utils/clipboard';
	import { useCommandSearch } from '@/composable/command';
	import { GIT_COMMAND_SET } from '@/data/command/git';
	import CommandAboutPanel from '@/fragment/tool/command/common/CommandAboutPanel.vue';
	import CommandVariablePanel from '@/fragment/tool/command/common/CommandVariablePanel.vue';
	import CommandToolbar from '@/fragment/tool/command/common/CommandToolbar.vue';
	import CommandCategoryPanel from '@/fragment/tool/command/common/CommandCategoryPanel.vue';

	/** Git 命令速查数据集（静态数据定义于 data/command/git.ts） */
	const set = GIT_COMMAND_SET;
	/** 检索状态：关键词 / 分类 / 只看常用 / 分组展开 / 仓库地址与分支名变量 */
	const {
		keyword,
		categoryKey,
		hotOnly,
		expandedNames,
		variables,
		variableValues,
		variableFilled,
		categoryOptions,
		resolvedCategories,
		total,
		hotTotal,
		matched,
		filtering,
		allExpanded,
		toggleAll,
		reset,
		setVariable,
		fillVariablesExample,
		resetVariables,
		selectCategory
	} = useCommandSearch(set);

	/** 统一复制入口（第二个参数可自定义成功提示文案） */
	function copy(value: string, successText?: string) {
		copyToClipboard(value, successText);
	}
</script>

<template>
	<div class="space-y-4">
		<!-- CommandAboutPanel：Git 速查覆盖范围、条数统计与使用要点 -->
		<CommandAboutPanel :hot-total="hotTotal" :name="set.name" :summary="set.summary" :tips="set.tips" :total="total" />
		<!-- CommandVariablePanel：仓库地址与分支名输入，实时替换命令中的 <仓库地址> / <分支名> -->
		<CommandVariablePanel
			:filled="variableFilled"
			:values="variableValues"
			:variables="variables"
			@reset="resetVariables"
			@fill-example="fillVariablesExample"
			@update:value="setVariable"
		/>
		<!-- CommandToolbar：关键词搜索 / 只看常用 / 分类筛选 / 命中统计与展开控制 -->
		<CommandToolbar
			v-model:hot-only="hotOnly"
			v-model:keyword="keyword"
			:all-expanded="allExpanded"
			:category-key="categoryKey"
			:filtering="filtering"
			:matched="matched"
			:options="categoryOptions"
			:total="total"
			placeholder="搜索 Git 命令、参数或用途，如 rebase、撤销、force-with-lease"
			@reset="reset"
			@select-category="selectCategory"
			@toggle-all="toggleAll"
		/>
		<!-- CommandCategoryPanel：按场景分类折叠展示命令卡片（已代入仓库地址与分支名），点击命令即复制 -->
		<CommandCategoryPanel
			v-model:expanded-names="expandedNames"
			:categories="resolvedCategories"
			:filtering="filtering"
			@copy="copy"
		/>
	</div>
</template>

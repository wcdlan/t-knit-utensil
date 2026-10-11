<script lang="ts" setup>
	import { copyToClipboard } from '@/utils/clipboard';
	import { useCommandSearch } from '@/composable/command';
	import { MAVEN_COMMAND_SET } from '@/data/command/maven';
	import CommandAboutPanel from '@/fragment/tool/command/common/CommandAboutPanel.vue';
	import CommandToolbar from '@/fragment/tool/command/common/CommandToolbar.vue';
	import CommandCategoryPanel from '@/fragment/tool/command/common/CommandCategoryPanel.vue';

	/** Maven 命令速查数据集（静态数据定义于 data/command/maven.ts） */
	const set = MAVEN_COMMAND_SET;
	/** 检索状态：关键词 / 分类 / 只看常用 / 分组展开 */
	const {
		keyword,
		categoryKey,
		hotOnly,
		expandedNames,
		categoryOptions,
		categories,
		total,
		hotTotal,
		matched,
		filtering,
		allExpanded,
		toggleAll,
		reset,
		selectCategory
	} = useCommandSearch(set);

	/** 统一复制入口（第二个参数可自定义成功提示文案） */
	function copy(value: string, successText?: string) {
		copyToClipboard(value, successText);
	}
</script>

<template>
	<div class="space-y-4">
		<!-- CommandAboutPanel：Maven 速查覆盖范围、条数统计与使用要点 -->
		<CommandAboutPanel :hot-total="hotTotal" :name="set.name" :summary="set.summary" :tips="set.tips" :total="total" />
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
			placeholder="搜索 Maven goal、插件或用途，如依赖树、-pl、archetype"
			@reset="reset"
			@select-category="selectCategory"
			@toggle-all="toggleAll"
		/>
		<!-- CommandCategoryPanel：按场景分类折叠展示命令卡片，点击命令即复制 -->
		<CommandCategoryPanel
			v-model:expanded-names="expandedNames"
			:categories="categories"
			:filtering="filtering"
			@copy="copy"
		/>
	</div>
</template>

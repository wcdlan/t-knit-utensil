import { computed, ref, watch } from 'vue';
import {
	buildCategoryOptions,
	COMMAND_ALL_KEY,
	countCommands,
	countHotCommands,
	emptyCommandVariableValues,
	fillCommandVariableExamples,
	filterCommandCategories,
	hasCommandVariableValue,
	resolveCommandCategories
} from '@/utils/command';
import type { CommandSet } from '@/types/command';

/**
 * 常用命令工具的共享检索状态：
 * - 关键词搜索 / 分类筛选 / 只看常用三项条件互相叠加
 * - 分组展开状态默认全开，筛选条件变化时自动展开命中的分类，避免结果被折叠隐藏
 * - 数据集声明 variables 时（如 Git 的仓库地址 / 分支名），填写后命令中的占位符会实时替换
 *
 * Git / Maven / JDK / npm 四个命令工具的数据结构一致，检索逻辑集中在此，view 只做组装。
 */
export function useCommandSearch(set: CommandSet) {
	/** 搜索关键词 */
	const keyword = ref('');
	/** 当前分类筛选键，`all` 表示全部分类 */
	const categoryKey = ref(COMMAND_ALL_KEY);
	/** 是否只看常用命令 */
	const hotOnly = ref(false);
	/** 已展开的分类键（默认全部展开，保证首屏即有内容） */
	const expandedNames = ref<string[]>(set.categories.map((category) => category.key));

	/** 可动态替换的命令变量定义（未声明时为空数组） */
	const variables = computed(() => set.variables ?? []);
	/** 变量取值表（空串表示保留 `<占位符>`） */
	const variableValues = ref(emptyCommandVariableValues(set.variables ?? []));

	/** 工具栏分类筛选选项 */
	const categoryOptions = computed(() => buildCategoryOptions(set));
	/** 数据集命令总条数 */
	const total = computed(() => countCommands(set.categories));
	/** 数据集中常用命令条数 */
	const hotTotal = computed(() => countHotCommands(set));
	/** 过滤后的分类数据 */
	const categories = computed(() =>
		filterCommandCategories(set.categories, keyword.value, categoryKey.value, hotOnly.value)
	);
	/** 把变量值替换进命令后的分类数据（命令与示例即最终可复制的命令） */
	const resolvedCategories = computed(() => resolveCommandCategories(categories.value, variableValues.value));
	/** 是否已填写任意变量（控制「清空」按钮与提示显示） */
	const variableFilled = computed(() => hasCommandVariableValue(variableValues.value));
	/** 当前筛选条件命中的命令条数 */
	const matched = computed(() => countCommands(categories.value));
	/** 是否处于筛选状态（用于控制「重置」按钮显示） */
	const filtering = computed(() => !!keyword.value.trim() || categoryKey.value !== COMMAND_ALL_KEY || hotOnly.value);
	/** 命中的分类是否已全部展开（决定「展开/收起全部」文案） */
	const allExpanded = computed(
		() =>
			categories.value.length > 0 && categories.value.every((category) => expandedNames.value.includes(category.key))
	);

	/** 展开 / 收起全部命中分类 */
	function toggleAll() {
		expandedNames.value = allExpanded.value ? [] : categories.value.map((category) => category.key);
	}

	/** 清空全部筛选条件 */
	function reset() {
		keyword.value = '';
		categoryKey.value = COMMAND_ALL_KEY;
		hotOnly.value = false;
	}

	/** 更新单个变量的取值 */
	function setVariable(key: string, value: string) {
		variableValues.value = { ...variableValues.value, [key]: value };
	}

	/** 一键填入全部变量的示例值 */
	function fillVariablesExample() {
		variableValues.value = fillCommandVariableExamples(variables.value);
	}

	/** 清空全部变量，恢复 `<占位符>` 模板 */
	function resetVariables() {
		variableValues.value = emptyCommandVariableValues(variables.value);
	}

	/** 切换分类筛选：再次点击当前分类不取消（保持始终有分类选中） */
	function selectCategory(key: string) {
		categoryKey.value = key;
	}

	// 筛选条件变化后重新展开全部命中分类，避免搜索结果藏在折叠面板里
	watch([keyword, categoryKey, hotOnly], () => {
		expandedNames.value = categories.value.map((category) => category.key);
	});

	return {
		keyword,
		categoryKey,
		hotOnly,
		expandedNames,
		variables,
		variableValues,
		variableFilled,
		categoryOptions,
		categories,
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
	};
}

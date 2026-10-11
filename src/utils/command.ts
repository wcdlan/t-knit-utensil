// 常用命令工具静态函数（关键词检索、分类过滤与统计）
// 全部为纯函数，供 Git / Maven / JDK / npm 四个命令速查 view 与 composable 调用

import type {
	CommandCategory,
	CommandCategoryOption,
	CommandItem,
	CommandSet,
	CommandVariable,
	CommandVariableValues
} from '@/types/command';

/** 分类筛选中「全部分类」的占位键 */
export const COMMAND_ALL_KEY = 'all';

/** 单条命令是否命中关键词（命令本体 / 中文说明 / 示例 / 备注 / 补充关键词） */
function isItemMatched(item: CommandItem, query: string): boolean {
	if (!query) return true;
	return (
		item.command.toLowerCase().includes(query) ||
		item.description.toLowerCase().includes(query) ||
		(item.example ? item.example.toLowerCase().includes(query) : false) ||
		(item.note ? item.note.toLowerCase().includes(query) : false) ||
		(item.keywords ? item.keywords.some((word) => word.toLowerCase().includes(query)) : false)
	);
}

/**
 * 按关键词 / 分类 / 常用标记过滤命令分类
 * @param categories 全部命令分类
 * @param keyword 搜索关键词（忽略大小写，空串表示不过滤）
 * @param categoryKey 分类键，`all` 表示全部分类
 * @param hotOnly 是否只看标记为常用的命令
 * @returns 过滤后的分类数组，空分类会被剔除
 */
export function filterCommandCategories(
	categories: CommandCategory[],
	keyword = '',
	categoryKey = COMMAND_ALL_KEY,
	hotOnly = false
): CommandCategory[] {
	const query = keyword.trim().toLowerCase();
	return categories
		.filter((category) => categoryKey === COMMAND_ALL_KEY || category.key === categoryKey)
		.map((category) => ({
			...category,
			commands: category.commands.filter((item) => (!hotOnly || item.hot === true) && isItemMatched(item, query))
		}))
		.filter((category) => category.commands.length > 0);
}

/** 统计命令分类下的命令总条数 */
export function countCommands(categories: CommandCategory[]): number {
	return categories.reduce((total, category) => total + category.commands.length, 0);
}

/** 统计整套数据集中标记为常用的命令条数 */
export function countHotCommands(set: CommandSet): number {
	return set.categories.reduce(
		(total, category) => total + category.commands.filter((item) => item.hot === true).length,
		0
	);
}

/** 生成工具栏分类筛选选项（首项固定为「全部分类」） */
export function buildCategoryOptions(set: CommandSet): CommandCategoryOption[] {
	return [
		{ key: COMMAND_ALL_KEY, label: '全部分类', count: countCommands(set.categories) },
		...set.categories.map((category) => ({
			key: category.key,
			label: category.label,
			count: category.commands.length
		}))
	];
}

/** 把一组命令拼接为可复制的多行文本（用于「复制本类全部命令」） */
export function joinCommandText(category: CommandCategory): string {
	return category.commands.map((item) => item.command).join('\n');
}

/** 生成变量的初始取值表（全部为空串，命令中保留 `<占位符>` 原样） */
export function emptyCommandVariableValues(variables: CommandVariable[]): CommandVariableValues {
	return Object.fromEntries(variables.map((variable) => [variable.key, '']));
}

/** 是否已填写任意变量（用于控制「清空」按钮与提示的显示） */
export function hasCommandVariableValue(values: CommandVariableValues): boolean {
	return Object.values(values).some((value) => value.trim() !== '');
}

/** 一键填入全部变量的示例值 */
export function fillCommandVariableExamples(variables: CommandVariable[]): CommandVariableValues {
	return Object.fromEntries(variables.map((variable) => [variable.key, variable.example]));
}

/**
 * 把变量值替换进命令文本：仅替换恰好为 `<变量键>` 的占位符，
 * 值为空串时保留占位符，保证未填写时命令依旧是一份通用模板。
 */
export function applyCommandVariables(text: string, values: CommandVariableValues): string {
	let result = text;
	for (const [key, value] of Object.entries(values)) {
		const trimmed = value.trim();
		if (!trimmed) continue;
		result = result.split(`<${key}>`).join(trimmed);
	}
	return result;
}

/** 生成替换变量后的副本（命令与示例会同步替换，复制出去即为可直接执行的命令） */
export function resolveCommandCategories(
	categories: CommandCategory[],
	values: CommandVariableValues
): CommandCategory[] {
	if (!hasCommandVariableValue(values)) return categories;
	return categories.map((category) => ({
		...category,
		commands: category.commands.map((item) => ({
			...item,
			command: applyCommandVariables(item.command, values),
			example: item.example ? applyCommandVariables(item.example, values) : item.example
		}))
	}));
}

// 目录树生成器工具函数：节点创建、tree 文本生成 / 解析、树结构操作

import type {
	ParsedTreeLine,
	TreeLocation,
	TreeMoveDirection,
	TreeNode,
	TreeNodeKind,
	TreeParseResult,
	TreeParseStackItem,
	TreeStats,
	TreeTextLine,
	TreeTextOptions
} from '@/types/tree';

/** 解析时支持的四列缩进单元（含 ASCII 兼容写法） */
const INDENT_UNITS = ['│   ', '|   ', '    '];

/** 解析时支持的连接符（box-drawing 与 ASCII） */
const CONNECTOR_RE = /^(?:├── |└── |├─ |└─ |\|-- |`-- |\+-- )/;

/** 生成 / 解析共用的空目录标记 */
const DIR_SUFFIX = '/';

/** 创建节点唯一 ID */
export function createTreeId(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 创建树节点 */
export function createTreeNode(name: string, kind: TreeNodeKind, comment = ''): TreeNode {
	return {
		id: createTreeId(),
		name,
		kind,
		comment,
		children: [],
		expanded: true
	};
}

/** 单个码点的显示宽度：CJK / 全角 / 常见 emoji 记 2，组合符记 0 */
function charWidth(code: number): number {
	if (code === 0x200d || (code >= 0x0300 && code <= 0x036f)) return 0;
	if (
		(code >= 0x1100 && code <= 0x115f) ||
		(code >= 0x2e80 && code <= 0xa4cf) ||
		(code >= 0xac00 && code <= 0xd7a3) ||
		(code >= 0xf900 && code <= 0xfaff) ||
		(code >= 0xfe30 && code <= 0xfe6f) ||
		(code >= 0xff00 && code <= 0xff60) ||
		(code >= 0xffe0 && code <= 0xffe6) ||
		(code >= 0x1f300 && code <= 0x1f64f) ||
		(code >= 0x1f900 && code <= 0x1f9ff) ||
		(code >= 0x20000 && code <= 0x3fffd)
	) {
		return 2;
	}
	return 1;
}

/** 文本的显示宽度（中文字符按 2 列计算，保证注释对齐） */
function textWidth(text: string): number {
	let width = 0;
	for (const char of text) {
		width += charWidth(char.codePointAt(0) ?? 0);
	}
	return width;
}

/** 递归收集需要输出的行 */
function collectLines(nodes: TreeNode[], prefix: string, rootLevel: boolean, out: TreeTextLine[]): void {
	nodes.forEach((node, index) => {
		const isLast = index === nodes.length - 1;
		// 顶层节点不画连接符，子级用 ├── / └── 表示同级关系
		const connector = rootLevel ? '' : isLast ? '└── ' : '├── ';
		const suffix = node.kind === 'dir' && node.children.length === 0 ? DIR_SUFFIX : '';
		out.push({ prefix, label: `${connector}${node.name}${suffix}`, comment: node.comment });
		if (node.kind === 'dir' && node.children.length) {
			const childPrefix = rootLevel ? prefix : prefix + (isLast ? '    ' : '│   ');
			collectLines(node.children, childPrefix, false, out);
		}
	});
}

/** 生成 tree 文本；空目录以结尾 / 标记，注释可按键显示宽度对齐 */
export function generateTreeText(nodes: TreeNode[], options: TreeTextOptions = {}): string {
	const lines: TreeTextLine[] = [];
	collectLines(nodes, '', true, lines);
	if (!lines.length) return '';

	const align = options.alignComments ?? true;
	let maxWidth = 0;
	if (align) {
		for (const line of lines) {
			if (line.comment) maxWidth = Math.max(maxWidth, textWidth(line.prefix + line.label));
		}
	}

	return lines
		.map((line) => {
			const base = line.prefix + line.label;
			if (!line.comment) return base;
			if (!align) return `${base}  # ${line.comment}`;
			const padding = Math.max(2, maxWidth - textWidth(base) + 2);
			return `${base}${' '.repeat(padding)}# ${line.comment}`;
		})
		.join('\n');
}

/** 拆分单行：提取注释、缩进列与名称；无法识别为节点时返回 null */
function splitTreeLine(raw: string): ParsedTreeLine | null {
	let line = raw.replace(/\t/g, '    ');
	// 整行注释（# 后跟空白或行尾）直接跳过，避免被当成文件
	if (/^\s*#(?:\s|$)/.test(line)) return null;

	const commentMatch = line.match(/\s+#(?=\s|$)/);
	let comment = '';
	if (commentMatch?.index !== undefined) {
		comment = line.slice(commentMatch.index + commentMatch[0].length).trim();
		line = line.slice(0, commentMatch.index);
	}
	line = line.replace(/\s+$/, '');
	if (!line.trim()) return null;

	// 逐级消费四列缩进单元，得到缩进深度
	let consumed = 0;
	let rest = line;
	while (true) {
		const unit = INDENT_UNITS.find((candidate) => rest.startsWith(candidate));
		if (!unit) break;
		consumed += 4;
		rest = rest.slice(4);
	}

	const connectorMatch = rest.match(CONNECTOR_RE);
	let nameStart: number;
	if (connectorMatch) {
		nameStart = consumed + 4;
		rest = rest.slice(connectorMatch[0].length);
	} else {
		// 无连接符时回退为行首空白列数，兼容普通 2 / 4 空格缩进
		const leading = line.length - line.trimStart().length;
		nameStart = consumed + Math.max(0, leading - consumed);
		rest = line.trimStart();
	}

	const name = rest.trim();
	if (!name) return null;

	const isDirHint = name.endsWith(DIR_SUFFIX);
	return {
		nameStart,
		name: name.replace(/\/+$/, ''),
		comment,
		isDirHint
	};
}

/** 按「同一父级 + 同类型 + 同名 + 出现顺序」复用旧节点的 id 与展开状态 */
function reuseTreeState(nodes: TreeNode[], previous: TreeNode[]): void {
	const used = new Set<string>();
	for (const node of nodes) {
		const match = previous.find((item) => !used.has(item.id) && item.name === node.name && item.kind === node.kind);
		if (!match) continue;
		used.add(match.id);
		node.id = match.id;
		node.expanded = match.expanded;
		reuseTreeState(node.children, match.children);
	}
}

/** 解析 tree 文本为树结构；不抛异常，无法识别的行会被跳过并记录提示 */
export function parseTreeText(text: string, previous: TreeNode[] = []): TreeParseResult {
	const warnings: string[] = [];
	const source = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
	if (!source.trim()) return { nodes: [], warnings };

	if (source.includes('\t')) warnings.push('检测到 Tab 缩进，已按 4 空格展开解析');

	const roots: TreeNode[] = [];
	const stack: TreeParseStackItem[] = [];

	for (const raw of source.split('\n')) {
		// 空行跳过但不清空缩进栈，避免兄弟节点之间的空行改变层级
		if (!raw.trim()) continue;
		const parsed = splitTreeLine(raw);
		if (!parsed) continue;

		const node = createTreeNode(parsed.name, parsed.isDirHint ? 'dir' : 'file', parsed.comment);
		// 名称起始列不大于栈顶时不断弹栈，剩下的栈顶即父节点
		while (stack.length && parsed.nameStart <= stack[stack.length - 1].nameStart) stack.pop();
		const parent = stack[stack.length - 1]?.node ?? null;
		if (parent) {
			parent.children.push(node);
			// 有子节点的节点一律视为目录
			parent.kind = 'dir';
		} else {
			roots.push(node);
		}
		stack.push({ nameStart: parsed.nameStart, node });
	}

	// 反向复用上一版树的 id 与折叠状态，避免右侧编辑时左侧整体重挂载
	reuseTreeState(roots, previous);

	return { nodes: roots, warnings };
}

/** 查找节点在树中的位置 */
export function findTreeLocation(nodes: TreeNode[], id: string): TreeLocation | null {
	const walk = (list: TreeNode[], parent: TreeNode | null): TreeLocation | null => {
		for (let index = 0; index < list.length; index++) {
			const node = list[index];
			if (node.id === id) return { node, parent, siblings: list, index };
			const found = walk(node.children, node);
			if (found) return found;
		}
		return null;
	};
	return walk(nodes, null);
}

/** 在指定父节点下插入节点；parentId 为 null 时插入根级 */
export function insertTreeNode(nodes: TreeNode[], parentId: string | null, node: TreeNode): boolean {
	if (!parentId) {
		nodes.push(node);
		return true;
	}
	const location = findTreeLocation(nodes, parentId);
	if (!location || location.node.kind !== 'dir') return false;
	location.node.children.push(node);
	location.node.expanded = true;
	return true;
}

/** 删除指定节点（连同其子节点） */
export function removeTreeNode(nodes: TreeNode[], id: string): boolean {
	const location = findTreeLocation(nodes, id);
	if (!location) return false;
	location.siblings.splice(location.index, 1);
	return true;
}

/** 同级上移 / 下移 */
export function moveTreeNode(nodes: TreeNode[], id: string, direction: TreeMoveDirection): boolean {
	const location = findTreeLocation(nodes, id);
	if (!location) return false;
	const targetIndex = direction === 'up' ? location.index - 1 : location.index + 1;
	if (targetIndex < 0 || targetIndex >= location.siblings.length) return false;
	const [node] = location.siblings.splice(location.index, 1);
	location.siblings.splice(targetIndex, 0, node);
	return true;
}

/** 遍历整棵树 */
export function walkTree(nodes: TreeNode[], visit: (node: TreeNode) => void): void {
	for (const node of nodes) {
		visit(node);
		walkTree(node.children, visit);
	}
}

/** 统计节点总数、目录 / 文件数量与最大层级 */
export function getTreeStats(nodes: TreeNode[]): TreeStats {
	const stats: TreeStats = { total: 0, dirs: 0, files: 0, maxDepth: 0 };
	const walk = (list: TreeNode[], depth: number) => {
		for (const node of list) {
			stats.total++;
			stats.maxDepth = Math.max(stats.maxDepth, depth);
			if (node.kind === 'dir') stats.dirs++;
			else stats.files++;
			walk(node.children, depth + 1);
		}
	};
	walk(nodes, 1);
	return stats;
}

/** 比较两棵树的结构是否一致（忽略 id 与展开状态） */
export function isSameTree(a: TreeNode[], b: TreeNode[]): boolean {
	if (a.length !== b.length) return false;
	return a.every((node, index) => {
		const other = b[index];
		return (
			node.name === other.name &&
			node.kind === other.kind &&
			node.comment === other.comment &&
			isSameTree(node.children, other.children)
		);
	});
}

/** 规范化节点名称：去换行 / 控制符与首尾空白，去掉结尾的 /，空名回退「未命名」 */
export function normalizeTreeNodeName(name: string): string {
	const cleaned = name
		.replace(/[\r\n\t]/g, ' ')
		.trim()
		.replace(/\/+$/, '')
		.trim();
	return cleaned || '未命名';
}

/** 规范化节点注释：去换行 / 控制符与首尾空白 */
export function normalizeTreeNodeComment(comment: string): string {
	return comment.replace(/[\r\n\t]/g, ' ').trim();
}

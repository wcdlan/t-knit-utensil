// 目录树生成器工具相关类型

/** 树节点类型：目录 / 文件 */
export type TreeNodeKind = 'dir' | 'file';

/** 同级节点移动方向 */
export type TreeMoveDirection = 'up' | 'down';

/** 目录树节点 */
export interface TreeNode {
	/** 节点唯一 ID（用于 v-for key 与定位） */
	id: string;
	/** 节点名称（不含结尾的 /） */
	name: string;
	/** 节点类型 */
	kind: TreeNodeKind;
	/** 行尾注释（不含 # 前缀） */
	comment: string;
	/** 子节点（仅目录使用） */
	children: TreeNode[];
	/** 是否展开（仅目录使用，不参与文本生成） */
	expanded: boolean;
}

/** 树节点操作动作（行组件统一冒泡给 view 处理） */
export type TreeAction =
	| { type: 'rename'; id: string; name: string }
	| { type: 'comment'; id: string; comment: string }
	| { type: 'commit'; id: string }
	| { type: 'toggle'; id: string }
	| { type: 'add'; parentId: string | null; kind: TreeNodeKind }
	| { type: 'remove'; id: string }
	| { type: 'move'; id: string; direction: TreeMoveDirection };

/** 节点在树中的位置信息 */
export interface TreeLocation {
	/** 目标节点 */
	node: TreeNode;
	/** 父节点，根节点为 null */
	parent: TreeNode | null;
	/** 所在同级节点数组 */
	siblings: TreeNode[];
	/** 在同级数组中的索引 */
	index: number;
}

/** tree 文本生成选项 */
export interface TreeTextOptions {
	/** 是否按显示宽度对齐注释列，默认 true */
	alignComments?: boolean;
}

/** tree 文本解析结果 */
export interface TreeParseResult {
	/** 解析出的根节点列表 */
	nodes: TreeNode[];
	/** 解析过程中的提示信息（不中断解析） */
	warnings: string[];
}

/** 生成 tree 文本时的单行中间结构（工具函数内部使用） */
export interface TreeTextLine {
	/** 行前缀（含祖先层级的竖线 / 空白） */
	prefix: string;
	/** 连接符 + 节点名称 */
	label: string;
	/** 行尾注释 */
	comment: string;
}

/** 解析 tree 文本时的单行中间结构（工具函数内部使用） */
export interface ParsedTreeLine {
	/** 节点名称起始列（用于缩进栈判定层级） */
	nameStart: number;
	/** 节点名称 */
	name: string;
	/** 行尾注释 */
	comment: string;
	/** 名称是否以 / 结尾（空目录标记） */
	isDirHint: boolean;
}

/** 解析 tree 文本时的缩进栈元素（工具函数内部使用） */
export interface TreeParseStackItem {
	/** 节点名称起始列 */
	nameStart: number;
	/** 对应节点 */
	node: TreeNode;
}

/** 目录树统计信息 */
export interface TreeStats {
	/** 节点总数 */
	total: number;
	/** 目录数量 */
	dirs: number;
	/** 文件数量 */
	files: number;
	/** 最大层级（根节点为 1 层） */
	maxDepth: number;
}

/** 提供目录选择器的 Window 扩展（File System Access API，仅部分浏览器支持） */
export type TreePickerWindow = Window & {
	showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
};

/** 支持异步遍历的目录句柄（避免依赖 DOM.AsyncIterable 类型库） */
export type TreeDirectoryHandle = FileSystemDirectoryHandle & AsyncIterable<FileSystemHandle>;

/** 本地文件夹导入结果 */
export interface TreeFolderResult {
	/** 选中文件夹对应的根节点 */
	root: TreeNode;
	/** 导入过程中的提示（忽略目录、截断等） */
	warnings: string[];
}

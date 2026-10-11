/** 单条命令条目（命令速查工具的最小单元） */
export interface CommandItem {
	/** 命令本体，点击即复制，可直接粘贴到终端执行 */
	command: string;
	/** 中文说明：这条命令做什么、什么场景下用 */
	description: string;
	/** 完整可运行示例（可选，通常带具体参数与目标） */
	example?: string;
	/** 备注 / 坑点提示（可选，展示为醒目提示条） */
	note?: string;
	/** 是否常用：列表中带「常用」徽标，并可被「只看常用」开关过滤 */
	hot?: boolean;
	/** 是否危险操作（删除、强推、覆盖历史等）：带警示徽标 */
	danger?: boolean;
	/** 补充搜索关键词（英文原词、别名、缩写、参数名等） */
	keywords?: string[];
}

/** 命令分类（一个分类下聚合若干命令条目） */
export interface CommandCategory {
	/** 分类唯一键 */
	key: string;
	/** 分类名称 */
	label: string;
	/** 分类说明（一行，展示在分类标题旁） */
	description: string;
	/** 该分类下的命令条目 */
	commands: CommandItem[];
}

/** 一套命令速查数据集（Git / Maven / JDK / npm 各一份） */
export interface CommandSet {
	/** 工具 id，与路由 path、tools.ts 中的条目一致 */
	id: string;
	/** 命令类别名（Git / Maven / JDK / npm） */
	name: string;
	/** 一句话简介，展示在说明面板中 */
	summary: string;
	/** 使用要点 / 注意事项（说明面板中逐条展示） */
	tips: string[];
	/**
	 * 可动态替换的命令变量（可选）：填写后命令中的 `<变量键>` 会实时替换为输入值，
	 * 用于按实际仓库地址 / 分支名动态构建可复制执行的命令。
	 */
	variables?: CommandVariable[];
	/** 命令分类数据 */
	categories: CommandCategory[];
}

/** 命令中的变量定义（如 Git 的仓库地址、分支名） */
export interface CommandVariable {
	/** 变量键，命令文本中以 `<变量键>` 形式出现 */
	key: string;
	/** 输入框标签 */
	label: string;
	/** 输入框占位文案（给出常见取值示例） */
	placeholder: string;
	/** 示例值：一键填入演示时使用 */
	example: string;
}

/** 变量取值表（变量键 → 用户输入，空串表示保留 `<占位符>` 原样） */
export type CommandVariableValues = Record<string, string>;

/** 命令分类筛选标签（工具栏用，由数据集动态生成） */
export interface CommandCategoryOption {
	/** 分类键，'all' 表示全部分类 */
	key: string;
	/** 分类名称 */
	label: string;
	/** 该分类下的命令条数 */
	count: number;
}

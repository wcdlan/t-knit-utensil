export interface Tool {
	id: string;
	name: string;
	description: string;
	icon: string;
	/** 推荐标记：功能最完整/最全的工具，搜索与卡片中展示醒目徽标 */
	featured?: boolean;
}

/** 工具卡片版式：md 为默认紧凑卡片，lg 为放大卡片（更大图标与字号，并展示工具简介） */
export type ToolCardSize = 'md' | 'lg';

export interface ToolGroup {
	id: string;
	name: string;
	icon: string;
	/**
	 * 放大版式：用于条目较少、说明较长的分组（如常用命令）。
	 * 卡片一行最多 3 个（空间不足时自动降为 2 个），图标与字号同步放大并展示工具简介。
	 */
	spacious?: boolean;
	tools: Tool[];
}

// 本地文件夹导入：优先 File System Access API，降级为 webkitdirectory 文件选择

import type { TreeDirectoryHandle, TreeFolderResult, TreeNode, TreePickerWindow } from '@/types/tree';
import { createTreeNode } from '@/utils/tree';

/** 常见的大型 / 无关目录，导入时默认跳过 */
const IGNORED_DIRS = new Set([
	'node_modules',
	'.git',
	'.svn',
	'.hg',
	'dist',
	'build',
	'out',
	'.next',
	'.nuxt',
	'target',
	'.idea',
	'.vscode',
	'__pycache__',
	'.venv',
	'venv',
	'coverage'
]);

/** 单次导入的节点上限，避免超大目录卡死页面 */
const MAX_NODES = 2000;

/** 最大递归层级 */
const MAX_DEPTH = 16;

/** 当前浏览器是否支持目录选择器 */
function hasFolderPicker(): boolean {
	return typeof (window as TreePickerWindow).showDirectoryPicker === 'function';
}

/** 是否为用户取消选择 */
function isAbortError(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError';
}

/** 目录优先、名称自然排序 */
function compareNodes(a: TreeNode, b: TreeNode): number {
	if (a.kind !== b.kind) return a.kind === 'dir' ? -1 : 1;
	return a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
}

/** 递归排序整棵树的同级节点 */
function sortTree(node: TreeNode): void {
	node.children.sort(compareNodes);
	node.children.forEach(sortTree);
}

/** 使用 File System Access API 选择并扫描目录（可识别空目录） */
async function pickWithFileSystemAccess(): Promise<TreeFolderResult | null> {
	const picker = (window as TreePickerWindow).showDirectoryPicker;
	if (!picker) return null;

	let handle: FileSystemDirectoryHandle;
	try {
		handle = await picker.call(window);
	} catch (error) {
		if (isAbortError(error)) return null;
		throw error;
	}

	const warnings: string[] = [];
	let count = 0;
	let truncated = false;
	let depthLimited = false;
	let ignored = false;

	const scan = async (dir: TreeDirectoryHandle, depth: number): Promise<TreeNode> => {
		const node = createTreeNode(dir.name, 'dir');
		count++;
		if (depth >= MAX_DEPTH) {
			depthLimited = true;
			return node;
		}

		const entries: FileSystemHandle[] = [];
		for await (const entry of dir) entries.push(entry);
		entries.sort((a, b) => {
			if (a.kind !== b.kind) return a.kind === 'directory' ? -1 : 1;
			return a.name.localeCompare(b.name, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
		});

		for (const entry of entries) {
			if (count >= MAX_NODES) {
				truncated = true;
				break;
			}
			if (entry.kind === 'directory') {
				if (IGNORED_DIRS.has(entry.name)) {
					ignored = true;
					continue;
				}
				node.children.push(await scan(entry as TreeDirectoryHandle, depth + 1));
			} else {
				node.children.push(createTreeNode(entry.name, 'file'));
				count++;
			}
		}
		return node;
	};

	const root = await scan(handle as TreeDirectoryHandle, 0);
	sortTree(root);
	if (ignored) warnings.push('已忽略 node_modules、.git 等常见目录');
	if (depthLimited) warnings.push(`目录层级超过 ${MAX_DEPTH} 层，已截断`);
	if (truncated) warnings.push(`目录过大，仅导入前 ${MAX_NODES} 个节点`);

	return { root, warnings };
}

/** 降级方案：通过 <input webkitdirectory> 收集文件列表 */
function selectDirectoryFiles(): Promise<File[] | null> {
	return new Promise((resolve) => {
		const input = document.createElement('input');
		input.type = 'file';
		input.multiple = true;
		input.setAttribute('webkitdirectory', '');
		input.setAttribute('directory', '');
		input.style.display = 'none';

		let settled = false;
		const finish = (files: File[] | null) => {
			if (settled) return;
			settled = true;
			window.removeEventListener('focus', onWindowFocus);
			input.remove();
			resolve(files);
		};

		// 部分浏览器不派发 cancel 事件，窗口重新获得焦点后仍无文件则视为取消
		const onWindowFocus = () => {
			setTimeout(() => {
				if (!settled && !input.files?.length) finish(null);
			}, 300);
		};

		input.addEventListener('change', () => finish(input.files ? Array.from(input.files) : null), {
			once: true
		});
		input.addEventListener('cancel', () => finish(null), { once: true });
		window.addEventListener('focus', onWindowFocus);
		document.body.appendChild(input);
		input.click();
	});
}

/** 根据相对路径列表还原目录树（无法表达空目录） */
function buildFromFiles(files: File[]): TreeFolderResult | null {
	if (!files.length) return null;

	const warnings: string[] = ['当前浏览器无法读取空目录，已使用文件选择模式'];
	const firstPath = files[0].webkitRelativePath || files[0].name;
	const rootName = firstPath.split('/')[0] || '选择结果';
	const root = createTreeNode(rootName, 'dir');

	let count = 1;
	let truncated = false;
	let ignored = false;

	for (const file of files) {
		const segments = (file.webkitRelativePath || file.name).split('/');
		// webkitdirectory 路径至少包含「选中文件夹 / 文件名」两段
		if (segments.length < 2) continue;
		const rest = segments.slice(1);
		const dirSegments = rest.slice(0, -1);

		if (dirSegments.some((segment) => IGNORED_DIRS.has(segment))) {
			ignored = true;
			continue;
		}
		if (count >= MAX_NODES) {
			truncated = true;
			break;
		}

		let parent = root;
		for (const name of dirSegments) {
			let child = parent.children.find((item) => item.kind === 'dir' && item.name === name);
			if (!child) {
				child = createTreeNode(name, 'dir');
				parent.children.push(child);
				count++;
			}
			parent = child;
		}

		const fileName = rest[rest.length - 1];
		if (parent.children.some((item) => item.kind === 'file' && item.name === fileName)) continue;
		parent.children.push(createTreeNode(fileName, 'file'));
		count++;
	}

	sortTree(root);
	if (ignored) warnings.push('已忽略 node_modules、.git 等常见目录');
	if (truncated) warnings.push(`目录过大，仅导入前 ${MAX_NODES} 个节点`);

	return { root, warnings };
}

/**
 * 让用户选择本地文件夹并生成目录树。
 * 返回 null 表示用户取消；部分浏览器降级为文件选择，无法读取空目录。
 */
export async function pickFolderTree(): Promise<TreeFolderResult | null> {
	if (hasFolderPicker()) return pickWithFileSystemAccess();
	const files = await selectDirectoryFiles();
	if (!files?.length) return null;
	return buildFromFiles(files);
}

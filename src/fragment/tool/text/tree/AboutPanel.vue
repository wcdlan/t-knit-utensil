<template>
	<div class="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">
		<h3 class="mb-3 text-sm font-semibold text-blue-800">关于目录树生成器</h3>
		<p class="mb-2 text-sm leading-relaxed text-slate-600">
			左侧可视化编辑目录结构，右侧同步生成
			<code class="font-mono text-xs text-blue-800">tree</code>
			文本，可直接粘贴到 README 或技术文档。修改任意一侧，另一侧都会自动更新：左侧改动立即刷新右侧，右侧输入约 0.4
			秒后解析回左侧。
		</p>
		<p class="mb-2 text-sm leading-relaxed text-slate-600">
			每行可写 <code class="font-mono text-xs text-blue-800"># 注释</code>；空目录在文本中以结尾的
			<code class="font-mono text-xs text-blue-800">/</code>
			标记（如 <code class="font-mono text-xs text-blue-800">assets/</code>），以便与文件区分。解析同时兼容 4
			空格缩进、box-drawing 连接符与 <code class="font-mono text-xs text-blue-800">tree</code> 命令输出。
		</p>
		<p class="mb-2 text-sm leading-relaxed text-slate-600">
			支持「导入文件夹」直接读取本地目录结构：现代浏览器可完整识别空目录，其余浏览器自动降级为文件选择； 默认忽略
			node_modules、.git 等常见目录，单次最多导入 2000 个节点，超出会截断并在右侧提示。
		</p>
		<p class="text-sm leading-relaxed text-slate-600">
			左侧支持展开折叠、同级上移下移与删除；折叠状态不会写入文本，也不影响生成结果。
		</p>
	</div>
</template>

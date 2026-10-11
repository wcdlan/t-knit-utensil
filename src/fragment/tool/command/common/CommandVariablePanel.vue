<script lang="ts" setup>
	import { NButton, NInput } from 'naive-ui';
	import TkuIcon from '@/component/common/TkuIcon.vue';
	import { icons } from '@/data/icons';
	import type { CommandVariable, CommandVariableValues } from '@/types/command';

	const props = defineProps<{
		/** 可动态替换的变量定义（如仓库地址、分支名） */
		variables: CommandVariable[];
		/** 变量取值表 */
		values: CommandVariableValues;
		/** 是否已填写任意变量（控制「清空」按钮显示） */
		filled: boolean;
	}>();

	const emit = defineEmits<{
		'update:value': [key: string, value: string];
		'fill-example': [];
		reset: [];
	}>();
</script>

<template>
	<!-- CommandVariablePanel：命令变量输入（填写后命令与示例中的 <占位符> 实时替换为输入值） -->
	<div class="rounded-xl border border-slate-200 bg-white px-4 py-3">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
			<span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
				<TkuIcon :name="icons.terminal" :size="18" />
			</span>
			<div class="min-w-0">
				<div class="text-sm font-semibold text-slate-800">命令变量</div>
				<p class="text-xs text-slate-500">
					填写下方变量后，命令与示例里的
					<code class="rounded bg-slate-100 px-1 font-mono text-[11px] text-slate-500">&lt;占位符&gt;</code>
					会实时替换为你的输入，复制出来即可直接执行；留空则保留占位符模板
				</p>
			</div>
			<div class="ml-auto flex shrink-0 items-center gap-2">
				<n-button secondary size="tiny" @click="emit('fill-example')">填入示例</n-button>
				<n-button v-if="props.filled" quaternary size="tiny" @click="emit('reset')">清空</n-button>
			</div>
		</div>

		<!-- 变量输入：每行两项，窄屏依次堆叠 -->
		<div class="mt-3 grid gap-3 sm:grid-cols-2">
			<div v-for="variable in props.variables" :key="variable.key">
				<label class="mb-1 flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-slate-500">
					{{ variable.label }}
					<code class="rounded bg-slate-100 px-1 font-mono text-[11px] text-slate-400">
						&lt;{{ variable.key }}&gt;
					</code>
				</label>
				<n-input
					:placeholder="variable.placeholder"
					:value="props.values[variable.key] ?? ''"
					clearable
					size="small"
					@update:value="(value: string) => emit('update:value', variable.key, value)"
				/>
			</div>
		</div>
	</div>
</template>

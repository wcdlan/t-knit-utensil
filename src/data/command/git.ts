// Git 常用命令速查数据（按使用场景分类，命令与示例均可直接执行）
import type { CommandSet } from '@/types/command';

export const GIT_COMMAND_SET: CommandSet = {
	id: 'git-commands',
	name: 'Git',
	summary:
		'按使用场景整理的 Git 常用命令速查：覆盖初始化克隆、暂存提交、分支、远程同步、历史差异、撤销回退、变基拣选、标签、配置别名、排错维护与常见组合场景。',
	tips: [
		'命令中的尖括号是占位符，复制后要替换成真实名称，例如 <分支> 换成 main。',
		'破坏性命令（reset --hard、clean -fd、push --force）执行前先用 git status 和 git reflog 确认现状。',
		'改写已推送的历史后只能用 --force-with-lease 强推，并提前通知同分支上的协作者。',
		'日常同步推荐 git pull --rebase，避免在提交线上产生多余且难读的合并提交。',
		'提交前用 git diff 看工作区、git diff --staged 看暂存区，双份检查可避免漏文件或误提交。',
		'中文文件名显示成八进制转义时，执行 git config --global core.quotepath false 即可恢复正常。'
	],
	// 页面顶部可填写的变量：填写后命令中的 <仓库地址> / <分支名> 会实时替换为输入值
	variables: [
		{
			key: '仓库地址',
			label: '仓库地址',
			placeholder: '如 https://github.com/vuejs/core.git 或 git@github.com:vuejs/core.git',
			example: 'https://github.com/vuejs/core.git'
		},
		{
			key: '分支名',
			label: '分支名',
			placeholder: '如 main、dev、feature/order',
			example: 'main'
		}
	],
	categories: [
		{
			key: 'start',
			label: '仓库初始化与克隆',
			description: '从零建立本地仓库、把远程仓库取到本地，以及关联远程地址的起点命令。',
			commands: [
				{
					command: 'git init',
					description: '把当前目录初始化为 Git 仓库，生成 .git 目录，适合本地新项目开始版本管理。',
					example: 'git init my-project',
					hot: true,
					keywords: ['初始化', 'initialize', '新仓库']
				},
				{
					command: 'git init --bare',
					description: '创建不带工作区的裸仓库，只存版本数据，用作自建服务端或 CI 的中转仓库。',
					example: 'git init --bare /srv/git/demo.git',
					keywords: ['裸仓库', '服务端', '中转仓库']
				},
				{
					command: 'git clone <仓库地址>',
					description: '完整克隆远程仓库到同名目录，包含全部分支与历史，是最常用的取代码方式。',
					example: 'git clone https://github.com/vuejs/core.git',
					hot: true,
					keywords: ['克隆', '下载代码']
				},
				{
					command: 'git clone --depth 1 <仓库地址>',
					description: '浅克隆只取最近一次提交，体积小速度快，适合只看代码不追历史的场景。',
					example: 'git clone --depth 1 https://github.com/vuejs/core.git',
					keywords: ['浅克隆', 'shallow', '加速']
				},
				{
					command: 'git clone -b <分支名> <仓库地址>',
					description: '克隆时直接检出指定分支，省去克隆后再 git switch 切换分支的一步操作。',
					example: 'git clone -b dev https://github.com/vuejs/core.git',
					keywords: ['指定分支', 'branch']
				},
				{
					command: 'git clone --recurse-submodules <仓库地址>',
					description: '克隆主仓库时一并初始化并更新子模块，避免子模块目录克隆后是空目录。',
					example: 'git clone --recurse-submodules https://github.com/example/monorepo.git',
					keywords: ['子模块', 'submodule', '递归']
				},
				{
					command: 'git remote add origin <仓库地址>',
					description: '给本地仓库添加名为 origin 的远程地址，本地 init 的项目推送到远端前必须先加。',
					example: 'git remote add origin git@github.com:nagi/demo.git',
					hot: true,
					keywords: ['远程', '关联远端', 'origin']
				}
			]
		},
		{
			key: 'commit',
			label: '暂存与提交',
			description: '查看改动、把改动放进暂存区并形成提交，以及临时保存现场（stash）的日常操作。',
			commands: [
				{
					command: 'git status',
					description: '查看工作区与暂存区当前状态：哪些文件被修改、已暂存、未跟踪或存在冲突。',
					example: 'git status -sb',
					hot: true,
					keywords: ['状态', 'status', '改动']
				},
				{
					command: 'git add <文件路径>',
					description: '把指定文件的改动加入暂存区，准备写入下一次提交，可一次传多个路径。',
					example: 'git add src/main.ts src/style.css',
					hot: true,
					keywords: ['暂存', 'stage', '添加']
				},
				{
					command: 'git add -p',
					description: '交互式逐块挑选改动加入暂存区，适合把一个大改动拆成多个语义清晰的提交。',
					example: 'git add -p src/utils/format.ts',
					hot: true,
					keywords: ['分块暂存', 'patch', '交互']
				},
				{
					command: 'git add -A',
					description: '把全部改动（含新增、修改、删除）一次性加入暂存区，适合收尾整理提交内容。',
					example: 'git add -A && git commit -m "feat: 完成登录页"',
					keywords: ['全部暂存', 'all', '新增文件']
				},
				{
					command: 'git commit -m "提交说明"',
					description: '把暂存区内容生成为一次提交，说明写清做了什么与为什么，是版本历史的基本单位。',
					example: 'git commit -m "fix: 修复分页参数越界"',
					hot: true,
					keywords: ['提交', 'commit', 'message']
				},
				{
					command: 'git commit -am "提交说明"',
					description: '跳过 git add，直接把已跟踪文件的修改暂存并提交，新增文件仍需单独 add。',
					example: 'git commit -am "chore: 调整文案"',
					keywords: ['跳过暂存', '已跟踪', 'all']
				},
				{
					command: 'git commit --amend',
					description: '修改最近一次提交的内容或说明，适合提交后才发现漏文件或说明写错的补救。',
					example: 'git commit --amend -m "feat: 补上遗漏的埋点"',
					note: 'amend 会生成新的提交 ID，若该提交已推送到共享分支，需要 git push --force-with-lease 才能同步。',
					keywords: ['修补提交', 'amend', '漏文件']
				},
				{
					command: 'git rm --cached <文件路径>',
					description: '只把文件从 Git 索引中移除、保留磁盘文件，用于让 .gitignore 开始对它生效。',
					example: 'git rm --cached .env.local',
					keywords: ['取消跟踪', 'untrack', '保留文件']
				},
				{
					command: 'git restore --staged <文件路径>',
					description: '把文件从暂存区撤回工作区（内容不丢），用于误 add 或想重新分块提交时。',
					example: 'git restore --staged src/router/index.ts',
					hot: true,
					keywords: ['撤回暂存', 'unstage', 'reset HEAD']
				},
				{
					command: 'git stash push -m "说明"',
					description: '把未提交的改动临时存起来并还原工作区，用于紧急切分支修 bug 时保住手头进度。',
					example: 'git stash push -m "wip: 商品详情页"',
					hot: true,
					keywords: ['暂存现场', 'stash', '临时保存']
				},
				{
					command: 'git stash pop',
					description: '恢复最近一次 stash 的改动并从栈中删除，适合处理完紧急事务后继续原来的开发。',
					example: 'git stash pop stash@{0}',
					keywords: ['恢复现场', 'stash', '出栈']
				},
				{
					command: 'git stash list',
					description: '列出所有暂存的进度记录及其编号，配合 stash show 确认要恢复哪一条。',
					example: 'git stash list --date=local',
					keywords: ['暂存列表', 'stash']
				}
			]
		},
		{
			key: 'branch',
			label: '分支管理',
			description: '创建、切换、重命名与清理分支，并查看分支的跟踪关系与合并状态。',
			commands: [
				{
					command: 'git branch',
					description: '列出本地分支，当前所在分支前带星号，用于确认自己正处在哪条分支上。',
					example: 'git branch -a',
					hot: true,
					keywords: ['分支列表', 'branch']
				},
				{
					command: 'git branch <分支名>',
					description: '以当前 HEAD 为起点新建分支但不切换，适合先把分叉点固定下来再切过去开发。',
					example: 'git branch feature/login',
					keywords: ['新建分支', 'create']
				},
				{
					command: 'git switch -c <分支名>',
					description: '新建并立即切换到该分支，是开始一个新功能开发时的标准起手式。',
					example: 'git switch -c feature/pay',
					hot: true,
					keywords: ['切换并新建', 'checkout -b', 'switch']
				},
				{
					command: 'git switch <分支名>',
					description: '切换工作区到指定已存在的本地分支，工作区有未提交改动时可能被拒绝。',
					example: 'git switch main',
					hot: true,
					keywords: ['切换分支', 'checkout', 'switch']
				},
				{
					command: 'git branch -m <旧分支名> <新分支名>',
					description: '重命名本地分支，常用于把随手起的名字改成符合规范的特性分支名。',
					example: 'git branch -m dev feature/dev',
					keywords: ['重命名', 'rename', 'move']
				},
				{
					command: 'git branch -d <分支名>',
					description: '删除已合并到当前分支的本地分支，未合并时会拒绝删除，属于安全清理方式。',
					example: 'git branch -d feature/pay',
					keywords: ['删除分支', 'delete']
				},
				{
					command: 'git branch -D <分支名>',
					description: '强制删除本地分支，即使尚未合并也照删，用于确认丢弃某条废弃开发线时。',
					example: 'git branch -D feature/experiment',
					danger: true,
					note: '未合并的提交会失去分支引用，只能靠 git reflog 在默认保留期内找回，删前建议先确认 git log 内容。',
					keywords: ['强制删除', 'delete force', '丢弃分支']
				},
				{
					command: 'git branch -vv',
					description: '列出本地分支及其上游跟踪分支与领先落后情况，用于排查推送拉取目标是否正确。',
					example: 'git branch -vv',
					keywords: ['上游', 'upstream', '跟踪关系']
				},
				{
					command: 'git branch --merged',
					description: '列出已经合并进当前分支的分支，用于判断哪些特性分支可以安全删除。',
					example: 'git branch --merged main',
					keywords: ['已合并', 'merged', '清理分支']
				},
				{
					command: 'git branch --no-merged',
					description: '列出尚未合并进当前分支的分支，删除前用它检查是否还有未回收的工作成果。',
					example: 'git branch --no-merged main',
					keywords: ['未合并', 'no-merged']
				}
			]
		},
		{
			key: 'remote',
			label: '远程协作与同步',
			description: '管理远程地址、拉取与推送提交，以及处理强制推送和删除远程分支等协作操作。',
			commands: [
				{
					command: 'git remote -v',
					description: '查看已配置的远程仓库名称与 fetch / push 地址，排查推错仓库时先看它。',
					example: 'git remote -v',
					hot: true,
					keywords: ['远程列表', '地址', 'origin']
				},
				{
					command: 'git remote set-url origin <仓库地址>',
					description: '修改 origin 指向的地址，常用于 HTTPS 与 SSH 之间切换或迁移代码托管平台。',
					example: 'git remote set-url origin git@github.com:nagi/demo.git',
					keywords: ['修改地址', '切换协议', 'set-url']
				},
				{
					command: 'git remote remove origin',
					description: '删除名为 origin 的远程配置（不影响远程仓库本身），用于换绑或清理错误配置。',
					example: 'git remote remove origin',
					keywords: ['移除远程', 'rm', '解绑']
				},
				{
					command: 'git fetch origin',
					description: '把远程最新提交下载到本地跟踪分支但不改动工作区，安全地了解远端进度。',
					example: 'git fetch origin',
					hot: true,
					keywords: ['拉取', 'fetch', '下载更新']
				},
				{
					command: 'git fetch --prune',
					description: '拉取更新的同时清理远端已删除的跟踪分支，避免本地残留一堆失效分支。',
					example: 'git fetch --prune origin',
					keywords: ['清理', 'prune', '删除跟踪分支']
				},
				{
					command: 'git pull --rebase',
					description: '先拉取远端再把自己的提交变基到最新之上，保持提交历史为一条直线。',
					example: 'git pull --rebase origin main',
					hot: true,
					keywords: ['变基拉取', 'rebase', '同步']
				},
				{
					command: 'git push',
					description: '把当前分支的提交推送到已设置上游的远程分支，日常提交后同步代码的主要方式。',
					example: 'git push',
					hot: true,
					keywords: ['推送', '上传']
				},
				{
					command: 'git push -u origin <分支名>',
					description: '首次推送新分支并把它与 origin 的同名分支绑定为上游，之后直接 git push 即可。',
					example: 'git push -u origin feature/pay',
					keywords: ['设置上游', 'upstream', '首次推送']
				},
				{
					command: 'git push --force-with-lease origin <分支名>',
					description: '在确认远端没有他人新提交的前提下覆盖远端分支，用于已 rebase 或 amend 后的强推。',
					example: 'git push --force-with-lease origin feature/order',
					note: '比 --force 安全：若远端在你上次 fetch 后有了新提交会直接失败，不会覆盖别人的工作。',
					keywords: ['安全强推', 'force-with-lease', 'lease']
				},
				{
					command: 'git push --force origin <分支名>',
					description: '无条件覆盖远端分支历史，会丢掉远端独有的提交，仅在确认独占该分支时使用。',
					example: 'git push --force origin feature/order',
					danger: true,
					note: '会不可逆地丢弃远端已有提交，优先改用 git push --force-with-lease；共享分支（main / develop）禁止强推。',
					keywords: ['强推', 'force', '覆盖历史']
				},
				{
					command: 'git push origin --delete <分支名>',
					description: '删除远程分支，用于合并完成后清理已废弃的远程特性分支。',
					example: 'git push origin --delete feature/pay',
					danger: true,
					note: '远程分支被删除后协作者只能通过各自本地分支或 reflog 找回，删前确认该分支已合并或无人在用。',
					keywords: ['删除远程分支', 'delete', '清理']
				},
				{
					command: 'git push origin <本地分支>:<远程分支>',
					description: '把本地分支推送到不同名的远程分支，用于本地命名与远端规范不一致时改名推送。',
					example: 'git push origin dev:feature/dev',
					keywords: ['改名推送', 'refspec', '冒号语法']
				}
			]
		},
		{
			key: 'history',
			label: '历史与差异查看',
			description: '查看提交历史、单次提交内容、分支差异与文件逐行作者信息，定位问题时的主力命令。',
			commands: [
				{
					command: 'git log --oneline --graph --decorate --all',
					description: '用图形化单行形式查看全部分支的提交拓扑，快速看懂分支分叉与合并结构。',
					example: 'git log --oneline --graph --decorate --all -20',
					hot: true,
					keywords: ['历史', 'graph', '拓扑', '分支图']
				},
				{
					command: 'git log -p',
					description: '查看提交历史并逐条展示具体补丁内容，用于回溯某个改动到底改了什么。',
					example: 'git log -p -3 src/utils/clipboard.ts',
					keywords: ['补丁', 'patch', '逐条差异']
				},
				{
					command: 'git log --stat',
					description: '查看提交历史并列出每次提交涉及的文件与增删行数，快速定位改动范围。',
					example: 'git log --stat --since="1 week ago"',
					keywords: ['文件统计', 'stat', '增删行']
				},
				{
					command: 'git log --author="作者" --since="2 weeks ago"',
					description: '按作者与时间范围筛选提交，用于生成周报或回溯某人近期提交内容。',
					example: 'git log --author="nagi" --since="2 weeks ago" --pretty=format:"%h %s"',
					keywords: ['作者筛选', '时间范围', '周报']
				},
				{
					command: 'git log -S"关键字"',
					description: '按代码内容检索历史，找出新增或删除过该字符串的提交（pickaxe 搜索）。',
					example: 'git log -S"resolvePassword" --oneline',
					keywords: ['pickaxe', '代码搜索', '内容检索']
				},
				{
					command: 'git log --follow -- <文件路径>',
					description: '追踪单个文件的完整历史，即使文件被重命名也能把改名前的提交串起来。',
					example: 'git log --follow -- src/utils/base64.ts',
					keywords: ['文件历史', 'follow', '重命名']
				},
				{
					command: 'git diff',
					description: '查看工作区相对暂存区尚未暂存的改动，提交前确认自己到底改了什么。',
					example: 'git diff -- src/view/Home.vue',
					hot: true,
					keywords: ['差异', '工作区', '未暂存']
				},
				{
					command: 'git diff --staged',
					description: '查看已暂存、即将写入本次提交的改动，是执行 git commit 前的最后一道检查。',
					example: 'git diff --staged',
					hot: true,
					keywords: ['暂存区差异', 'cached', '提交前检查']
				},
				{
					command: 'git diff <分支1>..<分支2>',
					description: '比较两条分支之间的差异，用于合并前评估特性分支带来的全部改动。',
					example: 'git diff main..feature/pay --stat',
					keywords: ['分支比较', '双点', 'merge 前检查']
				},
				{
					command: 'git show <提交>',
					description: '查看某次提交的说明、作者与完整补丁，用短哈希即可，默认查看 HEAD。',
					example: 'git show 9fceb02',
					keywords: ['查看提交', 'show', '补丁']
				},
				{
					command: 'git blame <文件路径>',
					description: '逐行显示文件每行的最后修改提交与作者，用于追查某段可疑代码是谁何时引入的。',
					example: 'git blame -L 20,60 src/router/index.ts',
					keywords: ['逐行作者', 'blame', '追溯']
				},
				{
					command: 'git shortlog -sn',
					description: '按作者统计提交次数并排序，用于快速了解项目参与者与提交贡献分布。',
					example: 'git shortlog -sn --all',
					keywords: ['统计', 'shortlog', '贡献']
				}
			]
		},
		{
			key: 'undo',
			label: '撤销与回退',
			description: '撤销工作区改动、撤回暂存、回退提交指针与清理未跟踪文件，注意区分安全与破坏性做法。',
			commands: [
				{
					command: 'git restore <文件路径>',
					description: '丢弃工作区中该文件的未提交修改，恢复成暂存区或 HEAD 中的版本。',
					example: 'git restore src/utils/format.ts',
					hot: true,
					keywords: ['丢弃修改', '还原', 'checkout --']
				},
				{
					command: 'git restore --source=HEAD~1 <文件路径>',
					description: '把文件恢复到指定提交时的内容，用于误改文件后取回上一个版本的写法。',
					example: 'git restore --source=HEAD~1 src/config/index.ts',
					keywords: ['取回旧版本', 'source', '指定提交']
				},
				{
					command: 'git reset --soft HEAD~1',
					description: '撤掉最近一次提交但保留改动在暂存区，用于提交信息写错或想重新组织提交。',
					example: 'git reset --soft HEAD~1',
					hot: true,
					keywords: ['软回退', 'soft', '撤销提交']
				},
				{
					command: 'git reset HEAD~1',
					description: '撤掉最近一次提交并把改动放回工作区（默认 mixed），内容不丢便于重新暂存。',
					example: 'git reset HEAD~1',
					keywords: ['混合回退', 'mixed', '撤回提交']
				},
				{
					command: 'git reset --hard HEAD~1',
					description: '彻底回退到上一个提交，同时丢弃工作区与暂存区全部改动，属于不可逆操作。',
					example: 'git reset --hard HEAD~1',
					danger: true,
					note: '未提交的改动会直接消失且无法用 reflog 找回；只想撤提交请改用 git reset --soft HEAD~1。',
					keywords: ['硬回退', 'hard', '丢弃改动']
				},
				{
					command: 'git reset --hard origin/<分支名>',
					description: '把本地分支强制对齐到远端最新状态，用于本地被改乱后彻底以远端的版本为准。',
					example: 'git reset --hard origin/main',
					danger: true,
					note: '本地领先远端的提交会被丢弃，执行前先确认没有尚未推送的有效工作。',
					keywords: ['对齐远端', 'hard', '强同步']
				},
				{
					command: 'git revert <提交>',
					description: '生成一个反向提交来抵消指定提交的改动，历史保留完整，适合撤销已推送的提交。',
					example: 'git revert 9fceb02 --no-edit',
					hot: true,
					keywords: ['反向提交', 'revert', '已推送撤销']
				},
				{
					command: 'git revert --no-commit <提交>',
					description: '只把撤销改动写入工作区而不自动提交，便于与其他改动一起整理后一次提交。',
					example: 'git revert --no-commit 9fceb02',
					keywords: ['不自动提交', 'revert', '合并提交']
				},
				{
					command: 'git revert -m 1 <合并提交>',
					description: '撤销一次合并提交，-m 1 表示保留第一父提交（即合并前主干）的一侧内容。',
					example: 'git revert -m 1 1a2b3c4',
					note: '撤销合并后再想重新合入同一分支，需要先 revert 这个 revert，否则改动不会回来。',
					keywords: ['撤销合并', 'mainline', 'merge 撤销']
				},
				{
					command: 'git clean -nd',
					description: '预演清理：只列出会被删除的未跟踪文件与目录，不真正删除，先用它确认范围。',
					example: 'git clean -nd',
					keywords: ['预演', 'dry-run', '未跟踪文件']
				},
				{
					command: 'git clean -fd',
					description: '删除工作区内未跟踪的文件与目录，用于清理构建产物与临时文件。',
					example: 'git clean -fd',
					danger: true,
					note: '未跟踪文件不经版本控制，删除后无法恢复；务必先跑 git clean -nd 看清单，必要时加 -x 之外的默认范围即可。',
					keywords: ['清理', 'clean', '删除未跟踪']
				},
				{
					command: 'git checkout <提交> -- <文件路径>',
					description: '取出某次提交中的文件版本覆盖当前工作区，用于只回滚单文件而不动其他改动。',
					example: 'git checkout 9fceb02 -- src/api/client.ts',
					keywords: ['取文件版本', 'checkout', '单文件回滚']
				}
			]
		},
		{
			key: 'rebase',
			label: '变基与拣选',
			description: '把提交搬到新基础上、整理提交历史，以及把个别提交单独拣选到当前分支。',
			commands: [
				{
					command: 'git rebase <目标分支>',
					description: '把当前分支的提交依次搬到目标分支最新提交之后，得到线性无分叉的历史。',
					example: 'git rebase main',
					hot: true,
					keywords: ['变基', 'rebase', '线性历史']
				},
				{
					command: 'git rebase -i HEAD~3',
					description: '交互式整理最近三次提交：可合并 squash、改说明 reword、调整顺序或删除。',
					example: 'git rebase -i HEAD~3',
					hot: true,
					keywords: ['交互变基', 'squash', '整理提交']
				},
				{
					command: 'git rebase --continue',
					description: '解决冲突并 git add 之后继续执行被中断的变基流程，直到全部提交重放完成。',
					example: 'git rebase --continue',
					keywords: ['继续变基', 'conflict', '冲突']
				},
				{
					command: 'git rebase --abort',
					description: '放弃整个变基操作并回到开始前的状态，用于发现变基方向不对时及时收手。',
					example: 'git rebase --abort',
					hot: true,
					keywords: ['放弃变基', 'abort', '回滚']
				},
				{
					command: 'git rebase --skip',
					description: '跳过当前这个已经重复或不需要的提交，继续处理后面的提交。',
					example: 'git rebase --skip',
					keywords: ['跳过提交', 'skip']
				},
				{
					command: 'git rebase --onto <新基底> <旧基底> <分支>',
					description: '把分支上从旧基底之后的提交整体搬到新基底上，适合修剪一段已经废弃的提交。',
					example: 'git rebase --onto main feature/base feature/pay',
					keywords: ['onto', '三段式', '搬迁提交']
				},
				{
					command: 'git cherry-pick <提交>',
					description: '把其他分支上的某次提交单独复制到当前分支，适合只挑一个紧急修复而不整体合并。',
					example: 'git cherry-pick 9fceb02',
					hot: true,
					keywords: ['拣选', 'cherry-pick', '移植提交']
				},
				{
					command: 'git cherry-pick <起始提交>..<结束提交>',
					description: '批量拣选一段连续提交到当前分支（不含起始提交），用于移植一串关联改动。',
					example: 'git cherry-pick 9fceb02..1a2b3c4',
					keywords: ['批量拣选', '区间', 'range']
				},
				{
					command: 'git cherry-pick -n <提交>',
					description: '拣选提交但不自动生成提交，改动只落到暂存区，便于多个拣选合并成一次提交。',
					example: 'git cherry-pick -n 9fceb02',
					keywords: ['不自动提交', 'no-commit', '拣选']
				},
				{
					command: 'git commit --fixup=<提交>',
					description: '为某个历史提交生成 fixup 补丁提交，之后用自动压缩变基即可合并进原提交。',
					example: 'git commit --fixup=9fceb02',
					keywords: ['fixup', '补丁提交', '自动压缩']
				}
			]
		},
		{
			key: 'tag',
			label: '标签与版本',
			description: '打标签标记发布版本、推送与删除标签，以及基于标签拉出补丁分支。',
			commands: [
				{
					command: 'git tag',
					description: '列出本地所有标签，用于确认某个版本号是否已经打过标记。',
					example: 'git tag -l "v1.*"',
					hot: true,
					keywords: ['标签列表', 'tag', '版本号']
				},
				{
					command: 'git tag -a v1.0.0 -m "版本说明"',
					description: '创建带说明与作者信息的附注标签，正式发布版本应使用它而不是轻量标签。',
					example: 'git tag -a v1.0.0 -m "release: 首个正式版本"',
					hot: true,
					keywords: ['附注标签', 'annotated', '发布']
				},
				{
					command: 'git tag v1.0.1',
					description: '在当前提交上创建轻量标签，只是一个提交引用，适合本机临时标记用。',
					example: 'git tag v1.0.1',
					keywords: ['轻量标签', 'lightweight', '临时标记']
				},
				{
					command: 'git show v1.0.0',
					description: '查看标签指向的提交内容与标签说明，确认发布版本里包含了哪些改动。',
					example: 'git show v1.0.0 --stat',
					keywords: ['查看标签', 'tag 内容']
				},
				{
					command: 'git push origin <标签名>',
					description: '把单个标签推送到远程，git push 默认不会推送标签，发版后需要单独执行。',
					example: 'git push origin v1.0.0',
					hot: true,
					keywords: ['推送标签', '发布', 'push tag']
				},
				{
					command: 'git push origin --tags',
					description: '一次性推送本地全部尚未推送的标签，适合本地补打了一批版本标记后同步。',
					example: 'git push origin --tags',
					keywords: ['全部标签', '批量推送']
				},
				{
					command: 'git tag -d v1.0.0',
					description: '删除本地标签，用于版本号打错或重复标记时的清理，不影响远程同名标签。',
					example: 'git tag -d v1.0.0',
					keywords: ['删除标签', 'delete tag']
				},
				{
					command: 'git push origin --delete v1.0.0',
					description: '删除远程标签，本地标签也已删除时用于清理误推送到远端的版本标记。',
					example: 'git push origin --delete v1.0.0',
					danger: true,
					note: '远程标签被下游或 CI 引用后删除会导致拉取失败，删前确认该版本确实要作废。',
					keywords: ['删除远程标签', 'delete', '误发版本']
				},
				{
					command: 'git describe --tags --always',
					description: '基于最近的标签生成人类可读的版本描述，打包或构建时常用作版本号来源。',
					example: 'git describe --tags --always --dirty',
					keywords: ['版本描述', 'describe', '构建号']
				},
				{
					command: 'git switch -c hotfix/1.0.1 v1.0.0',
					description: '以某个历史标签为起点拉出补丁分支，用于给已发布的老版本单独修 bug。',
					example: 'git switch -c hotfix/1.0.1 v1.0.0',
					keywords: ['补丁分支', 'hotfix', '基于标签']
				}
			]
		},
		{
			key: 'config',
			label: '配置与别名',
			description: '设置提交身份、换行与中文显示、常用别名、代理与凭据缓存等一次性配置。',
			commands: [
				{
					command: 'git config --global user.name "你的名字"',
					description: '设置全局提交作者名，未配置时首次提交会被 Git 拒绝或写错署名。',
					example: 'git config --global user.name "nagi"',
					hot: true,
					keywords: ['用户名', '提交身份', '署名']
				},
				{
					command: 'git config --global user.email "你的邮箱"',
					description: '设置全局提交邮箱，需与代码托管平台账号一致才能正确关联提交记录。',
					example: 'git config --global user.email "nagi@example.com"',
					hot: true,
					keywords: ['邮箱', '提交身份', 'email']
				},
				{
					command: 'git config --global init.defaultBranch main',
					description: '把新建仓库的默认分支名设为 main，避免每次 init 后还要手动重命名 master。',
					example: 'git config --global init.defaultBranch main',
					keywords: ['默认分支', 'master', 'main']
				},
				{
					command: 'git config --global core.autocrlf input',
					description: '设置换行符处理策略：macOS / Linux 用 input，Windows 用 true，避免整文件换行差异。',
					example: 'git config --global core.autocrlf true',
					note: 'Windows 用 true（提交转 LF、检出转 CRLF），macOS / Linux 用 input；项目里有 .gitattributes 时以它为准。',
					keywords: ['换行符', 'autocrlf', 'CRLF']
				},
				{
					command: 'git config --global core.quotepath false',
					description: '让 git status / git diff 直接显示中文文件名，而不是八进制转义串。',
					example: 'git config --global core.quotepath false',
					hot: true,
					keywords: ['中文乱码', 'quotepath', '文件名']
				},
				{
					command: 'git config --global alias.st status',
					description: '为常用命令设置简短别名，之后输入 git st 等价于 git status，减少重复输入。',
					example: 'git config --global alias.co checkout',
					hot: true,
					keywords: ['别名', 'alias', '缩写']
				},
				{
					command: 'git config --global alias.lg "log --oneline --graph --decorate --all"',
					description: '把整套图形化日志参数打包成别名，之后一条 git lg 就能看清全部分支拓扑。',
					example: 'git config --global alias.lg "log --oneline --graph --decorate --all"',
					keywords: ['日志别名', 'graph', 'log']
				},
				{
					command: 'git config --global pull.rebase true',
					description: '让 git pull 默认使用变基方式合并，避免长期使用合并拉取产生大量分叉。',
					example: 'git config --global pull.rebase true',
					keywords: ['默认变基', 'pull', 'rebase']
				},
				{
					command: 'git config --global credential.helper store',
					description: '把 HTTPS 凭据明文保存到用户目录，之后拉取推送无需反复输入账号密码。',
					example: 'git config --global credential.helper osxkeychain',
					note: 'macOS 建议改用 osxkeychain（走系统钥匙串更安全）；store 会把密码明文写入 ~/.git-credentials。',
					keywords: ['凭据', '免密', 'credential', '记住密码']
				},
				{
					command: 'git config --global http.proxy http://127.0.0.1:7890',
					description: '为 HTTP 访问设置代理，用于克隆 GitHub 等境外仓库时的连接与加速。',
					example: 'git config --global http.proxy http://127.0.0.1:7890',
					keywords: ['代理', 'proxy', '加速']
				},
				{
					command: 'git config --list --show-origin',
					description: '列出全部生效配置并标明来源文件，排查配置被哪一层覆盖时最有用。',
					example: 'git config --list --show-origin',
					keywords: ['配置列表', '来源', '排查']
				},
				{
					command: 'git config --global core.editor "vim"',
					description: '指定 Git 打开提交说明或交互式操作时使用的编辑器，避免弹出不熟悉的编辑器。',
					example: 'git config --global core.editor "code --wait"',
					keywords: ['编辑器', 'editor', 'vim']
				}
			]
		},
		{
			key: 'trouble',
			label: '排错与维护',
			description: '找回误删提交、检查仓库完整性、压缩存储，以及处理乱码、代理与大文件等棘手问题。',
			commands: [
				{
					command: 'git reflog',
					description: '查看 HEAD 的移动记录（含已回退、已删分支的提交），是找回丢失提交的第一入口。',
					example: 'git reflog --date=iso | head -20',
					hot: true,
					keywords: ['操作记录', '找回提交', 'HEAD 日志']
				},
				{
					command: 'git reflog show <分支名>',
					description: '只看某个分支的引用变动记录，用于确认该分支被 reset 或 rebase 前后的位置。',
					example: 'git reflog show feature/pay',
					keywords: ['分支记录', 'reflog', '定位']
				},
				{
					command: 'git reset --hard HEAD@{2}',
					description: '借助 reflog 编号把分支硬回退到几步之前的状态，用于撤销一次错误的回退操作。',
					example: 'git reset --hard HEAD@{2}',
					danger: true,
					note: '当前未提交改动会丢失；reflog 条目默认保留 90 天（不可达对象 30 天），过期后无法找回。',
					keywords: ['回到过去', 'reflog', '硬回退']
				},
				{
					command: 'git fsck --lost-found',
					description: '检查仓库对象完整性并把悬空对象写入 .git/lost-found，用于抢救无引用指向的提交。',
					example: 'git fsck --lost-found',
					keywords: ['完整性检查', '悬空对象', '抢救']
				},
				{
					command: 'git gc --prune=now',
					description: '立即压缩对象并清理不可达对象，用于仓库体积膨胀或对象过多时做一次彻底整理。',
					example: 'git gc --aggressive --prune=now',
					danger: true,
					note: '会真正删除不可达对象，之后无法再用 reflog 找回误删提交；日常让 Git 自动 gc 即可。',
					keywords: ['垃圾回收', '压缩', '体积']
				},
				{
					command: 'git count-objects -vH',
					description: '按人类可读单位统计对象数量与仓库体积，判断仓库为何变大时先看它。',
					example: 'git count-objects -vH',
					keywords: ['体积统计', '对象数', '仓库大小']
				},
				{
					command: 'git config --global i18n.commitEncoding utf-8',
					description: '统一提交信息的字符编码为 UTF-8，避免中文提交说明在他人机器上显示乱码。',
					example: 'git config --global i18n.logOutputEncoding utf-8',
					keywords: ['编码', 'utf-8', '提交乱码']
				},
				{
					command: 'git config --global --unset http.proxy',
					description: '取消全局 HTTP 代理配置，用于代理软件关闭后 Git 一直连不上远端的情况。',
					example: 'git config --global --unset https.proxy',
					keywords: ['取消代理', 'unset', '连不上']
				},
				{
					command: 'git remote prune origin',
					description: '清理本地已失效的远程跟踪分支，对应远端已经删除的分支不再显示。',
					example: 'git remote prune origin --dry-run',
					keywords: ['清理失效分支', 'prune', '跟踪分支']
				},
				{
					command: 'git update-index --skip-worktree <文件路径>',
					description: '让 Git 忽略某个已跟踪文件的本地修改，适合本地配置文件与仓库版本不一致时。',
					example: 'git update-index --skip-worktree src/config.local.ts',
					note: '取消用 --no-skip-worktree；该文件的改动不会被提交，切换分支时 Git 也不会覆盖它。',
					keywords: ['忽略修改', 'skip-worktree', '本地配置']
				},
				{
					command: "git filter-branch --index-filter 'git rm --cached --ignore-unmatch <文件路径>' HEAD",
					description: '从全部历史中彻底删除某个文件，用于误提交的大文件或含密钥的文件清理。',
					example:
						"git filter-branch --force --index-filter 'git rm --cached --ignore-unmatch dist.zip' --prune-empty -- --all",
					danger: true,
					note: '会重写所有提交 ID，必须通知协作者重新克隆；官方更推荐 git filter-repo 或 BFG Repo-Cleaner。',
					keywords: ['重写历史', 'filter-branch', '删除大文件', '密钥泄露']
				},
				{
					command: 'git bisect start',
					description: '启动二分查找定位引入 bug 的提交，配合 good / bad 标记可快速缩小问题范围。',
					example: 'git bisect start && git bisect bad && git bisect good v1.0.0',
					keywords: ['二分查找', 'bisect', '定位 bug']
				},
				{
					command: 'git bisect reset',
					description: '结束二分查找并回到开始前的分支与提交，排查完成后务必执行以恢复工作区。',
					example: 'git bisect reset',
					keywords: ['结束 bisect', '恢复', '排查收尾']
				}
			]
		},
		{
			key: 'recipe',
			label: '常见组合场景',
			description: '把多条命令按真实场景串起来：撤销已推送提交、找回丢失提交、忽略已跟踪文件、只拉某分支等。',
			commands: [
				{
					command: 'git revert <提交> && git push',
					description: '撤销已推送的提交：生成反向提交再推送，历史保留完整，是共享分支上的安全做法。',
					example: 'git revert 9fceb02 --no-edit && git push',
					hot: true,
					keywords: ['撤销已推送', '回滚线上', '安全撤销']
				},
				{
					command: 'git reset --hard HEAD~1 && git push --force-with-lease',
					description: '用改写历史的方式撤掉已推送的提交，仅在独占该分支且确认无他人提交时使用。',
					example: 'git reset --hard HEAD~1 && git push --force-with-lease origin feature/order',
					danger: true,
					note: '共享分支必须改用 git revert；强推前先 git fetch 再用 --force-with-lease 防止覆盖他人提交。',
					keywords: ['改写历史', '强推', '独占分支']
				},
				{
					command: 'git reflog && git branch rescue <哈希>',
					description: '找回丢失的提交：先查 reflog 定位哈希，再新建分支把它固定住，避免被自动回收。',
					example: 'git branch rescue HEAD@{3}',
					hot: true,
					keywords: ['找回提交', '误删分支', '救援分支']
				},
				{
					command: 'git rm -r --cached . && git add . && git commit -m "chore: 重新应用忽略规则"',
					description: '让 .gitignore 对已经跟踪的文件生效：先清空索引再按忽略规则重新添加并提交。',
					example: 'git rm -r --cached . && git add . && git commit -m "chore: 重新应用 .gitignore"',
					hot: true,
					keywords: ['忽略已跟踪', 'gitignore 失效', '重新索引']
				},
				{
					command: 'git fetch origin <远程分支>:<本地分支>',
					description: '只把远程某个分支拉取成本地分支而不切换当前分支，适合临时查看他人分支的代码。',
					example: 'git fetch origin feature/pay:tmp-pay',
					keywords: ['只拉某分支', '不切换', 'refspec']
				},
				{
					command: 'git switch -c <本地分支> origin/<远程分支>',
					description: '基于远程分支创建并切换本地跟踪分支，接手他人分支继续开发时的标准起手式。',
					example: 'git switch -c feature/pay origin/feature/pay',
					keywords: ['跟踪分支', '检出远程分支', '接手']
				},
				{
					command: 'git reset',
					description: '撤回全部误 add：把暂存区整体清空、改动留在工作区，随后可重新挑选文件提交。',
					example: 'git reset',
					hot: true,
					keywords: ['撤回误 add', '清空暂存区', 'unstage all']
				},
				{
					command: 'git merge --abort',
					description: '放弃一次冲突太多或方向错误的合并，把工作区恢复到合并开始前的状态。',
					example: 'git merge --abort',
					keywords: ['放弃合并', '冲突', 'abort']
				},
				{
					command: 'git checkout --ours <文件路径>',
					description: '冲突时直接采用当前分支版本的文件并标记为解决，适合整文件取舍两方的场景。',
					example: 'git checkout --theirs src/api/client.ts && git add src/api/client.ts',
					note: 'rebase 过程中 --ours 与 --theirs 的含义与 merge 时相反（ours 指正在变基到的目标分支）。',
					keywords: ['解决冲突', 'ours', 'theirs']
				},
				{
					command: 'git checkout <分支名> -- <文件路径>',
					description: '只把另一分支的某个文件取到当前分支，适合不想整体合并、只要一个文件的改动。',
					example: 'git checkout feature/pay -- src/api/client.ts',
					keywords: ['取单个文件', '跨分支复制', '部分合并']
				},
				{
					command: 'git show <版本>:<文件路径>',
					description: '直接查看某个提交或标签里该文件的内容，用于对比线上版本与当前实现的差异。',
					example: 'git show v1.0.0:src/utils/clipboard.ts',
					keywords: ['历史文件内容', 'show', '版本对比']
				}
			]
		},
		{
			key: 'advanced',
			label: '子模块 / 工作树 / 稀疏检出',
			description: '多仓库协作与大型仓库按需取用的进阶能力：子模块、多工作树并行开发、稀疏检出。',
			commands: [
				{
					command: 'git submodule add <仓库地址> <路径>',
					description: '把外部仓库作为子模块挂到指定目录，用于主项目引用公共库且各自独立发版。',
					example: 'git submodule add https://github.com/example/ui-kit.git libs/ui-kit',
					keywords: ['子模块', 'submodule', '公共库']
				},
				{
					command: 'git submodule update --init --recursive',
					description: '初始化并拉取全部子模块（含嵌套子模块），克隆后子模块目录为空时执行它。',
					example: 'git submodule update --init --recursive',
					hot: true,
					keywords: ['初始化子模块', 'recursive', '空目录']
				},
				{
					command: 'git submodule update --remote --merge',
					description: '把子模块更新到其远程分支最新提交并合并，用于主动升级依赖的公共库版本。',
					example: 'git submodule update --remote --merge libs/ui-kit',
					keywords: ['更新子模块', 'remote', '升级依赖']
				},
				{
					command: "git submodule foreach 'git pull origin main'",
					description: '在每个子模块目录里统一执行命令，用于一次性把全部子模块更新到最新。',
					example: "git submodule foreach --recursive 'git pull origin main'",
					keywords: ['批量操作', 'foreach', '子模块']
				},
				{
					command: 'git worktree add <目录> <分支>',
					description: '在同一仓库上挂出第二个工作目录，用于不 stash 就能并行处理另一分支的紧急任务。',
					example: 'git worktree add ../demo-hotfix hotfix/1.0.1',
					hot: true,
					keywords: ['多工作树', 'worktree', '并行开发']
				},
				{
					command: 'git worktree list',
					description: '列出本仓库关联的全部工作树及各自检出的分支，确认哪个目录正在用哪条分支。',
					example: 'git worktree list',
					keywords: ['工作树列表', 'worktree']
				},
				{
					command: 'git worktree remove <目录>',
					description: '移除已不再需要的工作树目录，保留分支本身，用于收尾清理临时工作目录。',
					example: 'git worktree remove ../demo-hotfix',
					keywords: ['移除工作树', '清理', 'worktree']
				},
				{
					command: 'git sparse-checkout init --cone',
					description: '开启锥形稀疏检出模式，只把需要的目录检出到工作区，适合超大型仓库节省磁盘。',
					example: 'git sparse-checkout init --cone',
					keywords: ['稀疏检出', 'sparse', '大仓库']
				},
				{
					command: 'git sparse-checkout set <目录...>',
					description: '指定要检出的目录集合，其余目录只在版本库中保留而不落到工作区。',
					example: 'git sparse-checkout set src docs',
					keywords: ['按需检出', '目录白名单', 'sparse set']
				},
				{
					command: 'git clone --filter=blob:none --sparse <仓库地址>',
					description: '只克隆提交与目录结构、按需再取文件内容，用于极大仓库的快速初始检出。',
					example: 'git clone --filter=blob:none --sparse https://github.com/example/monorepo.git',
					keywords: ['部分克隆', 'blob:none', 'partial clone']
				},
				{
					command: 'git sparse-checkout disable',
					description: '关闭稀疏检出并恢复完整工作区，用于不再需要按需检出时还原成普通克隆。',
					example: 'git sparse-checkout disable',
					keywords: ['关闭稀疏检出', '恢复完整']
				}
			]
		}
	]
};

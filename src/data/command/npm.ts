// npm 常用命令速查数据（依赖安装、脚本、发布、镜像、审计与排错）
import type { CommandSet } from '@/types/command';

export const NPM_COMMAND_SET: CommandSet = {
	id: 'npm-commands',
	name: 'npm',
	summary:
		'覆盖 npm 项目初始化与依赖信息查询、依赖安装与卸载清理、依赖更新、脚本执行、版本发布、镜像与配置、安全审计、工作区链接以及常见报错排错的常用命令。',
	tips: [
		'示例中的包名与版本号请替换为项目实际依赖，不要直接照抄执行',
		'npm ls 是 npm list 的别名，加 --depth=0 只看顶层依赖',
		'npm ci 需 package-lock.json，先删依赖目录，适合流水线',
		'本项目统一使用 pnpm，不要混用 npm 与 pnpm 的锁文件',
		'带「谨慎」徽标的命令不可逆，执行前务必确认包名与目标 registry',
		'切换 registry 后旧依赖版本可能不一致，建议删除锁文件重装'
	],
	categories: [
		{
			key: 'project',
			label: '项目初始化与信息',
			description: '创建 package.json、读写字段，以及查看已装依赖、可升级版本与包元信息',
			commands: [
				{
					command: 'npm init -y',
					description: '用默认值快速生成 package.json，适合新建空目录后立刻装依赖',
					hot: true,
					keywords: ['初始化', 'init', 'package.json', '默认值']
				},
				{
					command: 'npm init',
					description: '交互式向导逐项填写包名、版本、入口等字段，适合要发布的正规包',
					example: 'npm init --scope=@tku',
					keywords: ['向导', '交互', 'create']
				},
				{
					command: 'npm pkg get name version',
					description: '终端直接读取 package.json 指定字段，脚本取值免解析 JSON',
					example: 'npm pkg get scripts.build',
					note: 'npm pkg 系列子命令需要 npm 7 及以上版本',
					keywords: ['读取字段', 'pkg get', 'json']
				},
				{
					command: 'npm pkg set scripts.dev=vite',
					description: '直接写入 package.json 脚本字段，免手工编辑 JSON 出错',
					example: 'npm pkg set scripts.format="prettier --write \\"src/**/*.ts\\""',
					keywords: ['写字段', 'pkg set', 'scripts']
				},
				{
					command: 'npm pkg delete scripts.test',
					description: '删除 package.json 中不再需要的字段或脚本，避免遗留无效配置',
					example: 'npm pkg delete devDependencies.eslint',
					keywords: ['删除字段', 'pkg delete', 'pkg del']
				},
				{
					command: 'npm ls --depth=0',
					description: '只列出顶层已安装依赖，快速确认某个包到底装上没有、版本多少',
					hot: true,
					keywords: ['list', '顶层依赖', 'ls', '依赖树']
				},
				{
					command: 'npm ls vue',
					description: '查看指定包在依赖树中的位置与被谁引入，排查多版本共存问题',
					example: 'npm ls vue --all',
					note: 'npm ls 是 npm list 的别名，二者完全等价',
					keywords: ['list', '指定包', '多版本', '依赖来源']
				},
				{
					command: 'npm outdated',
					description: '对比 registry 上最新版，列出当前、期望、最新三列版本差异',
					hot: true,
					keywords: ['过期', '可升级', '版本对比']
				},
				{
					command: 'npm view vue',
					description: '查看包在 registry 上的元信息，含最新版本、描述、依赖与维护者',
					example: 'npm view vue dist-tags',
					note: 'npm info 与 npm show 都是 npm view 的别名',
					keywords: ['info', 'show', '元信息', 'registry']
				},
				{
					command: 'npm view vue versions --json',
					description: '以 JSON 数组输出该包发布过的全部版本，便于挑选指定版本安装',
					example: 'npm view vue versions --json | tail -20',
					keywords: ['全部版本', 'json', '版本列表']
				},
				{
					command: 'npm repo vue',
					description: '用浏览器打开该包的源码仓库地址，想读实现或提 issue 时用',
					keywords: ['仓库', 'repository', '源码']
				},
				{
					command: 'npm bugs vue',
					description: '打开该包的 issue 反馈页，遇到疑似上游缺陷时先搜是否已有人报',
					keywords: ['issue', '缺陷', '反馈']
				},
				{
					command: 'npm docs vue',
					description: '打开该包的官方文档或主页，查 API 用法比翻源码快得多',
					keywords: ['文档', 'homepage', '官网']
				},
				{
					command: 'npm explain vue',
					description: '解释某依赖为何被安装、由哪个包的依赖链引入，定位冗余依赖',
					hot: true,
					example: 'npm explain vue@2.7.16',
					note: 'npm why 是 npm explain 的别名',
					keywords: ['why', '依赖链', '引入原因']
				}
			]
		},
		{
			key: 'install',
			label: '安装依赖',
			description: '按 lock 文件或指定包安装依赖，含开发依赖、全局、指定版本与常见开关',
			commands: [
				{
					command: 'npm install',
					description: '按 package.json 与 lock 文件安装全部依赖，拉取代码后的第一步',
					hot: true,
					example: 'npm install',
					note: '本项目统一使用 pnpm，等价命令为 pnpm install',
					keywords: ['i', '装依赖', '拉取', 'install']
				},
				{
					command: 'npm install vue',
					description: '安装指定包并写入 dependencies，同步刷新锁文件与依赖目录',
					example: 'npm install vue@3.5.13',
					keywords: ['i', '新增依赖', 'add']
				},
				{
					command: 'npm install -D typescript',
					description: '安装为开发依赖写入 devDependencies，只用于构建、测试、类型检查',
					hot: true,
					example: 'npm install -D vite@latest',
					note: '-D 等价于 --save-dev；本项目对应 pnpm add -D typescript',
					keywords: ['--save-dev', 'devDependencies', '开发依赖']
				},
				{
					command: 'npm install -S vue',
					description: '显式声明安装为运行时依赖写入 dependencies，供生产环境打包使用',
					note: 'npm 5 起 -S/--save 已是默认行为，多数场景可直接写 npm install vue',
					keywords: ['--save', 'dependencies', '运行时依赖']
				},
				{
					command: 'npm install -g pnpm',
					description: '全局安装命令行工具，装完即可在任意目录直接调用该命令',
					example: 'npm install -g @vue/cli',
					note: '全局安装常需 sudo 或改写 prefix；本项目工具链统一用 pnpm 管理',
					keywords: ['--global', '全局', 'cli', '命令行工具']
				},
				{
					command: 'npm install vue@3.5.13',
					description: '锁定精确版本安装，避免自动升到有破坏性改动的新版本',
					example: 'npm install vue@^3.5.0',
					keywords: ['指定版本', '锁版本', '语义化版本']
				},
				{
					command: 'npm install --omit=dev',
					description: '跳过 devDependencies，只装生产依赖，用于部署机与减小镜像体积',
					note: 'npm 6 及更早写作 --production；本项目对应 pnpm install --prod',
					keywords: ['--production', '生产依赖', 'omit']
				},
				{
					command: 'npm ci',
					description: '按 package-lock.json 干净安装，先删依赖目录且不改锁文件',
					hot: true,
					note: '必须有 lock 文件且两者不匹配会直接报错，适合 CI；本项目用 pnpm install --frozen-lockfile',
					keywords: ['clean install', 'ci', '锁文件', '流水线']
				},
				{
					command: 'npm install --force',
					description: '忽略缓存与版本冲突强制重装，用于依赖元数据损坏等顽固场景',
					example: 'npm install --force',
					note: '可能装上不兼容的依赖组合，事后需回归测试；优先尝试 pnpm install',
					keywords: ['强制', 'force', '忽略冲突']
				},
				{
					command: 'npm install --legacy-peer-deps',
					description: '按 npm 6 宽松策略处理 peer 依赖，绕过 ERESOLVE 报错',
					example: 'npm install --legacy-peer-deps',
					note: '只是跳过校验而非真正解决冲突，长期应升级冲突的包',
					keywords: ['peer', 'ERESOLVE', '对等依赖', '冲突']
				},
				{
					command: 'npm install --no-save',
					description: '只装进依赖目录不写入 package.json，适合临时试装某个包',
					example: 'npm install lodash --no-save',
					keywords: ['--no-save', '临时安装', '不写入']
				},
				{
					command: 'npm install --dry-run',
					description: '演练安装过程只打印将要发生的变更，不真正落盘，装前先确认',
					example: 'npm install vue@3 --dry-run',
					keywords: ['dry-run', '演练', '预演']
				},
				{
					command: 'npm install --ignore-scripts',
					description: '跳过依赖的 postinstall 等生命周期脚本，规避恶意或有副作用的脚本',
					example: 'npm install --ignore-scripts',
					note: '部分依赖（如原生模块）依赖安装脚本编译，跳过可能导致二进制缺失',
					keywords: ['ignore-scripts', 'postinstall', '安全']
				}
			]
		},
		{
			key: 'clean',
			label: '卸载与清理',
			description: '移除依赖、清理无用包与缓存，以及依赖损坏时的彻底重装手段',
			commands: [
				{
					command: 'npm uninstall vue',
					description: '卸载指定依赖并从 package.json 移除记录，换库或清理冗余时用',
					hot: true,
					example: 'npm uninstall vue @vue/compiler-sfc',
					note: '别名：npm rm / npm remove / npm un；本项目对应 pnpm remove vue',
					keywords: ['remove', 'rm', '卸载', '删除依赖']
				},
				{
					command: 'npm prune',
					description: '删除 node_modules 中未被 package.json 引用的多余包',
					note: '加 --production 可同时清掉 devDependencies',
					keywords: ['prune', '清理多余', '瘦身']
				},
				{
					command: 'npm dedupe',
					description: '合并重复依赖到更高层级，减小体积并缓解多版本共存问题',
					example: 'npm dedupe',
					keywords: ['dedupe', '去重', '依赖扁平化']
				},
				{
					command: 'npm cache clean --force',
					description: '强制清空 npm 本地缓存，用于缓存损坏导致的校验失败与安装异常',
					danger: true,
					note: '清空后所有包需重新下载，耗时且离线环境会失败；优先用 npm cache verify',
					keywords: ['缓存', 'clean', 'cache', '损坏']
				},
				{
					command: 'npm cache verify',
					description: '校验缓存完整性并清理失效条目，比强制清空更安全的首选手段',
					keywords: ['缓存校验', 'verify', '完整性']
				},
				{
					command: 'rm -rf node_modules && npm install',
					description: '彻底删除依赖目录后按锁文件重装，依赖状态混乱时的兜底做法',
					danger: true,
					example: 'rm -rf node_modules package-lock.json && npm install',
					note: '删锁文件会丢失版本锁定，可能引入新版本；本项目应改用 pnpm install',
					keywords: ['重装', '删除 node_modules', '兜底']
				}
			]
		},
		{
			key: 'update',
			label: '依赖更新',
			description: '在语义化版本范围内升级依赖、查看最新版本，并修复已知安全漏洞',
			commands: [
				{
					command: 'npm update',
					description: '按 package.json 的版本范围升级全部依赖并刷新 lock 文件',
					hot: true,
					note: '只升到范围内最高版本，不会跨 major；本项目对应 pnpm update',
					keywords: ['update', '升级', '范围内']
				},
				{
					command: 'npm update vue',
					description: '只升级指定依赖到允许范围内的最新版，改动面小便于验证',
					example: 'npm update vue vue-router',
					keywords: ['指定升级', '单包', 'update']
				},
				{
					command: 'npm outdated --long',
					description: '输出过期依赖的详细信息，含类型、主页与依赖位置，便于排查',
					example: 'npm outdated --long',
					keywords: ['outdated', '过期详情', 'long']
				},
				{
					command: 'npm install vue@latest',
					description: '跨大版本升级到最新版，用于主动跟进新特性时的手动升级',
					example: 'npm install vue@latest vue-router@latest',
					note: '会突破原版本范围，需通读 changelog 并回归测试后再提交',
					keywords: ['latest', '大版本', '手动升级']
				},
				{
					command: 'npm audit fix',
					description: '在版本范围内自动升级受影响依赖，修复可安全修复的漏洞',
					hot: true,
					note: '只做范围内升级，无法修复的漏洞会保留并提示；本项目可用 pnpm audit --fix',
					keywords: ['audit', 'fix', '漏洞修复']
				},
				{
					command: 'npm audit fix --force',
					description: '强制升级到修复漏洞所需版本，可能跨越 major 引入破坏性变更',
					danger: true,
					note: '可能导致 API 不兼容，务必先在分支执行并完整回归测试',
					keywords: ['force', '破坏性升级', '强制修复']
				}
			]
		},
		{
			key: 'script',
			label: '脚本与执行',
			description: '运行 package.json 脚本、查看脚本可用环境变量，以及临时执行本地或远程命令',
			commands: [
				{
					command: 'npm run dev',
					description: '运行 package.json 中名为 dev 的脚本，启动本地开发服务',
					hot: true,
					note: '本项目启动开发服务器的命令就是 pnpm dev',
					keywords: ['run', '脚本', '开发服务']
				},
				{
					command: 'npm run build -- --mode staging',
					description: '运行脚本并把 -- 之后的参数原样透传给脚本内命令，用于切换模式',
					example: 'npm run build -- --mode production --outDir dist',
					note: '不写 -- 时参数会被 npm 自己解析，容易报未知选项',
					keywords: ['透传参数', '--', '构建模式']
				},
				{
					command: 'npm test',
					description: '运行 test 脚本，npm 对 test/start 等短名免写 run',
					keywords: ['test', '测试', '简写']
				},
				{
					command: 'npm start',
					description: '运行 start 脚本，通常用于启动服务或预览构建产物',
					example: 'npm start',
					note: '未定义 start 脚本时，npm 会回退执行 node server.js',
					keywords: ['start', '启动', '简写']
				},
				{
					command: 'npm run env',
					description: '打印 npm 注入的环境变量清单，排查脚本读不到变量的问题',
					keywords: ['env', '环境变量', 'npm_config']
				},
				{
					command: 'npm run build --silent',
					description: '静默执行脚本，只输出命令自身结果，便于管道处理与日志采集',
					note: '等价写法 --loglevel=silent；报错信息也会被压缩，调试时别加',
					keywords: ['silent', '静默', '日志']
				},
				{
					command: 'npm exec -- vue-tsc -b',
					description: '执行本地 node_modules 中的可执行文件，参数与包名之间需加 --',
					example: 'npm exec -- prettier --write "src/**/*.ts"',
					note: '本地没装该包时会自动下载临时副本，可加 --no 禁止',
					keywords: ['exec', '本地二进制', 'bin']
				},
				{
					command: 'npx create-vite@latest my-app',
					description: '免安装临时下载并执行指定版本的脚手架工具，用完不留在依赖里',
					example: 'npx create-vite@latest my-app --template vue-ts',
					keywords: ['npx', '脚手架', '一次性执行']
				},
				{
					command: 'npx --no-install vue-tsc -b',
					description: '只允许使用本地已安装的包执行，缺失则报错，适合 CI 防意外下载',
					keywords: ['no-install', 'npx', 'CI']
				},
				{
					command: 'npm run build --if-present',
					description: '脚本不存在时安静跳过而不报错，适合多包仓库统一跑构建',
					keywords: ['if-present', '跳过', '多包']
				}
			]
		},
		{
			key: 'publish',
			label: '发布与版本',
			description: '版本号递增、发布与撤包、标签管理与登录鉴权，覆盖发包全流程',
			commands: [
				{
					command: 'npm version patch',
					description: '补丁号加一（1.0.0 到 1.0.1）并自动提交打 tag，修 bug 用',
					hot: true,
					example: 'npm version patch -m "chore: release %s"',
					note: '工作区有未提交改动时会拒绝执行；会生成 git commit 与 tag',
					keywords: ['版本号', 'patch', '补丁', 'tag']
				},
				{
					command: 'npm version minor',
					description: '把次版本号加一并清零补丁号，向后兼容地新增功能时使用',
					keywords: ['minor', '次版本', '新功能']
				},
				{
					command: 'npm version major',
					description: '把主版本号加一并清零次版本与补丁号，存在破坏性变更时使用',
					note: '发布前应同步更新 CHANGELOG 并在文档标注迁移方式',
					keywords: ['major', '主版本', '破坏性变更']
				},
				{
					command: 'npm version prerelease --preid=beta',
					description: '生成预发布版本号（1.0.1-beta.0），供内测环境先行验证',
					example: 'npm version prerelease --preid=rc',
					keywords: ['prerelease', '预发布', 'preid', 'beta']
				},
				{
					command: 'npm publish',
					description: '把当前包按 package.json 的版本发布到目标 registry',
					danger: true,
					note: '已发布版本号不可覆盖，向公共源发布后难以彻底撤回；私有包请先确认 registry',
					keywords: ['publish', '发包', '发布']
				},
				{
					command: 'npm publish --access public',
					description: '首次发布作用域包时显式声明为公开包，否则默认按私有处理',
					example: 'npm publish --access public',
					note: '作用域包默认私有，免费账号发布私有包会失败，需显式指定 public',
					keywords: ['access', '作用域包', 'scoped', '公开']
				},
				{
					command: 'npm publish --tag beta',
					description: '以 beta 标签发布预发布版本，用户需显式指定标签才会装到',
					example: 'npm publish --tag next',
					note: '不指定 tag 会打到 latest，导致其他人默认装到未稳定的版本',
					keywords: ['dist-tag', '标签发布', '预发布']
				},
				{
					command: 'npm dist-tag add my-pkg@1.2.0 latest',
					description: '把某个已发布版本重新指向 latest 标签，用于回滚线上的默认版本',
					example: 'npm dist-tag add @tku/cli@1.2.0 latest',
					keywords: ['dist-tag', '回滚', '标签指向']
				},
				{
					command: 'npm dist-tag rm my-pkg beta',
					description: '删除包上不再使用的发布标签，避免过期预发布版本被误装',
					keywords: ['dist-tag', '删除标签', 'rm']
				},
				{
					command: 'npm dist-tag ls my-pkg',
					description: '列出包上全部标签与对应版本，确认 latest 当前指向哪个版本',
					example: 'npm dist-tag ls vue',
					keywords: ['dist-tag', '标签列表', 'latest']
				},
				{
					command: 'npm unpublish my-pkg@1.0.0',
					description: '从 registry 撤回指定版本，仅在发布错误内容等紧急情况使用',
					danger: true,
					note: 'npm 策略限制严格：仅 72 小时内、且无其他包依赖时可撤；替代做法是发新版本并 npm deprecate 标记',
					keywords: ['unpublish', '撤包', '撤回', '应急']
				},
				{
					command: 'npm deprecate my-pkg@"<1.0.0" "存在安全漏洞，请升级到 1.0.0 以上"',
					description: '给指定版本范围打弃用警告，安装时提示使用者尽快升级',
					example: 'npm deprecate my-pkg@"<1.0.0" "请升级到 1.0.0 以上"',
					note: '弃用不删除包，是替代 unpublish 的推荐做法',
					keywords: ['deprecate', '弃用', '警告']
				},
				{
					command: 'npm pack',
					description: '按 package.json 的 files 字段打包成 tgz，发布前检查产物',
					example: 'npm pack --dry-run',
					keywords: ['pack', 'tgz', '打包预览']
				},
				{
					command: 'npm login',
					description: '交互式输入用户名、密码与邮箱登录 registry，发布前必须完成',
					hot: true,
					note: '启用两步验证时需输入一次性验证码；私有源可用 --registry 指定地址',
					keywords: ['login', '登录', '鉴权']
				},
				{
					command: 'npm whoami',
					description: '查看当前登录的账号名，确认身份与目标源是否匹配',
					example: 'npm whoami --registry=https://registry.npmjs.org',
					keywords: ['whoami', '当前账号', '身份']
				},
				{
					command: 'npm logout',
					description: '退出当前 registry 的登录状态并清除本地令牌，换账号前先执行',
					keywords: ['logout', '退出', '令牌']
				},
				{
					command: 'npm owner add tku-dev my-pkg',
					description: '给指定包添加共同维护者，多人协作发布同一个包时使用',
					example: 'npm owner ls my-pkg',
					keywords: ['owner', '维护者', '协作者']
				}
			]
		},
		{
			key: 'config',
			label: '配置与镜像',
			description: '读写 npm 配置、切换镜像源与代理、配置私有源鉴权令牌',
			commands: [
				{
					command: 'npm config set registry https://registry.npmmirror.com',
					description: '把默认源切到国内镜像，显著加快依赖下载速度，适合内网开发机',
					hot: true,
					note: '本项目建议用 pnpm config set registry 保持同一份 .npmrc',
					keywords: ['registry', '镜像', '淘宝源', '加速']
				},
				{
					command: 'npm config get registry',
					description: '查看当前生效的源地址，安装异常时先确认是否指到了错误源',
					keywords: ['查看源', 'registry', '当前配置']
				},
				{
					command: 'npm config list',
					description: '列出所有生效配置及其来源文件，排查配置互相覆盖的问题',
					example: 'npm config list -l',
					note: '加 -l/--long 会输出包含默认值在内的完整配置项',
					keywords: ['list', '配置清单', '来源']
				},
				{
					command: 'npm config delete registry',
					description: '删除用户级配置里的源设置，回退到默认官方源或上层配置',
					example: 'npm config delete proxy',
					note: '可加 --location=user 或 --location=project 指定删除哪一级配置',
					keywords: ['delete', '删除配置', '回退']
				},
				{
					command: 'npm config set //registry.npmjs.org/:_authToken=xxxx',
					description: '为指定源写入鉴权令牌，使 CI 无需交互登录即可安装私有包',
					note: '令牌会明文写入 .npmrc，务必用环境变量注入并加入 .gitignore',
					keywords: ['_authToken', '私有源', '令牌', '鉴权']
				},
				{
					command: 'npm config set proxy http://127.0.0.1:7890',
					description: '设置 HTTP 代理，内网需经代理出站时配置，否则会卡在握手阶段',
					example: 'npm config set proxy http://127.0.0.1:7890',
					note: 'HTTPS 请求另需配置 https-proxy，两个都要设才完整',
					keywords: ['proxy', '代理', '内网']
				},
				{
					command: 'npm config set https-proxy http://127.0.0.1:7890',
					description: '单独设置 HTTPS 代理地址，registry 走 TLS 时由该项生效',
					example: 'npm config set https-proxy socks5://127.0.0.1:7891',
					keywords: ['https-proxy', 'HTTPS 代理', 'socks5']
				},
				{
					command: 'npm config set registry https://registry.npmmirror.com --location=project',
					description: '在项目根目录写出 .npmrc，让镜像源配置随仓库共享给团队',
					note: '.npmrc 每行形如 key=value（如 registry=... / strict-peer-deps=true），项目级优先于用户级',
					keywords: ['.npmrc', '项目配置', 'location', '团队共享']
				},
				{
					command: 'npm config set fund false',
					description: '关闭安装结束后的赞助提示，让 CI 日志更干净、少一次网络请求',
					note: '同理可执行 npm config set audit false 关闭安装时的自动审计',
					keywords: ['fund', '赞助提示', '日志']
				},
				{
					command: 'npm config get cache',
					description: '查看全局缓存目录位置，排查磁盘占用或手动清理缓存时用',
					example: 'npm config get prefix',
					keywords: ['cache', '缓存目录', 'prefix']
				}
			]
		},
		{
			key: 'audit',
			label: '安全与审计',
			description: '扫描依赖漏洞、导出结构化结果与软件物料清单，满足合规与安全检查',
			commands: [
				{
					command: 'npm audit',
					description: '扫描依赖树已知漏洞并给出严重级别与修复建议，提交前例行检查',
					hot: true,
					note: '本项目对应 pnpm audit，扫描结果与挂起方式基本一致',
					keywords: ['审计', '漏洞', 'audit', '安全']
				},
				{
					command: 'npm audit --json',
					description: '以 JSON 输出审计结果，便于接入流水线做漏洞门禁判断',
					example: 'npm audit --json > audit.json',
					keywords: ['json', '结构化', '流水线']
				},
				{
					command: 'npm audit --audit-level=high',
					description: '仅在存在 high 及以上级别漏洞时以非零码退出，适合 CI 门禁',
					example: 'npm audit --audit-level=high',
					keywords: ['audit-level', 'CI 门禁', '严重级别']
				},
				{
					command: 'npm audit signatures',
					description: '校验已安装依赖的 registry 签名，防范依赖被篡改或投毒',
					note: '需要 npm 8.6 及以上版本，且源需支持签名校验，否则会报不支持',
					keywords: ['signatures', '签名校验', '供应链']
				},
				{
					command: 'npm sbom --sbom-format cyclonedx',
					description: '导出依赖的软件物料清单，用于合规审计与第三方组件登记',
					example: 'npm sbom --sbom-format spdx > sbom.json',
					note: '需要 npm 9.6 及以上版本，支持 cyclonedx 与 spdx 两种格式',
					keywords: ['sbom', '物料清单', 'cyclonedx', '合规']
				}
			]
		},
		{
			key: 'workspace',
			label: '工作区与链接',
			description: 'monorepo 工作区批量操作，以及用 link 把本地包软链到其他项目调试',
			commands: [
				{
					command: 'npm link',
					description: '在包目录执行，把当前包注册到全局并生成可链接的软链入口',
					hot: true,
					example: 'npm link',
					note: '调试本地库时的第一步；本项目对应 pnpm link --global',
					keywords: ['link', '软链', '本地调试']
				},
				{
					command: 'npm link my-lib',
					description: '在使用方项目执行，链接到全局注册的本地包，改动即时生效',
					example: 'npm link ../my-lib',
					note: '也可直接指向目录；调试完记得 npm unlink 恢复，否则会被误认为已发布版本',
					keywords: ['link', '关联本地包', '联调']
				},
				{
					command: 'npm unlink my-lib',
					description: '解除本地软链并恢复从 registry 安装的版本，调试收尾必做',
					example: 'npm unlink my-lib && npm install',
					note: 'npm 7 起裸执行 npm unlink 等同于 npm uninstall，注意别误删依赖',
					keywords: ['unlink', '解除链接', '恢复']
				},
				{
					command: 'npm pkg set "workspaces[0]=packages/*"',
					description: '在 package.json 声明工作区目录，使子包能被统一安装与管理',
					note: '工作区须配 private:true 才能正常安装；本项目仓库用 pnpm-workspace.yaml',
					keywords: ['workspaces', 'monorepo', '工作区配置']
				},
				{
					command: 'npm install --workspaces',
					description: '为所有工作区子包统一安装依赖，monorepo 首次拉取时执行',
					example: 'npm install --workspaces --include-workspace-root',
					keywords: ['--workspaces', '批量安装', '全工作区']
				},
				{
					command: 'npm run build --workspaces',
					description: '在所有工作区依次执行同名脚本，一条命令构建全部子包',
					note: '加 --if-present 可跳过未定义该脚本的子包，避免中途报错',
					keywords: ['--workspaces', '批量构建', '脚本']
				},
				{
					command: 'npm run build -w packages/ui',
					description: '只在指定工作区执行脚本，改动了某个子包时精准运行',
					example: 'npm install -w packages/ui lodash',
					note: '-w 是 --workspace 的简写，可重复传入多个工作区名',
					keywords: ['-w', '--workspace', '指定子包']
				}
			]
		},
		{
			key: 'trouble',
			label: '常见报错与排错',
			description: '依赖冲突、网络超时、安装异常时的诊断命令与标准排查顺序',
			commands: [
				{
					command: 'npm doctor',
					description: '一键体检环境：源连通性、缓存权限、node 与 npm 版本是否正常',
					hot: true,
					note: '输出里带 not ok 的项就是问题源头，按提示逐项修复即可',
					keywords: ['doctor', '体检', '环境检查']
				},
				{
					command: 'npm config set legacy-peer-deps true',
					description: '把宽松处理对等依赖写成持久配置，绕开反复出现的 ERESOLVE 报错',
					example: 'npm install --legacy-peer-deps',
					note: '根治办法是让冲突包的 peerDependencies 范围对齐，临时开关只作过渡',
					keywords: ['ERESOLVE', 'peer 冲突', '对等依赖', '报错']
				},
				{
					command: 'npm ping',
					description: '检测当前源是否可达，报 ETIMEDOUT 时先确认是网络还是配置问题',
					example: 'npm ping --registry=https://registry.npmmirror.com',
					note: 'ping 不通先查代理与 DNS，再看是否走了内网源；参见 proxy / https-proxy 配置',
					keywords: ['ETIMEDOUT', 'ping', '连通性', '超时']
				},
				{
					command: 'npm install --verbose',
					description: '打印详细安装日志，定位卡在哪一步、请求发往哪个地址',
					example: 'npm install --loglevel=silly',
					note: '日志量大，建议重定向到文件后搜索 err 关键字',
					keywords: ['verbose', '详细日志', '调试', 'loglevel']
				},
				{
					command: 'rm -rf node_modules package-lock.json && npm install',
					description: '删掉依赖目录与锁文件后全新安装，解决依赖树彻底错乱的问题',
					danger: true,
					note: '会重新解析全部版本，可能装到与之前不同的版本；建议先备份 package-lock.json',
					keywords: ['删除锁文件', '重装', '依赖错乱']
				},
				{
					command: 'npm view vue peerDependencies',
					description: '查看包要求宿主提供哪些对等依赖，判断版本冲突该升谁',
					example: 'npm view @vue/test-utils peerDependencies',
					keywords: ['peerDependencies', '对等依赖', '版本要求']
				}
			]
		}
	]
};

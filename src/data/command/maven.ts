// Maven 常用命令速查数据（生命周期、依赖、多模块、版本、私服发布等场景）
import type { CommandSet } from '@/types/command';

export const MAVEN_COMMAND_SET: CommandSet = {
	id: 'maven-commands',
	name: 'Maven',
	summary:
		'覆盖 Maven 生命周期构建组合、单元测试与远程调试、依赖分析、多模块 reactor、版本升级、私服制品发布、脚手架与项目信息、插件运行、仓库与 settings 配置，以及常见故障排查的实用命令速查。',
	tips: [
		'Maven 3.6.1+ 建议加 -ntp 关闭下载进度条，CI 日志更干净易读。',
		'多模块项目先在根目录执行 mvn -N install，避免子模块找不到本地父 POM。',
		'编译级别优先在 pom 用 maven.compiler.release 指定，一次搞定 source/target/API。',
		'私服凭据只写在 settings.xml 的 server 段，不要写进 pom.xml 或提交到 Git。',
		'排查依赖冲突先跑 dependency:tree -Dverbose，定位来源后再用 exclusions 精准排除。',
		'构建慢先确认是否反复拉 SNAPSHOT：加 -o 或固定本地仓库路径通常能明显提速。'
	],
	categories: [
		{
			key: 'lifecycle',
			label: '生命周期与常用构建',
			description: 'Maven 三大生命周期阶段与最常用的构建参数组合，日常出包的主力命令',
			commands: [
				{
					command: 'mvn clean',
					description: '删除 target 目录，清掉上一次的编译产物，构建结果异常时先执行这一步。',
					example: 'mvn clean',
					keywords: ['清理', '删除 target']
				},
				{
					command: 'mvn validate',
					description: '校验项目结构与 POM 声明是否完整，是默认生命周期中最先执行的阶段。',
					keywords: ['校验', 'validate phase']
				},
				{
					command: 'mvn compile',
					description: '编译 src/main/java 到 target/classes，只验证主代码能否通过编译。',
					hot: true,
					keywords: ['编译', '主代码']
				},
				{
					command: 'mvn test',
					description: '编译并运行 src/test 下的单元测试，改完代码后最快的验证方式。',
					hot: true,
					keywords: ['单元测试', 'surefire']
				},
				{
					command: 'mvn package',
					description: '编译、跑测试后打成 jar 或 war，产物在 target 下，用于本地自测与交付。',
					hot: true,
					keywords: ['打包', 'jar', 'war']
				},
				{
					command: 'mvn verify',
					description: '在 package 之后运行集成测试与各类质量校验，确认制品真正可交付。',
					hot: true,
					keywords: ['集成测试', '校验']
				},
				{
					command: 'mvn install',
					description: '把打好的制品安装到本地仓库 ~/.m2，供同机其他项目直接依赖。',
					hot: true,
					keywords: ['本地仓库', '安装']
				},
				{
					command: 'mvn deploy',
					description: '把制品上传到远程私服供团队拉取，执行前务必确认版本号与仓库地址。',
					danger: true,
					note: '会直接推送制品到远程仓库且通常不可撤销；发版前先跑 mvn install 本地验证，并确认 settings.xml 中 repositoryId 指向正确的仓库（release 与 snapshot 分开）。',
					keywords: ['发布', '私服', '上传']
				},
				{
					command: 'mvn clean package -DskipTests',
					description: '跳过测试执行但保留测试代码编译，赶时间出包时最常用的写法。',
					hot: true,
					keywords: ['跳过测试', '快速打包']
				},
				{
					command: 'mvn clean package -Dmaven.test.skip=true',
					description: '连测试代码都不编译，前端联调期需要反复出包时能省下一截时间。',
					note: '跳过测试编译会让测试类中的编译错误被掩盖，正式发版前请至少完整跑一次 mvn test。',
					keywords: ['跳过编译测试', 'skip']
				},
				{
					command: 'mvn -o clean package',
					description: '强制离线构建，只使用本地仓库已有依赖，断网演示或排查网络问题用。',
					keywords: ['离线', 'offline']
				},
				{
					command: 'mvn -q clean package',
					description: '静默模式只输出错误与警告，适合 CI 里压缩日志噪音。',
					keywords: ['静默', 'quiet']
				},
				{
					command: 'mvn -X clean package',
					description: '打开 debug 级别日志，排查插件参数、依赖解析与 profile 生效细节。',
					keywords: ['调试', 'debug', '日志']
				},
				{
					command: 'mvn -U clean package',
					description: '强制刷新 SNAPSHOT 与元数据，解决依赖已更新但本地仍用旧版的问题。',
					hot: true,
					keywords: ['强制更新', '快照', 'update snapshots']
				},
				{
					command: 'mvn -T 1C clean package',
					description: '按 CPU 核数并行构建模块，多模块项目通常能明显缩短总耗时。',
					example: 'mvn -T 1C clean package -DskipTests',
					keywords: ['并行', '多线程', 'threads']
				},
				{
					command: 'mvn clean package -Pprod',
					description: '激活 prod profile，加载生产环境专属的配置、资源过滤与打包策略。',
					example: 'mvn clean package -Pprod,metrics',
					keywords: ['profile', '环境']
				},
				{
					command: 'mvn clean package -Dmaven.test.failure.ignore=true',
					description: '测试失败也不中断构建，仅用于先拿到产物再定位失败用例的场景。',
					note: '构建会显示成功但测试实际已失败，禁止在正式发布流程中使用。',
					keywords: ['忽略测试失败', '断点续跑']
				},
				{
					command: 'mvn -ntp clean install',
					description: '关闭依赖下载进度条，让 CI 日志更短、更易读，Maven 3.6.1 起支持。',
					keywords: ['no-transfer-progress', '日志']
				}
			]
		},
		{
			key: 'test',
			label: '单元测试与调试',
			description: '按类或方法筛选用例、控制 fork 策略，以及给测试进程挂远程调试器',
			commands: [
				{
					command: 'mvn test -Dtest=UserServiceTest',
					description: '只运行指定测试类，改一个类时不必跑全量用例，反馈更快。',
					hot: true,
					keywords: ['指定测试类', 'surefire', '单测']
				},
				{
					command: 'mvn test "-Dtest=UserServiceTest#testLogin"',
					description: '精确到单个测试方法，定位某个失败用例时最省时间。',
					hot: true,
					keywords: ['单个方法', '指定用例']
				},
				{
					command: 'mvn test "-Dtest=*ServiceTest"',
					description: '用通配符匹配多个测试类，适合按命名规范批量验证一层逻辑。',
					keywords: ['通配符', '模糊匹配']
				},
				{
					command: 'mvn test "-Dtest=UserServiceTest,OrderServiceTest"',
					description: '一次运行多个指定测试类，用例之间无关联时比改配置更方便。',
					keywords: ['多个测试类', '并行验证']
				},
				{
					command: 'mvn test -Dtest=UserServiceTest -DfailIfNoTests=false',
					description: '模块里没有匹配到用例时不报错，多模块批量筛选时必加的参数。',
					note: '不加该参数时，未命中测试类的模块会以「No tests were executed」直接构建失败。',
					keywords: ['no tests', '多模块']
				},
				{
					command: 'mvn test "-Dsurefire.rerunFailingTestsCount=2"',
					description: '失败用例自动重跑两次，用来过滤偶发的不稳定测试。',
					note: '重跑通过的报告会被标记为 flaky，仍需回头修掉根因，不要长期依赖它。',
					keywords: ['重跑', 'flaky', '不稳定用例']
				},
				{
					command: 'mvn test -DforkCount=1 -DreuseForks=false',
					description: '每个测试类单独启动 JVM，隔离静态状态互相污染导致的随机失败。',
					keywords: ['fork', '进程隔离', '静态变量']
				},
				{
					command: 'mvn test -Dmaven.surefire.debug',
					description: '让 surefire 在 5005 端口等待调试器接入，可对测试代码打断点。',
					example: 'mvn test -Dmaven.surefire.debug -Dtest=UserServiceTest',
					note: '默认会挂起等待直到 IDE 附加调试器；如需自定义端口用 -Dmaven.surefire.debug="-Xdebug -Xrunjdwp:transport=dt_socket,server=y,suspend=y,address=5006"。',
					keywords: ['远程调试', '断点', '5005']
				},
				{
					command: 'mvn test-compile',
					description: '只编译测试代码不运行，快速确认测试类有没有语法或依赖错误。',
					keywords: ['编译测试', 'test sources']
				},
				{
					command: 'mvn failsafe:integration-test failsafe:verify',
					description: '运行 *IT 命名的集成测试并校验结果，需在 pom 中配置 failsafe 插件。',
					example: 'mvn verify -Dit.test=OrderFlowIT',
					keywords: ['集成测试', 'failsafe', 'IT']
				},
				{
					command: 'mvn test "-Dtest=UserServiceTest" -Djacoco.skip=true',
					description: '单跑用例时关闭 JaCoCo 覆盖率插桩，省下重复统计的开销。',
					keywords: ['覆盖率', 'jacoco']
				}
			]
		},
		{
			key: 'dependency',
			label: '依赖分析',
			description: '查看依赖树与冲突来源、核对声明是否冗余，以及把依赖或源码拉到本地',
			commands: [
				{
					command: 'mvn dependency:tree',
					description: '打印完整依赖树，看清每个坐标是被哪个上游依赖间接引入的。',
					hot: true,
					keywords: ['依赖树', '间接依赖']
				},
				{
					command: 'mvn dependency:tree -Dincludes=org.slf4j:slf4j-api',
					description: '只显示指定坐标的引入路径，快速定位某个 jar 从哪条链路进来。',
					hot: true,
					keywords: ['过滤坐标', 'includes', '来源']
				},
				{
					command: 'mvn dependency:tree -Dverbose',
					description: '显示被版本仲裁掉的重复依赖与被忽略的冲突项，排查版本不一致必用。',
					hot: true,
					keywords: ['冲突', '仲裁', 'verbose', 'omitted']
				},
				{
					command: 'mvn dependency:tree -Dscope=compile',
					description: '只看 compile 范围的依赖，排除 test 与 provided 带来的干扰。',
					keywords: ['scope', '运行期依赖']
				},
				{
					command: 'mvn dependency:tree -DoutputFile=deps.txt',
					description: '把依赖树写入文件，便于归档对比或交给同事一起分析冲突。',
					example: 'mvn dependency:tree -DoutputFile=target/deps.txt -DappendOutput=true',
					keywords: ['导出', '报告文件']
				},
				{
					command: 'mvn dependency:list',
					description: '列出解析后实际参与构建的依赖清单，比树形结构更紧凑易扫读。',
					keywords: ['依赖清单', 'list']
				},
				{
					command: 'mvn dependency:analyze',
					description: '找出「声明了却没用到」和「用了但没声明」的依赖，精简 pom 用。',
					hot: true,
					keywords: ['未使用依赖', 'analyze', '瘦身']
				},
				{
					command: 'mvn dependency:analyze-duplicate',
					description: '检出 pom 中重复声明的相同坐标，这类重复会让版本仲裁结果难以预料。',
					keywords: ['重复声明', 'duplicate']
				},
				{
					command: 'mvn dependency:copy-dependencies -DoutputDirectory=lib',
					description: '把所有依赖 jar 复制到 lib 目录，供 shell 脚本直接拼 classpath 启动。',
					example: 'mvn dependency:copy-dependencies -DoutputDirectory=lib -DincludeScope=runtime',
					keywords: ['复制依赖', 'classpath', '离线部署']
				},
				{
					command: 'mvn dependency:sources',
					description: '下载依赖的源码 jar，IDE 里可直接点进第三方库源码查看实现。',
					keywords: ['源码', 'sources', '调试第三方库']
				},
				{
					command: 'mvn dependency:resolve',
					description: '解析并下载全部依赖到本地仓库，可用于预热构建环境。',
					keywords: ['解析依赖', '预下载']
				},
				{
					command: 'mvn dependency:resolve-plugins',
					description: '解析并下载构建插件本身，插件下载失败导致的报错用它单独验证。',
					keywords: ['插件依赖', '下载插件']
				},
				{
					command: 'mvn dependency:get -Dartifact=com.example:demo:1.0.0',
					description: '只下载指定坐标的制品到本地仓库，验证私服上是否存在该版本。',
					example:
						'mvn dependency:get -Dartifact=com.example:demo:1.0.0 -DremoteRepositories=nexus::default::https://nexus.example.com/repository/maven-public/',
					keywords: ['下载单个', '验证私服', 'artifact']
				}
			]
		},
		{
			key: 'reactor',
			label: '多模块与 reactor',
			description: '在多模块工程里只构建需要的模块、跳过已完成部分并控制失败传播行为',
			commands: [
				{
					command: 'mvn -pl user-service clean package',
					description: '只在指定子模块上执行构建，多模块工程里最常用的提效手段。',
					hot: true,
					keywords: ['指定模块', 'projects list', 'pl']
				},
				{
					command: 'mvn -pl user-service -am clean install',
					description: '连同该模块依赖的上游模块一起构建，改了公共模块后必加 -am。',
					hot: true,
					keywords: ['同时构建上游', 'also make', 'am']
				},
				{
					command: 'mvn -pl common-core -amd clean package',
					description: '连同依赖它的下游模块一起构建，验证公共模块改动的影响面。',
					keywords: ['同时构建下游', 'also make dependents', 'amd']
				},
				{
					command: 'mvn -pl user-service,order-service clean install',
					description: '一次构建多个指定模块，模块间没有依赖关系时比跑全量更快。',
					keywords: ['多个模块', '批量构建']
				},
				{
					command: 'mvn -pl "!user-service" clean package',
					description: '排除指定模块后构建其余全部模块，临时绕过某个编译不过的模块。',
					note: '只在自己本地临时使用；CI 上排除模块会让发布产物不完整。',
					keywords: ['排除模块', 'exclude']
				},
				{
					command: 'mvn -rf :user-service clean package',
					description: '从失败模块继续构建，跳过前面已经成功的前序模块，续跑很省时间。',
					hot: true,
					keywords: ['断点续跑', 'resume from', 'rf']
				},
				{
					command: 'mvn -N clean install',
					description: '只构建当前聚合 POM、不递归子模块，通常用于把父 POM 装进本地仓库。',
					keywords: ['非递归', '父 POM', 'non-recursive']
				},
				{
					command: 'mvn --fail-at-end clean package',
					description: '某个模块失败后继续构建其余模块，最后统一汇总问题，适合 CI 一次暴露全部错误。',
					example: 'mvn -fae clean package',
					keywords: ['失败不中断', 'fae', 'fail at end']
				},
				{
					command: 'mvn -pl :user-service clean package',
					description: '用 artifactId 而不是目录名定位模块，目录改名后命令依然有效。',
					keywords: ['artifactId 定位', '模块选择器']
				}
			]
		},
		{
			key: 'version',
			label: '版本与升级',
			description: '批量修改版本号、回滚改动并检查依赖与插件是否有可升级版本',
			commands: [
				{
					command: 'mvn versions:set -DnewVersion=1.1.0',
					description: '批量改写当前工程所有 pom 的版本号，发版前统一改版用。',
					danger: true,
					note: '会直接改写 pom 文件并生成 pom.xml.versionsBackup 备份；执行前确保工作区已提交，改完用 versions:revert 可回滚，满意后再执行 versions:commit 清理备份文件。',
					keywords: ['改版本号', 'versions', '发版']
				},
				{
					command: 'mvn versions:set -DnewVersion=1.1.0 -DprocessAllModules=true',
					description: '聚合工程里连同所有子模块一起改版本号，避免子模块版本与父级不一致。',
					keywords: ['子模块版本', '聚合工程']
				},
				{
					command: 'mvn versions:commit',
					description: '删除 versions:set 生成的 versionsBackup 备份文件，确认改动无误后执行。',
					keywords: ['提交改动', '清理备份']
				},
				{
					command: 'mvn versions:revert',
					description: '回滚 versions:set 的改动，把 pom 恢复到改版之前的状态。',
					keywords: ['回滚', '撤销改版']
				},
				{
					command: 'mvn versions:display-dependency-updates',
					description: '列出依赖可升级到的最新版本，升级前先看这份清单评估影响。',
					hot: true,
					keywords: ['检查更新', '依赖升级']
				},
				{
					command: 'mvn versions:display-plugin-updates',
					description: '列出构建插件的可升级版本，顺带提示缺失的插件版本声明。',
					hot: true,
					keywords: ['插件升级', 'plugin updates']
				},
				{
					command: 'mvn versions:display-property-updates',
					description: '列出 properties 中以版本号形式定义的属性有哪些新版本可用。',
					keywords: ['属性版本', 'properties 升级']
				},
				{
					command: 'mvn versions:use-latest-releases',
					description: '把依赖版本批量替换成最新正式版，一次性升级全部依赖。',
					danger: true,
					note: '会成片改写 pom 中的版本号，且只提升版本不做兼容性验证；建议先看 display-dependency-updates 报告，再逐个依赖升级并跑完整测试。',
					keywords: ['批量升级', 'latest releases']
				},
				{
					command: 'mvn versions:update-parent',
					description: '把 parent 声明升级到仓库中可用的最新版本，同时保持相对路径。',
					keywords: ['父 POM 升级', 'update parent']
				},
				{
					command: 'mvn versions:update-properties',
					description: '把 properties 里的版本属性更新到可用最新版，集中管理的版本号一次改完。',
					keywords: ['属性更新', '集中改版本']
				}
			]
		},
		{
			key: 'artifact',
			label: '打包与制品',
			description: '生成 jar、源码包与文档包，处理第三方 jar 入库和 fat jar 打包',
			commands: [
				{
					command:
						'mvn install:install-file -Dfile=libs/demo.jar -DgroupId=com.example -DartifactId=demo -Dversion=1.0.0 -Dpackaging=jar',
					description: '把本地已有的第三方 jar 安装进本地仓库，让 pom 能正常依赖它。',
					hot: true,
					keywords: ['本地 jar 入库', 'install-file', '系统依赖']
				},
				{
					command:
						'mvn deploy:deploy-file -Dfile=libs/demo.jar -DgroupId=com.example -DartifactId=demo -Dversion=1.0.0 -Dpackaging=jar -DrepositoryId=nexus-releases -Durl=https://nexus.example.com/repository/maven-releases/',
					description: '把单个制品直接推送到远程私服，不经过项目构建，常用于补传历史包。',
					danger: true,
					note: '会直接写入私服且覆盖同版本制品通常不可逆；repositoryId 必须与 settings.xml 中 server 的 id 一致，否则认证失败，推送前先在测试仓库验证一次。',
					keywords: ['上传制品', 'deploy-file', '补传', '私服']
				},
				{
					command: 'mvn source:jar',
					description: '生成源码 jar 并挂到构建产物上，方便他人 IDE 直接查看源码。',
					keywords: ['源码包', 'source plugin']
				},
				{
					command: 'mvn javadoc:jar',
					description: '生成 API 文档并打成 javadoc jar，发布开源库到中央仓库时会校验。',
					keywords: ['文档 jar', 'javadoc']
				},
				{
					command: 'mvn assembly:single',
					description: '按 assembly 描述符把工程与依赖打成一个可分发压缩包，需先配置插件。',
					example: 'mvn clean package assembly:single',
					keywords: ['assembly', '分发包', 'zip']
				},
				{
					command: 'mvn shade:shade',
					description: '打成包含依赖的 uber jar，并把依赖包名重定位以规避版本冲突。',
					keywords: ['uber jar', 'shade', '包重定位']
				},
				{
					command: 'mvn spring-boot:repackage',
					description: '把已打好的 jar 重新打成可执行 fat jar，Spring Boot 项目交付常用。',
					example: 'mvn clean package spring-boot:repackage',
					keywords: ['可执行 jar', 'fat jar', 'spring boot']
				},
				{
					command: 'mvn jar:jar',
					description: '只执行打包动作，不跑测试与校验，调试打包插件配置时用。',
					keywords: ['只打 jar', 'jar plugin']
				},
				{
					command: 'mvn war:war',
					description: '按 war 插件配置打成 war 包，用于传统 Tomcat 部署的项目。',
					keywords: ['war 包', 'war plugin']
				},
				{
					command: 'mvn clean package -Dmaven.javadoc.skip=true -Dmaven.source.skip=true',
					description: '跳过源码包与文档包生成，明显加快大工程的打包速度。',
					keywords: ['跳过文档', '加速打包']
				}
			]
		},
		{
			key: 'info',
			label: '脚手架与项目信息',
			description: '生成骨架工程，并查看解析继承后的 POM、settings 与可用插件目标',
			commands: [
				{
					command:
						'mvn archetype:generate -DgroupId=com.example -DartifactId=demo -Dversion=1.0.0 -Dpackage=com.example.demo -DarchetypeArtifactId=maven-archetype-quickstart -DinteractiveMode=false',
					description: '用官方骨架非交互式生成一个最简 Java 工程，快速起新项目。',
					hot: true,
					keywords: ['脚手架', 'archetype', '新建项目']
				},
				{
					command: 'mvn archetype:generate -DarchetypeCatalog=internal',
					description: '只从内置骨架目录选择，网络受限或离线环境下也能生成工程。',
					keywords: ['内置骨架', '离线生成']
				},
				{
					command: 'mvn help:effective-pom -Doutput=effective-pom.xml',
					description: '导出继承与 profile 合并后的最终 POM，排查属性为何不生效最直接。',
					hot: true,
					keywords: ['有效 POM', '继承', '合并结果']
				},
				{
					command: 'mvn help:effective-settings',
					description: '打印当前真正生效的 settings.xml 全文，常用于确认镜像与仓库配置。',
					hot: true,
					keywords: ['有效 settings', '镜像生效']
				},
				{
					command: 'mvn help:system',
					description: '打印 JDK 版本、系统属性与环境变量，排查环境相关构建失败。',
					keywords: ['系统信息', '环境变量', 'JDK']
				},
				{
					command: 'mvn help:active-profiles',
					description: '列出当前被激活的 profile 及其来源，确认打包时到底用了哪套配置。',
					keywords: ['激活的 profile', '来源']
				},
				{
					command: 'mvn help:describe -Dplugin=compiler -Ddetail',
					description: '查看插件全部 goal 与可配置参数，写插件配置前先查真实参数名。',
					example: 'mvn help:describe -Dplugin=org.apache.maven.plugins:maven-compiler-plugin -Dgoal=compile -Ddetail',
					keywords: ['插件参数', 'goal 列表', 'describe']
				},
				{
					command: 'mvn help:evaluate -Dexpression=project.version -DforceStdout -q',
					description: '取 POM 中某个表达式的值并直接输出，脚本里获取版本号很方便。',
					keywords: ['取值', 'evaluate', '版本号']
				}
			]
		},
		{
			key: 'run',
			label: '运行与插件',
			description: '用插件拉起应用：主类执行、Spring Boot、内嵌 Jetty 与 Tomcat',
			commands: [
				{
					command: 'mvn exec:java -Dexec.mainClass=com.example.demo.App',
					description: '在 Maven 解析好的 classpath 下直接运行主类，免去手工拼依赖。',
					hot: true,
					keywords: ['exec', '运行主类', 'mainClass']
				},
				{
					command: 'mvn exec:java -Dexec.mainClass=com.example.demo.App -Dexec.args="--env=dev --debug"',
					description: '带启动参数运行主类，本地调试需要传参时使用。',
					keywords: ['启动参数', 'exec.args']
				},
				{
					command: 'mvn exec:exec -Dexec.executable=java -Dexec.args="-jar target/demo.jar"',
					description: '以独立进程执行外部命令，避免 exec:java 在同一 JVM 内的类加载干扰。',
					example: 'mvn exec:exec -Dexec.executable=java -Dexec.args="-Xmx512m -jar target/demo.jar"',
					keywords: ['独立进程', 'exec.executable']
				},
				{
					command: 'mvn spring-boot:run',
					description: '启动 Spring Boot 应用，开发期改完代码直接重启，无需手工打 jar。',
					hot: true,
					keywords: ['启动应用', 'spring boot', '本地运行']
				},
				{
					command: 'mvn spring-boot:run -Dspring-boot.run.profiles=dev',
					description: '指定 profile 启动 Spring Boot，本地连开发库时最常用。',
					hot: true,
					keywords: ['激活 profile', '环境', 'run.profiles']
				},
				{
					command: 'mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"',
					description: '启动时覆盖配置项，端口冲突或临时改参数时无需动配置文件。',
					keywords: ['覆盖配置', '端口', 'run.arguments']
				},
				{
					command: 'mvn spring-boot:start',
					description: '在后台启动应用，供随后的集成测试调用，测试结束用 spring-boot:stop 关闭。',
					example: 'mvn spring-boot:start && mvn verify && mvn spring-boot:stop',
					keywords: ['后台启动', '集成测试', 'stop']
				},
				{
					command: 'mvn jetty:run',
					description: '用内嵌 Jetty 直接运行 web 应用，改页面与类可快速生效，需配 jetty 插件。',
					keywords: ['jetty', 'web 容器', '热加载']
				},
				{
					command: 'mvn jetty:run -Djetty.http.port=8081',
					description: '换一个端口启动 Jetty，本机 8080 被占用时使用。',
					keywords: ['端口覆盖', 'jetty.http.port']
				},
				{
					command: 'mvn tomcat7:run',
					description: '用内嵌 Tomcat 运行 war 工程，需在 pom 中配置 tomcat7-maven-plugin。',
					keywords: ['tomcat', 'war 部署', '内嵌容器']
				}
			]
		},
		{
			key: 'config',
			label: '配置与仓库',
			description: '切换 settings、指定本地仓库、配置镜像与代理，以及固定公共构建参数',
			commands: [
				{
					command: 'mvn -s /etc/maven/settings-prod.xml clean package',
					description: '使用自定义 settings.xml 构建，公司内网与办公网切换时很实用。',
					hot: true,
					keywords: ['指定 settings', 'settings.xml']
				},
				{
					command: 'mvn -gs /etc/maven/global-settings.xml clean package',
					description: '指定全局 settings 文件，覆盖 Maven 安装目录下的默认全局配置。',
					note: '-gs 指定全局级配置，-s 指定用户级配置，两者同时存在时用户级优先级更高。',
					keywords: ['全局 settings', 'global-settings']
				},
				{
					command: 'mvn -Dmaven.repo.local=/data/m2/repository clean package',
					description: '把本地仓库指向自定义目录，CI 中复用缓存或隔离环境时使用。',
					hot: true,
					keywords: ['本地仓库', 'repo.local', '缓存']
				},
				{
					command: 'mvn -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=7890 clean package',
					description: '让 Maven 走 HTTP 代理下载依赖，公司网络需要代理才能出网时使用。',
					example:
						'mvn -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=7890 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=7890 clean package',
					keywords: ['代理', 'proxyHost', '出网']
				},
				{
					command: 'export MAVEN_OPTS="-Xmx2048m -XX:MaxMetaspaceSize=512m"',
					description: '调大构建所用 JVM 的堆与元空间，避免大工程构建时 OutOfMemoryError。',
					note: '该变量只影响 Maven 自身进程，不影响 surefire fork 出来的测试 JVM；测试 OOM 需另配 argLine。',
					keywords: ['内存', 'OOM', 'JVM 参数']
				},
				{
					command: '.mvn/maven.config',
					description: '把公共参数写进该文件，项目里每次执行 mvn 都会自动附加这些参数。',
					example: '-T 1C -ntp -Dfile.encoding=UTF-8',
					note: '文件内容按空白分隔，每行一个或一行多个参数均可；它属于项目文件，会随仓库分发。',
					keywords: ['公共参数', 'maven.config', '团队统一']
				},
				{
					command: '.mvn/jvm.config',
					description: '把构建 JVM 参数固化到项目里，等效于 MAVEN_OPTS 但可随仓库共享。',
					example: '-Xmx2g -XX:MaxMetaspaceSize=512m',
					keywords: ['jvm.config', '内存参数', '固化配置']
				},
				{
					command:
						'<mirror>\n' +
						'\t<id>aliyunmaven</id>\n' +
						'\t<mirrorOf>*</mirrorOf>\n' +
						'\t<name>阿里云公共仓库</name>\n' +
						'\t<url>https://maven.aliyun.com/repository/public</url>\n' +
						'</mirror>',
					description: 'settings.xml 的 mirrors 片段，用阿里云镜像替代中央仓库，国内下载依赖快很多。',
					hot: true,
					note: 'mirrorOf 写 * 会拦截所有仓库，若公司私服也需要走直连，可改为 *,!nexus-releases 形式排除指定仓库 id。',
					keywords: ['镜像', 'mirror', '阿里云', '加速']
				},
				{
					command: 'mvn -Dmaven.wagon.http.ssl.insecure=true -Dmaven.wagon.http.ssl.allowall=true clean package',
					description: '跳过 HTTPS 证书校验访问自签证书的内网仓库，仅限测试环境临时使用。',
					note: '会降低传输安全性，长期方案是把内网 CA 证书导入 JDK 的 cacerts 信任库。',
					keywords: ['证书', '自签', 'ssl 校验']
				}
			]
		},
		{
			key: 'cleanup',
			label: '清理与诊断',
			description: '清理本地仓库脏数据、预下载依赖，以及处理失败的下载标记与构建日志着色',
			commands: [
				{
					command: 'mvn dependency:purge-local-repository',
					description: '删除当前工程相关依赖在本地仓库的副本并重新下载，解决依赖损坏问题。',
					danger: true,
					note: '会清空本地仓库中该工程用到的依赖，之后首次构建需重新全量下载；只想删不重下可加 -DreResolve=false，仅清理指定坐标用 -DmanualInclude=groupId:artifactId。',
					keywords: ['清理本地仓库', '依赖损坏', 'purge']
				},
				{
					command: 'mvn dependency:purge-local-repository -DreResolve=false',
					description: '只从本地仓库删除依赖副本、不重新解析下载，适合纯清理场景。',
					keywords: ['只删除', 'reResolve', '不重下']
				},
				{
					command: 'mvn dependency:purge-local-repository -DmanualInclude=com.example:demo',
					description: '只清理指定坐标的本地副本，避免误删整个工程的依赖缓存。',
					keywords: ['指定坐标', 'manualInclude', '精准清理']
				},
				{
					command: 'mvn dependency:go-offline',
					description: '把全部依赖与插件预下载到本地仓库，为随后离线构建做好准备。',
					hot: true,
					keywords: ['预下载', '离线准备', 'go-offline']
				},
				{
					command: 'find ~/.m2/repository -name "*.lastUpdated" -delete',
					description: '清掉依赖下载失败留下的 lastUpdated 标记，解决反复报找不到依赖的问题。',
					hot: true,
					note: '在 macOS 与 Linux 的 bash/zsh 下可直接执行；Windows 用 for /r %i in (*.lastUpdated) do del %i 或手动清理对应目录。',
					keywords: ['下载失败', 'lastUpdated', '缓存标记']
				},
				{
					command: 'mvn enforcer:enforce',
					description: '执行依赖收敛、JDK 版本等强制规则，提前拦住版本不一致的提交。',
					keywords: ['enforcer', '强制规则', '依赖收敛']
				},
				{
					command: 'mvn clean install -Dstyle.color=never',
					description: '关闭 Maven 输出着色，避免日志文件里出现乱码的 ANSI 转义字符。',
					keywords: ['彩色输出', 'ANSI', 'CI 日志']
				}
			]
		},
		{
			key: 'troubleshoot',
			label: '常见问题排查',
			description: '乱码、编译级别不匹配、依赖拉取失败等高频故障的应急定位命令',
			commands: [
				{
					command: 'mvn -v',
					description: '同时打印 Maven 与 JDK 版本，排查环境不一致问题的第一条命令。',
					hot: true,
					keywords: ['版本', 'JDK', '环境检查']
				},
				{
					command: 'mvn clean compile -Dmaven.compiler.release=17',
					description: '临时按指定 JDK 版本编译并校验 API 兼容性，排查字节码版本不匹配报错。',
					hot: true,
					note: 'maven.compiler.release 需 maven-compiler-plugin 3.6 及以上；长期方案是写进 pom 的 properties，而不是每次命令行传。',
					keywords: ['编译级别', 'release', 'UnsupportedClassVersionError']
				},
				{
					command: 'mvn clean compile -Dmaven.compiler.source=1.8 -Dmaven.compiler.target=1.8',
					description: '老版本编译插件下临时指定源码与目标字节码级别，兼容 JDK 8 环境。',
					keywords: ['source', 'target', 'JDK 8']
				},
				{
					command: 'mvn clean compile -Dproject.build.sourceEncoding=UTF-8',
					description: '临时指定源码编码，排查中文乱码或「编码 GBK 的不可映射字符」报错。',
					note: '仅当 pom 中使用了 ${project.build.sourceEncoding} 占位符时才生效；正确做法是在 pom 的 properties 中固定该属性。',
					keywords: ['编码', '乱码', 'UTF-8', '不可映射字符']
				},
				{
					command: 'mvn -X clean install > build.log 2>&1',
					description: '把完整 debug 日志落盘，便于搜索关键字定位构建失败的真实原因。',
					example: 'mvn -X clean install > build.log 2>&1 && grep -n "Caused by" build.log',
					keywords: ['日志落盘', '排查', '重定向']
				},
				{
					command: 'mvn -o clean install',
					description: '离线构建一次，成功即说明依赖已全部落到本地仓库，可用来验证缓存完整性。',
					keywords: ['离线验证', '缓存完整']
				},
				{
					command: 'mvn clean package -Dmaven.test.skip=true -Dcheckstyle.skip=true -Dspotbugs.skip=true',
					description: '跳过测试与静态检查插件，判断构建失败究竟出在代码还是质量门禁。',
					note: '仅用于定位问题，不要据此认为构建通过；定位后应回到完整构建流程验证。',
					keywords: ['跳过检查', 'checkstyle', 'spotbugs', '质量门禁']
				},
				{
					command: 'mvn -U clean install -ntp',
					description: '强制刷新元数据彻底重下依赖且不显示进度条，应对依赖悲观锁定导致的怪问题。',
					keywords: ['强制刷新', '重下依赖', '悲观锁']
				},
				{
					command: 'chmod +x mvnw && ./mvnw clean package',
					description: '用项目自带的 Maven Wrapper 构建，锁定 Maven 版本，规避团队版本不一致。',
					note: '首次执行会下载 wrapper 配置里指定的 Maven 发行版，需要能访问外网或已配置镜像。',
					keywords: ['mvnw', 'wrapper', '版本统一']
				}
			]
		}
	]
};

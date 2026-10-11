// JDK 常用命令速查数据（编译运行、打包归档、诊断监控、证书与 JVM 参数）
import type { CommandSet } from '@/types/command';

export const JDK_COMMAND_SET: CommandSet = {
	id: 'jdk-commands',
	name: 'JDK',
	summary:
		'覆盖 JDK 8~21+ 自带的 javac、java、jar、jdeps、jlink、jpackage、keytool 与 jps、jstat、jmap、jstack、jcmd、jfr、jshell，并整理生产常用 JVM 参数。',
	tips: [
		'工具都在 JDK_HOME/bin 下，先用 java -version 与 which java 确认是否指向同一套 JDK。',
		'JDK 9 起 GC 日志统一为 -Xlog，JDK 8 的 -XX:+PrintGCDetails 在新版本上无效。',
		'诊断命令需与目标进程同用户、同 JDK 版本，attach 失败时优先检查这两点。',
		'jmap -dump、GC.run 等会触发 STW，生产环境优先用 jcmd 的对应命令并避开业务高峰。',
		'JFR 默认配置开销约 1% 以内，排查性能问题可优先于 jmap、jstack 使用。'
	],
	categories: [
		{
			key: 'compile',
			label: '编译与文档',
			description: 'javac 的编码、类路径、版本与警告控制，以及 javadoc 文档生成',
			commands: [
				{
					command: 'javac -encoding UTF-8 -d out src/Main.java',
					description: '编译单个源文件并把 class 输出到 out 目录，中文注释必须显式指定编码。',
					hot: true,
					keywords: ['编译源文件', '输出目录', '中文乱码']
				},
				{
					command: 'javac -cp "lib/*:out" -d out src/com/example/Main.java',
					description: '编译时引入第三方 jar 目录与已有 class 目录作为依赖。',
					note: 'Linux / macOS 用冒号分隔路径，Windows 用分号；通配符 * 只匹配 jar 文件。',
					keywords: ['classpath', '依赖 jar', '路径分隔符']
				},
				{
					command: 'javac --release 8 -d out src/Main.java',
					description: '交叉编译到指定 Java 版本，保证字节码与 API 都能在低版本环境运行。',
					hot: true,
					note: '--release 是 JDK 9+ 引入的，比 -source / -target 更可靠，会校验目标版本是否存在该 API。',
					keywords: ['交叉编译', '字节码版本', '兼容旧版本']
				},
				{
					command: 'javac -Xlint:all -d out src/Main.java',
					description: '打开全部编译警告，提前发现弃用 API、未检查的类型转换等问题。',
					keywords: ['编译警告', 'lint', '静态检查']
				},
				{
					command: 'javac -Xlint:all -Werror -d out src/Main.java',
					description: '把编译警告升级为错误中断构建，适合在流水线上卡住代码质量。',
					keywords: ['警告即错误', 'CI 卡点']
				},
				{
					command: 'javac @sources.txt',
					description: '从参数文件读取源文件清单批量编译，规避命令行长度上限。',
					example: 'javac -d out -encoding UTF-8 @sources.txt',
					note: '参数文件里每行写一个 .java 路径，支持 # 注释，适合源文件成百上千的项目。',
					keywords: ['参数文件', 'argfile', '批量编译']
				},
				{
					command: 'javac -d out --module-source-path src -m com.example.app',
					description: '按模块源码目录编译指定模块，多模块工程的标准编译方式。',
					note: '源码目录需满足 src/模块名/module-info.java 的约定结构，否则会报找不到模块。',
					keywords: ['模块编译', 'JPMS', 'module-info']
				},
				{
					command: 'javac -g -parameters -d out src/Main.java',
					description: '生成调试信息与形参名元数据，方便断点调试和框架反射读取参数名。',
					keywords: ['调试信息', '参数名', '反射']
				},
				{
					command: 'javadoc -encoding UTF-8 -charset UTF-8 -d docs -sourcepath src -subpackages com.example',
					description: '按源码注释生成 API 文档站点并输出到 docs 目录。',
					keywords: ['API 文档', '注释生成']
				}
			]
		},
		{
			key: 'run',
			label: '运行与启动',
			description: 'java 命令启动应用、传参、模块化运行与生效参数自查',
			commands: [
				{
					command: 'java -cp out com.example.Main',
					description: '指定类路径运行主类，最基础的启动方式，常用于本地验证。',
					hot: true,
					keywords: ['启动', '主类', 'classpath']
				},
				{
					command: 'java -jar app.jar',
					description: '运行带 Main-Class 声明的可执行 jar，不需要再指定类路径。',
					hot: true,
					keywords: ['可执行 jar', '启动应用']
				},
				{
					command: 'java -Duser.timezone=Asia/Shanghai -jar app.jar',
					description: '通过 -D 传入系统属性，不改代码即可覆盖时区、配置路径等参数。',
					hot: true,
					note: '-D 必须写在 -jar 之前，写在后面会被当成应用程序参数透传给 main 方法。',
					keywords: ['系统属性', '启动参数', '时区']
				},
				{
					command: 'java -ea -cp out com.example.Main',
					description: '开启断言检查，用于测试与预发环境验证内部不变量。',
					note: '生产环境通常不加 -ea，断言会带来额外开销；默认是 -da。',
					keywords: ['断言', 'enableassertions']
				},
				{
					command: 'java --enable-preview --source 21 Main.java',
					description: '直接运行单文件源码并启用该版本的预览特性。',
					note: '预览特性要求编译与运行的 JDK 版本完全一致，且两端都要加 --enable-preview。',
					keywords: ['单文件源码', '预览特性', 'source launcher']
				},
				{
					command: 'java --module-path mods --add-modules com.example.app -m com.example.app/com.example.Main',
					description: '以模块路径方式启动模块化应用，取代传统的 -cp 写法。',
					keywords: ['模块化', 'module-path', 'JPMS']
				},
				{
					command: 'java --show-version -jar app.jar',
					description: '启动前打印 JDK 版本信息，排查各机器运行环境不一致。',
					keywords: ['版本输出', '环境排查']
				},
				{
					command: 'java -XshowSettings:vm -version',
					description: '只打印堆容量、GC 等生效设置不启动应用，用于核对参数。',
					hot: true,
					keywords: ['生效参数', '内存设置']
				},
				{
					command: 'java -XX:+PrintFlagsFinal -version | grep -i MaxHeapSize',
					description: '查看参数最终生效值，确认没有被人体工学默认值覆盖。',
					note: 'JDK 9+ 输出为四列，注意区分默认值（=）与被显式设置的值（:=）。',
					keywords: ['参数生效值', 'ergonomics', 'MaxHeapSize']
				},
				{
					command: 'java -cp "lib/*:out" com.example.Main',
					description: '用通配符一次引入 lib 下所有 jar 再启动主类，适合免维护依赖清单。',
					keywords: ['通配符类路径', '批量引入 jar']
				}
			]
		},
		{
			key: 'package',
			label: '打包与归档',
			description: 'jar 的创建、查看、更新与签名校验，以及 jmod 归档',
			commands: [
				{
					command: 'jar --create --file app.jar -C out .',
					description: '把 out 目录内容打包成 jar，JDK 9+ 推荐的长选项写法。',
					hot: true,
					note: '-C 会先切换到指定目录再打包，可以避免把 out 前缀写进 jar 内部路径。',
					keywords: ['打包', '归档', '创建 jar']
				},
				{
					command: 'jar -cfe app.jar com.example.Main -C out .',
					description: '打包并指定入口类，生成可直接 java -jar 运行的文件。',
					hot: true,
					keywords: ['入口类', 'Main-Class', '可执行 jar']
				},
				{
					command: 'jar --list --file app.jar',
					description: '列出 jar 内全部条目，确认配置文件与 class 是否都打进去了。',
					keywords: ['查看内容', '条目列表']
				},
				{
					command: 'jar --extract --file app.jar',
					description: '把 jar 解压到当前目录，用于检查或临时修改内容。',
					note: '解压会直接覆盖当前目录的同名文件，建议先切到一个空目录再执行。',
					keywords: ['解压', '展开']
				},
				{
					command: 'jar --update --file app.jar -C res .',
					description: '向已有 jar 追加或更新文件，不必重新完整打包。',
					keywords: ['更新 jar', '追加文件']
				},
				{
					command: 'jar --describe-module --file app.jar',
					description: '查看 jar 的模块名、导出包与依赖，模块化排查的常用手段。',
					keywords: ['模块描述符', '自动模块', 'module-info']
				},
				{
					command: 'jar --create --file app.jar --manifest MANIFEST.MF -C out .',
					description: '使用自定义 MANIFEST 打包，用于声明主类、Class-Path 等属性。',
					keywords: ['清单文件', 'Class-Path']
				},
				{
					command: 'jarsigner -verify -verbose -certs app.jar',
					description: '校验 jar 签名是否有效并列出证书链，发版前确认包未被篡改。',
					keywords: ['签名校验', '验签', '证书链']
				},
				{
					command: 'jmod create --class-path out app.jmod',
					description: '把类目录打成 jmod 归档，作为 jlink 链接自定义运行时的输入。',
					note: 'jmod 不能直接运行，也不能放进类路径，只能交给 jlink 使用。',
					keywords: ['jmod', '运行时镜像', '输入归档']
				}
			]
		},
		{
			key: 'module',
			label: '模块与依赖',
			description: 'jdeps 依赖分析、jlink 运行时裁剪与 jpackage 本地打包',
			commands: [
				{
					command: 'jdeps -summary app.jar',
					description: '汇总 jar 的包级依赖关系，快速判断用到了哪些外部依赖。',
					hot: true,
					keywords: ['依赖分析', '包依赖']
				},
				{
					command: 'jdeps --list-deps app.jar',
					description: '列出运行所需的 JDK 模块，是 jlink 裁剪前的标准步骤。',
					hot: true,
					keywords: ['模块依赖', '裁剪前置']
				},
				{
					command: 'jdeps --jdk-internals app.jar',
					description: '扫描对 JDK 内部 API 的引用，升级 JDK 前排查隐患。',
					keywords: ['内部 API', '升级排查', 'sun.misc']
				},
				{
					command: 'jdeps --multi-release 17 --list-deps app.jar',
					description: '对多版本 jar 按指定 Java 版本分析依赖，避免分析到错误的版本目录。',
					keywords: ['多版本 jar', 'MR-JAR', '版本目录']
				},
				{
					command:
						'jlink --add-modules java.base,java.logging --output myjre --strip-debug --no-header-files --no-man-pages',
					description: '裁剪出自定义精简运行时，体积可从两百多 MB 降到几十 MB。',
					hot: true,
					note: '--add-modules 至少要含 java.base；模块清单建议由 jdeps --list-deps 的结果确定。',
					keywords: ['自定义 JRE', '裁剪运行时', 'strip-debug']
				},
				{
					command: 'jlink --add-modules java.base --output myjre --compress=zip-6',
					description: '压缩运行时镜像内容，进一步减小分发体积。',
					note: 'JDK 21 及更早写 --compress=2，JDK 22 起改为 zip-0 ~ zip-9，旧写法会有弃用提示。',
					keywords: ['压缩镜像', '体积优化']
				},
				{
					command:
						'jpackage --type app-image --name MyApp --input target --main-jar app.jar --main-class com.example.Main',
					description: '打成免安装的应用镜像目录，内含运行时与启动脚本，双击即可运行。',
					hot: true,
					note: 'jpackage 为 JDK 14+ 提供；打包机需具备对应平台的工具链，如 macOS 需命令行工具。',
					keywords: ['本地打包', '应用镜像', '免安装']
				},
				{
					command: 'jpackage --type dmg --name MyApp --input target --main-jar app.jar --main-class com.example.Main',
					description: '生成 macOS 的 dmg 安装包，直接分发给最终用户。',
					note: 'jpackage 不支持跨平台打包：Windows 的 msi/exe、Linux 的 deb/rpm 都必须在对应系统上执行。',
					keywords: ['dmg', '安装包', '分发']
				}
			]
		},
		{
			key: 'diagnose',
			label: '诊断与监控',
			description: 'jps / jstat / jmap / jstack / jcmd 排查 CPU、内存与线程问题',
			commands: [
				{
					command: 'jps -lvm',
					description: '列出本机 Java 进程的 PID、主类与启动参数，诊断问题的第一步。',
					hot: true,
					note: '若看不到目标进程，检查是否与目标进程同用户，或对端开启了 -XX:-UsePerfData。',
					keywords: ['进程列表', 'PID', '排查入口']
				},
				{
					command: 'jstat -gcutil <pid> 1000 10',
					description: '每秒采样一次 GC 使用率共 10 次，观察 GC 频率与耗时趋势。',
					hot: true,
					note: 'YGC / FGC 是累计值，要看两次采样之间的增量，绝对值没有意义。',
					keywords: ['GC 使用率', '采样', 'YGC', 'FGC']
				},
				{
					command: 'jstat -gc <pid> 1000',
					description: '输出各分代容量与 GC 次数，判断对象晋升速度与内存分布是否合理。',
					keywords: ['分代容量', '晋升', '各区域使用']
				},
				{
					command: 'jstat -class <pid>',
					description: '查看已加载与已卸载的类数量，排查类加载泄漏与动态代理膨胀。',
					keywords: ['类加载', '卸载', '动态代理']
				},
				{
					command: 'jstat -gcmetacapacity <pid>',
					description: '查看 Metaspace 容量与触发阈值，出现 Metaspace OOM 时用来定位。',
					keywords: ['元空间', 'Metaspace', 'OOM']
				},
				{
					command: 'jcmd <pid> GC.heap_info',
					description: '输出堆各区域的容量与使用量，不暂停应用，优先替代 jmap -heap。',
					keywords: ['堆信息', '替代 jmap', '不暂停']
				},
				{
					command: 'jmap -heap <pid>',
					description: '打印堆的分代配置与使用情况，用于核对堆参数。',
					note: '该命令会触发 STW；JDK 9+ 对部分进程直接附加失败，生产环境请优先用 jcmd GC.heap_info。',
					keywords: ['堆配置', 'STW', '分代']
				},
				{
					command: 'jmap -histo:live <pid>',
					description: '统计存活对象的数量与占用，定位吃内存最多的类型。',
					danger: true,
					note: ':live 会先触发一次 Full GC 并暂停应用，线上慎用；不触发 GC 可用 jcmd GC.class_histogram。',
					keywords: ['对象直方图', '内存大户', '类型统计']
				},
				{
					command: 'jmap -dump:live,format=b,file=heap.hprof <pid>',
					description: '导出堆快照文件，用 MAT 或 JProfiler 离线分析内存泄漏。',
					danger: true,
					note: '会触发 STW 且文件大小接近整个堆，生产环境慎用；推荐改用 jcmd <pid> GC.heap_dump /tmp/heap.hprof。',
					keywords: ['Heap Dump', '堆转储', 'MAT', '内存泄漏']
				},
				{
					command: 'jstack <pid>',
					description: '打印全部线程栈，排查接口卡死、线程阻塞与 CPU 飙高。',
					note: 'jstack 对目标进程影响极小属于安全操作，但不要高频连续执行，避免多次安全点停顿叠加。',
					keywords: ['线程栈', '线程转储', '卡死', 'CPU 高']
				},
				{
					command: 'jstack -l <pid>',
					description: '在打印线程栈的同时附加锁与死锁信息，分析死锁必用。',
					hot: true,
					keywords: ['死锁', '锁信息', 'synchronizers']
				},
				{
					command: 'jstack -F -l <pid>',
					description: '进程无响应、普通 jstack 附加不上时强制打印线程栈。',
					note: '-F 通过 Serviceability Agent 强制附加并暂停目标进程，仅在万不得已时使用。',
					keywords: ['强制 dump', '挂起', '无响应']
				},
				{
					command: 'jcmd <pid> VM.flags',
					description: '查看 JVM 全部生效参数，确认线上配置是否按预期生效。',
					hot: true,
					keywords: ['生效参数', '配置核对']
				},
				{
					command: 'jcmd <pid> Thread.print',
					description: '打印线程栈，效果等同 jstack，且不必额外准备工具。',
					keywords: ['线程 dump', '替代 jstack']
				},
				{
					command: 'jcmd <pid> GC.heap_dump /tmp/heap.hprof',
					description: '导出堆快照，JDK 9+ 官方推荐的 jmap -dump 替代命令。',
					danger: true,
					note: '同样会触发 STW 并产生与堆等大的文件，执行前先确认磁盘剩余空间。',
					keywords: ['堆转储', 'jmap 替代', '磁盘占用']
				},
				{
					command: 'jcmd <pid> GC.class_histogram',
					description: '输出各类型的实例数量与内存占用，等价 jmap -histo 且不导出文件。',
					note: '默认只统计可达对象，加 -all 会连不可达对象一起统计，输出更大也更慢。',
					keywords: ['类直方图', '实例统计']
				},
				{
					command: 'jcmd <pid> VM.system_properties',
					description: '查看全部系统属性，确认 -D 参数、编码与路径配置是否与预期一致。',
					keywords: ['系统属性', 'D 参数', '编码']
				},
				{
					command: 'jcmd <pid> GC.run',
					description: '手动触发一次 Full GC，仅用于压测前后验证或临时释放内存。',
					danger: true,
					note: '生产环境慎用：大堆下一次 Full GC 可能停顿数秒到数十秒，务必避开业务高峰。',
					keywords: ['Full GC', '手动 GC', '内存回收']
				}
			]
		},
		{
			key: 'jfr',
			label: 'JFR 与性能剖析',
			description: 'Flight Recorder 采集与 jfr 文件解析，低开销的性能问题定位手段',
			commands: [
				{
					command: 'java -XX:StartFlightRecording=name=profile,duration=60s,filename=app.jfr -jar app.jar',
					description: '启动应用的同时开启 JFR 记录，采集 60 秒后自动写入文件。',
					hot: true,
					note: 'JDK 8 只有商业版 Oracle JDK 带 JFR；JDK 11 起 OpenJDK 全部免费提供。',
					keywords: ['飞行记录仪', '启动即采集', '低开销']
				},
				{
					command: 'jcmd <pid> JFR.start name=profile duration=60s filename=/tmp/app.jfr',
					description: '对运行中的进程开启 JFR 记录，采集完成自动写盘。',
					hot: true,
					note: '这是给线上进程开记录的标准方式；默认配置开销约 1% 以内，可放心在生产短时使用。',
					keywords: ['开启记录', '运行中采集', '诊断']
				},
				{
					command: 'jcmd <pid> JFR.dump name=profile filename=/tmp/app.jfr',
					description: '把正在进行中的 JFR 记录立即落盘，不中断采集与业务。',
					keywords: ['落盘', '不进中断', '即时导出']
				},
				{
					command: 'jcmd <pid> JFR.check',
					description: '查看当前进行中的 JFR 记录名称、状态与剩余时长。',
					keywords: ['记录状态', '会话列表']
				},
				{
					command: 'jcmd <pid> JFR.stop name=profile',
					description: '停止指定的 JFR 记录，结束采集并释放记录缓冲区。',
					keywords: ['停止采集', '结束记录']
				},
				{
					command: 'jfr summary app.jfr',
					description: '汇总记录中的事件数量与占用空间，先看整体再深入细节。',
					note: 'JDK 17+ 的 jfr 命令只用于解析 .jfr 文件，启动记录请用 jcmd 的 JFR.start 或 -XX:StartFlightRecording。',
					keywords: ['事件汇总', '记录概览']
				},
				{
					command: 'jfr print --events jdk.GCPhasePause app.jfr',
					description: '按事件名筛选并打印明细，聚焦某一类问题深入分析。',
					keywords: ['事件明细', '过滤', 'GC 停顿']
				},
				{
					command: 'jfr view gc app.jfr',
					description: '以表格视图聚合展示 GC 数据，一屏看清停顿分布。',
					note: 'jfr view 是 JDK 21 新增子命令，JDK 17 及更早只能用 print / summary / metadata。',
					keywords: ['视图', '聚合展示', 'JDK 21']
				}
			]
		},
		{
			key: 'keytool',
			label: '证书与密钥',
			description: 'keytool 生成密钥库、导出导入证书与 jarsigner 签名',
			commands: [
				{
					command:
						'keytool -genkeypair -alias myapp -keyalg RSA -keysize 2048 -validity 3650 -keystore my.jks -storetype PKCS12',
					description: '生成 RSA 密钥对与自签证书，有效期 10 年，用于内网服务或测试。',
					hot: true,
					note: 'JDK 9 起默认密钥库类型已是 PKCS12，JDK 8 默认 JKS，跨版本共用请显式写 -storetype。',
					keywords: ['密钥对', '自签证书', '密钥库']
				},
				{
					command: 'keytool -list -v -keystore my.jks',
					description: '详细列出密钥库中的别名、证书链与指纹，核对证书有效期。',
					hot: true,
					keywords: ['查看密钥库', '指纹', '有效期']
				},
				{
					command: 'keytool -exportcert -alias myapp -keystore my.jks -rfc -file myapp.crt',
					description: '导出 PEM 格式证书，便于交给对方导入到信任库。',
					hot: true,
					keywords: ['导出证书', 'PEM', 'rfc']
				},
				{
					command: 'keytool -importcert -alias ca -file ca.crt -keystore truststore.jks',
					description: '把 CA 或对端证书导入信任库，解决 SSL 握手不受信任的问题。',
					keywords: ['导入证书', '信任库', 'SSL 握手']
				},
				{
					command: 'keytool -printcert -file myapp.crt',
					description: '不需要密钥库，直接查看证书文件的主题、签发者与有效期。',
					keywords: ['证书内容', '签发者']
				},
				{
					command: 'keytool -printcert -sslserver example.com:443',
					description: '在线拉取服务端证书信息，快速排查证书过期或域名不匹配。',
					note: '只读取服务端出示的证书，不校验完整信任链；需要能直连目标站点与端口。',
					keywords: ['在线证书', '过期排查', '握手']
				},
				{
					command: 'keytool -printcert -jarfile app.jar',
					description: '查看已签名 jar 的签名者与证书信息，定位签名过期问题。',
					keywords: ['jar 证书', '签名者']
				},
				{
					command: 'keytool -delete -alias myapp -keystore my.jks',
					description: '从密钥库中删除指定别名条目，用于清理过期或废弃的密钥。',
					note: '删除不可逆且会影响依赖该别名的服务，操作前先备份密钥库文件。',
					keywords: ['删除别名', '清理密钥']
				},
				{
					command:
						'keytool -importkeystore -srckeystore my.jks -srcstoretype JKS -destkeystore my.p12 -deststoretype PKCS12',
					description: '把 JKS 密钥库整体转换为 PKCS12，便于跨语言与跨工具使用。',
					hot: true,
					note: '转换过程会提示输入源库与目标库口令，源库口令与别名口令不同时需逐个指定。',
					keywords: ['格式转换', 'JKS 转 PKCS12', '迁移']
				},
				{
					command:
						'keytool -genkeypair -alias web -keyalg EC -groupname secp256r1 -dname "CN=example.com, OU=dev, O=corp, L=SH, C=CN" -keystore my.p12 -storetype PKCS12',
					description: '生成 ECC 密钥对并直接指定主题 DN，适合现代 TLS 服务。',
					note: 'EC 密钥用 -groupname 指定曲线（如 secp256r1），不能再用 -keysize。',
					keywords: ['ECC', '曲线', '主题 DN']
				},
				{
					command: 'keytool -certreq -alias myapp -keystore my.jks -file myapp.csr',
					description: '生成 CSR 证书请求文件，提交给 CA 换取正式证书。',
					keywords: ['CSR', '证书请求', 'CA 签发']
				},
				{
					command: 'jarsigner -keystore my.jks -storetype PKCS12 -signedjar app-signed.jar app.jar myapp',
					description: '用密钥库中的别名对 jar 签名，签名后的包才能被安全策略信任。',
					note: '签名后可用 jarsigner -verify 校验；JDK 20 起不再支持 SHA-1 等弱算法签名。',
					keywords: ['jar 签名', '签名别名', '重新签名']
				}
			]
		},
		{
			key: 'version',
			label: '版本与交互',
			description: '查看 JDK 与模块信息，以及用 jshell 快速验证代码片段',
			commands: [
				{
					command: 'java -version',
					description: '查看默认 JDK 版本与厂商，排查运行环境不一致的第一条命令。',
					hot: true,
					keywords: ['版本查看', '厂商', '运行环境']
				},
				{
					command: 'javac -version',
					description: '查看编译器版本，确认与 java -version 是否来自同一套 JDK。',
					hot: true,
					keywords: ['编译器版本', '版本一致性']
				},
				{
					command: 'java --list-modules',
					description: '列出当前 JDK 的全部模块，jlink 裁剪与模块排查时必看。',
					keywords: ['模块列表', 'JDK 组成']
				},
				{
					command: 'java --describe-module java.base',
					description: '查看某个模块导出的包、依赖与提供的服务，分析模块冲突时用。',
					keywords: ['模块详情', '导出包', '服务']
				},
				{
					command: 'jshell',
					description: '进入交互式 REPL，无需建工程即可验证语法与 API 行为。',
					hot: true,
					keywords: ['交互式', 'REPL', '快速验证']
				},
				{
					command: 'jshell --class-path "lib/*:out"',
					description: '带类路径进入 JShell，直接试验项目里的类与依赖。',
					keywords: ['类路径', '试验代码']
				},
				{
					command: 'jshell --class-path "lib/*" script.jsh',
					description: '非交互式执行 JShell 脚本后退出，可放进流水线做冒烟验证。',
					note: '脚本里可以直接调用项目依赖的 API，适合验证某个工具方法的行为。',
					keywords: ['脚本执行', '流水线', '冒烟']
				},
				{
					command: 'java -XshowSettings:properties -version',
					description: '打印全部系统属性与路径配置，核对 java.home、编码等关键项。',
					keywords: ['系统属性', '路径配置', '编码']
				}
			]
		},
		{
			key: 'jvmopts',
			label: 'JVM 参数速查',
			description: '堆与元空间、GC 选择、GC 日志、OOM 行为与容器适配参数',
			commands: [
				{
					command: '-Xms2g -Xmx2g',
					description: '固定堆初始值与最大值，避免运行期扩缩容带来的性能抖动。',
					hot: true,
					note: '生产建议两者设为相同值；只设 -Xmx 会让堆随负载反复扩容与回收。',
					keywords: ['堆大小', '最小堆', '最大堆']
				},
				{
					command: '-Xss1m',
					description: '设置单线程栈大小，线程栈溢出或线程数过多时调整。',
					note: '栈越大可创建线程数越少；递归导致 StackOverflowError 时可适当调大。',
					keywords: ['线程栈', '栈溢出']
				},
				{
					command: '-XX:MetaspaceSize=256m -XX:MaxMetaspaceSize=512m',
					description: '设置元空间的初始触发阈值与上限，避免类加载过多拖慢启动。',
					note: 'JDK 8 已用 Metaspace 取代永久代 PermGen，老版本参数 -XX:PermSize 不再有效。',
					keywords: ['元空间', '类加载', '永久代']
				},
				{
					command: '-XX:MaxDirectMemorySize=512m',
					description: '限制堆外直接内存上限，排查 NIO 框架导致的堆外泄漏。',
					note: '不显式设置时默认约等于 -Xmx，Netty 等框架占用堆外内存多时要单独限制。',
					keywords: ['堆外内存', '直接内存', 'NIO']
				},
				{
					command: '-XX:+UseG1GC',
					description: '启用 G1 收集器，兼顾吞吐与延迟，JDK 9+ 的默认选择。',
					hot: true,
					keywords: ['G1', '垃圾收集器', '默认 GC']
				},
				{
					command: '-XX:+UseZGC',
					description: '启用 ZGC，超大堆下停顿可稳定在毫秒级。',
					note: 'ZGC 在 JDK 15 起可生产使用；JDK 21 起另有分代 ZGC 参数 -XX:+UseZGC -XX:+ZGenerational。',
					keywords: ['ZGC', '低延迟', '超大堆']
				},
				{
					command: '-XX:+UseParallelGC',
					description: '启用 Parallel 收集器，吞吐优先，适合离线批处理与大数据任务。',
					keywords: ['Parallel', '吞吐优先', '批处理']
				},
				{
					command: '-XX:MaxGCPauseMillis=200',
					description: '给 G1 设定期望最大停顿目标，它会据此自动调整年轻代大小。',
					note: '这只是软目标不是硬保证；设得过小会导致年轻代频繁收缩、GC 更频繁。',
					keywords: ['停顿目标', '延迟调优']
				},
				{
					command: '-Xlog:gc*:file=gc.log:time,uptime:filecount=5,filesize=20M',
					description: 'JDK 9+ 统一日志输出 GC 明细到文件，并自动滚动保留 5 个 20MB 文件。',
					hot: true,
					keywords: ['GC 日志', '统一日志', '日志滚动']
				},
				{
					command: '-XX:+PrintGCDetails -XX:+PrintGCDateStamps -Xloggc:gc.log',
					description: 'JDK 8 输出 GC 明细到文件的经典写法。',
					note: 'JDK 9 起改用 -Xlog:gc*，这些参数在 9~13 上会提示已弃用，JDK 14 起彻底移除并直接报错退出。',
					keywords: ['JDK 8 写法', 'GC 明细']
				},
				{
					command: '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/data/dumps',
					description: 'OOM 时自动导出堆快照，事后定位内存泄漏的关键配置。',
					hot: true,
					note: '快照大小接近整个堆，务必确认目录所在磁盘空间充足，否则 OOM 后会再抛写盘异常。',
					keywords: ['OOM', '自动 dump', '事后分析']
				},
				{
					command: '-XX:+ExitOnOutOfMemoryError',
					description: 'OOM 后直接退出进程，交给容器编排重启，避免服务假死。',
					note: '退出前会执行 shutdown hook；与 HeapDumpOnOutOfMemoryError 搭配使用效果最好。',
					keywords: ['OOM 退出', '容器重启', '假死']
				},
				{
					command: '-XX:MaxRAMPercentage=75.0',
					description: '按容器内存上限的百分比设置堆，替代写死的 -Xmx。',
					note: 'JDK 10 起可用；JDK 8 需 8u191 以上版本才识别容器内存限制。',
					keywords: ['容器内存', '百分比堆', 'cgroup']
				},
				{
					command: '-XX:ActiveProcessorCount=4',
					description: '显式指定可用 CPU 数量，修正容器内 CPU 识别偏差导致线程池过大。',
					keywords: ['CPU 数', '线程池', '容器']
				},
				{
					command: '-Dfile.encoding=UTF-8 -Dsun.jnu.encoding=UTF-8',
					description: '固定字符编码，避免读写中文文件与标准输出乱码。',
					note: 'JDK 18 起默认编码已是 UTF-8（JEP 400），低版本才需要显式指定。',
					keywords: ['编码', '乱码', 'UTF-8']
				},
				{
					command: '-XX:+UseStringDeduplication',
					description: 'G1 下开启字符串去重，减少大量重复字符串带来的堆占用。',
					note: '仅在 G1 下生效，去重本身有 CPU 开销，重复字符串不多时得不偿失。',
					keywords: ['字符串去重', '内存优化']
				}
			]
		},
		{
			key: 'debug',
			label: '远程调试与故障排查',
			description: 'JDWP 远程调试、jdb 命令行调试与 JVM 假死时的兜底手段',
			commands: [
				{
					command: '-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005',
					description: '以 JVM 参数形式开放远程调试端口，suspend=n 表示启动时不等调试器。',
					hot: true,
					note: 'JDK 9+ 默认只监听回环地址，要对外需显式写 *:5005；生产环境严禁长期开放调试端口。',
					keywords: ['远程调试', 'JDWP', '调试端口']
				},
				{
					command: 'jdb -attach 5005',
					description: '用命令行调试器附加到已开启 JDWP 的进程，无 IDE 时排查。',
					keywords: ['命令行调试器', '附加', '断点']
				},
				{
					command: 'jhsdb jmap --heap --pid <pid>',
					description: '借助 Serviceability Agent 直接读取堆信息，jmap 附加失败时的兜底方案。',
					danger: true,
					note: '需与目标进程同用户、同 JDK 版本；附加瞬间会暂停目标进程，生产环境慎用。',
					keywords: ['Serviceability Agent', '兜底', '堆信息']
				},
				{
					command: 'jhsdb jstack --pid <pid>',
					description: '在 jstack 无法附加时用 SA 读取线程栈，常用于进程假死场景。',
					note: '属于强制附加手段，会短暂暂停目标进程，且输出量可能很大。',
					keywords: ['线程栈', '假死', '强制附加']
				},
				{
					command: 'kill -3 <pid>',
					description: '向 JVM 发送 SIGQUIT 信号，触发线程转储并被写入应用日志。',
					danger: true,
					note: '不会暂停 JVM，但线程栈会混进业务日志且量很大；Windows 无此信号，请用 jcmd Thread.print。',
					keywords: ['SIGQUIT', '信号', '线程转储']
				},
				{
					command: 'jcmd <pid> VM.native_memory summary',
					description: '查看 JVM 本机内存分布，定位堆外内存持续增长的来源。',
					note: '需启动时加 -XX:NativeMemoryTracking=summary，开启后会有额外内存与性能开销，按需启用。',
					keywords: ['NMT', '堆外内存', '本机内存']
				},
				{
					command: 'jcmd <pid> Thread.print -l',
					description: '打印线程栈并附加 java.util.concurrent 锁信息，排查并发死锁更直接。',
					note: '-l 选项需 JDK 9+ 的 jcmd 支持；JDK 8 请改用 jstack -l。',
					keywords: ['锁信息', '死锁', '并发']
				},
				{
					command: 'jcmd <pid> VM.info',
					description: '汇总 JVM 版本、启动参数、GC 与堆内存概况，故障复盘的首选快照。',
					hot: true,
					keywords: ['环境快照', '故障复盘', '汇总信息']
				}
			]
		}
	]
};

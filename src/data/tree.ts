// 目录树生成器初始示例（tree 文本格式，含注释与空目录标记）

export const TREE_EXAMPLE_TEXT = `my-project
├── public
│   ├── favicon.ico
│   └── robots.txt        # 搜索引擎爬虫规则
├── src
│   ├── components
│   │   ├── Button.vue    # 通用按钮组件
│   │   └── Modal.vue     # 弹窗组件
│   ├── composables       # 组合式函数
│   │   ├── useAuth.ts    # 登录态管理
│   │   └── useTheme.ts   # 主题切换
│   ├── assets
│   │   └── styles/       # 空目录示例
│   ├── App.vue           # 应用根组件
│   └── main.ts           # 应用入口
├── tests/
├── package.json          # 依赖与脚本
├── tsconfig.json         # TypeScript 配置
└── README.md             # 项目说明`;

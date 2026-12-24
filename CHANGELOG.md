# Changelog

## 0.0.12

### 升级 @keepdb/kit 0.5.136 → 0.5.137（CLI 模板升级）

- 删除入口文件手写路由壳：`version` / `--version` / `-v` 拦截、`--help` / `-h` 定向，全部改由 `kit.cli` 的 `createCli` 内置处理
- 入口收敛为 `createCli({...}).main()` 单实例
- `llms <service>`：本仓库未实现过导出面自省，输出直接变为该域 CLI 子命令树
- `readme` 成为 kit.cli 保留命令名：本仓库未注册同名工具，也未使用 `readme` / `llmsAppendix` 注入点（从未实现包消费引导，按清单省略）

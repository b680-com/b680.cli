#!/usr/bin/env node
// @b680/cli —— b680 专属命令骨架（参考 cf 的命令分组风格）
// 当前阶段：auth / blog 只做命令占位，暂不接真实业务逻辑。

import { readFileSync } from 'node:fs'
import { createCli, formatters } from '@keepdb/kit/cli'
import { NanoService } from '@keepdb/kit/nano'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  name: string
  version: string
  description: string
}

declare const __BUILD_TIME__: string | undefined

const pad = (n: number) => String(n).padStart(2, '0')
const buildTime =
  typeof __BUILD_TIME__ === 'string'
    ? __BUILD_TIME__
    : (() => {
        const now = new Date()
        return (
          `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
          `${pad(now.getHours())}${pad(now.getMinutes())}`
        )
      })()
const versionLabel = `v${pkg.version}-${buildTime}`

// 占位统一返回：命令路径 + 待实现提示
const placeholder = (command: string) => () => `b680 ${command} 尚未实现（命令占位）`

// ── ① 服务注册：一个 NanoService = 一个顶层命令分组 ──
const auth = new NanoService({
  name: 'auth',
  description: '账号认证与会话管理',
})

const authCommands = [
  ['signup', '注册新账号'],
  ['signin', '登录账号'],
  ['whoami', '查看当前登录身份'],
  ['status', '查看认证状态与会话信息'],
  ['logs', '查看认证与登录日志'],
] as const

for (const [name, description] of authCommands) {
  auth.register({ name, description, execute: placeholder(`auth ${name}`) })
}

const blog = new NanoService({
  name: 'blog',
  description: '个人博客管理',
})

const blogCommands = [
  ['list', '列出博客文章'],
  ['new', '新建文章'],
  ['edit', '编辑文章'],
  ['publish', '发布文章'],
  ['delete', '删除文章'],
  ['dev', '本地预览博客'],
  ['build', '构建博客静态产物'],
  ['deploy', '部署博客'],
] as const

for (const [name, description] of blogCommands) {
  blog.register({ name, description, execute: placeholder(`blog ${name}`) })
}

const services = new Map<string, NanoService>([
  [auth.name, auth],
  [blog.name, blog],
])

// ── ② 公共接线：开关、输出格式、运行环境 ──
const flags = { json: '切换为 JSON 输出' }
const formatter = (result: unknown, opts?: { flags: Record<string, boolean> }) =>
  (opts?.flags.json ? formatters.json : formatters.txt)(result)
const prepare = async () => ({ env: {}, ctx: { cwd: process.cwd() } })

const cli = createCli({
  services,
  prepare,
  flags,
  formatter,
  meta: {
    name: pkg.name,
    version: pkg.version,
    description: `${pkg.description} ${versionLabel}`,
    usage: `${pkg.name} <command> [options]`,
    footer: '说明：auth / blog 当前为命令占位，功能实现中。',
  },
})

// ── ③ 入口壳：只处理版本号与 --help 定向，其余交给 createCli ──
const main = async () => {
  const argv = process.argv.slice(2)
  const [first] = argv

  if (first === 'version' || first === '--version' || first === '-v') {
    console.log(versionLabel)
    return
  }

  const separatorAt = argv.indexOf('--')
  const helpAt = argv.findIndex(
    (arg, index) => (arg === '--help' || arg === '-h') && (separatorAt === -1 || index < separatorAt),
  )
  if (helpAt !== -1) {
    const command = argv.slice(0, helpAt).filter((arg) => !arg.startsWith('-') && !arg.includes('='))
    const rest = command.filter(Boolean)
    await cli.main(rest.length ? ['help', ...rest] : ['help'])
    return
  }

  await cli.main(argv)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})

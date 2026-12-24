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
  ['signup', '注册新账号', {
    type: 'object',
    properties: {
      username: { type: 'string', description: '用户名' },
      email: { type: 'string', description: '邮箱' },
      password: { type: 'string', description: '密码' },
    },
    required: ['username', 'email', 'password'],
  }],
  ['signin', '登录账号', {
    type: 'object',
    properties: {
      username: { type: 'string', description: '用户名或邮箱' },
      password: { type: 'string', description: '密码' },
    },
    required: ['username', 'password'],
  }],
  ['whoami', '查看当前登录身份'],
  ['status', '查看认证状态与会话信息'],
  ['logs', '查看认证与登录日志', {
    type: 'object',
    properties: {
      tail: { type: 'number', description: '只看最近 N 条' },
    },
  }],
] as const

for (const [name, description, inputSchema] of authCommands) {
  auth.register({ name, description, inputSchema, execute: placeholder(`auth ${name}`) })
}

const blog = new NanoService({
  name: 'blog',
  description: '个人博客管理',
})

const blogCommands = [
  ['list', '列出博客文章', {
    type: 'object',
    properties: {
      limit: { type: 'number', description: '返回条数上限' },
      tag: { type: 'string', description: '按标签过滤' },
    },
  }],
  ['new', '新建文章', {
    type: 'object',
    properties: {
      title: { type: 'string', description: '文章标题' },
      slug: { type: 'string', description: 'URL 标识（默认由标题生成）' },
    },
    required: ['title'],
  }],
  ['edit', '编辑文章', {
    type: 'object',
    properties: {
      id: { type: 'string', description: '文章 ID' },
      title: { type: 'string', description: '新标题' },
      content: { type: 'string', description: '正文内容（Markdown）' },
    },
    required: ['id'],
  }],
  ['publish', '发布文章', {
    type: 'object',
    properties: {
      id: { type: 'string', description: '文章 ID' },
    },
    required: ['id'],
  }],
  ['delete', '删除文章', {
    type: 'object',
    properties: {
      id: { type: 'string', description: '文章 ID' },
      force: { type: 'boolean', description: '跳过确认直接删除' },
    },
    required: ['id'],
  }],
  ['dev', '本地预览博客', {
    type: 'object',
    properties: {
      port: { type: 'number', description: '监听端口（默认 3000）' },
    },
  }],
  ['build', '构建博客静态产物', {
    type: 'object',
    properties: {
      out: { type: 'string', description: '输出目录（默认 dist）' },
    },
  }],
  ['deploy', '部署博客', {
    type: 'object',
    properties: {
      target: { type: 'string', description: '部署目标：cloudflare | vps' },
    },
    required: ['target'],
  }],
] as const

for (const [name, description, inputSchema] of blogCommands) {
  blog.register({ name, description, inputSchema, execute: placeholder(`blog ${name}`) })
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
    version: versionLabel,
    description: `${pkg.description} ${versionLabel}`,
    usage: `${pkg.name} <command> [options]`,
    footer: '说明：auth / blog 当前为命令占位，功能实现中。',
  },
})

// ── ③ 单实例收尾：路由（version/--help/llms/readme）由 kit.cli 内置 ──
await cli.main()

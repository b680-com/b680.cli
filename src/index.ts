#!/usr/bin/env node
const run = (): void => {
  const args = process.argv.slice(2)
  const command = args[0] ?? 'help'

  if (command === '--version' || command === '-v') {
    console.log('0.0.1')
    return
  }

  if (command === 'help') {
    console.log('b680 - B680 CLI')
    console.log('')
    console.log('Usage:')
    console.log('  b680 <command>')
    return
  }

  console.log(`Unknown command: ${command}`)
  process.exitCode = 1
}

run()

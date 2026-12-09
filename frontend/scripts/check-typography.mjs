import { readdir, readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const sourceRoot = resolve(frontendRoot, 'src')
const exceptions = new Set(['src/design-system/tokens.css', 'src/design-system/typography.css'])

async function cssFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) return cssFiles(path)
      return entry.name.endsWith('.css') ? [path] : []
    }),
  )
  return nested.flat()
}

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) return sourceFiles(path)
      return /\.(?:tsx|jsx)$/.test(entry.name) ? [path] : []
    }),
  )
  return nested.flat()
}

const findings = []
for (const file of await cssFiles(sourceRoot)) {
  const filePath = relative(frontendRoot, file).replaceAll('\\', '/')
  if (exceptions.has(filePath) || filePath.startsWith('src/features/card-editor/')) continue

  const lines = (await readFile(file, 'utf8')).split(/\r?\n/)
  lines.forEach((line, index) => {
    if (
      /^\s*(?:font-(?:family|size|weight)|line-height|letter-spacing|font)\s*:/i.test(line) &&
      !/\b(?:inherit|var\()/.test(line)
    ) {
      findings.push(`${filePath}:${index + 1}: ${line.trim()}`)
    }
  })
}

const tailwindFindings = []
const nonSemanticTailwindTypography =
  /(?:^|\s)(?:text-(?:xs|sm|base|lg|xl|[2-9]xl|\[[^\]]+\])|font-(?:sans|serif|mono|thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[[^\]]+\])|leading-(?:none|tight|snug|normal|relaxed|loose|\[[^\]]+\])|tracking-(?:tighter|tight|normal|wide|wider|widest|\[[^\]]+\]))(?=\s|["'`{}]|$)/
for (const file of await sourceFiles(sourceRoot)) {
  const filePath = relative(frontendRoot, file).replaceAll('\\', '/')
  if (filePath.startsWith('src/features/card-editor/')) continue

  const lines = (await readFile(file, 'utf8')).split(/\r?\n/)
  lines.forEach((line, index) => {
    if (nonSemanticTailwindTypography.test(line)) {
      tailwindFindings.push(`${filePath}:${index + 1}: ${line.trim()}`)
    }
  })
}

if (findings.length === 0) {
  console.log('Typography guardrail: no legacy declarations found.')
} else {
  console.warn(`Typography guardrail: ${findings.length} legacy declarations remain (warning only).`)
  console.warn(findings.slice(0, 20).join('\n'))
  if (findings.length > 20) console.warn(`${findings.length - 20} more omitted.`)
}

if (tailwindFindings.length > 0) {
  console.error(`Typography guardrail: ${tailwindFindings.length} non-semantic Tailwind typography utilities found.`)
  console.warn(tailwindFindings.slice(0, 20).join('\n'))
}

if (tailwindFindings.length > 0 || (process.argv.includes('--strict') && findings.length > 0)) process.exitCode = 1

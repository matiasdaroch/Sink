import { readFile, writeFile } from 'node:fs/promises'
import { parseEnv } from 'node:util'
import { parse, printParseErrorCode } from 'jsonc-parser'
import { z } from 'zod'

const rootDir = new URL('../', import.meta.url)
const sourcePath = new URL('wrangler.jsonc', rootDir)
const envPath = new URL('.env', rootDir)
const outputPath = new URL('wrangler.deploy.jsonc', rootDir)

const defaultName = z.preprocess(
  value => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().min(1).default('sink'),
)

const optionalName = z.preprocess(
  value => typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().min(1).optional(),
)

const deployEnvSchema = z.object({
  DEPLOY_D1_DATABASE_ID: z.string().trim().min(1),
  DEPLOY_KV_NAMESPACE_ID: z.string().trim().min(1),
  // Optional Wrangler preview binding; falls back to DEPLOY_KV_NAMESPACE_ID
  DEPLOY_KV_PREVIEW_NAMESPACE_ID: optionalName,
  DEPLOY_D1_DATABASE_NAME: defaultName,
  DEPLOY_R2_BUCKET_NAME: optionalName,
  // Optional Wrangler preview bucket; falls back to DEPLOY_R2_BUCKET_NAME when R2 is enabled
  DEPLOY_R2_PREVIEW_BUCKET_NAME: optionalName,
  DEPLOY_ANALYTICS_DATASET: defaultName,
  // MIK: optional comma-separated custom domains, e.g. "mik.archi,links.mik.archi"
  DEPLOY_CUSTOM_DOMAINS: optionalName,
  // MIK: optional "true"/"false" overrides for workers_dev and preview_urls
  DEPLOY_WORKERS_DEV: optionalName,
  DEPLOY_PREVIEW_URLS: optionalName,
  // MIK: written into vars when set
  NUXT_PUBLIC_SHORT_ORIGIN: optionalName,
  NUXT_PUBLIC_DASHBOARD_ORIGIN: optionalName,
})

async function loadEnv() {
  let fileEnv = {}

  try {
    fileEnv = parseEnv(await readFile(envPath, 'utf8'))
  }
  catch (error) {
    if (error.code !== 'ENOENT')
      throw error
  }

  return deployEnvSchema.parse({ ...fileEnv, ...process.env })
}

function getBinding(config, section, binding) {
  const bindings = config[section]
  const match = Array.isArray(bindings)
    ? bindings.find(item => item.binding === binding)
    : undefined

  if (!match)
    throw new Error(`Missing expected ${section} binding "${binding}" in wrangler.jsonc`)

  return match
}

const source = await readFile(sourcePath, 'utf8')
const parseErrors = []
const config = parse(source, parseErrors, { allowTrailingComma: true })

if (parseErrors.length > 0) {
  const details = parseErrors
    .map(error => `${printParseErrorCode(error.error)} at offset ${error.offset}`)
    .join(', ')
  throw new Error(`Failed to parse wrangler.jsonc: ${details}`)
}

const env = await loadEnv()
const d1 = getBinding(config, 'd1_databases', 'DB')
const kv = getBinding(config, 'kv_namespaces', 'KV')
const analytics = getBinding(config, 'analytics_engine_datasets', 'ANALYTICS')

d1.database_id = env.DEPLOY_D1_DATABASE_ID
d1.database_name = env.DEPLOY_D1_DATABASE_NAME
kv.id = env.DEPLOY_KV_NAMESPACE_ID
kv.preview_id = env.DEPLOY_KV_PREVIEW_NAMESPACE_ID ?? env.DEPLOY_KV_NAMESPACE_ID
analytics.dataset = env.DEPLOY_ANALYTICS_DATASET

if (env.DEPLOY_R2_BUCKET_NAME) {
  const r2 = getBinding(config, 'r2_buckets', 'R2')
  r2.bucket_name = env.DEPLOY_R2_BUCKET_NAME
  r2.preview_bucket_name = env.DEPLOY_R2_PREVIEW_BUCKET_NAME ?? env.DEPLOY_R2_BUCKET_NAME
}
else {
  config.r2_buckets = config.r2_buckets.filter(({ binding }) => binding !== 'R2')
}

if (env.DEPLOY_CUSTOM_DOMAINS) {
  config.routes = env.DEPLOY_CUSTOM_DOMAINS
    .split(',')
    .map(pattern => pattern.trim())
    .filter(Boolean)
    .map(pattern => ({ pattern, custom_domain: true }))
}

if (env.DEPLOY_WORKERS_DEV)
  config.workers_dev = env.DEPLOY_WORKERS_DEV === 'true'

if (env.DEPLOY_PREVIEW_URLS)
  config.preview_urls = env.DEPLOY_PREVIEW_URLS === 'true'

const vars = Object.fromEntries(
  ['NUXT_PUBLIC_SHORT_ORIGIN', 'NUXT_PUBLIC_DASHBOARD_ORIGIN']
    .filter(key => env[key])
    .map(key => [key, env[key]]),
)
if (Object.keys(vars).length > 0)
  config.vars = { ...config.vars, ...vars }

await writeFile(outputPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')

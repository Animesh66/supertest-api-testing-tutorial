import { readFileSync } from 'node:fs'
import { Ajv2020 } from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import type { Response } from 'supertest'
import { parse } from 'yaml'

const openapi = parse(readFileSync('openapi.yaml', 'utf8'))

const ajv = new Ajv2020({ strict: false, allErrors: true })
addFormats.default(ajv)
ajv.addSchema(openapi, 'openapi')

const escape = (text: string) => text.replaceAll('~', '~0').replaceAll('/', '~1')

export function keepsContract(response: Response, path: string) {
  const method = response.request.method.toLowerCase()
  const answer = openapi.paths[path]?.[method]?.responses[response.status]
  if (!answer) throw new Error(`The contract has no ${method} ${path} with status ${response.status}`)

  const place = answer.$ref ?? `#/paths/${escape(path)}/${method}/responses/${response.status}`
  const valid = ajv.validate({ $ref: `openapi${place}/content/application~1json/schema` }, response.body)

  if (!valid) throw new Error(`${method} ${path} breaks the contract: ${ajv.errorsText(undefined, { dataVar: 'body' })}`)
}

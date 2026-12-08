import 'reflect-metadata'
import { beforeAll, afterAll } from 'vitest'
import { orm, syncSchema } from '../shared/db/orm.js'

beforeAll(async () => {
    await syncSchema()
})

afterAll(async () => {
    await orm.close(true)
})
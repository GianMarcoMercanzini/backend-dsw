import { MikroORM, Options } from '@mikro-orm/core'
import { MySqlDriver } from '@mikro-orm/mysql'
import { SqlHighlighter } from '@mikro-orm/sql-highlighter'
import 'dotenv/config'

const dbName = process.env.DB_NAME || 'gestionTorneos'
const clientUrl =
  process.env.CLIENT_URL || `mysql://admin:admin@localhost:3306/${dbName}`

const useSsl = process.env.DB_SSL === 'true'

const config: Options<MySqlDriver> = {
  entities: ['dist/**/*.entity.js'],
  entitiesTs: ['src/**/*.entity.ts'],
  dbName,
  type: 'mysql',
  clientUrl,
  highlighter: new SqlHighlighter(),
  debug: true,
  driverOptions: useSsl
    ? {
        connection: {
          ssl: {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true,
          },
        },
      }
    : undefined,
  schemaGenerator: {
    disableForeignKeys: true,
    createForeignKeyConstraints: true,
    ignoreSchema: [],
  },
}

export const orm = await MikroORM.init(config)

export const syncSchema = async () => {
  const generator = orm.getSchemaGenerator()
  // await generator.dropSchema()
  // await generator.createSchema()
  await generator.updateSchema()
}
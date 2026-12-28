import {PrismaClient} from '@prisma/client'
const globalDB=globalThis as unknown as {client?:PrismaClient}
export const db=globalDB.client??=new PrismaClient()

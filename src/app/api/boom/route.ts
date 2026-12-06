import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  throw new Error('Errore di prova dal monitoraggio')
}
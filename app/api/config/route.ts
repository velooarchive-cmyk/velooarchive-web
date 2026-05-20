import { NextResponse } from 'next/server'
import { checkAppConfig } from '@/lib/api'

export async function GET() {
  return NextResponse.json(checkAppConfig())
}

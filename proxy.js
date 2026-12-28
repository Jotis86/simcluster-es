// El juego todavía no está publicado. En producción, todo lo que cuelga de /juego da 404 hasta que JUEGO valga «abierto» en Vercel
import { NextResponse } from 'next/server'

export const proxy = () => process.env.NODE_ENV === 'development' || process.env.JUEGO === 'abierto' ? NextResponse.next() : new NextResponse('404 Teruel', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
export const config = { matcher: ['/juego', '/juego/:path*'] }

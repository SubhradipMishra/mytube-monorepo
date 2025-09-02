import { NextResponse, NextRequest } from "next/server"
const server = process.env.NEXT_PUBLIC_SERVER
const ONE_DAY = 86400

const AdminGuard = async (req: NextRequest)=>{
    const accessToken = req.cookies.get("accessToken")
    
    if(!accessToken)
        return NextResponse.redirect(new URL('/login', req.url))

    const res = await fetch(`${server}/auth/verify-token`, {
        method: 'POST',
        headers: {
            'X-Auth-Token': accessToken.value
        }
    })

    if(!res.ok)
        return NextResponse.redirect(new URL('/login', req.url))

    const payload = await res.json()
    delete payload.id
    const nextRes = NextResponse.next()
    nextRes.cookies.set({
        name: "session",
        value: JSON.stringify(payload),
        path: '/',
        maxAge: ONE_DAY
    })
    return nextRes
}

const LoginGuard = async (req: NextRequest)=>{
    const accessToken = req.cookies.get("accessToken")
    
    if(!accessToken)
        return NextResponse.next()

    const res = await fetch(`${server}/auth/verify-token`, {
        method: 'POST',
        headers: {
            'X-Auth-Token': accessToken.value
        }
    })

    if(!res.ok)
        return NextResponse.next()

    return NextResponse.redirect(new URL('/admin', req.url))
}

export const middleware = (req: NextRequest)=>{
    if(req.nextUrl.pathname.startsWith("/admin"))
        return AdminGuard(req)

    if(req.nextUrl.pathname.startsWith("/login"))
        return LoginGuard(req)

    return NextResponse.next()
}
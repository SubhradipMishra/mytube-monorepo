'use client'
import { AdminLayoutInterface } from '@/app/admin/layout'
import HttpRequest from '@/lib/http-request'
import { AppstoreOutlined, LogoutOutlined, MenuOutlined, VideoCameraOutlined } from '@ant-design/icons'
import { Button, Image, Layout, Menu } from 'antd'
import { usePathname, useRouter } from 'next/navigation'
import React, { FC, useState } from 'react'
import useSWR from 'swr'
import Cookies from 'universal-cookie'
import { FOURTEEN_MINUTE, TWENTY_NINE_DAYS } from '../Login'
import moment from 'moment'

const {Sider, Content, Header} = Layout

const menus = [
    {
        key: '/admin/dashboard',
        label: 'Dashboard',
        icon: <AppstoreOutlined />
    },
    {
        key: '/admin/videos',
        label: 'Videos',
        icon: <VideoCameraOutlined />
    }
]

const AdminLayout: FC<AdminLayoutInterface> = ({children}) => {
    const [open, setOpen] = useState(true)
    const router = useRouter()
    const pathname = usePathname()

    const navigate = (menu: any)=>{
        router.push(menu.key)
    }

    const logout = ()=>{
        const cookie = new Cookies()
        const cookies = cookie.getAll()
        const keys = Object.keys(cookies)
        for(let key of keys)
        {
            cookie.remove(key)
        }
        router.replace("/login")
    }

    const refreshToken = async (url: string)=>{
        try {
            const cookie = new Cookies()
            const refreshToken = cookie.get("refreshToken")

            if(!refreshToken)
                throw new Error("Refresh token not found")

            const {data} = await HttpRequest.post(url, {refreshToken})
            cookie.set("accessToken", data.accessToken, {path: '/', maxAge: FOURTEEN_MINUTE})
            cookie.set("refreshToken", data.refreshToken, {path: '/', maxAge: TWENTY_NINE_DAYS})
            console.log(moment().format('hh:mm:ss A'),"Token Refreshed !")
        }
        catch(err)
        {
            logout()
        }
    }

    useSWR("/auth/refresh-token", refreshToken, {
        refreshInterval: (12*60)*1000,
        revalidateOnFocus: false,
        shouldRetryOnError: false
    })

    return (
        <Layout className='!min-h-screen'>
            <Sider collapsible collapsed={open}>
                <Menu 
                    defaultSelectedKeys={["dashboard"]}
                    theme='dark'
                    items={menus}
                    onClick={navigate}
                />
            </Sider>
            <Layout>
                <Header className='!px-8 !bg-white shadow'>
                    <div className='flex justify-between'>
                        <Image 
                            src="/images/logo.PNG"
                            width={100}
                            height={50}
                            alt="logo"
                        />
                        <div className='space-x-3'>
                            <Button icon={<LogoutOutlined />} onClick={logout} />
                            <Button icon={<MenuOutlined />} onClick={()=>setOpen(!open)} />
                        </div>
                    </div>
                </Header>
                <Content className='p-8'>
                    <div className='bg-white rounded-xl p-8 shadow flex flex-col gap-4'>
                        <label className='text-gray-600'>{pathname}</label>
                        <div>
                            {children}
                        </div>
                    </div>
                </Content>
            </Layout>
        </Layout>
    )
}

export default AdminLayout
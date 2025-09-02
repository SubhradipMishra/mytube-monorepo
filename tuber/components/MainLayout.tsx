'use client'
import React, { FC, ReactNode } from 'react'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import 'animate.css';
import { SessionProvider } from 'next-auth/react';
import Image from 'next/image';
import { Button } from 'antd';
import { LoginOutlined, UserAddOutlined } from '@ant-design/icons';
import Link from 'next/link';
import '@ant-design/v5-patch-for-react-19';
import { usePathname } from 'next/navigation';

interface MainLayoutInterface {
    children: ReactNode
}

const MainLayout: FC<MainLayoutInterface> = ({children}) => {
  const pathname = usePathname()
  const blacklists = [
    "/login",
    "/signup",
    "/admin"
  ]
  
  const isLayoutBlackListed = blacklists.some((path)=>pathname.startsWith(path))

  if(isLayoutBlackListed)
  return (
    <SessionProvider>
      <AntdRegistry>
        {children}
      </AntdRegistry>
    </SessionProvider>
  )

  return (
    <SessionProvider>
      <AntdRegistry>
          <nav className='z-10 bg-white shadow px-8 py-2 sticky top-0 left-0 flex justify-between items-center'>
            <Image 
              src="/images/logo.png"
              width={120}
              height={60}
              alt="logo"
            />
            <div className='space-x-5'>
              <Link href="/login">
                <Button size='large' icon={<LoginOutlined />}>Login</Button>
              </Link>
              <Link href="/signup">
                <Button size='large' type="primary" className='!bg-rose-500' icon={<UserAddOutlined />}>Register now</Button>
              </Link>
            </div>
          </nav>
          <div className='w-10/12 mx-auto py-16'>
            {children}
          </div>
      </AntdRegistry>
    </SessionProvider>
  )
}

export default MainLayout
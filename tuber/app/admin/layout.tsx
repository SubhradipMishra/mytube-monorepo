import AdminLayout from '@/components/admin/AdminLayout'
import React, { FC, ReactNode } from 'react'

export interface AdminLayoutInterface {
  children: ReactNode
}

const AdminLayoutRouter: FC<AdminLayoutInterface> = ({children}) => {
  return (
    <AdminLayout>
      {children}
    </AdminLayout>
  )
}

export default AdminLayoutRouter
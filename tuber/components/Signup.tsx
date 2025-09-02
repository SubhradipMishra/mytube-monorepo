'use client'
import { Button, Card, Divider, Form, Input, message } from 'antd'
import React, { useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import '@ant-design/v5-patch-for-react-19';
import { GoogleCircleFilled } from '@ant-design/icons'
import { signIn, signOut, useSession } from 'next-auth/react'
import HttpRequest from '@/lib/http-request'
import { useRouter } from 'next/navigation'

interface SignupFormInterface {
    fullname: string,
    email: string,
    password: string
}

const Signup = () => {
    const {data: session} = useSession()
    const [signupForm] = Form.useForm()
    const router = useRouter()

    useEffect(()=>{
        if(session?.user)
        {
           signupForm.setFieldsValue({
            fullname: session.user.name,
            email: session.user.email
           }) 
        }
    } ,[session, signupForm])

    const signup = async (values: SignupFormInterface)=>{
        try {
            await HttpRequest.post('/auth/signup', values)
            await signOut({redirect: false})
            router.push("/login")
        }
        catch(err)
        {
            message.error("Failed to create user please try after sometime")
        }
    }

    return (
    <div className='bg-gray-200 min-h-screen flex justify-center items-center'>
        <Card hoverable className='w-[450px] animate__animated animate__fadeIn'>
            <div className='flex flex-col items-center'>
                <Image 
                    src="/images/logo.PNG"
                    width={150}
                    height={100}
                    alt="logo"
                />
                <Card.Meta 
                    title={<h1 className='text-lg'>Create an Account</h1>}
                    description="Register now"
                    className='text-center'
                />
                <Divider />
                <Form className='w-full' layout='vertical' onFinish={signup} form={signupForm}>
                    <Form.Item
                        label="Fullname"
                        name="fullname"
                        rules={[{
                            required: true
                        }]}
                    >
                        <Input 
                            readOnly
                            size='large'
                            placeholder='Fullname - Click on google button first'
                        />
                    </Form.Item>
                    <Form.Item
                        label="Channel name"
                        name="channelName"
                        rules={[{
                            required: true
                        }]}
                    >
                        <Input 
                            size='large'
                            placeholder='Channel Name'
                        />
                    </Form.Item>
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[{
                            required: true,
                            type: 'email'
                        }]}
                    >
                        <Input 
                            readOnly
                            placeholder='Email id - Click on google button first'
                            size='large'
                        />
                    </Form.Item>
                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[{
                            required: true
                        }]}
                    >
                        <Input 
                            type="password"
                            size='large'
                            placeholder='***********'
                        />
                    </Form.Item>
                    <Form.Item>
                        <Button htmlType="submit" size='large' type='primary' className='!bg-[#2266FF]'>Sign up</Button>
                    </Form.Item>
                </Form>

                <Divider />
                <Button 
                    onClick={()=>signIn("google")}
                    icon={<GoogleCircleFilled className='!mt-1' />} 
                    size='large'
                    className='!mb-3 !w-full'
                    danger
                    type='primary'
                >Sign up with Google</Button>

                <div className='flex items-center gap-2'>
                    <p className='text-gray-500'>I don`t have an account ?</p>
                    <Link href="/login" className='font-medium'>Sign in</Link>
                </div>
            </div>
        </Card>
    </div>
  )
}

export default Signup
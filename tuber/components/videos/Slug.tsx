'use client'
import { DislikeOutlined, EyeOutlined, LikeOutlined } from '@ant-design/icons'
import { Avatar, Badge, Button, Card, Divider, Form, Image, Input, List, message } from 'antd'
import React, { FC } from 'react'
import VideoPlayer from '../shared/VideoPlayer'
import HttpRequest from '@/lib/http-request'
import useSWR, { mutate } from 'swr'
import fetcher from '@/lib/fetcher'
import { useRouter } from 'next/navigation'
import moment from 'moment'

interface SlugInterface {
    title: string
    data: any
}

const Slug: FC<SlugInterface> = ({title, data}) => {
    const [form] = Form.useForm()
    const {data: comments} = useSWR(`/comment/${data._id}`, fetcher)
    const {data: likeData} = useSWR(`/like/${data._id}`, fetcher)
    const {data: recomendedVideos} = useSWR(`/video/recomended`, fetcher)
    const router = useRouter()

    console.log(recomendedVideos)
    const createComment = async (values: any, videoId: any)=>{
        try {
            values.videoId = videoId
            await HttpRequest.post('/comment', values)
            form.resetFields()
            mutate(`/comment/${data._id}`)
            message.success("Comment added successfully !")
        }
        catch(err: any)
        {
            message.error(err.response?.data.message || err.message)
        }
    }

    const likeDislike = async (videoId: string, status: 'like' | 'dislike')=>{
        try {
           await HttpRequest.post('/like', {status, videoId})
           mutate(`/like/${videoId}`)
        }
        catch(err: any)
        {
            if(err.status === 401)
            {
                router.push("/login")
                return
            }
        }
    }

  return (
    <div className='flex lg:flex-row flex-col gap-8'>
        <div className='lg:w-[60%] space-y-5'>
            <VideoPlayer 
                src={`${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${data.path}`}
                poster={data.thumbnail ? `${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${data.thumbnail}` : "/images/thumb.webp"}
            />
            <div className='space-y-4'>
                <h1 className='lg:text-3xl text-lg font-semibold capitalize'>{title.split("-").join(" ")}</h1>
                <div className='flex items-center gap-4'>
                    <h1 className='lg:text-xl text-sm font-bold bg-violet-600 text-white py-2 px-6 rounded capitalize'>
                        {data.user.channelName}
                    </h1>
                    <Button icon={<EyeOutlined />} size='large'>{data.views}</Button>
                    <Badge count={likeData ? likeData.like : 0}>
                        <Button icon={<LikeOutlined />} onClick={()=>likeDislike(data._id, 'like')} size='large'>Like</Button>
                    </Badge>
                    <Badge count={likeData ? likeData.dislike : 0}>
                        <Button icon={<DislikeOutlined />} size='large' onClick={()=>likeDislike(data._id, 'dislike')}>Dislike</Button>
                    </Badge>
                </div>
            </div>

            <Divider />
            <div className='space-y-4'>
                <h1 className='text-2xl font-bold'>Comments</h1>

                {
                    comments &&
                    <List
                        itemLayout="horizontal"
                        dataSource={comments}
                        renderItem={(item: any, index) => (
                        <List.Item>
                            <List.Item.Meta
                            avatar={<Avatar src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index}`} />}
                            title={<a className='capitalize font-medium'>{item.user.channelName}</a>}
                            description={item.comment[0].toUpperCase()+item.comment.slice(1)}
                            />
                        </List.Item>
                        )}
                    />
                }
                <Form form={form} className='!mt-8' onFinish={(values: any)=>createComment(values, data._id)}>
                    <Form.Item
                        name="comment"
                        rules={[{required: true}]}
                    >
                        <Input.TextArea size='large' placeholder='Write comment here' />
                    </Form.Item>
                    <Form.Item>
                        <Button htmlType="submit" size='large' type="primary" className='!bg-violet-600'>Submit</Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
        <Card className='flex-1 h-[500px] overflow-auto' title={<h1 className='text-lg'>Recomended Videos</h1>}>
            <div className='space-y-4'>
                {
                    recomendedVideos && recomendedVideos.map((item: any, index: number)=>(
                        <div key={index} className='flex gap-4'>
                            <Image 
                                src={item.thumbnail ? `${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${item.thumbnail}` : "/images/thumb.webp"}
                                width={100} 
                                height={55} 
                                alt={item.title}
                                className='rounded' 
                            />
                            <div>
                                <Card.Meta 
                                    title={<label className='capitalize'>{item.title}</label>}
                                    description={
                                        <div className='flex gap-4 text-xs'>
                                            <label className='capitalize'>{item.user.channelName}</label>
                                            <label>{item.views}</label>
                                            <label>{moment(item.createdAt).format('DD MMM, YYYY')}</label>
                                        </div>
                                    }
                                />
                            </div>
                        </div>
                    ))
                }
            </div>
        </Card>
    </div>
  )
}

export default Slug
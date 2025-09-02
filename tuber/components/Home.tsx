'use client'
import { EyeOutlined, LikeOutlined } from '@ant-design/icons'
import { Card } from 'antd'
import moment from 'moment'
import Link from 'next/link'
import React, { FC } from 'react'

interface HomeInterface {
  data: any
}

const Home: FC<HomeInterface> = ({data}) => {

  return (
    <div className='grid lg:grid-cols-4 gap-8'>
      {
        data.map((item: any, index: number)=>(
          <Card 
            key={index} 
            hoverable
            cover={
              <img 
                src={item.thumbnail ? `${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${item.thumbnail}` : "/images/thumb.webp"} 
                alt={item.title} 
              />
            }
            actions={[
              <div key="views" className='text-xs'>
                <EyeOutlined className='mr-1'/>
                { item.views }
              </div>,
              <div key="like" className='text-xs'>
                <LikeOutlined className='mr-1'/>
                20K
              </div>,
              <div key="date" className='text-xs'>
                { moment(item.createdAt).format('MMM DD, YYYY') }
              </div>
            ]}
          >
            <Card.Meta 
              title={<Link href={`/videos/${item.title.split(" ").join("-")}`} className='capitalize'>{item.title}</Link>}
              description="Wap Institute"
            />
          </Card>
        ))
      }
    </div>
  )
}

export default Home
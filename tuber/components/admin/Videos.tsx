'use client'
import fetcher from '@/lib/fetcher';
import HttpRequest from '@/lib/http-request';
import { ArrowRightOutlined, DeleteOutlined, InboxOutlined, PictureOutlined, PlayCircleOutlined, PlaySquareOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Button, Form, Input, message, Modal, Skeleton, Table, Tag, Tooltip, Upload } from 'antd';
import Image from 'next/image';
import React, { useState } from 'react'
import useSWR, { mutate } from 'swr';

const Videos = () => {
  const { Dragger } = Upload;
  const [file, setFile] = useState<File | null>(null)
  const [open, setOpen] = useState(false)
  const {data, isLoading} = useSWR("/video?all=true", fetcher) 

  console.log(data)
  
  const props = {
    name: 'file',
    multiple: false,
    onChange(info: any) {
      setFile(info.file.originFileObj)
      setOpen(true)
    },
    onDrop(e: any) {
      console.log('Dropped files', e.dataTransfer.files);
    },
  };

  const uploadVideo = (values: any)=>{
    if(!file)
        return

    const url = URL.createObjectURL(file)
    const video = document.createElement("video")
    video.src = url
    video.preload = "metadata"
    video.load()
    video.onloadedmetadata = async ()=>{
      values.duration = video.duration
      values.size = file.size
      values.status = "private"
      try {
        const options = {
          headers: {
            'Content-Type': file.type
          }
        }
        const {data} = await HttpRequest.post("/video", values)
        await HttpRequest.put(data.signedUrl, file, options)
        message.success("Video added successfully !")
        mutate("/video?all=true")
      }
      catch(err: any)
      {
        message.error(err.response?.data.message || err.message)
      }
      finally {
        setFile(null)
        setOpen(false)
      }
    }
  }

  const play = (path: string)=>{
    console.log(`${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${path}`)
  }

  const deleteVideo = async (id: string)=>{
    try {
      await HttpRequest.delete(`/video/${id}`)
      mutate("/video?all=true")
    }
    catch(err: any)
    {
      message.error(err.response?.data.message || err.message)
    }
  }

  const changeThumbnail = async (id: string)=>{
    try {
      const input = document.createElement("input")
      input.type = "file"
      input.accept = "image/*"
      input.click()

      input.onchange = async ()=>{
        if(input.files)
          {
          const file = input.files[0]
          const options = {
            headers: {
              'Content-Type': file.type
            }
          }
          const {data} = await HttpRequest.post(`/video/thumbnail`, {type: file.type})
          await HttpRequest.put(data.signedUrl, file, options)
          await HttpRequest.put(`/video/${id}`, {thumbnail: data.path})
          mutate("/video?all=true")
          message.success("Thumbnail changed !")
        }
      }
    }
    catch(err: any)
    {
      message.error(err.response?.data.message || err.message)
    }
  }

  const columns = [
    {
      title: 'Thumbnail',
      key: 'thumbnail',
      render: (item: any)=>(
        <Image 
          src={item.thumbnail ? `${process.env.NEXT_PUBLIC_STREAMING_SERVER}/${item.thumbnail}` : '/images/thumb.webp'}
          width={100}
          height={100}
          alt={item._id}
        />
      )
    },
    {
      key: "title",
      title: "Title",
      dataIndex: "title"
    },
    {
      key: "duration",
      title: "Duration",
      dataIndex: "duration"
    },
    {
      key: "size",
      title: "Size",
      dataIndex: "size"
    },
    {
      key: "date",
      title: "Date",
      dataIndex: "createdAt"
    },
    {
      key: "status",
      title: "Status",
      render: (item: any)=>(
        <Tag className='capitalize' color={item.status === "private" ? "magenta" : "geekblue"}>{item.status}</Tag>
      )
    },
    {
      key: "action",
      title: "Actions",
      render: (item: any)=>(
        <div className='flex gap-3'>
          <Tooltip title="Change thumbnail">
            <Button icon={<PictureOutlined />} type="primary" className='!bg-amber-400' onClick={()=>changeThumbnail(item._id)} />
          </Tooltip>
          <Tooltip title="Show video play url in console">
            <Button icon={<PlayCircleOutlined />} type='primary' className='!bg-green-400' onClick={()=>play(item.path)} />
          </Tooltip>
          <Tooltip title="Delete video">
            <Button icon={<DeleteOutlined />} type="primary" className='!bg-rose-400' onClick={()=>deleteVideo(item._id)} />
          </Tooltip>
        </div>
      )
    }
  ]

  return (
    <div className='space-y-12'>
      <div>
        <Dragger {...props}>
          <p className="ant-upload-drag-icon">
            <VideoCameraOutlined/>
          </p>
          <p className="ant-upload-text">Click or drag file to this area to upload</p>
          <p className="ant-upload-hint">
            Support for a single or bulk upload. Strictly prohibited from uploading company data or other
            banned files.
          </p>
        </Dragger>
      </div>
      {
        isLoading &&
        <Skeleton active />
      }
      {
        data &&
        <Table columns={columns} dataSource={data} rowKey="_id" />
      }
      <Modal open={open} footer={null} title="Add a new video" width={720}>
        <Form layout='vertical' onFinish={uploadVideo}>
          <Form.Item
            label="Video title"
            name="title"
            rules={[{required: true}]}
          >
            <Input 
              size="large"
              placeholder="Enter video name"
            />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[{required: true}]}
          >
            <Input.TextArea
              rows={5} 
              size="large"
              placeholder="Description goes here"
            />
          </Form.Item>

          <Form.Item>
            <Button htmlType='submit' type="primary" danger size="large" icon={<ArrowRightOutlined />}>Start uploading</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Videos
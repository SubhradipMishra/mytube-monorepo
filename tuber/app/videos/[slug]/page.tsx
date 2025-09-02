import Slug from '@/components/videos/Slug'
import { Metadata } from 'next'
import { FC } from 'react'

interface SlugRouterInterface {
  params: any
}

const SlugRouter: FC<SlugRouterInterface> = async ({params: {slug}}) => {
  const videoRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER}/video/${slug}`, {next: {revalidate: 3600}})
  const video = await videoRes.json()

  return (
    <Slug title={slug} data={video} />
  )
}

export default SlugRouter

export const generateStaticParams = async ()=>{
  const videoRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER}/video/slug/list`, {next: {revalidate: 3600}})
  const slugLists = await videoRes.json()
  return slugLists.map((item: string)=>({
    slug: item
  }))
}

export const generateMetadata = async ({params}: any): Promise<Metadata>=>{
  return {
    title: params.slug.split("-").join(" ")
  }
}
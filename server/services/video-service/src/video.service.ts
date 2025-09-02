import { RedisClient } from ".";
import { CreateViewsDto, UpdateVideoDto } from "./video.dto";
import { AuthInterface, ErrorStatus, MessageInterface, PathInterface, VideoModelDocument } from "./video.interface";
import VideoModel from "./video.model";
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { v4 as uniqueId } from 'uuid'
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import fs from 'fs'
import axios from "axios";

const s3 = new S3Client({
    region: process.env.S3_REGION as string,
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY as string,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string
    }
})

const ONE_DAY = 86400

export const createVideo = async (body: PathInterface, req: AuthInterface) : Promise<{signedUrl: string}> =>{
    if(!req.auth)
    {
        const err: ErrorStatus = new Error("Unauthorized")
        err.status = 401
        throw err
    }

    const filename = uniqueId()
    const input = `videos/${filename}.mp4`
    const output = `stream/${filename}/${filename}.m3u8`

    const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME as string,
        Key: input,
        ContentType: 'video/mp4'
    })

    const signedUrl = await getSignedUrl(s3, command, {expiresIn: 600})
    body.path = output
    body.user = req.auth.id
    await VideoModel.create(body)
    await RedisClient.del("videos")
    return {signedUrl: signedUrl}
}

export const fetchVideos = async (body: any) : Promise<VideoModelDocument[]> =>{
    const cachedVideo = await RedisClient.get('videos')

    if(cachedVideo)
        return JSON.parse(cachedVideo)

    const videos = await VideoModel.find(body).sort({createdAt: -1}).lean()
    await RedisClient.setEx("videos", ONE_DAY ,JSON.stringify(videos))
    return videos
}

export const fetchVideoBySlug = async (slug: string) : Promise<VideoModelDocument | any> =>{
    if(slug === "recomended")
    {
        return recomendedVideo()
    }

    const video = await VideoModel.findOne({title: slug.split("-").join(" ")}).lean()

    if(!video)
    {
        const err: ErrorStatus = new Error("Video not found")
        err.status = 404
        throw err
    }

     const options = {
        headers: {
            'x-server-secret': process.env.SERVER_SECRET
        }
    }
    const {data} = await axios.get(`/like/${video._id}`)
    const {data: user} = await axios.post('/auth/populate', {id: video.user}, options)

    const modified = {
        ...video,
        ...data,
        user: user
    }
    return modified
}

export const updateVideo = async (id: string, body: UpdateVideoDto) : Promise<VideoModelDocument> =>{
    const video = await VideoModel.findByIdAndUpdate(id, body, {new: true})

    if(!video)
    {
        const err: ErrorStatus = new Error("Video not found")
        err.status = 404
        throw err
    }
    
    await RedisClient.del("videos")
    return video
}

export const deleteVideo = async (id: string) : Promise<VideoModelDocument> =>{
    const video = await VideoModel.findByIdAndDelete(id)

    if(!video)
    {
        const err: ErrorStatus = new Error("Video not found")
        err.status = 404
        throw err
    }
    
    await RedisClient.del("videos")
    return video
}

export const createViews = async (body: CreateViewsDto): Promise<MessageInterface> =>{
    const key = `video-${body.videoId}-views`
    await RedisClient.incr(key)
    const views = Number(await RedisClient.get(key))

    if(views > 5)
    {
        await VideoModel.findByIdAndUpdate(body.videoId, {$inc: {views: views}}, {new: true})
        await RedisClient.del(key)
    }

    await RedisClient.del("videos")
    return { message: "View added" }
}

export const VideoWebhook = async (body: any)=>{
    const path = body.outputGroupDetails[0].playlistFilePaths[0]
    const filename = path.split("/").pop()
    await VideoModel.updateOne(
        {path: {
            $regex: new RegExp(filename, 'i')
        }}, 
        {status: "public"}  
    )
    return {message: 'success'}
}

export const createThumbnail = async (body: any) : Promise<{signedUrl: string, path: string}> =>{
    const path = `thumbnails/${uniqueId()}.png`
    const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME as string,
        Key: path,
        ContentType: body.type,
        ACL: 'public-read'
    })

    const signedUrl = await getSignedUrl(s3, command, {expiresIn: 600})
    return {signedUrl: signedUrl, path}
}

export const recomendedVideo = async ()=>{
    const videos = await VideoModel.aggregate([
        {$sample: {size: 5}}
    ])
 
    const modifiedVideos = await Promise.all(
        videos.map(async (video)=>{
            const options = {
                headers: {
                    'x-server-secret': process.env.SERVER_SECRET
                }
            }
            const {data} = await axios.post('/auth/populate', {id: video.user}, options)
            video.user = data
            return video
        })
    )

    return modifiedVideos
}

export const getVideoSlugs = async ()=>{
    const videos = await VideoModel.distinct("title")
    return videos.map((item)=>item.split(" ").join("-"))
}
import React, { FC, useEffect, useRef } from 'react'
import VideoJs from 'video.js'
import 'video.js/dist/video-js.css'
import 'videojs-hls-quality-selector'
import '@videojs/themes/dist/forest/index.css';

interface VideoPlayerIterface {
    src: string,
    poster?: string
}

const getVideoType = (src: string)=>{
    const ext = src.split(".").pop()
    
    if(ext === "mp4")
        return "video/mp4"

    if(ext === "mpd")
        return "application/dash+xml"

    if(ext === "m3u8")
        return "application/x-mpegURL"

    throw new Error("Video file not supported")
}

const VideoPlayer: FC<VideoPlayerIterface> = ({src, poster}) => {
    const videoRef = useRef<HTMLVideoElement | null>(null)

    useEffect(()=>{
        if(!videoRef.current)
            return

        const options = {
            sources: [{ src, type: getVideoType(src)}],
            fluid: true,
            poster
        }

        const player: any = VideoJs(videoRef.current, options)

        player.ready(()=>{
            player.hlsQualitySelector()
        })
        

    }, [src])

    return (
        <div data-vjs-player className='video-container'>
            <video ref={videoRef} className='video-js vjs-theme-forest' controls></video>
        </div>
    )
}

export default VideoPlayer
import { plainToInstance } from "class-transformer";
import { Request, Response } from "express";
import { CreateVideoDto, CreateViewsDto, UpdateVideoDto } from "./video.dto";
import { validate } from "class-validator";
import { ErrorStatus } from "./video.interface";
import * as VideoService from './video.service'

export const createVideo = async (req: Request, res: Response) => {
    try {
        const dto = plainToInstance(CreateVideoDto, req.body)
        const error = await validate(dto)
        
        console.log("Dto Validation failed - ",error)

        if(error.length > 0)
        {
            const err: ErrorStatus = new Error("Dto validation failed")
            err.status = 400
            throw err
        }
            
        const video = await VideoService.createVideo(dto, req)
        res.json(video)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

export const fetchVideos = async (req: Request, res: Response) => {
    try {
        const videos = await VideoService.fetchVideos(req.body)
        res.json(videos)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

export const fetchVideoBySlug = async (req: Request, res: Response) => {
    try {
        const video = await VideoService.fetchVideoBySlug(req.params.slug)
        res.json(video)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
}

export const updateVideo = async (req: Request, res: Response) => {
    try {
        const dto = plainToInstance(UpdateVideoDto, req.body)
        const error = await validate(dto)
        
        console.log("Dto Validation failed - ",error)

        if(error.length > 0)
        {
            const err: ErrorStatus = new Error("Dto validation failed")
            err.status = 400
            throw err
        }

        const video = await VideoService.updateVideo(req.params.id, dto)
        res.json(video)

    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

export const deleteVideo = async (req: Request, res: Response) => {
    try {
        const video = await VideoService.deleteVideo(req.params.id)
        res.json(video)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

export const createViews = async (req: Request, res: Response) => {
    try {
        const dto = plainToInstance(CreateViewsDto, req.body)
        const error = await validate(dto)
        
        console.log("Dto Validation failed - ",error)

        if(error.length > 0)
        {
            const err: ErrorStatus = new Error("Dto validation failed")
            err.status = 400
            throw err
        }

        const views = await VideoService.createViews(dto)
        res.json(views)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
}

export const videoWebhook = async (req: Request, res: Response) => {
    try {
        const webhook = await VideoService.VideoWebhook(req.body)
        res.json(webhook)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
};

export const createThumbnail = async (req: Request, res: Response) => {
    try {
        const thumbnail = await VideoService.createThumbnail(req.body)
        res.json(thumbnail)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
}

export const getVideoSlugs = async (req: Request, res: Response) => {
    try {
        const thumbnail = await VideoService.getVideoSlugs()
        res.json(thumbnail)
    } 
    catch (err: any) {
        res.status(err.status || 500).json({ message: err.message });
    }
}
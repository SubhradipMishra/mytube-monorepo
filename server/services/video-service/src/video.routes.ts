import { Router } from "express";
import { 
    fetchVideos, 
    fetchVideoBySlug, 
    createVideo, 
    updateVideo, 
    deleteVideo, 
    createViews,
    videoWebhook,
    createThumbnail,
    getVideoSlugs
} from "./video.controller";
import { PublicPrivateVideoMiddleware, videoGuardMiddleware } from "./video.middleware";

const VideoRouter = Router();

VideoRouter.get("/", PublicPrivateVideoMiddleware, fetchVideos);
VideoRouter.get("/:slug", fetchVideoBySlug);
VideoRouter.get("/slug/list", getVideoSlugs);
VideoRouter.post("/", videoGuardMiddleware, createVideo);
VideoRouter.put("/:id", videoGuardMiddleware, updateVideo);
VideoRouter.delete("/:id", videoGuardMiddleware, deleteVideo);
VideoRouter.post("/count/views", createViews)
VideoRouter.post("/webhook", videoWebhook)
VideoRouter.post("/thumbnail", videoGuardMiddleware, createThumbnail)

export default VideoRouter;

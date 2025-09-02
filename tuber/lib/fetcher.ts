import HttpRequest from "./http-request"

const fetcher = async (url: string)=>{
    try {
        const {data} = await HttpRequest.get(url)
        return data 
    }
    catch(err: any)
    {
        throw new Error(err)
    }
}

export default fetcher
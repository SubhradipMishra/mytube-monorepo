import chalk from 'chalk'
import path from 'path'
import fs from 'fs'
import inquirer from 'inquirer'
const HOST = "http://localhost:8080"

const indexCode = [
    'import dotenv from "dotenv"\n',
    'dotenv.config()\n',
    '\n',
    'import mongoose from "mongoose";\n',
    'mongoose.connect(process.env.DB as string)\n',
    '\n',
    'const port = process.env.PORT\n',
    '\n',
    'import express, {Request, Response} from "express";\n',
    'const app = express()\n',
    '\n',
    'app.listen(port,()=>console.log(`Server running on ${port}`))\n',
    '\n',
    'app.use(express.urlencoded({extended: false}))\n',
    'app.use(express.json())\n',
    'app.use((req: Request, res: Response)=>{ res.send("Your router goes here") })\n'
];
  

const app = async ()=>{
    const root = process.cwd()
    const argv = process.argv.slice(2)
    
    if(argv.length !== 1)
    {
        const title = chalk.bgRed.white.bold(' ERROR ')
        const message = chalk.red(`Invalid flag - ${chalk.yellow(argv.slice(1).join(' '))}`)
        console.error(title, message)
        return
    }

    const serviceName = argv[0]
    const regExp = /^[a-z]+(-[a-z]+)?$/

    if(!regExp.test(serviceName))
    {
        const title = chalk.bgRed.white.bold(' ERROR ')
        const message = chalk.red(`Service name contains only lowercase letter or hyphen between words - ${chalk.yellow(argv.slice(1).join(' '))}`)
        console.error(title, message)
        return
    }

    const {port} = await inquirer.prompt([{
        type: 'input',
        name: 'port',
        message: 'Enter service port\n'
    }])

    const folderPath = path.join(root, 'services', serviceName)
    const isFolderExist = fs.existsSync(folderPath)

    if(isFolderExist)
    {
        const title = chalk.bgRed.white.bold(' ERROR ')
        const message = chalk.red(`Service already exist - ${chalk.yellow(serviceName)}`)
        console.error(title, message)
        return
    } 

    try {
        const srcFolderPath = path.join(folderPath, 'src')
        const indexPath = path.join(srcFolderPath, 'index.ts')
        const routesFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.routes.ts`)
        const controllerFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.controller.ts`)
        const modelFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.model.ts`)
        const interfaceFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.interface.ts`)
        const enumFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.enum.ts`)
        const dtoFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.dto.ts`)
        const serviceFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.service.ts`)
        const middlewareFilePath = path.join(srcFolderPath, `${serviceName.replace(/-service/g, '')}.middleware.ts`)

        const envPath = path.join(folderPath, ".env")
        fs.mkdirSync(folderPath, {recursive: true})
        fs.mkdirSync(srcFolderPath)
        fs.writeFileSync(indexPath, indexCode.join(""), "utf-8")
        fs.writeFileSync(routesFilePath, "", "utf-8")
        fs.writeFileSync(controllerFilePath, "", "utf-8")
        fs.writeFileSync(modelFilePath, "", "utf-8")
        fs.writeFileSync(interfaceFilePath, "", "utf-8")
        fs.writeFileSync(enumFilePath, "", "utf-8")
        fs.writeFileSync(dtoFilePath, "", "utf-8")
        fs.writeFileSync(serviceFilePath, "", "utf-8")
        fs.writeFileSync(middlewareFilePath, "", "utf-8")

        fs.copyFileSync(
            path.join(root, 'pipeline', 'package.json'),
            path.join(folderPath, 'package.json')
        )

        fs.copyFileSync(
            path.join(root, 'pipeline', 'tsconfig.json'),
            path.join(folderPath, 'tsconfig.json')
        )

        fs.copyFileSync(
            path.join(root, 'pipeline', 'nodemon.json'),
            path.join(folderPath, 'nodemon.json')
        )

        fs.copyFileSync(
            path.join(root, 'pipeline', '.env'),
            path.join(folderPath, '.env')
        )
        
        fs.appendFileSync(envPath, `\nPORT = ${port}`)
        fs.appendFileSync(envPath, `\nHOST = ${HOST}`)

        const title = chalk.bgGreen.white.bold(' SUCCESS ')
        const message = chalk.yellow(`${serviceName} is created !`)
        console.log(title, message)
        return
    }
    catch(err: any)
    {
        const title = chalk.bgRed.white.bold(' ERROR ')
        const message = chalk.red(`Failed to create service - ${chalk.yellow(err.message)}`)
        console.error(title, message)
    }
}

app()
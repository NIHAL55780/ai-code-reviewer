import express from 'express';
import {getRepoFiles,getFileContent} from '../controllers/githubController.js';

const router = express.Router(); 
router.post("/files",getRepoFiles);
router.post("/file-content",getFileContent);

export default router;
import fetch from 'node-fetch';
//list of files from the repo
export const getRepoFiles = async(req,res)=>{
    try{
    const {repoUrl} = req.body;
    if(!repoUrl){
        return res.status(400).json({error:"Repos Url is required"});
    }
    const parts = repoUrl.split('/');
    const owner = parts[3];
    const repo = parts[4];

    if(!owner || !repo){
        return res.status(400).json({error:"invalid github url"});
    }

    const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents`
    );

    if(!response.ok){
        return res.status(500).json({error:"Github API failed"});
    }
    const data = await response.json();
    const files = data.filter((item) => item.type ==="file").map((file) =>({
        name : file.name,
        path : file.path,
    }));
    res.json(files);
    }
    catch(error){
        console.error("github files error",error);
        res.status(500).json({error:"Failed to fetch repo files"});   
    }

};

//content of the selected file
export const getFileContent = async (req, res) => {
  try {
    const { repoUrl, path } = req.body;

    if (!repoUrl || !path) {
      return res.status(400).json({ error: "Missing repoUrl or path" });
    }

    const parts = repoUrl.split("/");
    const owner = parts[3];
    const repo = parts[4];

    console.log("Fetching file:", path);

    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      {
        headers: {
          Accept: "application/vnd.github.v3.raw"
        }
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("GitHub API Error:", text);
      return res.status(500).json({ error: "GitHub API failed" });
    }

    const content = await response.text();

    res.json({ content });

  } catch (error) {
    console.error("File Content Error:", error);
    res.status(500).json({ error: "Failed to fetch file content" });
  }
};
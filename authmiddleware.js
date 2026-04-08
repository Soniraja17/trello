const jwt=require("jsonwebtoken");


function authmiddleware(req,res,next){
    const token=req.headers.token;
    const decode=jwt.verify(token,"secret");
    const userid=decode.userid;
    
    if(!userid){
        res.status(404).send({message:"middleware failed"});
    }else{
        req.userid=decode.userid;
        next();
    }

}
module.exports={
    authmiddleware:authmiddleware
}
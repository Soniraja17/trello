const express=require("express");
const jwt=require("jsonwebtoken");
const {authmiddleware}=require("./authmiddleware");
const {userModel,oraganisationModel,boardsModel,issuesModel} =require("./models");
const { default: mongoose } = require("mongoose");
const cors=require("cors");


const app=express();
//user[],organisation[],board[],issue[]
//api post points signup, sign in, organisation,addmember,
let Userid=1;
let Orgid=1;
let Boardid=1;
let Issueid=1;

let users=[{
    id:1,
    username:"soni",
    password:"1234"
}];
let organisations=[{
    id:1,
    title:"uber",
    description:"car driving",
    admin:1,
    members:[]
}];
let boards=[{
    id:1,
    boardname:"uber board",
    organisationid:1
}
];
let issues=[{
    id:1,
    boardid:"1",
    title:"fix frontend bug"
}];
app.use(cors());
app.use(express.static("/Users/soniraja/Downloads/trello/frontend"));
app.use(express.urlencoded({ extended: true }));

app.use(express.json());

app.post("/signup",async(req,res)=>{
    const username=req.body.username;
    const password=req.body.password;
    if(!username ||!password){
        return res.status(400).send({message:"provide username or password"});
    }
    // let found=false;
    // for(let i=0;i<users.length;i++){
    //     if(users[i].username===username && users[i].password===password){
    //         found=true;
    //         break;
    // }
    //     }
    const found=await userModel.findOne({
        username:username,
        password:password
    })
    if(found){
        return res.status(400).send({message:"you already loggedin "});
    }

    await userModel.insertOne({
        username:username,
        password:password
        
    })

    res.status(200).json({
        message:"you are succesfully signup"
    })
})

app.post("/signin",async(req,res)=>{
    const username=req.body.username;
    const password=req.body.password;
    if(!username ||!password){
        return res.status(400).send({message:"provide username or password"});
    }
    console.log(users);
    
    // let found=false;
    // let userfound;
    // for(let i=0;i<users.length;i++){
    //     if(users[i].username===username && users[i].password===password){
    //         found=true;
    //         userfound=users[i];
    //         break;
    //     }
    // }

    // if(!found){
    //     return res.status(400).send({message:"username and password doesnot exist"});
    // }
    const found=await userModel.findOne({
        username:username,
        password:password
    })
    if(!found){
        return res.status(400).send({message:"username and password not exist "});
    }

    
    const token=jwt.sign({
        userid:found._id
    },"secret");

    
    res.status(200).json({
        token:token,
        message:"you are succesfully signin"
    })

    
})
app.post("/organisation",authmiddleware,async(req,res)=>{
    try {
        const userid=req.userid;
        console.log(userid);
        await oraganisationModel.insertOne({
            title:req.body.title,
            description:req.body.description,
            admin:userid,
            members:[]
        })
        // organisations.push({
        //     id:++Orgid,
        //     title:req.body.title,
        //     description:req.body.description,
        //     admin:userid,
        //     members:[]
        // })
        const org=await oraganisationModel.findOne({
            title:req.body.title,
            description:req.body.description,
            admin:new mongoose.Types.ObjectId(userid)
        })
        if(!org){
            return res.status(400).send({message:"this org not found"})
        }
       
        res.status(200).json({
            orgid:org._id,
            message:"data enter in organisations"
        })
    } catch (error) {
        console.log(error);
        res.status(500).send({message:"somenthing went wrog"})
        
    }

    
})

app.post("/addmember",authmiddleware,async(req,res)=>{
    const userid=req.userid;
    const orgname=req.body.orgname;
    const membername=req.body.membername;
    const validuser=await userModel.findOne({
        username:membername
    })
    const orgfound=await oraganisationModel.findOne({
        title:orgname,
        admin:userid,
        
    })
    // let found=false;
    // let orgfound;
    // for(let i=0;i<organisations.length;i++){
    //     if(organisations[i].id==orgid){
    //         found=true;
    //         orgfound=organisations[i];
    //         break;
    //     }
    // }
    
    // console.log(membername);
    // console.log(orgid);
    // if(!found){
    //     return res.status(400).send({message:"organisation not found"});
    // }
    
    // if(orgfound.admin!==userid){
    //     return res.status(400).send({message:"missing orgid or membername or userid not match with admin"})
    // }
    // const userfind=users.find(u=>u.username==membername);
    // if(!userfind){
    //     return res.status(400).send({message:"this person is not in our db"});
    // }
    // let found2=false;
    // let userfind;
    // for(let i=0;i<users.length;i++){
    //     if(users[i].username===membername){
    //         found2=true;
    //         userfind=users[i];
    //         break;
    //     }
    // }

    // if(!found2){
    //     return res.status(400).send({message:"this person is not in our db"});
    // }
    if(!orgfound){
        return res.status(400).send({message:"data is not found"});
    }
    await oraganisationModel.updateOne({
        _id:orgfound._id},
       {$addToSet:{
            members:{_id:validuser._id,name:membername}
        }

    })
    // orgfound.members.push({id:userfind.id,membername:membername});
    
    res.status(200).json({
        message:"member succesfully add",
        id:validuser._id,
        membername:membername
    })
})

app.post("/issue/:boardid",authmiddleware,async(req,res)=>{
    const validuser=new mongoose.Types.ObjectId(req.userid);
    const boardid=new mongoose.Types.ObjectId(req.params.boardid);
    const issue=req.body.issue;

    if(!issue){return res.status(400).send({message:"provide issue"})};
    
    const validboard=await boardsModel.findOne({
        _id:boardid
    })
    const user=await userModel.findOne({_id:validuser})
    // const validboard=boards.find(u=>u.id==boardid);
    // const user=users.find(u=>u.id==validuser);

    if(!validboard && !user){return res.status(400).send({message:"invalid creadentails"})};
    const duplicates=await issuesModel.findOne({boardid:validboard._id,title:issue});
    if(duplicates){return res.status(400).send({message:"this issue is already exist in this board"})};

    await issuesModel.insertOne({
        boardid:validboard._id,
        title:issue

    })
    

    res.status(200).send({
        Boardid:validboard._id,

        issue:issue,
        message:"issue is register successfully"
    })

})

app.post("/board",authmiddleware,async(req,res)=>{
    const validuser=new mongoose.Types.ObjectId(req.userid);
    const orgname=req.body.orgname;
    const boardname=req.body.boardname;
    console.log(validuser);

    const user=await userModel.findOne({
        _id:validuser
    })
    if(!user || !boardname){
        res.status(400).send({message:"this user is not valid or found or provide board name"});
        return
    }

    const org=await oraganisationModel.findOne({
        title:orgname
    })

    if(!org){
        return res.status(400).send({message:"provide valid org"});
    }
    await boardsModel.insertOne({
        boardname:boardname,
        organisationid:org._id 
    })
   
    res.status(200).send({message:"board is register succesfully"});


})

app.get("/issue",async(req,res)=>{
    // const userid=req.userid;
    const boardid=new mongoose.Types.ObjectId(req.query.boardid);
    // const validuser=await userModel.findOne({_id:userid});
    const validboardid=await issuesModel.find({boardid:boardid});
    if(!validboardid){return res.status(400).send({message:"invalid credentials"})};
    
    res.json({
       issues: validboardid
    })
    

})



app.get("/organisation",authmiddleware,async(req,res)=>{
    const validuserid=req.userid;
    // const id=req.query.orgid;
    const orgid=new mongoose.Types.ObjectId(req.query.orgid);


    const valid=await userModel.findOne({
        _id:validuserid
    })
    
    // const valid=users.find(u=>u.id==validuserid);
    if(!valid){
        return res.status(400).send({message:"invalid user"});
    }
   
    // const validorg=await oraganisationModel.findOne({
    //     _id:orgid
    // })
    
    const org=await oraganisationModel.findOne({
        _id:orgid,
        admin:valid._id
        
    })
    console.log(org);
    if(!org){ return res.status(400).send({message:"no org found"})};
    // const org=organisations.filter(u=>u.admin==validuserid && u.members.some(x=>x.id==validuserid));


    res.status(200).json(org);
    
    

})

app.delete("/deletemember/:orgid/:memberid",authmiddleware,async(req,res)=>{
    const userid=new mongoose.Types.ObjectId(req.userid);
    const orgid=new mongoose.Types.ObjectId(req.params.orgid);
    const memberid=new mongoose.Types.ObjectId(req.params.memberid);

    // const org=organisations.find(u=>u.id==orgid);
    const org=await oraganisationModel.findOne({_id:orgid});
    console.log(userid);
    console.log(org.admin);
    if(!orgid ||toString( org.admin)!==toString(userid)){
        return res.status(400).send({message:"differnet owner"});
    }
    if(!org){
        return res.status(400).send({message:"ßrg did not exist"});
    }
    // const member=users.find(u=>u.username===membername);
    const member=await userModel.findOne({_id:memberid});
    if(!member){
        return res.status(400).send({message:"this person does not exist"});
    }
    console.log("i am detele")
    console.log(member.id);
    console.log(member.username);

    // org.members=org.members.filter(u=>u.id!==member.id);
    await oraganisationModel.updateOne({
        _id:orgid,
        $pull:{
            members:{
                _id:memberid
            }
        }

    })
    console.log("i am aftre delete");
    console.log(org);
    res.status(200).send({message:"deletion successfully done"});

})

app.get("/signup",(req,res)=>{
     res.sendFile("/Users/soniraja/Downloads/trello/frontend/signup.html");
})

app.get("/signin",(req,res)=>{
    res.sendFile("/Users/soniraja/Downloads/trello/frontend/signin.html");
})

app.get("/organisation-data",(req,res)=>{
    res.sendFile("/Users/soniraja/Downloads/trello/frontend/organisations.html");
})

app.listen(3000);

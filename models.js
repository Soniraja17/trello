const mongoose=require("mongoose");
const DATABASE_URL='mongodb+srv://rajasoni26jan_db_user:Soni1234@trellodb.dmnmkew.mongodb.net/trello'

mongoose.connect(DATABASE_URL).then(()=>console.log("database connect successfully"));

const users=new mongoose.Schema({
    id:mongoose.Schema.ObjectId,
    username:String,
    password:String
})
const organisations=new mongoose.Schema({
    id:mongoose.Schema.ObjectId,
    title:String,
    description:String,
    admin:{type:mongoose.Schema.ObjectId,ref:'users'},
    members:[{id:{type:mongoose.Schema.Types.ObjectId,ref:'users'},name:String}]
})
const boards=new mongoose.Schema({
    id:mongoose.Schema.ObjectId,
    boardname:String,
    organisationid:{type:mongoose.Schema.ObjectId,ref:'organisations'}
})

const issues=new mongoose.Schema({
    id:mongoose.Schema.ObjectId,
    boardid:{type:mongoose.Schema.ObjectId,ref:'boards'},
    title:String
})

const userModel=mongoose.model("users",users);
const oraganisationModel=mongoose.model("organisations",organisations);
const boardsModel=mongoose.model("boards",boards);
const issuesModel=mongoose.model("issues",issues);


module.exports={
    userModel:userModel,
    oraganisationModel:oraganisationModel,
    boardsModel:boardsModel,
    issuesModel:issuesModel
}

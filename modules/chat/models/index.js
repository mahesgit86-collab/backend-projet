const User = require("./userModel");
const FriendRequest = require("./friendRequestModel");
const Chat = require("./chatModel");
const Message = require("./messageModel");


//  Ensure all MongoDB indexes across mainDb and msgDb are initialized.

async function initChatIndexes() {
  await Promise.all([
    User.createIndexes(),
    FriendRequest.createIndexes(),
    Chat.createIndexes(),
    Message.createIndexes(),
  ]);
  console.log("Chat indexes initialized: User, FriendRequest, Chat, Message");
}

module.exports = {
  User,
  FriendRequest,
  Chat,
  Message,
  initChatIndexes,
};

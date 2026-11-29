const mongoose = require("mongoose");
const { mainDb } = require("../../../config/db");

const clearedHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clearedAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    isGroup: {
      type: Boolean,
      default: false,
    },
    chatName: {
      type: String,
      trim: true,
      default: "",
    },
    groupAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    participantsKey: {
      type: String,
      default: null,
    },
    latestMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    clearedHistory: [clearedHistorySchema],
    unreadCounts: {
      type: Map,
      of: Number,
      default: () => new Map(),
    },
  },
  { timestamps: true }
);

chatSchema.index({ participants: 1, updatedAt: -1 });
chatSchema.index(
  { participantsKey: 1 },
  {
    unique: true,
    partialFilterExpression: { isGroup: false },
  }
);

const Chat = mainDb.model("Chat", chatSchema);

module.exports = Chat;

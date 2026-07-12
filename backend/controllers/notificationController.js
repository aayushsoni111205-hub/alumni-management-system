import Notification from "../models/Notification.js";
import User from "../models/User.js";

export const sendNotification = async (req, res) => {
  try {
    const {
      userId,
      recipients = "single",
      title,
      type = "info",
      message
    } = req.body;

    let targetUsers = [];

    if (recipients === "all") {
      targetUsers = await User.find({}).select("_id");
    } else if (recipients === "alumni") {
      targetUsers = await User.find({ role: "alumni", isApproved: true, isBlocked: false }).select("_id");
    } else if (recipients === "students") {
      targetUsers = await User.find({ role: "student", isBlocked: false }).select("_id");
    } else if (userId) {
      targetUsers = [{ _id: userId }];
    }

    if (!targetUsers.length) {
      return res.status(400).json({ message: "No target users found for notification" });
    }

    const notifications = await Notification.insertMany(
      targetUsers.map((user) => ({
        userId: user._id,
        title,
        type,
        message
      }))
    );

    res.json({
      message: "Notifications sent successfully",
      count: notifications.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!notification) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ message: "Notification marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user.id }, { isRead: true });
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
